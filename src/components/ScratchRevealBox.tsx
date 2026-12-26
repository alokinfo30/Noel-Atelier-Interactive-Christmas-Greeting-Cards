import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Gift, RotateCcw } from 'lucide-react';
import { METALLIC_FOILS, type MetallicFoilId } from '../data/metallicFoils';
import type { TranslationBundle } from '../i18n/translations';

interface ScratchRevealBoxProps {
  couponText: string;
  foilFinish: MetallicFoilId;
  isLightSurface: boolean;
  largeText: boolean;
  t: TranslationBundle;
  onScratchMove?: (intensity: number) => void;
  onReveal?: () => void;
}

const SCRATCH_FOIL_STOPS: Record<
  MetallicFoilId,
  {
    stops: [string, string, string, string, string];
    sheen: string;
    grainDark: string;
    ink: string;
    borderDark: string;
    borderLight: string;
    bgRevealedDark: string;
    bgRevealedLight: string;
    accentTextDark: string;
    accentTextLight: string;
  }
> = {
  gold: {
    stops: ['#b5842a', '#f5db8c', '#d5a241', '#fae7ad', '#9c6e1d'],
    sheen: 'rgba(255, 252, 232, 0.24)',
    grainDark: 'rgba(92, 58, 8, 0.16)',
    ink: '#3a2404',
    borderDark: 'rgba(247, 217, 136, 0.48)',
    borderLight: 'rgba(164, 116, 26, 0.45)',
    bgRevealedDark: 'rgba(12, 24, 46, 0.85)',
    bgRevealedLight: 'rgba(255, 250, 235, 0.94)',
    accentTextDark: '#fde68a',
    accentTextLight: '#7b5512',
  },
  'rose-gold': {
    stops: ['#a25b52', '#f8cdc4', '#c97d72', '#ffe9e3', '#8a4841'],
    sheen: 'rgba(255, 241, 238, 0.26)',
    grainDark: 'rgba(84, 34, 30, 0.18)',
    ink: '#3d1915',
    borderDark: 'rgba(244, 194, 184, 0.5)',
    borderLight: 'rgba(154, 83, 74, 0.46)',
    bgRevealedDark: 'rgba(32, 14, 20, 0.86)',
    bgRevealedLight: 'rgba(255, 245, 243, 0.94)',
    accentTextDark: '#fbc9be',
    accentTextLight: '#7f3c35',
  },
  platinum: {
    stops: ['#66768a', '#e6eef7', '#9eb0c4', '#ffffff', '#536275'],
    sheen: 'rgba(255, 255, 255, 0.3)',
    grainDark: 'rgba(30, 41, 59, 0.16)',
    ink: '#1e293b',
    borderDark: 'rgba(220, 234, 248, 0.5)',
    borderLight: 'rgba(84, 98, 117, 0.46)',
    bgRevealedDark: 'rgba(14, 23, 38, 0.86)',
    bgRevealedLight: 'rgba(246, 250, 255, 0.95)',
    accentTextDark: '#e2edf8',
    accentTextLight: '#334155',
  },
};

export function ScratchRevealBox({
  couponText,
  foilFinish,
  isLightSurface,
  largeText,
  t,
  onScratchMove,
  onReveal,
}: ScratchRevealBoxProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const scratchCheckCounterRef = useRef(0);
  const revealedNotifiedRef = useRef(false);

  const [isRevealed, setIsRevealed] = useState(false);

  const palette = SCRATCH_FOIL_STOPS[foilFinish];
  const foilSpec = METALLIC_FOILS[foilFinish];

  const drawFoilLayer = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(Math.round(rect.width), 200);
    const height = Math.max(Math.round(rect.height), 68);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // Metallic brushed foil gradient matching selected 24K Gold / Rose Gold / Platinum Silver
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, palette.stops[0]);
    grad.addColorStop(0.28, palette.stops[1]);
    grad.addColorStop(0.52, palette.stops[2]);
    grad.addColorStop(0.76, palette.stops[3]);
    grad.addColorStop(1, palette.stops[4]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle diagonal brushed foil sheen lines
    ctx.strokeStyle = palette.sheen;
    ctx.lineWidth = 1;
    for (let x = -height; x < width + height; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.stroke();
    }

    // Subtle metallic grain speckles
    for (let i = 0; i < 68; i += 1) {
      const gx = (i * 47.3) % width;
      const gy = (i * 29.7) % height;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.28)' : palette.grainDark;
      ctx.fillRect(gx, gy, 1.8, 1.8);
    }

    // Crisp prompt text stamped onto the foil
    ctx.fillStyle = palette.ink;
    ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`✦  ${t.scratchPrompt}  ✦`, width / 2, height / 2);
  }, [palette, t.scratchPrompt]);

  useEffect(() => {
    if (!isRevealed) {
      drawFoilLayer();
    }
  }, [drawFoilLayer, isRevealed]);

  useEffect(() => {
    const handleResize = () => {
      if (!isRevealed) {
        drawFoilLayer();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawFoilLayer, isRevealed]);

  const checkRevealProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    if (width === 0 || height === 0) return;

    try {
      const imgData = ctx.getImageData(0, 0, width, height).data;
      let transparent = 0;
      let sampled = 0;
      const stride = 24;
      for (let i = 3; i < imgData.length; i += stride * 4) {
        sampled += 1;
        if (imgData[i] < 128) transparent += 1;
      }
      if (sampled > 0 && transparent / sampled >= 0.42) {
        setIsRevealed(true);
        if (!revealedNotifiedRef.current) {
          revealedNotifiedRef.current = true;
          onReveal?.();
        }
      }
    } catch {
      // Ignore rare canvas readback errors
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 30;

    if (lastPointRef.current) {
      const dx = x - lastPointRef.current.x;
      const dy = y - lastPointRef.current.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1.5) {
        onScratchMove?.(Math.min(1, dist / 24));
      }
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
      onScratchMove?.(0.45);
    }

    lastPointRef.current = { x, y };
    scratchCheckCounterRef.current += 1;
    if (scratchCheckCounterRef.current % 6 === 0) {
      checkRevealProgress();
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    isDrawingRef.current = true;
    lastPointRef.current = null;
    e.currentTarget.setPointerCapture(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    e.stopPropagation();
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerEnd = (e: PointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    isDrawingRef.current = false;
    lastPointRef.current = null;
    checkRevealProgress();
  };

  const handleReset = () => {
    revealedNotifiedRef.current = false;
    setIsRevealed(false);
    window.setTimeout(drawFoilLayer, 30);
  };

  const displayCoupon = couponText.trim() || t.defaultCoupon;

  return (
    <div className="mt-4 w-full max-w-[320px] sm:max-w-[340px]">
      <div className="mb-1.5 flex items-center justify-between px-0.5">
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase ${
            isLightSurface ? 'opacity-90' : 'opacity-95'
          }`}
          style={{
            color: isLightSurface ? palette.accentTextLight : palette.accentTextDark,
          }}
        >
          <Gift className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{isRevealed ? t.scratchRevealedBadge : t.scratchTitle}</span>
        </span>

        {isRevealed && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-100 opacity-80 focus-visible:outline-2 focus-visible:outline-amber-300"
            style={{
              color: isLightSurface ? palette.accentTextLight : palette.accentTextDark,
            }}
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>{t.scratchRefoil}</span>
          </button>
        )}
      </div>

      <div
        ref={containerRef}
        className="relative min-h-[68px] w-full overflow-hidden rounded-xl border shadow-inner"
        style={{
          borderColor: isLightSurface ? palette.borderLight : palette.borderDark,
          backgroundColor: isLightSurface
            ? palette.bgRevealedLight
            : palette.bgRevealedDark,
          boxShadow: isRevealed ? foilSpec.outerGlowShadow.split(',')[1] : undefined,
        }}
      >
        {/* Hidden blessing underneath the metallic foil */}
        <div className="flex min-h-[68px] items-center justify-center px-4 py-3 text-center">
          <p
            className={`font-display font-semibold leading-snug ${
              largeText ? 'text-lg' : 'text-[15px]'
            }`}
            style={{
              color: isLightSurface ? palette.accentTextLight : palette.accentTextDark,
            }}
          >
            {displayCoupon}
          </p>
        </div>

        {/* Foil-matched HTML5 Canvas scratch layer */}
        {!isRevealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            aria-label={`${t.scratchTitle}: ${t.scratchPrompt}`}
            className="absolute inset-0 h-full w-full cursor-pointer touch-none select-none"
          />
        )}
      </div>
    </div>
  );
}
