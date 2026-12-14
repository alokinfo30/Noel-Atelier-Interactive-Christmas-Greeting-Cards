import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MailOpen } from 'lucide-react';
import type { CardTemplate } from '../data/cardTemplates';
import type { TranslationBundle } from '../i18n/translations';

interface LuxuryEnvelopeIntroProps {
  template: CardTemplate;
  recipientName: string;
  senderName: string;
  t: TranslationBundle;
  largeText: boolean;
  onStartOpen: () => void;
  onComplete: () => void;
}

function getEnvelopePalette(templateId: number) {
  switch (templateId) {
    case 2:
      return {
        bodyBg: 'linear-gradient(155deg, #5f111e 0%, #3a0811 55%, #23040a 100%)',
        flapBg: 'linear-gradient(180deg, #741625 0%, #4b0c17 100%)',
        pocketBg: 'linear-gradient(180deg, #4b0c17 0%, #2f060d 100%)',
        trim: 'rgba(246, 206, 138, 0.48)',
      };
    case 3:
      return {
        bodyBg: 'linear-gradient(155deg, #1f3f5c 0%, #12283d 55%, #0a1826 100%)',
        flapBg: 'linear-gradient(180deg, #2b5276 0%, #18344d 100%)',
        pocketBg: 'linear-gradient(180deg, #16314a 0%, #0d1f30 100%)',
        trim: 'rgba(219, 239, 255, 0.5)',
      };
    case 4:
      return {
        bodyBg: 'linear-gradient(155deg, #7d1920 0%, #4b1014 55%, #242112 100%)',
        flapBg: 'linear-gradient(180deg, #911d25 0%, #5c1318 100%)',
        pocketBg: 'linear-gradient(180deg, #541216 0%, #2f0c0f 100%)',
        trim: 'rgba(252, 211, 77, 0.52)',
      };
    case 5:
      return {
        bodyBg: 'linear-gradient(155deg, #1b4332 0%, #123024 55%, #0a1d16 100%)',
        flapBg: 'linear-gradient(180deg, #24543f 0%, #173a2b 100%)',
        pocketBg: 'linear-gradient(180deg, #163829 0%, #0d241b 100%)',
        trim: 'rgba(216, 190, 130, 0.5)',
      };
    case 6:
      return {
        bodyBg: 'linear-gradient(155deg, #272017 0%, #17130e 55%, #0b0907 100%)',
        flapBg: 'linear-gradient(180deg, #352b1d 0%, #201a12 100%)',
        pocketBg: 'linear-gradient(180deg, #1e1811 0%, #100d09 100%)',
        trim: 'rgba(252, 227, 157, 0.52)',
      };
    default:
      return {
        bodyBg: 'linear-gradient(155deg, #14274f 0%, #0b1733 55%, #060d1f 100%)',
        flapBg: 'linear-gradient(180deg, #1d3566 0%, #102042 100%)',
        pocketBg: 'linear-gradient(180deg, #0e1d3d 0%, #071024 100%)',
        trim: 'rgba(245, 212, 135, 0.52)',
      };
  }
}

function getInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return '✦';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${Array.from(words[0])[0] ?? ''}${Array.from(words[1])[0] ?? ''}`.toUpperCase();
  }
  return Array.from(words[0]).slice(0, 2).join('').toUpperCase();
}

const SEAL_BURST_SPARKS = [
  { x: -64, y: -44, size: 7, delay: 0 },
  { x: 68, y: -48, size: 8, delay: 0.04 },
  { x: -78, y: 12, size: 6, delay: 0.08 },
  { x: 82, y: 18, size: 7, delay: 0.05 },
  { x: -36, y: -76, size: 8, delay: 0.02 },
  { x: 40, y: -72, size: 6, delay: 0.07 },
  { x: -24, y: 58, size: 6, delay: 0.06 },
  { x: 32, y: 56, size: 7, delay: 0.03 },
];

export function LuxuryEnvelopeIntro({
  template,
  recipientName,
  senderName,
  t,
  largeText,
  onStartOpen,
  onComplete,
}: LuxuryEnvelopeIntroProps) {
  const [stage, setStage] = useState<'sealed' | 'breaking' | 'opening' | 'sliding'>('sealed');
  const timersRef = useRef<number[]>([]);

  const palette = getEnvelopePalette(template.id);
  const displayRecipient = recipientName.trim() || t.defaultRecipient;
  const initials = getInitials(recipientName.trim() || 'N');

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleOpen = () => {
    if (stage !== 'sealed') return;
    onStartOpen();
    setStage('breaking');

    const t1 = window.setTimeout(() => setStage('opening'), 360);
    const t2 = window.setTimeout(() => setStage('sliding'), 840);
    const t3 = window.setTimeout(() => onComplete(), 1680);
    timersRef.current.push(t1, t2, t3);
  };

  const isFlapOpen = stage === 'opening' || stage === 'sliding';
  const isCardSliding = stage === 'sliding';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-y-auto px-4 pt-16 pb-10 sm:px-6"
      style={{
        background:
          'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(235, 191, 92, 0.14) 0%, rgba(5, 12, 27, 0.86) 58%, rgba(4, 10, 22, 0.96) 100%)',
        backdropFilter: 'blur(8px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t.envelopeKicker}
    >
      <div className="mx-auto flex w-full max-w-[460px] flex-col items-center text-center">
        <p className="font-ui text-xs font-medium tracking-[0.22em] text-amber-200/85 uppercase">
          {t.envelopeKicker}
        </p>

        <h1
          className={`font-display mt-2 font-semibold text-amber-50 [text-wrap:balance] ${
            largeText ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
          }`}
        >
          {t.envelopeFor}{' '}
          <span className="font-calligraphy mx-1 text-4xl font-normal text-amber-200 sm:text-5xl">
            {displayRecipient}
          </span>
        </h1>

        {senderName.trim() && (
          <p className="mt-1 text-xs text-slate-300/80 sm:text-sm">
            {t.envelopeFrom}{' '}
            <span className="font-medium text-amber-100">{senderName.trim()}</span>
          </p>
        )}

        {/* 3D Luxury Velvet Envelope */}
        <div
          className="card-perspective relative mt-8 w-full max-w-[390px] sm:mt-10"
          style={{ minHeight: '268px' }}
        >
          <div
            onClick={handleOpen}
            role="button"
            tabIndex={0}
            aria-label={t.tapToOpen}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleOpen();
              }
            }}
            className="card-preserve-3d relative mx-auto aspect-[1.48/1] w-full cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-amber-300"
          >
            {/* Soft ambient floor glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-3xl opacity-60 blur-2xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(235,191,92,0.28) 0%, transparent 70%)',
              }}
            />

            {/* Envelope back velvet shell */}
            <div
              className="velvet-texture absolute inset-0 rounded-2xl border shadow-[0_32px_70px_-18px_rgba(0,0,0,0.88)]"
              style={{
                background: palette.bodyBg,
                borderColor: palette.trim,
              }}
            />

            {/* Sliding glowing greeting card peek inside the envelope */}
            <motion.div
              initial={false}
              animate={
                isCardSliding
                  ? { y: -115, scale: 1.04, opacity: 1 }
                  : isFlapOpen
                    ? { y: -26, scale: 0.98, opacity: 1 }
                    : { y: 4, scale: 0.94, opacity: 0.95 }
              }
              transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-x-4 top-3 bottom-4 z-10 overflow-hidden rounded-xl p-[2px] shadow-[0_14px_40px_rgba(245,208,118,0.45)]"
              style={{ backgroundImage: template.borderGradient }}
            >
              <div
                className="relative flex h-full w-full flex-col items-center justify-center rounded-[10px] px-4 text-center"
                style={{ background: template.fallbackGradient }}
              >
                <span
                  className={`font-ui text-[10px] tracking-[0.2em] uppercase ${template.kickerTextClass}`}
                >
                  {t.merryChristmas}
                </span>
                <span
                  className={`font-calligraphy mt-1 max-w-full truncate text-3xl sm:text-4xl ${template.recipientTextClass}`}
                >
                  {displayRecipient}
                </span>
              </div>
            </motion.div>

            {/* Front lower velvet pocket triangles */}
            <div
              aria-hidden="true"
              className="velvet-texture pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-2xl border"
              style={{ borderColor: palette.trim }}
            >
              {/* Left & right side fold shading */}
              <div
                className="absolute inset-0"
                style={{
                  clipPath: 'polygon(0 0, 50% 54%, 0 100%)',
                  background: palette.pocketBg,
                  opacity: 0.94,
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  clipPath: 'polygon(100% 0, 50% 54%, 100% 100%)',
                  background: palette.pocketBg,
                  opacity: 0.88,
                }}
              />
              {/* Bottom fold */}
              <div
                className="absolute inset-0"
                style={{
                  clipPath: 'polygon(0 100%, 50% 44%, 100% 100%)',
                  background: palette.bodyBg,
                }}
              />
              {/* Subtle gold piping along pocket edges */}
              <svg
                viewBox="0 0 400 270"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                <line
                  x1="0"
                  y1="270"
                  x2="200"
                  y2="119"
                  stroke={palette.trim}
                  strokeWidth="1.2"
                />
                <line
                  x1="400"
                  y1="270"
                  x2="200"
                  y2="119"
                  stroke={palette.trim}
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            {/* 3D Animated Top Envelope Flap */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{
                rotateX: isFlapOpen ? 176 : 0,
              }}
              transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformOrigin: 'top center',
                zIndex: isFlapOpen ? 5 : 30,
              }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[58%] overflow-hidden rounded-t-2xl"
            >
              <div
                className="velvet-texture h-full w-full"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  background: palette.flapBg,
                  boxShadow: 'inset 0 -2px 14px rgba(0,0,0,0.45)',
                }}
              />
              <svg
                viewBox="0 0 400 160"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                <path
                  d="M 2 1 L 200 156 L 398 1"
                  fill="none"
                  stroke={palette.trim}
                  strokeWidth="1.6"
                />
              </svg>
            </motion.div>

            {/* Shimmering 3D Gold Wax Seal stamped with Recipient's Initials */}
            <AnimatePresence>
              {stage === 'sealed' && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.45, opacity: 0, rotate: 18 }}
                  transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-[54%] left-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
                >
                  <div
                    className="animate-wax-shimmer relative flex h-[74px] w-[74px] items-center justify-center rounded-full border-2 border-amber-100/80 transition-transform duration-200 hover:scale-105 sm:h-[82px] sm:w-[82px]"
                    style={{
                      background:
                        'radial-gradient(circle at 32% 28%, #fff4c2 0%, #e7bd58 34%, #b68023 72%, #7d5210 100%)',
                    }}
                  >
                    {/* Embossed inner wax ring */}
                    <div className="flex h-[56px] w-[56px] items-center justify-center rounded-full border border-amber-950/35 bg-gradient-to-br from-[#d9a841]/60 to-[#8d5f16]/75 shadow-inner sm:h-[62px] sm:w-[62px]">
                      <span className="font-display text-xl font-bold tracking-wider text-amber-50 drop-shadow-[0_1px_2px_rgba(68,38,4,0.85)] sm:text-2xl">
                        {initials}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Golden Sparkle Burst when Wax Seal Breaks */}
            {stage !== 'sealed' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[54%] left-1/2 z-50"
              >
                {SEAL_BURST_SPARKS.map((spark, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                    animate={{ x: spark.x, y: spark.y, scale: 1.2, opacity: 0 }}
                    transition={{ duration: 0.72, delay: spark.delay, ease: 'easeOut' }}
                    className="absolute block rounded-full bg-amber-200 shadow-[0_0_12px_#fde68a]"
                    style={{
                      width: `${spark.size}px`,
                      height: `${spark.size}px`,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Primary "Tap to Open" CTA */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={handleOpen}
            disabled={stage !== 'sealed'}
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#e5ba62] via-[#f4d78e] to-[#d9a646] px-8 py-3 text-sm font-semibold text-[#111927] shadow-[0_14px_36px_-10px_rgba(235,191,92,0.65)] transition-all duration-200 hover:brightness-105 active:scale-[0.98] disabled:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap"
          >
            <MailOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{stage === 'sealed' ? t.tapToOpen : t.openingEnvelope}</span>
          </button>

          {stage === 'sealed' && (
            <button
              type="button"
              onClick={onComplete}
              className="min-h-[44px] px-4 py-2 text-xs font-medium text-slate-300/80 transition-colors hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              {t.skipEnvelope}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
