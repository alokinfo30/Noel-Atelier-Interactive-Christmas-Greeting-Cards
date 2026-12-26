import { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { CHRISTMAS_SONGS } from '../utils/christmasJukebox';
import type { TranslationBundle } from '../i18n/translations';

interface MusicJukeboxProps {
  isPlaying: boolean;
  songId: number;
  volume: number;
  t: TranslationBundle;
  onTogglePlay: () => void;
  onNextSong: () => void;
  onSelectSong: (id: number) => void;
  onVolumeChange: (vol: number) => void;
}

export function MusicJukebox({
  isPlaying,
  songId,
  volume,
  t,
  onTogglePlay,
  onNextSong,
  onSelectSong,
  onVolumeChange,
}: MusicJukeboxProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const getSongTitle = (id: number): string => {
    if (id >= 1 && id <= 4) {
      return t.songs[id - 1] ?? CHRISTMAS_SONGS[id - 1].defaultTitle;
    }
    return CHRISTMAS_SONGS.find((s) => s.id === id)?.defaultTitle ?? CHRISTMAS_SONGS[0].defaultTitle;
  };

  const currentSongTitle = getSongTitle(songId);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={wrapRef} className="relative">
      <div
        className={`flex min-h-[44px] items-center gap-1 rounded-full border px-1.5 py-1 transition-colors duration-150 ${
          isPlaying
            ? 'border-amber-300/60 bg-[#0d1d35]/90 text-amber-100 shadow-[0_0_20px_-6px_rgba(245,206,114,0.45)]'
            : 'border-white/15 bg-[#091426]/85 text-slate-200'
        }`}
      >
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? t.pauseMusic : t.playMusic}
          aria-pressed={isPlaying}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 ${
            isPlaying
              ? 'bg-amber-300 text-[#0b1526] hover:bg-amber-200'
              : 'bg-white/10 text-amber-100 hover:bg-white/20'
          }`}
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          className="flex min-h-[36px] max-w-[112px] items-center gap-1.5 rounded-full px-2 text-xs font-medium hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-amber-300 sm:max-w-[162px]"
          title={currentSongTitle}
        >
          <Music
            className={`h-3.5 w-3.5 shrink-0 ${isPlaying ? 'text-amber-300' : 'text-slate-400'}`}
            aria-hidden="true"
          />
          <span className="truncate whitespace-nowrap">{currentSongTitle}</span>
        </button>

        <button
          type="button"
          onClick={onNextSong}
          aria-label={t.nextTrack}
          title={t.nextTrack}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {menuOpen && (
        <div
          role="dialog"
          aria-label="Festival Music Box controls"
          className="absolute end-0 z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-amber-200/20 bg-[#081325]/95 p-3 shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-lg"
        >
          <div className="max-h-[260px] space-y-1 overflow-y-auto pr-0.5">
            {CHRISTMAS_SONGS.map((song) => {
              const title = getSongTitle(song.id);
              const active = song.id === songId;
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => {
                    onSelectSong(song.id);
                    setMenuOpen(false);
                  }}
                  className={`flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-start text-xs font-medium transition-colors ${
                    active
                      ? 'bg-amber-300/20 text-amber-100'
                      : 'text-slate-300 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span className="truncate">{title}</span>
                  <span className="font-mono text-[10px] tabular-nums text-amber-200/70">
                    {String(song.id).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center gap-2.5 border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={() => onVolumeChange(volume > 0 ? 0 : 0.7)}
              aria-label={t.volumeLabel}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-amber-200/85 hover:bg-white/8"
            >
              {volume === 0 ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              aria-label={t.volumeLabel}
              onChange={(e) => onVolumeChange(Number.parseFloat(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-amber-300"
            />
          </div>
        </div>
      )}
    </div>
  );
}
