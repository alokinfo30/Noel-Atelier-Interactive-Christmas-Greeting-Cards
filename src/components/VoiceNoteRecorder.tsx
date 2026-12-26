import { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, Square, Trash2, Volume2 } from 'lucide-react';
import {
  MAX_VOICE_DURATION_SEC,
  formatVoiceDuration,
  isVoiceEmbeddableInUrl,
  startVoiceRecording,
  type VoiceRecordingSession,
} from '../utils/voiceNote';

interface VoiceNoteRecorderProps {
  voiceNoteDataUrl: string | null;
  largeText: boolean;
  onChange: (dataUrl: string | null) => void;
  onPlaybackChange?: (playing: boolean) => void;
}

export function VoiceNoteRecorder({
  voiceNoteDataUrl,
  largeText,
  onChange,
  onPlaybackChange,
}: VoiceNoteRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sessionRef = useRef<VoiceRecordingSession | null>(null);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimers();
      sessionRef.current?.cancel();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const drawWaveform = (analyser: AnalyserNode) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const data = new Uint8Array(analyser.frequencyBinCount);
    const render = () => {
      analyser.getByteFrequencyData(data);
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      const barCount = 22;
      const gap = 3;
      const barWidth = Math.max(2, (width - gap * (barCount - 1)) / barCount);

      for (let i = 0; i < barCount; i += 1) {
        const val = data[i % data.length] ?? 0;
        const norm = Math.max(0.14, val / 255);
        const h = Math.round(norm * (height - 4));
        const x = i * (barWidth + gap);
        const y = (height - h) / 2;
        ctx.fillStyle = norm > 0.55 ? '#f59e0b' : '#fde68a';
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, h, 2);
        ctx.fill();
      }
      rafRef.current = window.requestAnimationFrame(render);
    };
    render();
  };

  const handleStopRecording = async () => {
    clearTimers();
    const session = sessionRef.current;
    sessionRef.current = null;
    setIsRecording(false);
    if (!session) return;

    try {
      const result = await session.stop();
      if (result) {
        onChange(result.dataUrl);
        setElapsedSec(Math.round(result.durationSec));
      } else {
        setErrorMsg('Recording exceeded the safe size limit. Try a shorter greeting (under 8 seconds).');
      }
    } catch {
      setErrorMsg('Could not finish saving your voice greeting. Please try again.');
    }
  };

  const handleStartRecording = async () => {
    setErrorMsg(null);
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      onPlaybackChange?.(false);
    }

    try {
      const session = await startVoiceRecording();
      sessionRef.current = session;
      setIsRecording(true);
      setElapsedSec(0);
      drawWaveform(session.analyser);

      const startedAt = Date.now();
      timerRef.current = window.setInterval(() => {
        const sec = (Date.now() - startedAt) / 1000;
        setElapsedSec(Math.min(MAX_VOICE_DURATION_SEC, sec));
        if (sec >= MAX_VOICE_DURATION_SEC) {
          void handleStopRecording();
        }
      }, 200);
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Microphone access was denied. Enable mic permission in your browser to record.';
      setErrorMsg(msg);
    }
  };

  const handleTogglePlay = async () => {
    if (!voiceNoteDataUrl) return;
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      onPlaybackChange?.(false);
      return;
    }

    try {
      if (!audioRef.current || audioRef.current.src !== voiceNoteDataUrl) {
        const audio = new Audio(voiceNoteDataUrl);
        audio.onended = () => {
          setIsPlaying(false);
          onPlaybackChange?.(false);
        };
        audio.onerror = () => {
          setIsPlaying(false);
          onPlaybackChange?.(false);
          setErrorMsg('Unable to play this audio greeting.');
        };
        audioRef.current = audio;
      }
      await audioRef.current.play();
      setIsPlaying(true);
      onPlaybackChange?.(true);
    } catch {
      setIsPlaying(false);
      onPlaybackChange?.(false);
    }
  };

  const handleDelete = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsPlaying(false);
    setElapsedSec(0);
    setErrorMsg(null);
    onPlaybackChange?.(false);
    onChange(null);
  };

  const canShareInLink = isVoiceEmbeddableInUrl(voiceNoteDataUrl);

  return (
    <div className="rounded-xl border border-white/12 bg-[#071122]/75 p-3.5 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`flex items-center gap-1.5 font-medium tracking-wide text-amber-100/90 ${
            largeText ? 'text-sm' : 'text-xs'
          }`}
        >
          <Volume2 className="h-3.5 w-3.5 text-amber-200/85 shrink-0" aria-hidden="true" />
          <span>Voice Note Greeting</span>
        </span>
        {isRecording ? (
          <span className="font-mono text-[11px] font-semibold tabular-nums text-rose-300">
            ● {formatVoiceDuration(elapsedSec)} / {formatVoiceDuration(MAX_VOICE_DURATION_SEC)}
          </span>
        ) : voiceNoteDataUrl ? (
          <span className="text-[11px] text-amber-200/80">
            {canShareInLink ? 'Ready in share link' : 'Saved locally'}
          </span>
        ) : (
          <span className="text-[11px] text-slate-400">Up to {MAX_VOICE_DURATION_SEC}s</span>
        )}
      </div>

      {isRecording ? (
        <div className="mt-3 flex items-center gap-3">
          <canvas
            ref={canvasRef}
            width={180}
            height={36}
            aria-label="Live microphone waveform"
            className="h-9 flex-1 rounded-lg border border-rose-400/30 bg-[#0a1324] px-2"
          />
          <button
            type="button"
            onClick={() => void handleStopRecording()}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-rose-500 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-rose-400 focus-visible:outline-2 focus-visible:outline-rose-300 whitespace-nowrap"
          >
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>Stop</span>
          </button>
        </div>
      ) : voiceNoteDataUrl ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl border border-amber-300/45 bg-amber-300/15 px-3.5 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-300/25 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Pause Voice Note</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                <span>Play Voice Note</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleStartRecording()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#060e1c]/80 px-3 text-xs font-medium text-slate-200 transition-colors hover:border-amber-200/40 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
          >
            <Mic className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Re-record</span>
          </button>

          <button
            type="button"
            onClick={handleDelete}
            aria-label="Remove voice note"
            title="Remove voice note"
            className="inline-flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/10 text-rose-200 transition-colors hover:bg-rose-500/20 focus-visible:outline-2 focus-visible:outline-rose-300"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="mt-2.5">
          <button
            type="button"
            onClick={() => void handleStartRecording()}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-amber-200/35 bg-[#060e1c]/80 px-4 py-2.5 text-xs font-medium text-amber-100 transition-colors hover:border-amber-300/65 hover:bg-amber-300/10 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
          >
            <Mic className="h-4 w-4 text-amber-200 shrink-0" aria-hidden="true" />
            <span>Record Personal Voice Greeting</span>
          </button>
          <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
            Recorded privately in your browser with no API keys. Short clips (under ~8s) attach right inside your share link.
          </p>
        </div>
      )}

      {errorMsg && (
        <p role="alert" className="mt-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
