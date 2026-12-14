import { useRef, useState, type ChangeEvent } from 'react';
import {
  Camera,
  Check,
  Gift,
  Loader2,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { CardTemplate } from '../data/cardTemplates';
import type {
  LanguageCode,
  RelationshipKey,
  TranslationBundle,
  WishStyleKey,
} from '../i18n/translations';

interface CustomizationPanelProps {
  recipientName: string;
  senderName: string;
  message: string;
  couponText: string;
  photoDataUrl: string | null;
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
  onShare: () => void;
  onReset: () => void;
}

const RELATIONSHIP_OPTIONS: RelationshipKey[] = [
  'parents',
  'bestFriend',
  'partner',
  'colleague',
  'kids',
];

const STYLE_OPTIONS: WishStyleKey[] = [
  'heartfelt',
  'funny',
  'hinglish',
  'formal',
];

export function CustomizationPanel({
  recipientName,
  senderName,
  message,
  couponText,
  photoDataUrl,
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
  onShare,
  onReset,
}: CustomizationPanelProps) {
  const maxMessageChars = 200;
  const maxCouponChars = 90;

  const [relationship, setRelationship] = useState<RelationshipKey>('bestFriend');
  const [style, setStyle] = useState<WishStyleKey>('heartfelt');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [fallbackDraftIndex, setFallbackDraftIndex] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleGenerateWish = async () => {
    setIsGenerating(true);
    setAiError(null);
    const seed = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    try {
      const response = await fetch('/api/generate-wish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          senderName: senderName.trim(),
          relationship,
          style,
          language,
          previousWish: message.trim(),
          seed,
        }),
      });

      const rawText = await response.text();
      let data: { wish?: string; error?: string } = {};
      try {
        data = rawText
          ? (JSON.parse(rawText) as { wish?: string; error?: string })
          : {};
      } catch {
        data = {};
      }

      if (response.status === 404) {
        throw new Error(
          'Live Gemini endpoint (/api/generate-wish) is not deployed on this host yet. Redeploy with Netlify Functions and GEMINI_API_KEY configured.'
        );
      }

      if (!response.ok || !data.wish) {
        throw new Error(
          data.error ||
            'Could not generate a live Gemini Christmas wish right now.'
        );
      }

      onMessageChange(data.wish);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the live Gemini wish generator.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUseOfflineDraft = () => {
    const nextIdx = (fallbackDraftIndex + 1) % t.presetTexts.length;
    setFallbackDraftIndex(nextIdx);
    onMessageChange(t.presetTexts[nextIdx]);
    setAiError(null);
  };

  const handlePhotoFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onPhotoChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const labelTextClass = largeText
    ? 'text-sm font-medium tracking-wide text-amber-100/95'
    : 'text-xs font-medium tracking-wide text-amber-100/90';

  const inputTextClass = largeText ? 'text-base' : 'text-sm';

  return (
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
          onClick={onReset}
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

        {/* AI Magic Wish Generator Helper (Gemini Server-Side) */}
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
            disabled={isGenerating}
            className="relative mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 overflow-hidden rounded-lg border border-amber-300/45 bg-amber-300/15 px-4 py-2 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-300/25 disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
          >
            {isGenerating && (
              <span
                aria-hidden="true"
                className="animate-ai-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-amber-200/35 to-transparent"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2">
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>{t.generatingWish}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.generateWish}</span>
                </>
              )}
            </span>
          </button>

          {aiError && (
            <div
              role="alert"
              className="mt-2.5 flex flex-col gap-2 rounded-lg border border-rose-400/25 bg-rose-500/10 p-2.5 text-xs leading-relaxed text-rose-200"
            >
              <p>{aiError}</p>
              <button
                type="button"
                onClick={handleUseOfflineDraft}
                className="self-start text-xs font-semibold text-amber-200 underline underline-offset-4 hover:text-amber-100"
              >
                Use localized offline draft instead
              </button>
            </div>
          )}
        </div>

        {/* Preset Wish Quick Buttons + Editable Textarea */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="wish-message" className={labelTextClass}>
              {t.wishMessageLabel}
            </label>
            <span className="font-mono text-xs tabular-nums text-slate-400">
              {message.length}/{maxMessageChars}
            </span>
          </div>

          <div
            role="group"
            aria-label={t.wishMessageLabel}
            className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl bg-[#060e1c]/75 p-1 sm:grid-cols-4"
          >
            {t.presetLabels.map((label, idx) => {
              const presetText = t.presetTexts[idx];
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

        {/* Scratch-Off Gift Coupon + Local Polaroid Photo Upload */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

          <div>
            <span className={`block ${labelTextClass}`}>{t.photoLabel}</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoFile}
              className="hidden"
            />
            <div className="mt-1.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#060e1c]/80 px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-amber-200/40 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
              >
                <Camera className="h-4 w-4 text-amber-200/85 shrink-0" aria-hidden="true" />
                <span>{photoDataUrl ? t.changePhoto : t.uploadPhoto}</span>
              </button>

              {photoDataUrl && (
                <button
                  type="button"
                  onClick={() => onPhotoChange(null)}
                  aria-label={t.removePhoto}
                  title={t.removePhoto}
                  className="inline-flex min-h-[46px] min-w-[46px] shrink-0 items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/10 text-rose-200 transition-colors hover:bg-rose-500/20 focus-visible:outline-2 focus-visible:outline-rose-300"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="mt-1 text-[11px] leading-snug text-slate-400">
              {t.photoHint}
            </p>
          </div>
        </div>

        {/* Share Card Primary CTA */}
        <div className="pt-1">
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

          <p
            aria-live="polite"
            className="mt-2 truncate text-center text-xs text-slate-400"
            title={shareUrl}
          >
            {isShortening
              ? 'Compressing card & generating a short shareable link...'
              : copied
                ? `${t.copiedPrefix} ${shareUrl}`
                : t.shareHint}
          </p>
        </div>
      </div>
    </section>
  );
}
