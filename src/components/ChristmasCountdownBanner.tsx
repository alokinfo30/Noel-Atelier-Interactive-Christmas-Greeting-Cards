import { useEffect, useState } from 'react';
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
      className="mb-7 w-full rounded-2xl border border-amber-200/20 bg-[#081426]/75 px-4 py-3.5 shadow-[0_14px_38px_-18px_rgba(0,0,0,0.7)] backdrop-blur-md sm:mb-9 sm:px-7 sm:py-4"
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
          {/* Quiet Editorial Label */}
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

          {/* Crisp Tabular Countdown Units */}
          <div
            aria-live="off"
            className="grid w-full max-w-[380px] grid-cols-4 divide-x divide-amber-200/15 rtl:divide-x-reverse"
          >
            {units.map((unit) => (
              <div
                key={unit.label}
                className="flex flex-col items-center justify-center px-2 py-0.5 sm:px-3"
              >
                <span
                  className={`font-display font-bold tabular-nums leading-none text-amber-100 ${
                    largeText ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-[1.7rem]'
                  }`}
                >
                  {unit.value}
                </span>
                <span
                  className={`mt-1 text-slate-300/80 whitespace-nowrap ${
                    largeText ? 'text-xs' : 'text-[11px]'
                  }`}
                >
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
