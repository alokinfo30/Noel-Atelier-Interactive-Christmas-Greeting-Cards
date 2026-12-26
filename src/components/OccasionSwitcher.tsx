import {
  Cake,
  CalendarHeart,
  Crown,
  Flame,
  Flower2,
  Gem,
  Heart,
  MoonStar,
  PartyPopper,
  Snowflake,
  Sparkles,
  Sun,
  Wheat,
} from 'lucide-react';
import { OCCASIONS, type OccasionId, type OccasionSpec } from '../data/occasions';
import { getLocalizedOccasionCopy } from '../data/occasionTranslations';
import type { LanguageCode } from '../i18n/translations';

interface OccasionSwitcherProps {
  selectedId: OccasionId;
  customDateIso: string;
  language: LanguageCode;
  onSelect: (occasion: OccasionSpec) => void;
  onCustomDateChange: (iso: string) => void;
}

function renderOccasionIcon(id: OccasionId) {
  const cls = 'h-3.5 w-3.5 shrink-0';
  switch (id) {
    case 'christmas':
      return <Snowflake className={cls} aria-hidden="true" />;
    case 'new-year':
      return <PartyPopper className={cls} aria-hidden="true" />;
    case 'diwali':
      return <Flame className={cls} aria-hidden="true" />;
    case 'eid':
      return <MoonStar className={cls} aria-hidden="true" />;
    case 'holi':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'valentine':
      return <Heart className={cls} aria-hidden="true" />;
    case 'easter':
      return <Sun className={cls} aria-hidden="true" />;
    case 'mothers-day':
      return <Flower2 className={cls} aria-hidden="true" />;
    case 'fathers-day':
      return <Crown className={cls} aria-hidden="true" />;
    case 'thanksgiving':
      return <Wheat className={cls} aria-hidden="true" />;
    case 'birthday':
      return <Cake className={cls} aria-hidden="true" />;
    case 'anniversary':
      return <CalendarHeart className={cls} aria-hidden="true" />;
    case 'wedding':
      return <Gem className={cls} aria-hidden="true" />;
    default:
      return <Sparkles className={cls} aria-hidden="true" />;
  }
}

export function OccasionSwitcher({
  selectedId,
  customDateIso,
  language,
  onSelect,
  onCustomDateChange,
}: OccasionSwitcherProps) {
  const active = OCCASIONS.find((o) => o.id === selectedId) ?? OCCASIONS[0];
  const getLabel = (occasion: OccasionSpec) =>
    occasion.id === 'christmas'
      ? occasion.shortLabel
      : getLocalizedOccasionCopy(occasion.id, language, occasion).shortLabel;
  const activeLabel = getLabel(active);

  return (
    <section
      aria-label="Choose celebration occasion"
      className="mx-auto mb-5 w-full max-w-[1040px]"
    >
      <div className="rounded-2xl border border-white/12 bg-[#071224]/72 p-1.5 shadow-[0_14px_38px_-18px_rgba(0,0,0,0.75)] backdrop-blur-md">
        <div
          role="tablist"
          aria-label="Occasions and festivals"
          className="flex items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {OCCASIONS.map((occasion) => {
            const isActive = occasion.id === selectedId;
            return (
              <button
                key={occasion.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelect(occasion)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap ${
                  isActive
                    ? 'border-amber-200/55 bg-white/12 text-amber-50 shadow-sm'
                    : 'border-transparent text-slate-300/85 hover:bg-white/6 hover:text-amber-100'
                }`}
              >
                <span
                  style={{
                    color: isActive ? occasion.accentHex : undefined,
                  }}
                >
                  {renderOccasionIcon(occasion.id)}
                </span>
                <span>{getLabel(occasion)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Custom Date Picker for Birthday / Anniversary / Wedding countdowns */}
      {active.requiresCustomDate && (
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2.5 px-2 text-xs text-slate-300">
          <label
            htmlFor="custom-occasion-date"
            className="font-medium text-amber-100/90"
          >
            Set {activeLabel} countdown date:
          </label>
          <input
            id="custom-occasion-date"
            type="date"
            value={customDateIso}
            onChange={(e) => onCustomDateChange(e.target.value)}
            className="min-h-[38px] rounded-lg border border-amber-200/25 bg-[#091529]/90 px-3 py-1 text-xs font-medium text-amber-50 focus:border-amber-300/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/40 [color-scheme:dark]"
          />
        </div>
      )}
    </section>
  );
}
