import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type WheelEvent,
} from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Move,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PhotoFrameStyle, TranslationBundle } from '../i18n/translations';

interface PhotoCropModalProps {
  isOpen: boolean;
  sourceDataUrl: string | null;
  initialFrameStyle: PhotoFrameStyle;
  initialCaption: string;
  t: TranslationBundle;
  onClose: () => void;
  onApply: (result: {
    croppedDataUrl: string;
    frameStyle: PhotoFrameStyle;
    caption: string;
  }) => void;
}

const FRAME_STYLES: PhotoFrameStyle[] = [
  'polaroid',
  'gold-oval',
  'arch',
  'foil-square',
];

const VIEWPORT_SIZE = 280;
const EXPORT_SIZE = 640;

export function PhotoCropModal({
  isOpen,
  sourceDataUrl,
  initialFrameStyle,
  initialCaption,
  t,
  onClose,
  onApply,
}: PhotoCropModalProps) {
  const [frameStyle, setFrameStyle] = useState<PhotoFrameStyle>(initialFrameStyle);
  const [caption, setCaption] = useState(initialCaption);
  const [zoom, setZoom] = useState(1.1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [imageReady, setImageReady] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStartRef = useRef({
    pointerX: 0,
    pointerY: 0,
    offsetX: 0,
    offsetY: 0,
  });

  // Sync incoming initial props whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setFrameStyle(initialFrameStyle);
    setCaption(initialCaption);
    setZoom(1.08);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  }, [isOpen, initialFrameStyle, initialCaption, sourceDataUrl]);

  // Load image into an offscreen HTMLImageElement
  useEffect(() => {
    if (!isOpen || !sourceDataUrl) {
      imgRef.current = null;
      setImageReady(false);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      setImageReady(true);
    };
    img.onerror = () => {
      if (cancelled) return;
      imgRef.current = null;
      setImageReady(false);
    };
    img.src = sourceDataUrl;

    return () => {
      cancelled = true;
    };
  }, [isOpen, sourceDataUrl]);

  // Compute clamped pan bounds so image always covers the crop viewport cleanly
  const clampOffset = useCallback(
    (nextX: number, nextY: number, nextZoom: number, nextRot: number) => {
      const img = imgRef.current;
      if (!img) return { x: 0, y: 0 };

      const isQuarterTurn = Math.abs(nextRot % 180) === 90;
      const effW = isQuarterTurn ? img.naturalHeight : img.naturalWidth;
      const effH = isQuarterTurn ? img.naturalWidth : img.naturalHeight;

      const baseScale = Math.max(VIEWPORT_SIZE / effW, VIEWPORT_SIZE / effH);
      const drawW = effW * baseScale * nextZoom;
      const drawH = effH * baseScale * nextZoom;

      const maxX = Math.max(0, (drawW - VIEWPORT_SIZE) / 2);
      const maxY = Math.max(0, (drawH - VIEWPORT_SIZE) / 2);

      return {
        x: Math.max(-maxX, Math.min(maxX, nextX)),
        y: Math.max(-maxY, Math.min(maxY, nextY)),
      };
    },
    []
  );

  // Re-clamp whenever zoom or rotation changes
  useEffect(() => {
    if (!imageReady) return;
    setOffset((prev) => clampOffset(prev.x, prev.y, zoom, rotation));
  }, [zoom, rotation, imageReady, clampOffset]);

  // Render live interactive preview to canvas
  useEffect(() => {
    if (!isOpen || !imageReady) return;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = VIEWPORT_SIZE * dpr;
    canvas.height = VIEWPORT_SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, VIEWPORT_SIZE, VIEWPORT_SIZE);
    ctx.fillStyle = '#09111f';
    ctx.fillRect(0, 0, VIEWPORT_SIZE, VIEWPORT_SIZE);

    const isQuarterTurn = Math.abs(rotation % 180) === 90;
    const effW = isQuarterTurn ? img.naturalHeight : img.naturalWidth;
    const effH = isQuarterTurn ? img.naturalWidth : img.naturalHeight;
    const baseScale = Math.max(VIEWPORT_SIZE / effW, VIEWPORT_SIZE / effH);
    const totalScale = baseScale * zoom;

    ctx.save();
    ctx.translate(VIEWPORT_SIZE / 2 + offset.x, VIEWPORT_SIZE / 2 + offset.y);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(totalScale, totalScale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();
  }, [isOpen, imageReady, zoom, rotation, offset]);

  // Escape key closes modal cleanly
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setOffset(
      clampOffset(
        dragStartRef.current.offsetX + dx,
        dragStartRef.current.offsetY + dy,
        zoom,
        rotation
      )
    );
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((prev) => Math.max(1, Math.min(3, Number((prev + delta).toFixed(2)))));
  };

  const handleResetCrop = () => {
    setZoom(1.08);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  const handleExport = () => {
    const img = imgRef.current;
    if (!img) return;

    const outCanvas = document.createElement('canvas');
    outCanvas.width = EXPORT_SIZE;
    outCanvas.height = EXPORT_SIZE;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    const ratio = EXPORT_SIZE / VIEWPORT_SIZE;
    const isQuarterTurn = Math.abs(rotation % 180) === 90;
    const effW = isQuarterTurn ? img.naturalHeight : img.naturalWidth;
    const effH = isQuarterTurn ? img.naturalWidth : img.naturalHeight;
    const baseScale = Math.max(EXPORT_SIZE / effW, EXPORT_SIZE / effH);
    const totalScale = baseScale * zoom;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);

    ctx.save();
    ctx.translate(
      EXPORT_SIZE / 2 + offset.x * ratio,
      EXPORT_SIZE / 2 + offset.y * ratio
    );
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(totalScale, totalScale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();

    const croppedDataUrl = outCanvas.toDataURL('image/jpeg', 0.92);
    onApply({
      croppedDataUrl,
      frameStyle,
      caption: caption.trim(),
    });
  };

  return (
    <AnimatePresence>
      {isOpen && sourceDataUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#030812]/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={t.photoModalTitle}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] rounded-2xl border border-amber-200/20 bg-[#0b1628] p-5 text-slate-100 shadow-[0_32px_90px_-16px_rgba(0,0,0,0.9)] sm:p-6"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-amber-50">
                  {t.photoModalTitle}
                </h2>
                <p className="mt-0.5 text-xs text-slate-300/85">
                  {t.photoModalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.cancelLabel}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 text-slate-300 transition-colors hover:bg-white/8 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Interactive Crop Canvas Viewport */}
            <div className="mt-4 flex flex-col items-center">
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleWheel}
                className={`relative h-[280px] w-[280px] overflow-hidden rounded-xl border border-amber-200/35 bg-[#060d19] shadow-[0_18px_40px_rgba(0,0,0,0.6)] touch-none select-none ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <canvas
                  ref={canvasRef}
                  className="h-full w-full"
                  aria-label="Interactive portrait crop area"
                />

                {/* Frame shape dark vignette & gilded outline preview */}
                {frameStyle === 'gold-oval' && (
                  <svg
                    viewBox="0 0 280 280"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <defs>
                      <mask id="ovalCropMask">
                        <rect width="280" height="280" fill="white" />
                        <ellipse cx="140" cy="140" rx="112" ry="126" fill="black" />
                      </mask>
                    </defs>
                    <rect
                      width="280"
                      height="280"
                      fill="rgba(4,10,20,0.62)"
                      mask="url(#ovalCropMask)"
                    />
                    <ellipse
                      cx="140"
                      cy="140"
                      rx="112"
                      ry="126"
                      fill="none"
                      stroke="#f3cf7a"
                      strokeWidth="2.5"
                    />
                  </svg>
                )}

                {frameStyle === 'arch' && (
                  <svg
                    viewBox="0 0 280 280"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <defs>
                      <mask id="archCropMask">
                        <rect width="280" height="280" fill="white" />
                        <path
                          d="M32 260 L32 130 A108 108 0 0 1 248 130 L248 260 Z"
                          fill="black"
                        />
                      </mask>
                    </defs>
                    <rect
                      width="280"
                      height="280"
                      fill="rgba(4,10,20,0.62)"
                      mask="url(#archCropMask)"
                    />
                    <path
                      d="M32 260 L32 130 A108 108 0 0 1 248 130 L248 260 Z"
                      fill="none"
                      stroke="#f3cf7a"
                      strokeWidth="2.5"
                    />
                  </svg>
                )}

                {(frameStyle === 'polaroid' || frameStyle === 'foil-square') && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 rounded-[4px] border-2 border-amber-200/75 shadow-[0_0_0_999px_rgba(4,10,20,0.45)]"
                  />
                )}

                {/* Subtle rule-of-thirds composition guide while dragging */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-150 ${
                    isDragging ? 'opacity-65' : 'opacity-20'
                  }`}
                >
                  <div className="absolute inset-y-0 left-1/3 w-px bg-white/40" />
                  <div className="absolute inset-y-0 left-2/3 w-px bg-white/40" />
                  <div className="absolute inset-x-0 top-1/3 h-px bg-white/40" />
                  <div className="absolute inset-x-0 top-2/3 h-px bg-white/40" />
                </div>
              </div>

              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
                <Move className="h-3.5 w-3.5 text-amber-200/80" aria-hidden="true" />
                <span>{t.dragToPanHint}</span>
              </p>
            </div>

            {/* Zoom + Rotate + Reset Toolbar */}
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#071020] px-3.5 py-2.5">
              <div className="flex flex-1 items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setZoom((prev) => Math.max(1, Number((prev - 0.15).toFixed(2))))
                  }
                  aria-label="Zoom out"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition-colors hover:border-amber-200/40 hover:text-amber-100"
                >
                  <ZoomOut className="h-4 w-4" aria-hidden="true" />
                </button>
                <label htmlFor="portrait-zoom" className="sr-only">
                  {t.zoomLabel}
                </label>
                <input
                  id="portrait-zoom"
                  type="range"
                  min={1}
                  max={3}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer accent-amber-300"
                />
                <button
                  type="button"
                  onClick={() =>
                    setZoom((prev) => Math.min(3, Number((prev + 0.15).toFixed(2))))
                  }
                  aria-label="Zoom in"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition-colors hover:border-amber-200/40 hover:text-amber-100"
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="w-10 text-right font-mono text-xs tabular-nums text-amber-200/90">
                  {Math.round(zoom * 100)}%
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setRotation((prev) => (prev + 90) % 360)}
                  title={t.rotateLabel}
                  aria-label={t.rotateLabel}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/10 px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-200/40 hover:text-amber-100 whitespace-nowrap"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">90°</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetCrop}
                  title={t.resetCrop}
                  aria-label={t.resetCrop}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/10 px-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-amber-200/40 hover:text-amber-100 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Luxury Frame Style Selector */}
            <div className="mt-4">
              <span className="block text-xs font-medium tracking-wide text-amber-100/90">
                {t.frameStyleLabel}
              </span>
              <div
                role="group"
                aria-label={t.frameStyleLabel}
                className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl bg-[#060e1c] p-1 sm:grid-cols-4"
              >
                {FRAME_STYLES.map((styleKey) => {
                  const active = frameStyle === styleKey;
                  return (
                    <button
                      key={styleKey}
                      type="button"
                      onClick={() => setFrameStyle(styleKey)}
                      className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-amber-300 ${
                        active
                          ? 'bg-amber-300/20 text-amber-100 shadow-sm'
                          : 'text-slate-300 hover:bg-white/6 hover:text-white'
                      }`}
                    >
                      {t.frameStyles[styleKey]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Family Portrait Caption */}
            <div className="mt-4">
              <label
                htmlFor="portrait-caption"
                className="block text-xs font-medium tracking-wide text-amber-100/90"
              >
                {t.photoCaptionLabel}
              </label>
              <input
                id="portrait-caption"
                type="text"
                maxLength={36}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder={t.photoCaptionPlaceholder}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#060e1c] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-400/70 focus:border-amber-300/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/40"
              />
            </div>

            {/* Footer Actions */}
            <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-white/15 px-5 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
              >
                {t.cancelLabel}
              </button>
              <button
                type="button"
                onClick={handleExport}
                disabled={!imageReady}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#e5ba62] via-[#f4d78e] to-[#d9a646] px-6 py-2.5 text-xs font-semibold text-[#111927] shadow-[0_10px_28px_-8px_rgba(235,191,92,0.55)] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap"
              >
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.applyPhoto}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
