import { isSafeAudioDataUrl } from './security';

export const MAX_VOICE_DURATION_SEC = 10;
export const MAX_URL_EMBED_VOICE_CHARS = 28_000;

export interface VoiceRecordingSession {
  analyser: AnalyserNode;
  stop: () => Promise<VoiceRecordingResult | null>;
  cancel: () => void;
}

export interface VoiceRecordingResult {
  dataUrl: string;
  durationSec: number;
  mimeType: string;
  canEmbedInShareUrl: boolean;
}

/** Encode mono Float32 PCM samples at 8kHz into a compact 8-bit unsigned WAV data URL */
export function encodeCompactWavDataUrl(
  samples: Float32Array[],
  inputSampleRate: number,
  targetSampleRate = 8000
): string {
  const totalIn = samples.reduce((acc, chunk) => acc + chunk.length, 0);
  const ratio = Math.max(1, inputSampleRate / targetSampleRate);
  const outLength = Math.max(1, Math.floor(totalIn / ratio));
  const flattened = new Float32Array(totalIn);
  let offset = 0;
  for (const chunk of samples) {
    flattened.set(chunk, offset);
    offset += chunk.length;
  }

  // 44-byte RIFF/WAVE header + 8-bit unsigned PCM data
  const buffer = new ArrayBuffer(44 + outLength);
  const view = new DataView(buffer);
  const writeStr = (pos: number, s: string) => {
    for (let i = 0; i < s.length; i += 1) {
      view.setUint8(pos + i, s.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + outLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, targetSampleRate, true);
  view.setUint32(28, targetSampleRate, true); // Byte rate = sampleRate * 1 * 1
  view.setUint16(32, 1, true); // Block align
  view.setUint16(34, 8, true); // Bits per sample
  writeStr(36, 'data');
  view.setUint32(40, outLength, true);

  for (let i = 0; i < outLength; i += 1) {
    const idx = Math.min(totalIn - 1, Math.floor(i * ratio));
    const sample = Math.max(-1, Math.min(1, flattened[idx]));
    view.setUint8(44 + i, Math.round((sample + 1) * 127.5));
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

/**
 * Check if a voice note data URL is safe and small enough to travel inside ?d= links.
 */
export function isVoiceEmbeddableInUrl(dataUrl: string | null | undefined): boolean {
  if (!dataUrl || !isSafeAudioDataUrl(dataUrl)) return false;
  return dataUrl.length <= MAX_URL_EMBED_VOICE_CHARS;
}

/**
 * Format seconds nicely as m:ss.
 */
export function formatVoiceDuration(sec: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(sec) ? sec : 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Start a 100% client-side microphone recording session using Web Audio API
 * (and MediaRecorder when supported with compact Opus bitrate).
 */
export async function startVoiceRecording(): Promise<VoiceRecordingSession> {
  if (
    typeof window === 'undefined' ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== 'function'
  ) {
    throw new Error('Microphone recording is not supported in this browser.');
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) {
    stream.getTracks().forEach((tr) => tr.stop());
    throw new Error('Web Audio API is unavailable in this browser.');
  }

  const ctx = new AudioCtx();
  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 64;
  analyser.smoothingTimeConstant = 0.78;
  source.connect(analyser);

  const startedAt = performance.now();
  let stopped = false;

  const cleanup = () => {
    stream.getTracks().forEach((tr) => tr.stop());
    source.disconnect();
    ctx.close().catch(() => {});
  };

  // Prefer ultra-compact WebM Opus via MediaRecorder so 3–6s greetings can even embed directly in links
  const preferredMimes = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  const canUseMediaRecorder =
    typeof MediaRecorder !== 'undefined' &&
    typeof MediaRecorder.isTypeSupported === 'function';
  const selectedMime = canUseMediaRecorder
    ? preferredMimes.find((m) => MediaRecorder.isTypeSupported(m))
    : undefined;

  if (selectedMime) {
    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(stream, {
      mimeType: selectedMime,
      audioBitsPerSecond: 16_000,
    });
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.start(250);

    return {
      analyser,
      stop: async () => {
        if (stopped) return null;
        stopped = true;
        const durationSec = Math.min(
          MAX_VOICE_DURATION_SEC,
          Math.max(1, (performance.now() - startedAt) / 1000)
        );
        const blob = await new Promise<Blob>((resolve) => {
          recorder.onstop = () => {
            resolve(new Blob(chunks, { type: selectedMime.split(';')[0] }));
          };
          recorder.stop();
        });
        cleanup();

        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') resolve(reader.result);
            else reject(new Error('Failed to encode audio'));
          };
          reader.onerror = () => reject(new Error('Failed to read audio blob'));
          reader.readAsDataURL(blob);
        });

        if (!isSafeAudioDataUrl(dataUrl)) {
          return null;
        }
        return {
          dataUrl,
          durationSec,
          mimeType: selectedMime.split(';')[0],
          canEmbedInShareUrl: isVoiceEmbeddableInUrl(dataUrl),
        };
      },
      cancel: () => {
        if (stopped) return;
        stopped = true;
        try {
          if (recorder.state !== 'inactive') recorder.stop();
        } catch {
          // Ignore
        }
        cleanup();
      },
    };
  }

  // Pure Web Audio API PCM -> WAV fallback when MediaRecorder is unavailable
  const pcmChunks: Float32Array[] = [];
  const processor = ctx.createScriptProcessor(4096, 1, 1);
  processor.onaudioprocess = (ev) => {
    const channel = ev.inputBuffer.getChannelData(0);
    pcmChunks.push(new Float32Array(channel));
  };
  source.connect(processor);
  processor.connect(ctx.destination);

  return {
    analyser,
    stop: async () => {
      if (stopped) return null;
      stopped = true;
      const durationSec = Math.min(
        MAX_VOICE_DURATION_SEC,
        Math.max(1, (performance.now() - startedAt) / 1000)
      );
      processor.disconnect();
      const dataUrl = encodeCompactWavDataUrl(pcmChunks, ctx.sampleRate, 8000);
      cleanup();
      if (!isSafeAudioDataUrl(dataUrl)) return null;
      return {
        dataUrl,
        durationSec,
        mimeType: 'audio/wav',
        canEmbedInShareUrl: isVoiceEmbeddableInUrl(dataUrl),
      };
    },
    cancel: () => {
      if (stopped) return;
      stopped = true;
      processor.disconnect();
      cleanup();
    },
  };
}
