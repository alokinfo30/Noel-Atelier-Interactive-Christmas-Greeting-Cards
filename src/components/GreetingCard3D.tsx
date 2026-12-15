import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import type { CardTemplate } from '../data/cardTemplates';
import { METALLIC_FOILS, type MetallicFoilId } from '../data/metallicFoils';
import type { PlacedSticker, StickerType } from '../data/stickerStamps';
import type {
  PhotoFrameStyle,
  TranslationBundle,
} from '../i18n/translations';
import { CardOrnamentIllustration } from './CardOrnamentIllustration';
import { ScratchRevealBox } from './ScratchRevealBox';
import { StickerArt } from './StickerArt';

interface GreetingCard3DProps {
  template: CardTemplate;
  foilFinish: MetallicFoilId;
  recipientName: string;
  senderName: string;
  message: string;
  couponText: string;
  photoDataUrl: string | null;
  photoFrameStyle: PhotoFrameStyle;
  photoCaption: string;
  largeText: boolean;
  t: TranslationBundle;
  stickers: PlacedSticker[];
  activeStamp: StickerType | null;
  onPlaceSticker: (type: StickerType, x: number, y: number) => void;
  onMoveSticker: (id: string, x: number, y: number) => void;
  onRemoveSticker: (id: string) => void;
}

const AMBIENT_SPARKLES = [
  { top: '10%', left: '12%', size: 5, duration: '2.9s', delay: '0.2s' },
  { top: '16%', right: '14%', size: 6, duration: '3.6s', delay: '0.9s' },
  { top: '42%', left: '9%', size: 4, duration: '3.1s', delay: '1.4s' },
  { top: '46%', right: '10%', size: 5, duration: '2.7s', delay: '0.5s' },
  { bottom: '18%', left: '14%', size: 5, duration: '3.4s', delay: '1.1s' },
  { bottom: '16%', right: '15%', size: 4, duration: '2.8s', delay: '0.3s' },
];

const BOKEH_ORBS = [
  { top: '12%', left: '16%', size: 46, duration: '6.2s', delay: '0s' },
  { top: '24%', right: '12%', size: 58, duration: '7.4s', delay: '1.2s' },
  { bottom: '22%', left: '10%', size: 40, duration: '6.8s', delay: '0.6s' },
  { bottom: '14%', right: '18%', size: 52, duration: '5.9s', delay: '1.8s' },
];

export function GreetingCard3D({
  template,
  foilFinish,
  recipientName,
  senderName,
  message,
  couponText,
  photoDataUrl,
  photoFrameStyle,
  photoCaption,
  largeText,
  t,
  stickers,
  activeStamp,
  onPlaceSticker,
  onMoveSticker,
  onRemoveSticker,
}: GreetingCard3DProps) {
  const [tilt, setTilt] = useState({
    rotateX: 0,
    rotateY: 0,
    glareX: 50,
    glareY: 30,
    active: false,
  });
  const [imageErrorMap, setImageErrorMap] = useState<Record<number, boolean>>({});
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const cardSurfaceRef = useRef<HTMLDivElement | null>(null);
  const draggingStickerRef = useRef<string | null>(null);

  const foil = METALLIC_FOILS[foilFinish];
  const isLight = template.isLightSurface;
  const foilAccentHex = isLight ? foil.accentHexLight : foil.accentHexDark;
  const foilInnerBorder = isLight ? foil.innerBorderLight : foil.innerBorderDark;
  const foilTextGradient = isLight ? foil.textFoilLight : foil.textFoilDark;
  const foilTextShadow = isLight ? foil.textShadowLight : foil.textShadowDark;
  const foilKickerHex = isLight ? foil.kickerHexLight : foil.kickerHexDark;
  const foilDividerGradient = isLight
    ? foil.dividerGradientLight
    : foil.dividerGradientDark;
  // Dynamic metallic foil sheen position responds smoothly to 3D pointer tilt
  const foilBgPosition = `${Math.round(tilt.glareX)}% ${Math.round(tilt.glareY)}%`;

  const displayRecipient = recipientName.trim() || t.defaultRecipient;
  const displaySender = senderName.trim()
    ? `${t.fromPrefix}, ${senderName.trim()}`
    : t.defaultSender;
  const displayMessage = message.trim() || t.defaultWish;

  const nameLength = displayRecipient.length;
  const recipientSizeClass = largeText
    ? nameLength > 18
      ? 'text-4xl sm:text-5xl'
      : 'text-5xl sm:text-[4.25rem]'
    : nameLength > 20
      ? 'text-[2.15rem] sm:text-[2.65rem]'
      : nameLength > 13
        ? 'text-[2.5rem] sm:text-5xl'
        : 'text-[2.85rem] sm:text-[3.55rem]';

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 12;
    const rotateX = (0.5 - py) * 10;

    setTilt({
      rotateX,
      rotateY,
      glareX: px * 100,
      glareY: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 30, active: false });
  };

  const getRelativePercent = (clientX: number, clientY: number) => {
    const surface = cardSurfaceRef.current;
    if (!surface) return { x: 50, y: 50 };
    const rect = surface.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    const y = ((clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    return {
      x: Math.max(8, Math.min(92, x)),
      y: Math.max(8, Math.min(92, y)),
    };
  };

  const handleCardSurfaceClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest('[data-sticker-item="true"], button, canvas')) {
      return;
    }
    setSelectedStickerId(null);
    if (!activeStamp) return;
    const { x, y } = getRelativePercent(event.clientX, event.clientY);
    onPlaceSticker(activeStamp, x, y);
  };

  const handleStickerPointerDown = (
    event: PointerEvent<HTMLDivElement>,
    stickerId: string
  ) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    draggingStickerRef.current = stickerId;
    setSelectedStickerId(stickerId);
  };

  const handleStickerPointerMove = (
    event: PointerEvent<HTMLDivElement>,
    stickerId: string
  ) => {
    if (draggingStickerRef.current !== stickerId) return;
    event.stopPropagation();
    const { x, y } = getRelativePercent(event.clientX, event.clientY);
    onMoveSticker(stickerId, x, y);
  };

  const handleStickerPointerUp = (
    event: PointerEvent<HTMLDivElement>,
    stickerId: string
  ) => {
    if (draggingStickerRef.current !== stickerId) return;
    event.stopPropagation();
    draggingStickerRef.current = null;
  };

  const imageFailed = Boolean(imageErrorMap[template.id]);

  return (
    <div className="card-perspective mx-auto w-full max-w-[470px]">
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="card-preserve-3d relative w-full transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        }}
      >
        {/* Animated outer 3D metallic foil frame */}
        <div
          className="animate-foil-border rounded-[22px] p-[3px] transition-shadow duration-500"
          style={{
            backgroundImage: foil.borderGradient,
            boxShadow: foil.outerGlowShadow,
          }}
        >
          {/* Inner card body: fluid height so Polaroid + Scratch + Large Text never clip */}
          <div
            ref={cardSurfaceRef}
            onClick={handleCardSurfaceClick}
            className={`relative min-h-[560px] w-full overflow-hidden rounded-[19.5px] sm:min-h-[620px] ${
              activeStamp ? 'cursor-crosshair' : ''
            }`}
            style={{ background: template.fallbackGradient }}
          >
            {/* Cross-fading generated artwork backdrop */}
            <AnimatePresence mode="wait">
              <motion.div
                key={template.id}
                initial={{ opacity: 0.25, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.25 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                {!imageFailed && (
                  <img
                    src={template.imageSrc}
                    alt={`${template.name} festive Christmas card artwork`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setImageErrorMap((prev) => ({ ...prev, [template.id]: true }))
                    }
                    className={`h-full w-full object-cover select-none ${template.imageFramingClass}`}
                  />
                )}
                <div className={`absolute inset-0 ${template.scrimClass}`} />
              </motion.div>
            </AnimatePresence>

            {/* Theme-specific ambient animated overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              {template.animationStyle === 'fireplace-hearth' && (
                <div
                  className="animate-hearth-breathe absolute inset-x-0 bottom-0 h-2/5"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 100%, rgba(251, 146, 60, 0.34) 0%, rgba(220, 38, 38, 0.12) 48%, transparent 78%)',
                  }}
                />
              )}

              {template.animationStyle === 'starry-bokeh' &&
                BOKEH_ORBS.map((orb, idx) => (
                  <span
                    key={idx}
                    className="animate-bokeh-drift absolute rounded-full"
                    style={
                      {
                        top: orb.top,
                        bottom: orb.bottom,
                        left: orb.left,
                        right: orb.right,
                        width: `${orb.size}px`,
                        height: `${orb.size}px`,
                        background:
                          'radial-gradient(circle, rgba(254, 240, 138, 0.36) 0%, rgba(245, 158, 11, 0.08) 60%, transparent 100%)',
                        '--drift-duration': orb.duration,
                        '--drift-delay': orb.delay,
                      } as CSSProperties
                    }
                  />
                ))}

              {(template.animationStyle === 'royal-shimmer' ||
                template.animationStyle === 'winter-frost' ||
                template.animationStyle === 'workshop-candy' ||
                template.animationStyle === 'starry-bokeh') &&
                AMBIENT_SPARKLES.map((spark, idx) => (
                  <svg
                    key={idx}
                    viewBox="0 0 16 16"
                    className="animate-star-pulse absolute"
                    style={
                      {
                        top: spark.top,
                        bottom: spark.bottom,
                        left: spark.left,
                        right: spark.right,
                        width: `${spark.size * 2.2}px`,
                        height: `${spark.size * 2.2}px`,
                        '--pulse-duration': spark.duration,
                        '--pulse-delay': spark.delay,
                      } as CSSProperties
                    }
                  >
                    <path
                      d="M8 0 L9.4 6.6 L16 8 L9.4 9.4 L8 16 L6.6 9.4 L0 8 L6.6 6.6 Z"
                      fill={foilAccentHex}
                    />
                  </svg>
                ))}
            </div>

            {/* Interactive 3D metallic specular glare */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: tilt.active ? 0.25 : 0.08,
                background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, ${foil.glareRgba} 0%, rgba(255, 250, 236, 0.14) 36%, transparent 68%)`,
              }}
            />

            {/* Delicate inner metallic foil stationery frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3.5 rounded-[12px] border sm:inset-5"
              style={{ borderColor: foilInnerBorder }}
            >
              <span
                className="absolute -top-px -left-px h-3.5 w-3.5 rounded-tl-[4px] border-t-2 border-l-2"
                style={{ borderColor: foilAccentHex }}
              />
              <span
                className="absolute -top-px -right-px h-3.5 w-3.5 rounded-tr-[4px] border-t-2 border-r-2"
                style={{ borderColor: foilAccentHex }}
              />
              <span
                className="absolute -bottom-px -left-px h-3.5 w-3.5 rounded-bl-[4px] border-b-2 border-l-2"
                style={{ borderColor: foilAccentHex }}
              />
              <span
                className="absolute -bottom-px -right-px h-3.5 w-3.5 rounded-br-[4px] border-b-2 border-r-2"
                style={{ borderColor: foilAccentHex }}
              />
            </div>

            {/* Foreground card content */}
            <div className="card-layer-elevated relative z-10 flex h-full min-h-[560px] flex-col items-center justify-between px-6 py-8 text-center sm:min-h-[620px] sm:px-10 sm:py-10">
              {/* Top Header + Either Uploaded Family Portrait Frame OR Glowing Ornament */}
              <div className="flex flex-col items-center">
                <p
                  className={`font-ui font-medium tracking-[0.22em] uppercase ${
                    largeText ? 'text-xs' : 'text-[11px]'
                  }`}
                  style={{ color: foilKickerHex }}
                >
                  {t.seasonsGreetings}
                </p>

                {photoDataUrl ? (
                  <div className="mt-3.5 mb-1 flex flex-col items-center">
                    {photoFrameStyle === 'polaroid' && (
                      <div className="relative -rotate-2 transition-transform duration-300 hover:rotate-0">
                        <span
                          aria-hidden="true"
                          className="absolute -top-2.5 left-1/2 z-10 h-4 w-12 -translate-x-1/2 rotate-2 rounded-[2px] bg-amber-200/75 shadow-sm"
                        />
                        <div className="w-[144px] rounded-[4px] bg-[#faf7f0] p-2 pb-5 shadow-[0_14px_30px_rgba(0,0,0,0.52)] sm:w-[160px]">
                          <div className="aspect-square w-full overflow-hidden rounded-[2px] bg-slate-200">
                            <img
                              src={photoDataUrl}
                              alt="Uploaded family Christmas portrait"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <p className="font-calligraphy mt-1.5 truncate text-center text-lg leading-none text-[#2c251c]">
                            {photoCaption.trim() || displayRecipient}
                          </p>
                        </div>
                      </div>
                    )}

                    {photoFrameStyle === 'gold-oval' && (
                      <div className="relative flex flex-col items-center">
                        <div
                          className="relative h-[154px] w-[132px] rounded-full p-[3.5px] shadow-[0_16px_36px_rgba(0,0,0,0.58)] sm:h-[168px] sm:w-[144px]"
                          style={{
                            background: foil.portraitBezelGradient,
                          }}
                        >
                          <div className="h-full w-full rounded-full border border-black/45 bg-[#120d08] p-[3px]">
                            <div
                              className="h-full w-full overflow-hidden rounded-full border"
                              style={{ borderColor: foilInnerBorder }}
                            >
                              <img
                                src={photoDataUrl}
                                alt="Uploaded family Christmas portrait"
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          </div>
                        </div>
                        {photoCaption.trim() && (
                          <p
                            className="font-display mt-2 max-w-[180px] truncate text-xs font-medium italic tracking-wide"
                            style={{ color: foilKickerHex }}
                          >
                            {photoCaption.trim()}
                          </p>
                        )}
                      </div>
                    )}

                    {photoFrameStyle === 'arch' && (
                      <div className="relative flex flex-col items-center">
                        <div
                          className="relative h-[156px] w-[138px] rounded-t-full rounded-b-[10px] p-[3px] shadow-[0_16px_36px_rgba(0,0,0,0.56)] sm:h-[170px] sm:w-[150px]"
                          style={{
                            background: foil.portraitBezelGradient,
                          }}
                        >
                          <div className="h-full w-full rounded-t-full rounded-b-[7px] bg-[#0e1522] p-[3px]">
                            <div
                              className="h-full w-full overflow-hidden rounded-t-full rounded-b-[5px] border"
                              style={{ borderColor: foilInnerBorder }}
                            >
                              <img
                                src={photoDataUrl}
                                alt="Uploaded family Christmas portrait"
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          </div>
                        </div>
                        {photoCaption.trim() && (
                          <p
                            className="font-display mt-2 max-w-[180px] truncate text-xs font-medium italic tracking-wide"
                            style={{ color: foilKickerHex }}
                          >
                            {photoCaption.trim()}
                          </p>
                        )}
                      </div>
                    )}

                    {photoFrameStyle === 'foil-square' && (
                      <div className="relative flex flex-col items-center">
                        <div
                          className="relative h-[142px] w-[142px] rounded-[8px] p-[3px] shadow-[0_16px_36px_rgba(0,0,0,0.56)] sm:h-[156px] sm:w-[156px]"
                          style={{
                            background: foil.portraitBezelGradient,
                          }}
                        >
                          <div className="h-full w-full rounded-[5px] bg-[#0d1320] p-[4px]">
                            <div
                              className="h-full w-full overflow-hidden rounded-[2px] border"
                              style={{ borderColor: foilInnerBorder }}
                            >
                              <img
                                src={photoDataUrl}
                                alt="Uploaded family Christmas portrait"
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          </div>
                        </div>
                        {photoCaption.trim() && (
                          <p
                            className="font-display mt-2 max-w-[180px] truncate text-xs font-medium italic tracking-wide"
                            style={{ color: foilKickerHex }}
                          >
                            {photoCaption.trim()}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-2.5 sm:mt-3">
                    <CardOrnamentIllustration styleType={template.animationStyle} />
                  </div>
                )}
              </div>

              {/* Center Greeting + 3D Foil-Stamped Calligraphy Recipient Name + Wish Message + Scratch-Off */}
              <div className="my-3 flex w-full flex-col items-center">
                <h2
                  className={`foil-text-3d font-display font-semibold tracking-[0.06em] ${
                    largeText
                      ? 'text-3xl sm:text-4xl'
                      : 'text-2xl sm:text-[1.75rem]'
                  }`}
                  style={{
                    backgroundImage: foilTextGradient,
                    backgroundPosition: foilBgPosition,
                    filter: `drop-shadow(${foilTextShadow.split(',')[0]})`,
                  }}
                >
                  {t.merryChristmas}
                </h2>

                <div
                  className="mt-1 w-full px-1"
                  aria-live="polite"
                  aria-label={`${t.recipientLabel}: ${displayRecipient}`}
                >
                  <p
                    className={`foil-text-3d font-calligraphy leading-[1.18] break-words ${recipientSizeClass}`}
                    style={{
                      backgroundImage: foilTextGradient,
                      backgroundPosition: foilBgPosition,
                      filter: `drop-shadow(${foilTextShadow.split(',')[0]})`,
                    }}
                  >
                    {displayRecipient}
                  </p>
                </div>

                <div
                  aria-hidden="true"
                  className="my-3 h-px w-28 sm:w-32"
                  style={{ backgroundImage: foilDividerGradient }}
                />

                <p
                  className={`font-display max-w-[32ch] font-medium ${
                    largeText
                      ? 'text-xl leading-[1.6] sm:text-[1.4rem]'
                      : 'text-[15px] leading-[1.58] sm:text-[17px]'
                  } ${template.messageTextClass}`}
                >
                  {displayMessage}
                </p>

                {/* Interactive HTML5 Canvas Scratch-to-Reveal Surprise Blessing */}
                <ScratchRevealBox
                  couponText={couponText}
                  isLightSurface={template.isLightSurface}
                  largeText={largeText}
                  t={t}
                />
              </div>

              {/* Bottom Sender Signature */}
              <div className="mt-2 flex flex-col items-center">
                <span
                  className={`font-ui font-medium tracking-[0.2em] uppercase ${
                    largeText ? 'text-[11px]' : 'text-[10px]'
                  }`}
                  style={{ color: foilKickerHex }}
                >
                  {t.withWarmestWishes}
                </span>
                <p
                  className={`foil-text-3d font-display mt-0.5 font-semibold italic tracking-wide ${
                    largeText ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                  }`}
                  style={{
                    backgroundImage: foilTextGradient,
                    backgroundPosition: foilBgPosition,
                  }}
                >
                  {displaySender}
                </p>
              </div>
            </div>

            {/* Interactive Placed Sticker Stamps Layer */}
            {stickers.length > 0 && (
              <div className="pointer-events-none absolute inset-0 z-20">
                <AnimatePresence>
                  {stickers.map((sticker) => {
                    const isFocused = selectedStickerId === sticker.id;
                    return (
                      <motion.div
                        key={sticker.id}
                        data-sticker-item="true"
                        initial={{ scale: 0.35, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.3, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        onPointerDown={(e) => handleStickerPointerDown(e, sticker.id)}
                        onPointerMove={(e) => handleStickerPointerMove(e, sticker.id)}
                        onPointerUp={(e) => handleStickerPointerUp(e, sticker.id)}
                        onPointerCancel={(e) => handleStickerPointerUp(e, sticker.id)}
                        style={{
                          left: `${sticker.x}%`,
                          top: `${sticker.y}%`,
                          transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
                        }}
                        className="group pointer-events-auto absolute cursor-grab touch-none select-none active:cursor-grabbing"
                      >
                        <div className="relative p-1 drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] transition-transform duration-150 hover:scale-110">
                          <StickerArt
                            type={sticker.type}
                            className="h-10 w-10 sm:h-11 sm:w-11"
                          />
                          <button
                            type="button"
                            aria-label={t.stickerRemoveLabel}
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveSticker(sticker.id);
                              setSelectedStickerId(null);
                            }}
                            className={`absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-white/40 bg-slate-950/90 text-white shadow transition-opacity focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-amber-300 ${
                              isFocused
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
