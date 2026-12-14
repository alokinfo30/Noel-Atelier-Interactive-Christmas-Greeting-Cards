import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Loader2, Mail, Send, Share2, X } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';

interface ShareCardModalProps {
  isOpen: boolean;
  shareUrl: string;
  isShortening: boolean;
  isShortened: boolean;
  recipientName: string;
  senderName: string;
  copied: boolean;
  t: TranslationBundle;
  onClose: () => void;
  onCopyLink: () => Promise<void> | void;
}

export function ShareCardModal({
  isOpen,
  shareUrl,
  isShortening,
  isShortened,
  recipientName,
  senderName,
  copied,
  t,
  onClose,
  onCopyLink,
}: ShareCardModalProps) {
  const [platformNotice, setPlatformNotice] = useState<string | null>(null);

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    if (!isOpen) {
      setPlatformNotice(null);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const recipientLabel = recipientName.trim() || t.defaultRecipient;
  const senderLabel = senderName.trim() || 'Someone special';

  const shareTitle = `🎄 Merry Christmas, ${recipientLabel}! ✨`;
  const shareTextLine = `${senderLabel} sent you a magical animated Christmas card with music & snow. Tap to break the wax seal:`;
  const whatsappMessage = `${shareTitle}\n${shareTextLine}\n${shareUrl}`;

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedQuote = encodeURIComponent(`${shareTitle} ${shareTextLine}`);
  const encodedWhatsapp = encodeURIComponent(whatsappMessage);
  const encodedSubject = encodeURIComponent(shareTitle);
  const encodedBody = encodeURIComponent(whatsappMessage);

  const handleAppAssistedShare = async (platform: 'instagram' | 'snapchat') => {
    await onCopyLink();

    if (supportsNativeShare) {
      try {
        await navigator.share({
          title: shareTitle,
          text: `${shareTitle}\n${shareTextLine}`,
          url: shareUrl,
        });
        return;
      } catch {
        // User dismissed native sheet; fall back to clear inline paste guidance
      }
    }

    if (platform === 'instagram') {
      setPlatformNotice(
        'Short link copied for Instagram! Paste it into your Instagram Story link sticker or DM.'
      );
    } else {
      setPlatformNotice(
        'Short link copied for Snapchat! Attach it to your Snap or paste it in Snapchat chat.'
      );
    }
  };

  const handleNativeShare = async () => {
    if (!supportsNativeShare) return;
    try {
      await navigator.share({
        title: shareTitle,
        text: `${shareTitle}\n${shareTextLine}`,
        url: shareUrl,
      });
    } catch {
      // User canceled native share sheet
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030812]/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-amber-200/25 bg-[#091529] p-5 shadow-[0_28px_70px_rgba(0,0,0,0.85)] sm:p-6"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h2
                  id="share-modal-title"
                  className="font-display text-2xl font-semibold text-amber-50"
                >
                  {t.shareCard}
                </h2>
                <p className="mt-1 text-xs text-slate-300/85">
                  Send your wax-sealed musical card to{' '}
                  <span className="font-medium text-amber-200">
                    {recipientLabel}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share dialog"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-white/10 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Platform Share Grid (8 Major Platforms) */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {/* WhatsApp */}
              <a
                href={`https://wa.me/?text=${encodedWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2.5 text-center transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/15 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-emerald-400" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2a9.9 9.9 0 0 0-8.56 14.87L2 22l5.3-1.39A9.93 9.93 0 1 0 12.04 2Zm5.8 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.82-4.21-4.96-4.4-.15-.2-1.19-1.58-1.19-3.02s.75-2.14 1.02-2.43c.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.51-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.76 1.26 1.64 2.04 1.13 1 2.08 1.32 2.38 1.46.29.15.46.12.63-.07.17-.2.74-.86.94-1.16.2-.29.39-.24.66-.15.27.1 1.72.81 2.01.96.3.15.49.22.56.34.07.12.07.7-.17 1.38Z" />
                </svg>
                <span className="text-xs font-medium text-slate-100">WhatsApp</span>
              </a>

              {/* Facebook */}
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedQuote}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2.5 text-center transition-colors hover:border-blue-400/50 hover:bg-blue-500/15 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-blue-400" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V22h3.3Z" />
                </svg>
                <span className="text-xs font-medium text-slate-100">Facebook</span>
              </a>

              {/* LinkedIn */}
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2.5 text-center transition-colors hover:border-sky-400/50 hover:bg-sky-500/15 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-sky-400" fill="currentColor" aria-hidden="true">
                  <path d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3A1.96 1.96 0 1 0 5.3 6.92 1.96 1.96 0 0 0 5.25 3ZM20.44 13.02c0-3.23-1.72-4.74-4.02-4.74-1.85 0-2.68 1.02-3.14 1.74V8.5H9.9c.04.98 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.9.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1 1.85 2.47v5.91h3.32v-6.48Z" />
                </svg>
                <span className="text-xs font-medium text-slate-100">LinkedIn</span>
              </a>

              {/* Instagram */}
              <button
                type="button"
                onClick={() => void handleAppAssistedShare('instagram')}
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2.5 text-center transition-colors hover:border-pink-400/50 hover:bg-pink-500/15 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-pink-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
                <span className="text-xs font-medium text-slate-100">Instagram</span>
              </button>

              {/* Snapchat */}
              <button
                type="button"
                onClick={() => void handleAppAssistedShare('snapchat')}
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2.5 text-center transition-colors hover:border-yellow-300/60 hover:bg-yellow-400/15 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-yellow-300" fill="currentColor" aria-hidden="true">
                  <path d="M12.06 3c-3.03 0-5.13 2.02-5.13 5.14 0 .74.08 1.54.15 2.13-.35.16-.75.23-1.1.06-.3-.15-.63-.21-.91-.08-.34.16-.52.57-.33.92.25.47.92.76 1.57 1.01.14.05.29.13.34.25.09.22-.18.78-.57 1.38-.68 1.04-1.69 1.77-2.66 2.03-.41.11-.68.42-.62.78.08.47.62.74 1.6.9.22.04.34.22.42.54.09.36.22.64.61.64.35 0 .82-.15 1.54-.15.56 0 1.15.13 1.8.58.78.54 1.66.87 2.86.87h.74c1.2 0 2.08-.33 2.86-.87.65-.45 1.24-.58 1.8-.58.72 0 1.19.15 1.54.15.39 0 .52-.28.61-.64.08-.32.2-.5.42-.54.98-.16 1.52-.43 1.6-.9.06-.36-.21-.67-.62-.78-.97-.26-1.98-.99-2.66-2.03-.39-.6-.66-1.16-.57-1.38.05-.12.2-.2.34-.25.65-.25 1.32-.54 1.57-1.01.19-.35.01-.76-.33-.92-.28-.13-.61-.07-.91.08-.35.17-.75.1-1.1-.06.07-.59.15-1.39.15-2.13C17.19 5.02 15.09 3 12.06 3Z" />
                </svg>
                <span className="text-xs font-medium text-slate-100">Snapchat</span>
              </button>

              {/* X / Twitter */}
              <a
                href={`https://twitter.com/intent/tweet?text=${encodedQuote}&url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2.5 text-center transition-colors hover:border-slate-300/50 hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-100" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
                </svg>
                <span className="text-xs font-medium text-slate-100">X / Twitter</span>
              </a>

              {/* Telegram */}
              <a
                href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedQuote}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2.5 text-center transition-colors hover:border-cyan-400/50 hover:bg-cyan-500/15 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <Send className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                <span className="text-xs font-medium text-slate-100">Telegram</span>
              </a>

              {/* Email */}
              <a
                href={`mailto:?subject=${encodedSubject}&body=${encodedBody}`}
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2.5 text-center transition-colors hover:border-amber-300/50 hover:bg-amber-400/15 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <Mail className="h-5 w-5 text-amber-300" aria-hidden="true" />
                <span className="text-xs font-medium text-slate-100">Email</span>
              </a>
            </div>

            {/* Inline status tip for Instagram / Snapchat */}
            {platformNotice && (
              <p
                role="status"
                className="mt-3.5 rounded-xl border border-amber-300/30 bg-amber-300/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-100"
              >
                {platformNotice}
              </p>
            )}

            {/* Native Device Share (when supported on mobile/desktop) */}
            {supportsNativeShare && (
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-amber-200/30 bg-amber-300/12 px-4 py-2.5 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-300/20 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
              >
                <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>More Apps (Device Share Sheet)</span>
              </button>
            )}

            {/* Compact / Shortened Direct Link Row */}
            <div className="mt-4 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="shareable-card-url"
                  className="text-[11px] font-medium text-slate-300/85"
                >
                  {isShortening
                    ? 'Creating short link...'
                    : isShortened
                      ? 'Shortened Card Link'
                      : 'Compact Card Link'}
                </label>
                {isShortening && (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin text-amber-300"
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="shareable-card-url"
                  type="text"
                  readOnly
                  value={isShortening ? 'Creating short link...' : shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-white/15 bg-[#060f1e] px-3 py-2 text-xs text-slate-200 focus:border-amber-300/75 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isShortening}
                  onClick={() => void onCopyLink()}
                  className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap ${
                    copied
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-gradient-to-r from-[#e5ba62] via-[#f4d78e] to-[#d9a646] text-[#111927] hover:brightness-105'
                  }`}
                >
                  {isShortening ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                      <span>Shortening</span>
                    </>
                  ) : copied ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
