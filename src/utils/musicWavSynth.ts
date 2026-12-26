import type { ChristmasSong } from './christmasJukebox';

const wavUrlCache = new Map<number, string>();

/**
 * Pure JavaScript PCM WAV music-box buffer builder (zero AudioContext dependency).
 * Generates a 16-bit signed mono PCM WAV ArrayBuffer.
 */
export function buildSongWavBuffer(song: ChristmasSong): ArrayBuffer {
  const sampleRate = 22050;
  const tailSec = 0.65;
  const totalBeatMs = song.notes.reduce((sum, n) => sum + n.beats * song.beatMs, 0);
  const durationSec = Math.max(1, totalBeatMs / 1000) + tailSec;
  const totalSamples = Math.ceil(durationSec * sampleRate);
  const mix = new Float32Array(totalSamples);

  const renderTone = (
    freq: number,
    startSec: number,
    noteDurSec: number,
    peak: number,
    overtoneMult: number,
    overtoneGain: number,
    waveType: OscillatorType
  ) => {
    if (freq <= 0) return;
    const startIdx = Math.floor(startSec * sampleRate);
    const toneLen = Math.floor((noteDurSec + 0.5) * sampleRate);
    const endIdx = Math.min(totalSamples, startIdx + toneLen);
    const attackSamples = Math.max(1, Math.floor(0.014 * sampleRate));

    for (let i = startIdx; i < endIdx; i += 1) {
      const local = i - startIdx;
      const t = local / sampleRate;
      const env =
        local < attackSamples
          ? local / attackSamples
          : Math.exp(-3.6 * (t / Math.max(0.18, noteDurSec + 0.32)));

      const phase1 = 2 * Math.PI * freq * t;
      const fund =
        waveType === 'triangle'
          ? (2 / Math.PI) * Math.asin(Math.sin(phase1))
          : Math.sin(phase1);

      const phase2 = 2 * Math.PI * freq * overtoneMult * t;
      const overtone =
        (2 / Math.PI) * Math.asin(Math.sin(phase2)) * overtoneGain * Math.exp(-5.2 * t);

      mix[i] += (fund + overtone) * peak * env;
    }
  };

  let cursorSec = 0.04;
  for (const note of song.notes) {
    const durSec = (note.beats * song.beatMs) / 1000;
    if (note.freq > 0) {
      renderTone(
        note.freq,
        cursorSec,
        durSec,
        0.24,
        song.overtoneMultiplier,
        song.overtoneGain,
        song.waveType
      );
    }
    if (note.harmony && note.harmony > 0) {
      renderTone(note.harmony, cursorSec, durSec * 1.3, 0.1, 2, 0.12, 'sine');
    }
    cursorSec += durSec;
  }

  // Normalize softly to prevent clipping
  let maxAbs = 0.001;
  for (let i = 0; i < totalSamples; i += 1) {
    const a = Math.abs(mix[i]);
    if (a > maxAbs) maxAbs = a;
  }
  const normGain = maxAbs > 0.88 ? 0.88 / maxAbs : 1;

  // Encode 16-bit signed mono PCM WAV
  const dataBytes = totalSamples * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);
  const writeStr = (pos: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(pos + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  for (let i = 0; i < totalSamples; i += 1) {
    const s = Math.max(-1, Math.min(1, mix[i] * normGain));
    view.setInt16(44 + i * 2, s < 0 ? Math.round(s * 32768) : Math.round(s * 32767), true);
  }

  return buffer;
}

/**
 * Generates and caches a crisp music-box loop Blob URL
 * that plays smoothly through a native HTML5 <audio> element even when the browser's
 * WebAudio renderer is unavailable or suspended.
 */
export function synthesizeSongToWavUrl(song: ChristmasSong): string {
  const cached = wavUrlCache.get(song.id);
  if (cached) return cached;

  const buffer = buildSongWavBuffer(song);
  const blob = new Blob([buffer], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);
  wavUrlCache.set(song.id, url);
  return url;
}

export function disposeSynthesizedMusicCache() {
  for (const url of wavUrlCache.values()) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Ignore
    }
  }
  wavUrlCache.clear();
}
