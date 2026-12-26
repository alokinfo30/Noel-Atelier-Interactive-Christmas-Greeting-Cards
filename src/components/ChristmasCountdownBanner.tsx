import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getNextOccasionTarget, type OccasionSpec } from '../data/occasions';
import type { TranslationBundle } from '../i18n/translations';

interface ChristmasCountdownBannerProps {
  occasion: OccasionSpec;
  customDateIso?: string;
  localizedTitle?: string;
  localizedShortLabel?: string;
  t: TranslationBundle;
  largeText: boolean;
}

interface CountdownParts {
  isToday: boolean;
  targetYear: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeCountdown(
  now: Date,
  occasion: OccasionSpec,
  customDateIso?: string
): CountdownParts {
  const { target, isToday, year } = getNextOccasionTarget(
    occasion.id,
    now,
    customDateIso
  );

  if (isToday) {
    return {
      isToday: true,
      targetYear: year,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isToday: false,
    targetYear: year,
    days,
    hours,
    minutes,
    seconds,
  };
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

interface FlipClockUnitProps {
  value: string;
  label: string;
  largeText: boolean;
  accentHex: string;
}

function FlipClockUnit({ value, label, largeText, accentHex }: FlipClockUnitProps) {
  return (
    <div className="flex flex-col items-center justify-center px-1.5 sm:px-2">
      <div
        className="relative flex h-11 min-w-[54px] items-center justify-center overflow-hidden rounded-xl border border-amber-200/25 bg-gradient-to-b from-[#10203a] via-[#0b172c] to-[#071122] shadow-[inset_0_1px_0_rgba(255,248,220,0.16),0_6px_16px_-6px_rgba(0,0,0,0.75)] sm:h-13 sm:min-w-[64px]"
        style={{ perspective: '420px' }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-px bg-black/45 shadow-[0_1px_0_rgba(255,244,210,0.08)]"
        />

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ rotateX: -78, opacity: 0, scale: 0.92 }}
            animate={{ rotateX: 0, opacity: 1, scale: 1 }}
            exit={{ rotateX: 78, opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '50% 50%', color: accentHex }}
            className={`font-display relative z-10 block font-bold tabular-nums leading-none drop-shadow-[0_0_10px_rgba(245,206,114,0.3)] ${
              largeText ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-[1.65rem]'
            }`}
          >
            {value}
          </motion.span>
        </AnimatePresence>

        <motion.span
          key={`glow-${value}`}
          aria-hidden="true"
          initial={{ opacity: 0.38 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 rounded-xl"
          style={{ backgroundColor: `${accentHex}24` }}
        />
      </div>

      <span
        className={`mt-1.5 text-slate-300/80 whitespace-nowrap ${
          largeText ? 'text-xs' : 'text-[11px]'
        }`}
      >
        {label}
      </span>
    </div>
  );
}

export function ChristmasCountdownBanner({
  occasion,
  customDateIso,
  localizedTitle,
  localizedShortLabel,
  t,
  largeText,
}: ChristmasCountdownBannerProps) {
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    computeCountdown(new Date(), occasion, customDateIso)
  );

  useEffect(() => {
    setCountdown(computeCountdown(new Date(), occasion, customDateIso));
    const interval = window.setInterval(() => {
      setCountdown(computeCountdown(new Date(), occasion, customDateIso));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [occasion, customDateIso]);

  const units = [
    { value: padTwo(countdown.days), label: t.countdownDays },
    { value: padTwo(countdown.hours), label: t.countdownHours },
    { value: padTwo(countdown.minutes), label: t.countdownMinutes },
    { value: padTwo(countdown.seconds), label: t.countdownSeconds },
  ];

  const isChristmas = occasion.id === 'christmas';
  const titleText = isChristmas
    ? `${t.countdownHeading} ${countdown.targetYear}`
    : `${localizedTitle || occasion.countdownTitle} ${countdown.targetYear}`;
  const dayOfHeading = isChristmas ? t.countdownChristmasDay : occasion.dayOfHeadline;
  const dayOfSub = isChristmas ? t.countdownKicker : occasion.dayOfSubtitle;

  return (
    <section
      aria-label={titleText}
      aria-live="off"
      className="mx-auto mb-7 w-full max-w-[820px] sm:mb-9"
    >
      <div className="rounded-2xl border border-amber-200/20 bg-[#081326]/78 px-4 py-4 shadow-[0_18px_46px_-22px_rgba(0,0,0,0.85)] backdrop-blur-md sm:px-7 sm:py-5">
        {countdown.isToday ? (
          <div className="flex flex-col items-center text-center">
            <h2
              className={`font-display font-semibold tracking-wide ${
                largeText ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
              }`}
              style={{ color: occasion.accentHex }}
            >
              {dayOfHeading}
            </h2>
            <p
              className={`mt-1 text-slate-200/90 ${
                largeText ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
              }`}
            >
              {dayOfSub}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:gap-6">
            <div className="text-center sm:text-start">
              <p
                className={`font-ui font-medium tracking-[0.2em] uppercase ${
                  largeText ? 'text-xs' : 'text-[11px]'
                }`}
                style={{ color: occasion.accentHex }}
              >
                {titleText}
              </p>
              <p
                className={`mt-1 text-slate-300/85 ${
                  largeText ? 'text-sm' : 'text-xs'
                }`}
              >
                {isChristmas
                  ? t.countdownKicker
                  : `Share a wax-sealed ${localizedShortLabel || occasion.shortLabel} keepsake right on time.`}
              </p>
            </div>

            <div className="flex items-start justify-center gap-0.5 sm:gap-1">
              {units.map((unit) => (
                <FlipClockUnit
                  key={unit.label}
                  value={unit.value}
                  label={unit.label}
                  largeText={largeText}
                  accentHex={occasion.accentHex}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
