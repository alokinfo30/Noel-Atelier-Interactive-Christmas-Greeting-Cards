import { useEffect, useRef, useState } from 'react';
import {
  ChevronUp,
  Music,
  Pause,
  Play,
  SkipForward,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CHRISTMAS_SONGS } from '../utils/christmasJukebox';
import type { TranslationBundle } from '../i18n/translations';

interface MusicJukeboxProps {
  isPlaying: boolean;
  songId: number;
  volume: number;
  t: TranslationBundle;
  embedded?: boolean;
  isLightSurface?: boolean;
  customTrackTitle?: string | null;
  onTogglePlay: () => void;
  onNextSong: () => void;
  onSelectSong: (id: number) => void;
  onVolumeChange: (vol: number) => void;
  onUploadMusic?: () => void;
  onClearCustomMusic?: () => void;
}

export function MusicJukebox({
  isPlaying,
  songId,
  volume,
  t,
  embedded = false,
  isLightSurface = false,
  customTrackTitle = null,
  onTogglePlay,
  onNextSong,
  onSelectSong,
  onVolumeChange,
  onUploadMusic,
  onClearCustomMusic,
}: MusicJukeboxProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const getSongTitle = (id: number): string => {
    if (id >= 1 && id <= 4) {
      return t.songs[id - 1] ?? CHRISTMAS_SONGS[id - 1].defaultTitle;
    }
    return CHRISTMAS_SONGS.find((s) => s.id === id)?.defaultTitle ?? CHRISTMAS_SONGS[0].defaultTitle;
  };

  const currentSongTitle = customTrackTitle?.trim() || getSongTitle(songId);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const barThemeClass = embedded
    ? isLightSurface
      ? isPlaying
        ? 'border-[#8f6722]/65 bg-[#f4ebd6]/92 text-[#3a2607] shadow-[0_6px_18px_-8px_rgba(120,82,20,0.45)]'
        : 'border-[#8f6722]/35 bg-[#efe5ce]/85 text-[#4e3814]'
      : isPlaying
        ? 'border-amber-300/60 bg-[#0b1930]/88 text-amber-50 shadow-[0_0_20px_-6px_rgba(245,206,114,0.45)]'
        : 'border-amber-200/25 bg-[#081326]/78 text-slate-100'
    : isPlaying
      ? 'border-amber-300/60 bg-[#0d1d35]/90 text-amber-100 shadow-[0_0_20px_-6px_rgba(245,206,114,0.45)]'
      : 'border-white/15 bg-[#091426]/85 text-slate-200';

  const playButtonClass = embedded && isLightSurface
    ? isPlaying
      ? 'bg-[#8f6722] text-[#fff8eb] hover:bg-[#765319]'
      : 'bg-[#8f6722]/15 text-[#4c3309] hover:bg-[#8f6722]/25'
    : isPlaying
      ? 'bg-amber-300 text-[#0b1526] hover:bg-amber-200'
      : 'bg-white/12 text-amber-100 hover:bg-white/22';

  const iconButtonClass = embedded && isLightSurface
    ? 'text-[#5b4118] hover:bg-[#8f6722]/15 hover:text-[#2f1e05]'
    : 'text-slate-300 hover:bg-white/12 hover:text-amber-100';

  return (
    <div
      ref={wrapRef}
      data-music-player="true"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className={`relative ${embedded ? 'w-full max-w-[320px]' : ''}`}
    >
      <div
        className={`flex min-h-[42px] items-center gap-1 rounded-full border px-1.5 py-1 backdrop-blur-md transition-colors duration-150 ${barThemeClass}`}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePlay();
          }}
          aria-label={isPlaying ? t.pauseMusic : t.playMusic}
          aria-pressed={isPlaying}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 ${playButtonClass}`}
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((prev) => !prev);
          }}
          aria-expanded={menuOpen}
          className={`flex min-h-[34px] min-w-0 flex-1 items-center gap-1.5 rounded-full px-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-amber-300 ${
            embedded && isLightSurface ? 'hover:bg-[#8f6722]/10' : 'hover:bg-white/8'
          }`}
          title={currentSongTitle}
        >
          <Music
            className={`h-3.5 w-3.5 shrink-0 ${
              isPlaying
                ? embedded && isLightSurface
                  ? 'text-[#8f6722]'
                  : 'text-amber-300'
                : 'opacity-70'
            }`}
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1 truncate text-start whitespace-nowrap">
            {currentSongTitle}
          </span>
          {embedded && (
            <ChevronUp
              className={`h-3 w-3 shrink-0 opacity-70 transition-transform ${
                menuOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          )}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNextSong();
          }}
          aria-label={t.nextTrack}
          title={t.nextTrack}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 ${iconButtonClass}`}
        >
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onVolumeChange(volume > 0 ? 0 : 0.7);
          }}
          aria-label={t.volumeLabel}
          title={volume === 0 ? 'Unmute' : 'Mute'}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 ${iconButtonClass}`}
        >
          {volume === 0 ? (
            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {menuOpen && (
        <div
          role="dialog"
          aria-label="Card Music Player controls"
          onClick={(e) => e.stopPropagation()}
          className={`absolute z-50 w-72 max-w-[calc(100vw-3rem)] rounded-2xl border border-amber-200/25 bg-[#081325]/96 p-3 text-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-lg ${
            embedded
              ? 'bottom-full left-1/2 mb-2 -translate-x-1/2'
              : 'end-0 mt-2'
          }`}
        >
          {customTrackTitle && (
            <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-amber-300/40 bg-amber-300/15 px-3 py-2 text-xs text-amber-100">
              <div className="flex min-w-0 items-center gap-2">
                <Music className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                <span className="truncate font-medium">{customTrackTitle}</span>
              </div>
              {onClearCustomMusic && (
                <button
                  type="button"
                  onClick={() => onClearCustomMusic()}
                  aria-label="Remove custom song"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-amber-100/80 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          <div className="max-h-[210px] space-y-1 overflow-y-auto pr-0.5">
            {CHRISTMAS_SONGS.map((song) => {
              const title = getSongTitle(song.id);
              const active = !customTrackTitle && song.id === songId;
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => {
                    onSelectSong(song.id);
                    setMenuOpen(false);
                  }}
                  className={`flex min-h-[36px] w-full items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-start text-xs font-medium transition-colors ${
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

          {onUploadMusic && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onUploadMusic();
              }}
              className="mt-2.5 flex min-h-[38px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-amber-300/45 bg-amber-300/10 px-3 py-1.5 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-300/20"
            >
              <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Embed Your Own Music</span>
            </button>
          )}

          <div className="mt-2.5 flex items-center gap-2.5 border-t border-white/10 pt-2.5">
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
