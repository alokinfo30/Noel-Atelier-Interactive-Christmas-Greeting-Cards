import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Gift, RotateCcw } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';

interface ScratchRevealBoxProps {
  couponText: string;
  isLightSurface: boolean;
  largeText: boolean;
  t: TranslationBundle;
}

export function ScratchRevealBox({
  couponText,
  isLightSurface,
  largeText,
  t,
}: ScratchRevealBoxProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const scratchCheckCounterRef = useRef(0);

  const [isRevealed, setIsRevealed] = useState(false);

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

    // Metallic brushed gold foil gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#b5842a');
    grad.addColorStop(0.28, '#f5db8c');
    grad.addColorStop(0.52, '#d5a241');
    grad.addColorStop(0.76, '#fae7ad');
    grad.addColorStop(1, '#9c6e1d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle diagonal brushed foil sheen lines
    ctx.strokeStyle = 'rgba(255, 252, 232, 0.22)';
    ctx.lineWidth = 1;
    for (let x = -height; x < width + height; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.stroke();
    }

    // Subtle gold grain speckles
    for (let i = 0; i < 65; i += 1) {
      const gx = (i * 47.3) % width;
      const gy = (i * 29.7) % height;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(92,58,8,0.16)';
      ctx.fillRect(gx, gy, 1.8, 1.8);
    }

    // Crisp prompt text stamped onto the foil
    ctx.fillStyle = '#3a2404';
    ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`✦  ${t.scratchPrompt}  ✦`, width / 2, height / 2);
  }, [t.scratchPrompt]);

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
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const { width, height } = canvas;
    if (width === 0 || height === 0) return;

    const pixels = ctx.getImageData(0, 0, width, height).data;
    let transparentCount = 0;
    const stride = 16; // sample every 4th pixel (4 channels * 4)
    let totalSampled = 0;

    for (let i = 3; i < pixels.length; i += stride) {
      totalSampled += 1;
      if (pixels[i] < 40) {
        transparentCount += 1;
      }
    }

    if (totalSampled > 0 && transparentCount / totalSampled >= 0.42) {
      setIsRevealed(true);
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 28;

    if (lastPointRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    lastPointRef.current = { x, y };
    scratchCheckCounterRef.current += 1;
    if (scratchCheckCounterRef.current % 7 === 0) {
      checkRevealProgress();
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = null;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    if (!isDrawingRef.current) return;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: PointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    checkRevealProgress();
  };

  const handleReseal = () => {
    setIsRevealed(false);
  };

  const displayCoupon = couponText.trim() || t.defaultCoupon;

  return (
    <div
      onPointerMove={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      className="mt-4 w-full max-w-[300px]"
    >
      <div className="mb-1.5 flex items-center justify-between gap-2 px-0.5">
        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] uppercase ${
            isLightSurface ? 'text-[#28543d]' : 'text-amber-200/85'
          }`}
        >
          <Gift className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{isRevealed ? t.scratchRevealedBadge : t.scratchTitle}</span>
        </span>

        {isRevealed ? (
          <button
            type="button"
            onClick={handleReseal}
            className={`inline-flex items-center gap-1 text-[11px] font-medium underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-amber-300 ${
              isLightSurface ? 'text-[#28543d]/80' : 'text-amber-200/75'
            }`}
          >
            <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
            <span>{t.scratchRefoil}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsRevealed(true)}
            className={`text-[11px] font-medium underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-amber-300 ${
              isLightSurface ? 'text-[#28543d]/80' : 'text-amber-200/80'
            }`}
          >
            {t.scratchRevealBtn}
          </button>
        )}
      </div>

      <div
        ref={containerRef}
        className={`relative min-h-[68px] w-full overflow-hidden rounded-xl border px-3.5 py-2.5 transition-colors duration-300 ${
          isLightSurface
            ? 'border-[#1f4d36]/30 bg-[#fbf8f0]/95 text-[#173d2b]'
            : 'border-amber-200/35 bg-[#071122]/85 text-amber-100'
        }`}
      >
        {/* Underlying hidden blessing / gift coupon */}
        <div className="flex min-h-[46px] items-center justify-center text-center">
          <p
            className={`font-display font-semibold leading-snug ${
              largeText ? 'text-base sm:text-lg' : 'text-sm sm:text-[15px]'
            }`}
          >
            {displayCoupon}
          </p>
        </div>

        {/* Interactive HTML5 Canvas Gold Foil Scratch Overlay */}
        {!isRevealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            aria-label={t.scratchPrompt}
            className="absolute inset-0 h-full w-full cursor-grab touch-none active:cursor-grabbing"
          />
        )}
      </div>
    </div>
  );
}
