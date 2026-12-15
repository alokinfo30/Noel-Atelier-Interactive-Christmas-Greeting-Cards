import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, MailOpen } from 'lucide-react';
import type { CardTemplate } from '../data/cardTemplates';
import { METALLIC_FOILS, type MetallicFoilId } from '../data/metallicFoils';
import type { TranslationBundle } from '../i18n/translations';

interface LuxuryEnvelopeIntroProps {
  template: CardTemplate;
  foilFinish: MetallicFoilId;
  recipientName: string;
  senderName: string;
  t: TranslationBundle;
  largeText: boolean;
  onStartOpen: (reducedMotion: boolean) => void;
  onComplete: () => void;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  kind: 'orb' | 'star' | 'droplet';
  hue: string;
  rotation: number;
  spin: number;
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

const MOLTEN_DRIPS = [
  { left: '22%', width: 10, height: 26, distance: '42px', delay: '0.04s', duration: '0.76s' },
  { left: '38%', width: 13, height: 34, distance: '56px', delay: '0.08s', duration: '0.84s' },
  { left: '52%', width: 11, height: 30, distance: '48px', delay: '0.02s', duration: '0.78s' },
  { left: '66%', width: 9, height: 24, distance: '38px', delay: '0.12s', duration: '0.72s' },
  { left: '76%', width: 8, height: 20, distance: '32px', delay: '0.07s', duration: '0.68s' },
];

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  rotation: number
) {
  const innerR = outerR * 0.28;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const radius = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function LuxuryEnvelopeIntro({
  template,
  foilFinish,
  recipientName,
  senderName,
  t,
  largeText,
  onStartOpen,
  onComplete,
}: LuxuryEnvelopeIntroProps) {
  const [stage, setStage] = useState<'sealed' | 'melting' | 'opening' | 'sliding'>('sealed');
  const timersRef = useRef<number[]>([]);
  const burstCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const palette = getEnvelopePalette(template.id);
  const foil = METALLIC_FOILS[foilFinish];
  const displayRecipient = recipientName.trim() || t.defaultRecipient;
  const initials = getInitials(recipientName.trim() || 'N');

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // 60fps Golden Particle & Molten Ember Burst Canvas
  useEffect(() => {
    if (stage !== 'melting') return;
    const canvas = burstCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || 460;
    const height = canvas.clientHeight || 360;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const originX = width * 0.5;
    const originY = height * 0.54;

    const particles: BurstParticle[] = [];
    const total = 62;
    for (let i = 0; i < total; i += 1) {
      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.35;
      const isDroplet = i % 6 === 0;
      const isStar = !isDroplet && i % 3 === 0;
      const speed = isDroplet
        ? 1.4 + Math.random() * 2.6
        : isStar
          ? 2.8 + Math.random() * 5.2
          : 1.8 + Math.random() * 4.8;

      particles.push({
        x: originX + (Math.random() - 0.5) * 18,
        y: originY + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isDroplet ? 0.5 : 1.3),
        size: isDroplet
          ? 3.2 + Math.random() * 3.2
          : isStar
            ? 4.2 + Math.random() * 4.6
            : 1.8 + Math.random() * 3.0,
        alpha: 1,
        decay: isDroplet ? 0.014 + Math.random() * 0.01 : 0.012 + Math.random() * 0.014,
        gravity: isDroplet ? 0.14 : 0.055,
        drag: isDroplet ? 0.975 : 0.962,
        kind: isDroplet ? 'droplet' : isStar ? 'star' : 'orb',
        hue: foil.moltenParticleColors[i % foil.moltenParticleColors.length],
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.14,
      });
    }

    let shockwaveRadius = 18;
    let shockwaveAlpha = 0.88;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Expanding metallic molten heat ring
      if (shockwaveAlpha > 0.01) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(originX, originY, shockwaveRadius, 0, Math.PI * 2);
        ctx.strokeStyle = foil.moltenParticleColors[1];
        ctx.globalAlpha = shockwaveAlpha;
        ctx.lineWidth = Math.max(1, 3.2 * shockwaveAlpha);
        ctx.shadowColor = foil.moltenParticleColors[3];
        ctx.shadowBlur = 18;
        ctx.stroke();
        ctx.restore();
        shockwaveRadius += 4.6;
        shockwaveAlpha *= 0.91;
      }

      let aliveCount = 0;
      for (const p of particles) {
        if (p.alpha <= 0.02) continue;
        aliveCount += 1;

        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.spin;
        p.alpha = Math.max(0, p.alpha - p.decay);

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.hue;
        ctx.shadowColor = foil.moltenParticleColors[3];
        ctx.shadowBlur = p.kind === 'star' ? 14 : 10;

        if (p.kind === 'star') {
          drawFourPointStar(ctx, p.x, p.y, p.size, p.rotation);
        } else if (p.kind === 'droplet') {
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size * 0.72, p.size * 1.15, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (aliveCount > 0 || shockwaveAlpha > 0.02) {
        rafRef.current = window.requestAnimationFrame(renderFrame);
      } else {
        ctx.clearRect(0, 0, width, height);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(renderFrame);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [stage, foil]);

  const handleOpen = () => {
    if (stage !== 'sealed') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    onStartOpen(prefersReduced);
    setStage('melting');

    if (prefersReduced) {
      const tFast1 = window.setTimeout(() => setStage('opening'), 160);
      const tFast2 = window.setTimeout(() => onComplete(), 520);
      timersRef.current.push(tFast1, tFast2);
      return;
    }

    const t1 = window.setTimeout(() => setStage('opening'), 820);
    const t2 = window.setTimeout(() => setStage('sliding'), 1420);
    const t3 = window.setTimeout(() => onComplete(), 2240);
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
            {/* Soft ambient floor glow (flares warmer when wax melts) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-3xl blur-2xl transition-opacity duration-500"
              style={{
                opacity: stage === 'melting' ? 0.92 : 0.6,
                background:
                  stage === 'melting'
                    ? 'radial-gradient(circle, rgba(251,191,36,0.48) 0%, rgba(234,88,12,0.16) 45%, transparent 72%)'
                    : 'radial-gradient(circle, rgba(235,191,92,0.28) 0%, transparent 70%)',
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
              style={{ backgroundImage: foil.borderGradient }}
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
              <div
                className="absolute inset-0"
                style={{
                  clipPath: 'polygon(0 100%, 50% 44%, 100% 100%)',
                  background: palette.bodyBg,
                }}
              />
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

            {/* Hand-Poured 3D Gold Wax Seal + Molten Melting Sequence */}
            <AnimatePresence>
              {(stage === 'sealed' || stage === 'melting') && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-[54%] left-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
                >
                  {/* Intact Wax Medallion */}
                  {stage === 'sealed' && (
                    <div className="group relative flex h-[86px] w-[86px] items-center justify-center transition-transform duration-200 hover:scale-105 sm:h-[94px] sm:w-[94px]">
                      {/* Organic hand-poured sculpted gold wax SVG rim */}
                      <svg
                        viewBox="0 0 110 110"
                        aria-hidden="true"
                        className="animate-wax-shimmer absolute inset-0 h-full w-full rounded-full"
                      >
                        <defs>
                          <radialGradient id="waxGoldOuter" cx="32%" cy="26%" r="72%">
                            <stop offset="0%" stopColor={foil.waxOuterStops[0]} />
                            <stop offset="32%" stopColor={foil.waxOuterStops[1]} />
                            <stop offset="72%" stopColor={foil.waxOuterStops[2]} />
                            <stop offset="100%" stopColor={foil.waxOuterStops[3]} />
                          </radialGradient>
                          <radialGradient id="waxGoldInner" cx="38%" cy="32%" r="65%">
                            <stop offset="0%" stopColor={foil.waxInnerStops[0]} />
                            <stop offset="60%" stopColor={foil.waxInnerStops[1]} />
                            <stop offset="100%" stopColor={foil.waxInnerStops[2]} />
                          </radialGradient>
                        </defs>
                        {/* Organic uneven wax perimeter */}
                        <path
                          d="M55,5 C67,4 80,8 89,16 C98,25 105,37 104,51 C106,65 100,79 91,89 C81,99 67,106 53,104 C39,106 25,99 17,89 C8,79 4,65 6,51 C5,37 10,23 20,15 C30,7 43,4 55,5 Z"
                          fill="url(#waxGoldOuter)"
                          stroke="rgba(255,248,214,0.68)"
                          strokeWidth="1.6"
                        />
                        {/* Embossed raised double rim */}
                        <circle
                          cx="55"
                          cy="55"
                          r="36"
                          fill="url(#waxGoldInner)"
                          stroke="rgba(78,44,4,0.48)"
                          strokeWidth="2.2"
                        />
                        <circle
                          cx="55"
                          cy="55"
                          r="32"
                          fill="none"
                          stroke="rgba(255,244,200,0.48)"
                          strokeWidth="1.1"
                        />
                        {/* Glossy specular sheen */}
                        <path
                          d="M32 31 Q46 20 65 25"
                          fill="none"
                          stroke="rgba(255,255,245,0.58)"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="font-display relative z-10 text-xl font-bold tracking-wider text-amber-50 drop-shadow-[0_1px_2px_rgba(68,38,4,0.92)] sm:text-2xl">
                        {initials}
                      </span>
                    </div>
                  )}

                  {/* Active Molten Wax Melting & Splitting Animation */}
                  {stage === 'melting' && (
                    <div className="animate-molten-pulse relative h-[96px] w-[96px]">
                      {/* Incandescent liquid-gold heat core */}
                      <motion.div
                        initial={{ scale: 0.35, opacity: 0.95 }}
                        animate={{ scale: 1.9, opacity: 0 }}
                        transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
                        className="pointer-events-none absolute inset-0 rounded-full"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(255,251,235,0.96) 0%, rgba(251,191,36,0.85) 36%, rgba(234,88,12,0.35) 66%, transparent 78%)',
                        }}
                      />

                      {/* Left melting wax half softening & sliding downward */}
                      <motion.div
                        initial={{ x: 0, y: 0, rotate: 0, scaleY: 1, opacity: 1 }}
                        animate={{ x: -16, y: 20, rotate: -14, scaleY: 1.24, scaleX: 0.88, opacity: 0 }}
                        transition={{ duration: 0.76, ease: [0.36, 0, 0.66, 1] }}
                        className="absolute inset-0"
                        style={{
                          clipPath: 'polygon(0 0, 52% 0, 44% 52%, 54% 100%, 0 100%)',
                        }}
                      >
                        <div
                          className="flex h-full w-full items-center justify-center rounded-full border border-amber-200/80"
                          style={{
                            background:
                              'radial-gradient(circle at 40% 35%, #fef08a 0%, #f59e0b 45%, #b45309 88%)',
                          }}
                        >
                          <span className="font-display text-xl font-bold tracking-wider text-amber-50 sm:text-2xl">
                            {initials}
                          </span>
                        </div>
                      </motion.div>

                      {/* Right melting wax half softening & sliding downward */}
                      <motion.div
                        initial={{ x: 0, y: 0, rotate: 0, scaleY: 1, opacity: 1 }}
                        animate={{ x: 18, y: 24, rotate: 16, scaleY: 1.28, scaleX: 0.86, opacity: 0 }}
                        transition={{ duration: 0.76, ease: [0.36, 0, 0.66, 1] }}
                        className="absolute inset-0"
                        style={{
                          clipPath: 'polygon(52% 0, 100% 0, 100% 100%, 54% 100%, 44% 52%)',
                        }}
                      >
                        <div
                          className="flex h-full w-full items-center justify-center rounded-full border border-amber-200/80"
                          style={{
                            background:
                              'radial-gradient(circle at 60% 35%, #fef08a 0%, #f59e0b 45%, #b45309 88%)',
                          }}
                        >
                          <span className="font-display text-xl font-bold tracking-wider text-amber-50 sm:text-2xl">
                            {initials}
                          </span>
                        </div>
                      </motion.div>

                      {/* Glowing molten fissure seam */}
                      <motion.svg
                        viewBox="0 0 100 100"
                        initial={{ opacity: 0, scaleY: 0.3 }}
                        animate={{ opacity: [0, 1, 0.9, 0], scaleY: [0.3, 1.08, 1.15] }}
                        transition={{ duration: 0.56, ease: 'easeOut' }}
                        className="pointer-events-none absolute inset-0 h-full w-full"
                      >
                        <path
                          d="M52 10 L46 38 L55 56 L47 76 L53 92"
                          fill="none"
                          stroke="#fffbeb"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{ filter: 'drop-shadow(0 0 8px #fbbf24)' }}
                        />
                      </motion.svg>

                      {/* Viscous molten golden wax droplets running downward */}
                      {MOLTEN_DRIPS.map((drip, idx) => (
                        <span
                          key={idx}
                          aria-hidden="true"
                          className="animate-molten-drip pointer-events-none absolute top-[58%] block rounded-b-full rounded-t-[40%]"
                          style={
                            {
                              left: drip.left,
                              width: `${drip.width}px`,
                              height: `${drip.height}px`,
                              background:
                                'linear-gradient(180deg, #fef08a 0%, #f59e0b 52%, #b45309 100%)',
                              boxShadow: '0 0 12px rgba(251, 191, 36, 0.8)',
                              '--drip-distance': drip.distance,
                              '--drip-delay': drip.delay,
                              '--drip-duration': drip.duration,
                            } as CSSProperties
                          }
                        />
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Full-envelope 60fps Golden Particle & Ember Burst Canvas */}
            <canvas
              ref={burstCanvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-12 z-50 h-[calc(100%+96px)] w-[calc(100%+96px)]"
            />
          </div>
        </div>

        {/* Primary "Break Wax Seal" CTA */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={handleOpen}
            disabled={stage !== 'sealed'}
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#e5ba62] via-[#f4d78e] to-[#d9a646] px-8 py-3 text-sm font-semibold text-[#111927] shadow-[0_14px_36px_-10px_rgba(235,191,92,0.65)] transition-all duration-200 hover:brightness-105 active:scale-[0.98] disabled:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap"
          >
            {stage === 'melting' ? (
              <Flame className="h-4 w-4 shrink-0 animate-pulse" aria-hidden="true" />
            ) : (
              <MailOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {stage === 'sealed'
                ? t.tapToOpen
                : stage === 'melting'
                  ? t.meltingWaxLabel
                  : t.openingEnvelope}
            </span>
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
