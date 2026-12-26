import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Pause, Play, Volume2, X } from 'lucide-react';
import type { CardTemplate } from '../data/cardTemplates';
import { FONT_PAIRINGS, type FontPairingId } from '../data/fontPairings';
import { METALLIC_FOILS, type MetallicFoilId } from '../data/metallicFoils';
import type { OccasionSpec } from '../data/occasions';
import type { LocalizedOccasionText } from '../data/occasionTranslations';
import type { PlacedSticker, StickerType } from '../data/stickerStamps';
import type {
  PhotoFrameStyle,
  TranslationBundle,
} from '../i18n/translations';
import { CardOrnamentIllustration } from './CardOrnamentIllustration';
import { MusicJukebox } from './MusicJukebox';
import { ScratchRevealBox } from './ScratchRevealBox';
import { StickerArt } from './StickerArt';

interface GreetingCard3DProps {
  template: CardTemplate;
  foilFinish: MetallicFoilId;
  fontPairing: FontPairingId;
  occasion: OccasionSpec;
  localizedOccasion?: LocalizedOccasionText;
  isBookOpen: boolean;
  recipientName: string;
  senderName: string;
  message: string;
  couponText: string;
  photoDataUrl: string | null;
  photoFrameStyle: PhotoFrameStyle;
  photoCaption: string;
  voiceNoteDataUrl?: string | null;
  largeText: boolean;
  t: TranslationBundle;
  stickers: PlacedSticker[];
  activeStamp: StickerType | null;
  onToggleBook: () => void;
  onScratchTick: (intensity: number) => void;
  onScratchReveal: () => void;
  onPlaceSticker: (type: StickerType, x: number, y: number) => void;
  onMoveSticker: (id: string, x: number, y: number) => void;
  onRemoveSticker: (id: string) => void;
  onStickerPickup?: () => void;
  onStickerDrop?: () => void;
  onVoicePlaybackChange?: (playing: boolean) => void;
  isMusicPlaying: boolean;
  songId: number;
  musicVolume: number;
  customMusicTitle?: string | null;
  onToggleMusic: () => void;
  onNextSong: () => void;
  onSelectSong: (id: number) => void;
  onMusicVolumeChange: (vol: number) => void;
  onUploadMusic?: () => void;
  onClearCustomMusic?: () => void;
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
  fontPairing,
  occasion,
  localizedOccasion,
  isBookOpen,
  recipientName,
  senderName,
  message,
  couponText,
  photoDataUrl,
  photoFrameStyle,
  photoCaption,
  voiceNoteDataUrl,
  largeText,
  t,
  stickers,
  activeStamp,
  onToggleBook,
  onScratchTick,
  onScratchReveal,
  onPlaceSticker,
  onMoveSticker,
  onRemoveSticker,
  onStickerPickup,
  onStickerDrop,
  onVoicePlaybackChange,
  isMusicPlaying,
  songId,
  musicVolume,
  customMusicTitle = null,
  onToggleMusic,
  onNextSong,
  onSelectSong,
  onMusicVolumeChange,
  onUploadMusic,
  onClearCustomMusic,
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
  const [draggingStickerId, setDraggingStickerId] = useState<string | null>(null);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);
  const cardSurfaceRef = useRef<HTMLDivElement | null>(null);
  const draggingStickerRef = useRef<string | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (voiceAudioRef.current) {
        voiceAudioRef.current.pause();
        voiceAudioRef.current = null;
      }
      onVoicePlaybackChange?.(false);
    };
  }, [voiceNoteDataUrl, onVoicePlaybackChange]);

  const handleToggleVoiceNote = async (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!voiceNoteDataUrl) return;
    if (isVoicePlaying && voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      setIsVoicePlaying(false);
      onVoicePlaybackChange?.(false);
      return;
    }
    try {
      if (!voiceAudioRef.current || voiceAudioRef.current.src !== voiceNoteDataUrl) {
        const audio = new Audio(voiceNoteDataUrl);
        audio.onended = () => {
          setIsVoicePlaying(false);
          onVoicePlaybackChange?.(false);
        };
        audio.onerror = () => {
          setIsVoicePlaying(false);
          onVoicePlaybackChange?.(false);
        };
        voiceAudioRef.current = audio;
      }
      await voiceAudioRef.current.play();
      setIsVoicePlaying(true);
      onVoicePlaybackChange?.(true);
    } catch {
      setIsVoicePlaying(false);
      onVoicePlaybackChange?.(false);
    }
  };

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

  const fontSpec = FONT_PAIRINGS[fontPairing];
  const displayRecipient = recipientName.trim() || t.defaultRecipient;
  const displaySender = senderName.trim()
    ? `${t.fromPrefix}, ${senderName.trim()}`
    : t.defaultSender;
  const defaultWishText =
    occasion.id === 'christmas'
      ? t.defaultWish
      : localizedOccasion?.defaultWish || occasion.defaultWish;
  const defaultCouponText =
    occasion.id === 'christmas'
      ? t.defaultCoupon
      : localizedOccasion?.defaultCoupon || occasion.defaultCoupon;
  const displayMessage = message.trim() || defaultWishText;
  const activeKicker =
    occasion.id === 'christmas'
      ? t.seasonsGreetings
      : localizedOccasion?.kicker || occasion.kicker;
  const activeHeadline =
    occasion.id === 'christmas'
      ? t.merryChristmas
      : localizedOccasion?.headline || occasion.headline;
  const activeShortLabel =
    occasion.id === 'christmas'
      ? occasion.shortLabel
      : localizedOccasion?.shortLabel || occasion.shortLabel;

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
    if (target.closest('[data-sticker-item="true"], [data-music-player="true"], button, canvas, input')) {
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
    setDraggingStickerId(stickerId);
    setSelectedStickerId(stickerId);
    onStickerPickup?.();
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
    setDraggingStickerId(null);
    onStickerDrop?.();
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
                  {activeKicker}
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
                  className={`foil-text-3d ${fontSpec.headingClass} ${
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
                  {activeHeadline}
                </h2>

                <div
                  className="mt-1 w-full px-1"
                  aria-live="polite"
                  aria-label={`${t.recipientLabel}: ${displayRecipient}`}
                >
                  <p
                    className={`foil-text-3d break-words ${fontSpec.recipientClass} ${recipientSizeClass}`}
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
                  className={`max-w-[32ch] ${fontSpec.messageClass} ${
                    largeText
                      ? 'text-xl leading-[1.6] sm:text-[1.4rem]'
                      : 'text-[15px] leading-[1.58] sm:text-[17px]'
                  } ${template.messageTextClass}`}
                >
                  {displayMessage}
                </p>

                {/* Interactive HTML5 Canvas Foil-Matched Scratch-to-Reveal Surprise Blessing */}
                <ScratchRevealBox
                  couponText={couponText}
                  foilFinish={foilFinish}
                  isLightSurface={template.isLightSurface}
                  largeText={largeText}
                  t={t}
                  onScratchMove={onScratchTick}
                  onReveal={onScratchReveal}
                />

                {/* Optional Personal Voice Greeting Playback Button */}
                {voiceNoteDataUrl && (
                  <button
                    type="button"
                    onClick={(e) => void handleToggleVoiceNote(e)}
                    aria-label={isVoicePlaying ? 'Pause voice greeting' : 'Play voice greeting'}
                    className={`mt-3 inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-amber-300 ${
                      isLight
                        ? 'border-[#8f6722]/45 bg-[#efe4cb]/90 text-[#4c3309] hover:bg-[#e7d8b5]'
                        : 'border-amber-200/45 bg-[#09162d]/85 text-amber-100 hover:bg-amber-300/20'
                    }`}
                  >
                    {isVoicePlaying ? (
                      <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                    )}
                    <Volume2 className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
                    <span>{isVoicePlaying ? 'Playing Voice Note' : 'Listen to Voice Note'}</span>
                  </button>
                )}
                {/* Embedded Card Music Player Bar */}
                <div className="mt-3.5 flex w-full justify-center">
                  <MusicJukebox
                    embedded
                    isLightSurface={isLight}
                    isPlaying={isMusicPlaying}
                    songId={songId}
                    volume={musicVolume}
                    customTrackTitle={customMusicTitle}
                    t={t}
                    onTogglePlay={onToggleMusic}
                    onNextSong={onNextSong}
                    onSelectSong={onSelectSong}
                    onVolumeChange={onMusicVolumeChange}
                    onUploadMusic={onUploadMusic}
                    onClearCustomMusic={onClearCustomMusic}
                  />
                </div>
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
                    const isDragging = draggingStickerId === sticker.id;
                    return (
                      <motion.div
                        key={sticker.id}
                        data-sticker-item="true"
                        initial={{ scale: 0.25, opacity: 0, y: -22, rotate: sticker.rotation - 14 }}
                        animate={{
                          scale: isDragging ? 1.24 : 1,
                          opacity: 1,
                          y: isDragging ? -6 : 0,
                          rotate: isDragging ? sticker.rotation + 4 : sticker.rotation,
                        }}
                        exit={{ scale: 0.2, opacity: 0, rotate: sticker.rotation + 12 }}
                        transition={{
                          type: 'spring',
                          stiffness: isDragging ? 620 : 460,
                          damping: isDragging ? 24 : 17,
                          mass: 0.72,
                        }}
                        onPointerDown={(e) => handleStickerPointerDown(e, sticker.id)}
                        onPointerMove={(e) => handleStickerPointerMove(e, sticker.id)}
                        onPointerUp={(e) => handleStickerPointerUp(e, sticker.id)}
                        onPointerCancel={(e) => handleStickerPointerUp(e, sticker.id)}
                        style={{
                          left: `${sticker.x}%`,
                          top: `${sticker.y}%`,
                          translate: '-50% -50%',
                        }}
                        className="group pointer-events-auto absolute cursor-grab touch-none select-none active:cursor-grabbing"
                      >
                        <div
                          className={`relative p-1 transition-all duration-150 ${
                            isDragging
                              ? 'drop-shadow-[0_14px_20px_rgba(0,0,0,0.62)]'
                              : 'drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] hover:scale-110'
                          }`}
                        >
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

            {/* 3D Book-Fold Cotton-Rag Interior Overlay (slides & unfolds from the left spine) */}
            <AnimatePresence>
              {isBookOpen && (
                <motion.div
                  initial={{ rotateY: -92, opacity: 0.25 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: -92, opacity: 0 }}
                  transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'left center',
                    background:
                      'linear-gradient(90deg, #e7dec9 0%, #f7f1e2 6%, #fbf7ec 48%, #ede4cf 50%, #fbf7ec 52%, #f7f1e2 94%, #e7dec9 100%)',
                  }}
                  className="absolute inset-0 z-30 flex flex-col justify-between overflow-y-auto rounded-[19.5px] p-6 text-[#2a2218] shadow-[inset_0_0_40px_rgba(92,70,32,0.18)] sm:p-9"
                >
                  {/* Vertical book spine shadow crease */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-4 left-1/2 hidden w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#a8946e]/40 to-transparent sm:block"
                  />

                  <div className="flex items-center justify-between border-b border-[#b9a37c]/35 pb-3">
                    <span className="font-ui text-[10px] font-semibold tracking-[0.22em] text-[#7c5a22] uppercase">
                      Inside Keepsake · {activeShortLabel}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBook();
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#a88d5c]/45 bg-[#efe7d4] px-2.5 text-[11px] font-semibold text-[#5a3f15] transition-colors hover:bg-[#e5d9be] focus-visible:outline-2 focus-visible:outline-amber-500"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Close Cover</span>
                    </button>
                  </div>

                  <div className="my-auto grid grid-cols-1 items-center gap-6 py-5 text-center sm:grid-cols-2 sm:gap-7">
                    {/* Left Inside Page: Framed Keepsake Emblem */}
                    <div className="flex flex-col items-center justify-center">
                      {photoDataUrl ? (
                        <div className="w-[150px] rounded-[4px] border border-[#c8b693] bg-white p-2 pb-5 shadow-md">
                          <img
                            src={photoDataUrl}
                            alt="Inside keepsake portrait"
                            referrerPolicy="no-referrer"
                            className="aspect-square w-full rounded-[2px] object-cover"
                          />
                          <p className="font-calligraphy mt-2 truncate text-lg text-[#2c2218]">
                            {photoCaption.trim() || displayRecipient}
                          </p>
                        </div>
                      ) : (
                        <div
                          className="flex h-28 w-28 items-center justify-center rounded-full border-2 shadow-inner"
                          style={{
                            borderColor: foil.accentHexLight,
                            background: foil.swatchGradient,
                          }}
                        >
                          <span className="font-calligraphy text-4xl text-[#2a1f0b]">
                            {(recipientName.trim()[0] || activeShortLabel[0]).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <p className="font-display mt-3 text-xs font-semibold tracking-[0.18em] text-[#7b5512] uppercase">
                        {activeKicker}
                      </p>
                      <p className="mt-1 max-w-[20ch] text-[11px] italic text-[#6d5c44]">
                        Sealed in {foil.defaultName} foil &amp; crafted to keep.
                      </p>
                    </div>

                    {/* Right Inside Page: Personal Letter + Signature */}
                    <div className="flex flex-col items-center justify-center text-center">
                      <p className="font-calligraphy text-3xl leading-tight text-[#6e4a0c] sm:text-4xl">
                        Dear {displayRecipient},
                      </p>
                      <div className="my-2.5 h-px w-16 bg-[#b99b63]/55" />
                      <p
                        className={`max-w-[26ch] text-[#2c251c] ${fontSpec.messageClass} ${
                          largeText ? 'text-lg leading-relaxed' : 'text-[15px] leading-relaxed'
                        }`}
                      >
                        {displayMessage}
                      </p>
                      <div className="mt-4 w-full max-w-[220px] rounded-xl border border-dashed border-[#a6833e]/55 bg-[#f2ead6]/80 px-3 py-2">
                        <p className="text-[10px] font-semibold tracking-wider text-[#7c5a22] uppercase">
                          Enclosed Blessing
                        </p>
                        <p className="font-display mt-0.5 text-sm font-semibold italic text-[#3a280a]">
                          {couponText.trim() || defaultCouponText}
                        </p>
                      </div>
                      <p className="font-display mt-4 text-base font-semibold italic text-[#6e4a0c]">
                        {displaySender}
                      </p>
                    </div>
                  </div>

                  <p className="border-t border-[#b9a37c]/30 pt-2.5 text-center text-[10px] tracking-[0.2em] text-[#8a7554] uppercase">
                    {activeHeadline} · Atelier Greetings Edition
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
