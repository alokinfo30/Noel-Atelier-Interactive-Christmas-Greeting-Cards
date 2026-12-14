import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { TranslationBundle } from '../i18n/translations';

interface ChristmasCountdownBannerProps {
  t: TranslationBundle;
  largeText: boolean;
}

interface CountdownParts {
  isChristmasDay: boolean;
  targetYear: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeCountdown(now: Date): CountdownParts {
  const year = now.getFullYear();
  const isChristmasDay = now.getMonth() === 11 && now.getDate() === 25;

  if (isChristmasDay) {
    return {
      isChristmasDay: true,
      targetYear: year,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  let target = new Date(year, 11, 25, 0, 0, 0, 0);
  if (now.getTime() > target.getTime()) {
    target = new Date(year + 1, 11, 25, 0, 0, 0, 0);
  }

  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isChristmasDay: false,
    targetYear: target.getFullYear(),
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
}

function FlipClockUnit({ value, label, largeText }: FlipClockUnitProps) {
  return (
    <div className="flex flex-col items-center justify-center px-1.5 sm:px-2">
      {/* Split-Flap Brass & Obsidian Flip Tile */}
      <div
        className="relative flex h-11 min-w-[54px] items-center justify-center overflow-hidden rounded-xl border border-amber-200/25 bg-gradient-to-b from-[#10203a] via-[#0b172c] to-[#071122] shadow-[inset_0_1px_0_rgba(255,248,220,0.16),0_6px_16px_-6px_rgba(0,0,0,0.75)] sm:h-13 sm:min-w-[64px]"
        style={{ perspective: '420px' }}
      >
        {/* Subtle split-flap center hinge line */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-px bg-black/45 shadow-[0_1px_0_rgba(255,244,210,0.08)]"
        />

        {/* Animated flip + subtle golden pulse on tick */}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ rotateX: -78, opacity: 0, scale: 0.92 }}
            animate={{ rotateX: 0, opacity: 1, scale: 1 }}
            exit={{ rotateX: 78, opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '50% 50%' }}
            className={`font-display relative z-10 block font-bold tabular-nums leading-none text-amber-100 drop-shadow-[0_0_10px_rgba(245,206,114,0.35)] ${
              largeText ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-[1.65rem]'
            }`}
          >
            {value}
          </motion.span>
        </AnimatePresence>

        {/* Soft tick glow flash */}
        <motion.span
          key={`glow-${value}`}
          aria-hidden="true"
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 rounded-xl bg-amber-300/20"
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
  t,
  largeText,
}: ChristmasCountdownBannerProps) {
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    computeCountdown(new Date())
  );

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setCountdown(computeCountdown(new Date()));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const units = [
    { value: String(countdown.days), label: t.countdownDays },
    { value: padTwo(countdown.hours), label: t.countdownHours },
    { value: padTwo(countdown.minutes), label: t.countdownMinutes },
    { value: padTwo(countdown.seconds), label: t.countdownSeconds },
  ];

  return (
    <section
      aria-label={t.countdownHeading}
      className="mb-7 w-full rounded-2xl border border-amber-200/20 bg-[#081426]/78 px-4 py-3.5 shadow-[0_14px_38px_-18px_rgba(0,0,0,0.7)] backdrop-blur-md sm:mb-9 sm:px-7 sm:py-4"
    >
      {countdown.isChristmasDay ? (
        <div className="flex flex-col items-center justify-center gap-1 py-1 text-center">
          <p
            className={`font-display font-semibold text-amber-200 ${
              largeText ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
            }`}
          >
            {t.countdownChristmasDay}
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-between gap-3.5 md:flex-row md:gap-6">
          <div className="text-center md:text-start">
            <p className="text-[11px] font-medium tracking-[0.2em] text-amber-200/80 uppercase">
              {t.countdownKicker}
            </p>
            <p
              className={`font-display mt-0.5 font-semibold text-amber-50 ${
                largeText ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
              }`}
            >
              {t.countdownHeading} {countdown.targetYear}
            </p>
          </div>

          <div
            aria-live="off"
            className="grid w-full max-w-[330px] grid-cols-4 sm:max-w-[360px]"
          >
            {units.map((unit) => (
              <FlipClockUnit
                key={unit.label}
                value={unit.value}
                label={unit.label}
                largeText={largeText}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
