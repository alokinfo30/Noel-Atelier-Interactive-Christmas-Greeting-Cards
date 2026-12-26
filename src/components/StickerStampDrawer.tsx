import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Trash2, X } from 'lucide-react';
import type { OccasionSpec } from '../data/occasions';
import {
  MAX_PLACED_STICKERS,
  STICKER_CATALOG,
  getRecommendedStickersForOccasion,
  type StickerType,
} from '../data/stickerStamps';
import type { TranslationBundle } from '../i18n/translations';
import { StickerArt } from './StickerArt';

interface StickerStampDrawerProps {
  isOpen: boolean;
  occasion: OccasionSpec;
  activeStamp: StickerType | null;
  placedCount: number;
  t: TranslationBundle;
  onClose: () => void;
  onSelectStamp: (type: StickerType | null) => void;
  onQuickPlace: (type: StickerType) => void;
  onClearAll: () => void;
}

export function StickerStampDrawer({
  isOpen,
  occasion,
  activeStamp,
  placedCount,
  t,
  onClose,
  onSelectStamp,
  onQuickPlace,
  onClearAll,
}: StickerStampDrawerProps) {
  const [showAll, setShowAll] = useState(false);
  const isAtLimit = placedCount >= MAX_PLACED_STICKERS;

  const displayedStickers = showAll
    ? STICKER_CATALOG
    : getRecommendedStickersForOccasion(occasion.id);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 w-full max-w-[470px] rounded-2xl border border-amber-200/25 bg-[#091529]/92 p-4 shadow-[0_18px_46px_-18px_rgba(0,0,0,0.85)] backdrop-blur-md"
          role="region"
          aria-label={t.stickerDrawerTitle}
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="min-w-0">
              <p className="font-display text-lg font-semibold text-amber-50">
                {occasion.shortLabel} Stamps
              </p>
              <p className="text-xs text-slate-300/80">
                {activeStamp ? t.stickerTapToPlaceHint : t.stickerSelectHint}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {placedCount > 0 && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-200/90 transition-colors hover:bg-rose-500/15 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.stickerClearAll}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label={t.stickerCloseDrawer}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Filter toggle: Festival Set vs All 20 Stamps */}
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-[#060f1f] p-1">
            <button
              type="button"
              onClick={() => setShowAll(false)}
              className={`min-h-[34px] rounded-lg px-2 text-xs font-semibold transition-colors ${
                !showAll
                  ? 'bg-amber-300/20 text-amber-100'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              For {occasion.shortLabel}
            </button>
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className={`min-h-[34px] rounded-lg px-2 text-xs font-semibold transition-colors ${
                showAll
                  ? 'bg-amber-300/20 text-amber-100'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              All Stamps ({STICKER_CATALOG.length})
            </button>
          </div>

          <div className="mt-3 grid max-h-[240px] grid-cols-4 gap-2 overflow-y-auto pr-0.5">
            {displayedStickers.map((item) => {
              const selected = activeStamp === item.type;
              const localized = (t.stickerNames as Record<string, string>)[item.type];
              const label = localized ?? item.label;

              return (
                <button
                  key={item.type}
                  type="button"
                  aria-pressed={selected}
                  disabled={isAtLimit && !selected}
                  onClick={() => onSelectStamp(selected ? null : item.type)}
                  className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-xl border p-2 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-amber-300 disabled:opacity-45 ${
                    selected
                      ? 'border-amber-300 bg-amber-300/20 text-amber-100 shadow-[0_0_18px_-4px_rgba(251,211,105,0.5)]'
                      : 'border-white/10 bg-[#060f1f]/75 text-slate-300 hover:border-amber-200/40 hover:bg-white/6 hover:text-amber-50'
                  }`}
                >
                  <StickerArt type={item.type} className="h-8 w-8" />
                  <span className="max-w-full truncate text-[11px] font-medium">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
            <span className="font-mono tabular-nums text-slate-400">
              {placedCount}/{MAX_PLACED_STICKERS} {t.stickerCountSuffix}
            </span>

            {activeStamp && !isAtLimit && (
              <button
                type="button"
                onClick={() => onQuickPlace(activeStamp)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-amber-300/20 px-3 py-1.5 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-300/30 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.stickerQuickStamp}</span>
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
