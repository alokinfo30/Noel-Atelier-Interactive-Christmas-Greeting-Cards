import { useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  BookmarkCheck,
  Camera,
  Check,
  Crop,
  Gift,
  Loader2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { CHRISTMAS_SONGS } from '../utils/christmasJukebox';
import type { CardTemplate } from '../data/cardTemplates';
import { FONT_PAIRING_LIST, type FontPairingId } from '../data/fontPairings';
import {
  METALLIC_FOIL_LIST,
  type MetallicFoilId,
} from '../data/metallicFoils';
import type {
  LanguageCode,
  PhotoFrameStyle,
  RelationshipKey,
  TranslationBundle,
  WishStyleKey,
} from '../i18n/translations';
import {
  generateOccasionWish,
  type OccasionSpec,
} from '../data/occasions';
import { generateChristmasWish } from '../utils/wishGenerator';
import { PhotoCropModal } from './PhotoCropModal';
import { VoiceNoteRecorder } from './VoiceNoteRecorder';

interface CustomizationPanelProps {
  recipientName: string;
  senderName: string;
  message: string;
  couponText: string;
  photoDataUrl: string | null;
  photoFrameStyle: PhotoFrameStyle;
  photoCaption: string;
  voiceNoteDataUrl: string | null;
  foilFinish: MetallicFoilId;
  fontPairing: FontPairingId;
  occasion: OccasionSpec;
  selectedTemplate: CardTemplate;
  language: LanguageCode;
  largeText: boolean;
  t: TranslationBundle;
  shareUrl: string;
  isShortening: boolean;
  copied: boolean;
  onRecipientChange: (value: string) => void;
  onSenderChange: (value: string) => void;
  onMessageChange: (value: string) => void;
  onCouponChange: (value: string) => void;
  onPhotoChange: (dataUrl: string | null) => void;
  onPhotoFrameStyleChange: (style: PhotoFrameStyle) => void;
  onPhotoCaptionChange: (caption: string) => void;
  onVoiceNoteChange: (dataUrl: string | null) => void;
  onVoicePlaybackChange?: (playing: boolean) => void;
  onFoilFinishChange: (foil: MetallicFoilId) => void;
  onFontPairingChange: (font: FontPairingId) => void;
  onShare: () => void;
  onSaveCard: () => void;
  isCurrentCardSaved: boolean;
  isSavingCard: boolean;
  songId: number;
  isMusicPlaying: boolean;
  customMusicTitle: string | null;
  customMusicError: string | null;
  onSelectSong: (id: number) => void;
  onToggleMusic: () => void;
  onUploadMusic: () => void;
  onClearCustomMusic: () => void;
  onReset: () => void;
}

const RELATIONSHIP_OPTIONS: RelationshipKey[] = [
  'parents',
  'bestFriend',
  'partner',
  'colleague',
  'kids',
  'general',
];

const STYLE_OPTIONS: WishStyleKey[] = [
  'heartfelt',
  'funny',
  'poetic',
  'formal',
];

const FRAME_OPTIONS: PhotoFrameStyle[] = [
  'polaroid',
  'gold-oval',
  'arch',
  'foil-square',
];

export function CustomizationPanel({
  recipientName,
  senderName,
  message,
  couponText,
  photoDataUrl,
  photoFrameStyle,
  photoCaption,
  voiceNoteDataUrl,
  foilFinish,
  fontPairing,
  occasion,
  selectedTemplate,
  language,
  largeText,
  t,
  shareUrl,
  isShortening,
  copied,
  onRecipientChange,
  onSenderChange,
  onMessageChange,
  onCouponChange,
  onPhotoChange,
  onPhotoFrameStyleChange,
  onPhotoCaptionChange,
  onVoiceNoteChange,
  onVoicePlaybackChange,
  onFoilFinishChange,
  onFontPairingChange,
  onShare,
  onSaveCard,
  isCurrentCardSaved,
  isSavingCard,
  songId,
  isMusicPlaying,
  customMusicTitle,
  customMusicError,
  onSelectSong,
  onToggleMusic,
  onUploadMusic,
  onClearCustomMusic,
  onReset,
}: CustomizationPanelProps) {
  const maxMessageChars = 260;
  const maxCouponChars = 90;

  const [relationship, setRelationship] = useState<RelationshipKey>('bestFriend');
  const [style, setStyle] = useState<WishStyleKey>('heartfelt');
  const [justGenerated, setJustGenerated] = useState(false);

  // Local portrait raw source + cropper modal state
  const [rawPhotoSource, setRawPhotoSource] = useState<string | null>(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  // Instant 100% client-side combinatorial wish generation tailored to the selected festival
  const handleGenerateWish = () => {
    const freshWish =
      occasion.id === 'christmas'
        ? generateChristmasWish({
            language,
            relationship,
            tone: style,
            recipientName: recipientName.trim(),
            previousWish: message,
          })
        : generateOccasionWish({
            occasionId: occasion.id,
            relationship,
            tone: style,
            recipientName: recipientName.trim(),
            previousWish: message,
          });

    onMessageChange(freshWish.slice(0, maxMessageChars));

    setJustGenerated(true);
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setJustGenerated(false);
    }, 360);
  };

  const handlePhotoFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawPhotoSource(reader.result);
        setCropModalOpen(true);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleOpenCropper = () => {
    if (rawPhotoSource || photoDataUrl) {
      if (!rawPhotoSource && photoDataUrl) {
        setRawPhotoSource(photoDataUrl);
      }
      setCropModalOpen(true);
    }
  };

  const handleRemovePhoto = () => {
    setRawPhotoSource(null);
    onPhotoChange(null);
    onPhotoCaptionChange('');
  };

  const labelTextClass = largeText
    ? 'text-sm font-medium tracking-wide text-amber-100/95'
    : 'text-xs font-medium tracking-wide text-amber-100/90';

  const inputTextClass = largeText ? 'text-base' : 'text-sm';

  return (
    <>
      <PhotoCropModal
        isOpen={cropModalOpen}
        sourceDataUrl={rawPhotoSource}
        initialFrameStyle={photoFrameStyle}
        initialCaption={photoCaption}
        t={t}
        onClose={() => setCropModalOpen(false)}
        onApply={({ croppedDataUrl, frameStyle, caption }) => {
          onPhotoChange(croppedDataUrl);
          onPhotoFrameStyleChange(frameStyle);
          onPhotoCaptionChange(caption);
          setCropModalOpen(false);
        }}
      />

      <section
        id="customize"
        aria-label={t.personalizeHeading}
        className="w-full rounded-2xl border border-amber-200/15 bg-[#0a1526]/82 p-5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-7"
      >
        <div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-4">
          <div className="min-w-0">
            <h1
              className={`font-display font-semibold tracking-tight text-amber-50 ${
                largeText ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {t.personalizeHeading}
            </h1>
            <p className="mt-1 truncate text-xs text-slate-300/85 sm:text-sm">
              {selectedTemplate.name}
              <span aria-hidden="true" className="mx-2 text-amber-200/45">
                ·
              </span>
              <span>{t.livePreview}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setRawPhotoSource(null);
              onReset();
            }}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 transition-colors duration-150 hover:bg-white/8 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.reset}</span>
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Recipient & Sender Inputs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="recipient-name" className={`block ${labelTextClass}`}>
                {t.recipientLabel}
              </label>
              <input
                id="recipient-name"
                type="text"
                maxLength={32}
                value={recipientName}
                onChange={(e) => onRecipientChange(e.target.value)}
                placeholder={t.recipientPlaceholder}
                className={`mt-1.5 min-h-[46px] w-full rounded-xl border border-white/15 bg-[#060e1c]/80 px-3.5 py-2.5 text-slate-100 placeholder:text-slate-400/75 transition-colors hover:border-amber-200/35 focus:border-amber-300/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/40 ${inputTextClass}`}
              />
            </div>

            <div>
              <label htmlFor="sender-name" className={`block ${labelTextClass}`}>
                {t.senderLabel}
              </label>
              <input
                id="sender-name"
                type="text"
                maxLength={32}
                value={senderName}
                onChange={(e) => onSenderChange(e.target.value)}
                placeholder={t.senderPlaceholder}
                className={`mt-1.5 min-h-[46px] w-full rounded-xl border border-white/15 bg-[#060e1c]/80 px-3.5 py-2.5 text-slate-100 placeholder:text-slate-400/75 transition-colors hover:border-amber-200/35 focus:border-amber-300/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/40 ${inputTextClass}`}
              />
            </div>
          </div>

          {/* 3D Metallic Foil Finish Selector (24K Gold / Rose Gold / Platinum Silver) */}
          <div>
            <span className={`block ${labelTextClass}`}>
              {t.foilFinishLabel}
            </span>
            <div
              role="group"
              aria-label={t.foilFinishLabel}
              className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-[#060e1c]/80 p-1.5"
            >
              {METALLIC_FOIL_LIST.map((item) => {
                const isActive = foilFinish === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onFoilFinishChange(item.id)}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-2 py-2 text-xs font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap ${
                      isActive
                        ? 'border-amber-200/60 bg-white/10 text-white shadow-sm'
                        : 'border-transparent text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 rounded-full border border-white/40 shadow-inner"
                      style={{ backgroundImage: item.swatchGradient }}
                    />
                    <span className="truncate">{t.foilFinishes[item.id]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Typography / Font Pairing Selector */}
          <div>
            <span className={`block ${labelTextClass}`}>
              Typography Style
            </span>
            <div
              role="group"
              aria-label="Typography style"
              className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-[#060e1c]/80 p-1.5"
            >
              {FONT_PAIRING_LIST.map((pair) => {
                const isActive = fontPairing === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onFontPairingChange(pair.id)}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-2 py-2 text-xs font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap ${
                      isActive
                        ? 'border-amber-200/60 bg-white/10 text-amber-50 shadow-sm'
                        : 'border-transparent text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`text-sm leading-none ${
                        pair.id === 'calligraphy'
                          ? 'font-calligraphy text-lg'
                          : pair.id === 'royal-serif'
                            ? 'font-display italic font-semibold'
                            : 'font-ui font-bold tracking-tight'
                      }`}
                    >
                      {pair.previewText}
                    </span>
                    <span className="truncate">{pair.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 100% Offline Smart Combinatorial Wish Composer */}
          <div className="rounded-xl border border-amber-300/20 bg-[#071122]/85 p-3.5 sm:p-4">
            <div className="flex items-center gap-2 text-amber-200">
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className={labelTextClass}>{t.aiHelperTitle}</span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="wish-relationship"
                  className="block text-[11px] font-medium text-slate-300/85"
                >
                  {t.relationshipLabel}
                </label>
                <select
                  id="wish-relationship"
                  value={relationship}
                  onChange={(e) =>
                    setRelationship(e.target.value as RelationshipKey)
                  }
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0a172c] px-3 py-2 text-xs font-medium text-slate-100 focus:border-amber-300/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/40"
                >
                  {RELATIONSHIP_OPTIONS.map((key) => (
                    <option key={key} value={key}>
                      {t.relationships[key]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="wish-style"
                  className="block text-[11px] font-medium text-slate-300/85"
                >
                  {t.styleLabel}
                </label>
                <select
                  id="wish-style"
                  value={style}
                  onChange={(e) => setStyle(e.target.value as WishStyleKey)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0a172c] px-3 py-2 text-xs font-medium text-slate-100 focus:border-amber-300/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/40"
                >
                  {STYLE_OPTIONS.map((key) => (
                    <option key={key} value={key}>
                      {t.styles[key]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerateWish}
              className={`relative mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 overflow-hidden rounded-lg border px-4 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap ${
                justGenerated
                  ? 'border-amber-200/80 bg-amber-300/30 text-amber-50'
                  : 'border-amber-300/45 bg-amber-300/15 text-amber-100 hover:bg-amber-300/25'
              }`}
            >
              {justGenerated && (
                <span
                  aria-hidden="true"
                  className="animate-ai-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-amber-200/40 to-transparent"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.generateWish}</span>
              </span>
            </button>
          </div>

          {/* Preset Wish Quick Buttons + Editable Textarea */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="wish-message" className={labelTextClass}>
                {t.wishMessageLabel}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerateWish}
                  title="Insert a fresh, unique wish or poem"
                  className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-amber-300/35 bg-amber-300/12 px-2 py-0.5 text-[11px] font-semibold text-amber-100 transition-colors hover:bg-amber-300/22 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
                >
                  <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Fresh Wish</span>
                </button>
                <span className="font-mono text-xs tabular-nums text-slate-400">
                  {message.length}/{maxMessageChars}
                </span>
              </div>
            </div>

            <div
              role="group"
              aria-label={t.wishMessageLabel}
              className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl bg-[#060e1c]/75 p-1 sm:grid-cols-4"
            >
              {(occasion.id === 'christmas' ? t.presetLabels : occasion.presetLabels).map((label, idx) => {
                const presetText = (occasion.id === 'christmas' ? t.presetTexts : occasion.presetTexts)[idx];
                const isActive = message.trim() === presetText.trim();
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onMessageChange(presetText)}
                    className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-amber-300 ${
                      isActive
                        ? 'bg-amber-300/20 text-amber-100 shadow-sm'
                        : 'text-slate-300 hover:bg-white/6 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <textarea
              id="wish-message"
              rows={3}
              maxLength={maxMessageChars}
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              placeholder={t.wishPlaceholder}
              className={`mt-2 w-full resize-none rounded-xl border border-white/15 bg-[#060e1c]/80 px-3.5 py-3 leading-relaxed text-slate-100 placeholder:text-slate-400/75 transition-colors hover:border-amber-200/35 focus:border-amber-300/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/40 ${inputTextClass}`}
            />
          </div>

          {/* Scratch-Off Gift Coupon */}
          <div>
            <label
              htmlFor="scratch-coupon"
              className={`flex items-center gap-1.5 ${labelTextClass}`}
            >
              <Gift className="h-3.5 w-3.5 text-amber-200/80 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.couponLabel}</span>
            </label>
            <input
              id="scratch-coupon"
              type="text"
              maxLength={maxCouponChars}
              value={couponText}
              onChange={(e) => onCouponChange(e.target.value)}
              placeholder={t.couponPlaceholder}
              className={`mt-1.5 min-h-[46px] w-full rounded-xl border border-white/15 bg-[#060e1c]/80 px-3.5 py-2.5 text-slate-100 placeholder:text-slate-400/75 transition-colors hover:border-amber-200/35 focus:border-amber-300/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/40 ${inputTextClass}`}
            />
          </div>

          {/* Family Portrait Photo Frame Upload & Cropper Controls */}
          <div className="rounded-xl border border-white/12 bg-[#071122]/75 p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <span className={labelTextClass}>{t.photoLabel}</span>
              {photoDataUrl && (
                <span className="text-[11px] text-amber-200/80">
                  {t.frameStyles[photoFrameStyle]}
                </span>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoFile}
              className="hidden"
            />

            {!photoDataUrl ? (
              <div className="mt-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-amber-200/35 bg-[#060e1c]/80 px-4 py-2.5 text-xs font-medium text-amber-100 transition-colors hover:border-amber-300/65 hover:bg-amber-300/10 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
                >
                  <Camera className="h-4 w-4 text-amber-200 shrink-0" aria-hidden="true" />
                  <span>{t.uploadPhoto}</span>
                </button>
                <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
                  {t.photoHint}
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={photoDataUrl}
                    alt="Cropped family portrait thumbnail"
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 shrink-0 rounded-lg border border-amber-200/45 object-cover shadow-md"
                  />
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleOpenCropper}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-amber-300/45 bg-amber-300/15 px-3 py-1.5 text-xs font-medium text-amber-100 transition-colors hover:bg-amber-300/25 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
                    >
                      <Crop className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.cropPhoto}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#060e1c]/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-200/40 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
                    >
                      <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.changePhoto}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      aria-label={t.removePhoto}
                      title={t.removePhoto}
                      className="inline-flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-lg border border-rose-400/30 bg-rose-500/10 text-rose-200 transition-colors hover:bg-rose-500/20 focus-visible:outline-2 focus-visible:outline-rose-300"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Quick Frame Switcher */}
                <div
                  role="group"
                  aria-label={t.frameStyleLabel}
                  className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#060e1c]/80 p-1 sm:grid-cols-4"
                >
                  {FRAME_OPTIONS.map((frameKey) => {
                    const isActive = photoFrameStyle === frameKey;
                    return (
                      <button
                        key={frameKey}
                        type="button"
                        onClick={() => onPhotoFrameStyleChange(frameKey)}
                        className={`min-h-[36px] rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-amber-300 ${
                          isActive
                            ? 'bg-amber-300/20 text-amber-100'
                            : 'text-slate-300 hover:bg-white/6 hover:text-white'
                        }`}
                      >
                        {t.frameStyles[frameKey]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Embedded Card Music Selector & Custom Audio Upload */}
          <div className="rounded-xl border border-amber-200/15 bg-[#071122]/75 p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Music className="h-3.5 w-3.5 text-amber-200/85 shrink-0" aria-hidden="true" />
                <span className={labelTextClass}>Card Music</span>
              </div>
              <button
                type="button"
                onClick={onToggleMusic}
                className="inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border border-amber-300/35 bg-amber-300/12 px-2.5 py-1 text-[11px] font-semibold text-amber-100 transition-colors hover:bg-amber-300/22 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
              >
                {isMusicPlaying ? (
                  <>
                    <Pause className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-current shrink-0" aria-hidden="true" />
                    <span>Preview</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-2.5 space-y-2.5">
              {!customMusicTitle ? (
                <select
                  aria-label="Choose card melody"
                  value={songId}
                  onChange={(e) => onSelectSong(Number(e.target.value))}
                  className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0a172c] px-3 py-2 text-xs font-medium text-slate-100 focus:border-amber-300/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/40"
                >
                  {CHRISTMAS_SONGS.map((song) => {
                    const title =
                      song.id >= 1 && song.id <= 4
                        ? t.songs[song.id - 1] ?? song.defaultTitle
                        : song.defaultTitle;
                    return (
                      <option key={song.id} value={song.id}>
                        {String(song.id).padStart(2, '0')} · {title}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-300/40 bg-amber-300/12 px-3 py-2.5 text-xs text-amber-100">
                  <div className="flex min-w-0 items-center gap-2">
                    <Music className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                    <span className="truncate font-medium">{customMusicTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onClearCustomMusic}
                    aria-label="Remove custom music"
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-rose-400/30 bg-rose-500/15 px-2 text-[11px] font-medium text-rose-200 transition-colors hover:bg-rose-500/25 shrink-0"
                  >
                    <Trash2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onUploadMusic}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-dashed border-amber-200/35 bg-[#060e1c]/80 px-3 py-2 text-xs font-medium text-amber-100 transition-colors hover:border-amber-300/65 hover:bg-amber-300/10 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5 text-amber-200 shrink-0" aria-hidden="true" />
                <span>{customMusicTitle ? 'Replace Custom Music' : 'Embed Custom Music (MP3 / WAV / OGG)'}</span>
              </button>

              {customMusicError ? (
                <p role="alert" className="text-[11px] leading-snug text-rose-300">
                  {customMusicError}
                </p>
              ) : (
                <p className="text-[11px] leading-snug text-slate-400">
                  {customMusicTitle
                    ? 'Custom uploaded song plays inside this card locally on this device.'
                    : 'Choose a melody or embed your own audio file (max 5 MB, plays locally).'}
                </p>
              )}
            </div>
          </div>

          {/* Personal Offline Voice Note Greeting Recorder */}
          <VoiceNoteRecorder
            voiceNoteDataUrl={voiceNoteDataUrl}
            largeText={largeText}
            onChange={onVoiceNoteChange}
            onPlaybackChange={onVoicePlaybackChange}
          />

          {/* Two-Step Save Card -> Share Card Flow */}
          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={onSaveCard}
              disabled={isSavingCard}
              className={`inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-200 disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap ${
                isCurrentCardSaved
                  ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-100 shadow-[0_8px_24px_-12px_rgba(16,185,129,0.5)]'
                  : 'bg-gradient-to-r from-[#e5ba62] via-[#f4d78e] to-[#d9a646] text-[#111927] shadow-[0_12px_32px_-10px_rgba(232,190,98,0.55)] hover:brightness-105 active:scale-[0.99]'
              }`}
            >
              {isSavingCard ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Saving Card...</span>
                </>
              ) : isCurrentCardSaved ? (
                <>
                  <BookmarkCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Card Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Save Card</span>
                </>
              )}
            </button>

            <AnimatePresence>
              {isCurrentCardSaved && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                >
                  <button
                    type="button"
                    onClick={onShare}
                    disabled={isShortening}
                    className={`inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-200 disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap ${
                      copied && !isShortening
                        ? 'bg-emerald-500 text-slate-950 shadow-[0_10px_30px_-10px_rgba(16,185,129,0.65)]'
                        : 'bg-gradient-to-r from-[#e5ba62] via-[#f4d78e] to-[#d9a646] text-[#111927] shadow-[0_12px_32px_-10px_rgba(232,190,98,0.55)] hover:brightness-105 active:scale-[0.99]'
                    }`}
                  >
                    {isShortening ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                        <span>Creating short link...</span>
                      </>
                    ) : copied ? (
                      <>
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t.linkCopied}</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t.shareCard}</span>
                      </>
                    )}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <p
              aria-live="polite"
              className="truncate text-center text-xs text-slate-400"
              title={isCurrentCardSaved ? shareUrl : undefined}
            >
              {!isCurrentCardSaved
                ? 'Save your card first to unlock the Share button.'
                : isShortening
                  ? 'Compressing card & generating a short shareable link...'
                  : copied
                    ? `${t.copiedPrefix} ${shareUrl}`
                    : t.shareHint}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
