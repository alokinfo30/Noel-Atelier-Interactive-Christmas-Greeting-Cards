import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Copy,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  Mail,
  Printer,
  QrCode,
  Send,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import {
  downloadCardPng,
  downloadPrintableSheetPng,
  downloadStoryPng,
  generateQrDataUrl,
  printFoldedSheet,
  type ExportCardOptions,
} from '../utils/cardExporter';
import { downloadAnimatedStoryVideo } from '../utils/videoExporter';

interface ShareCardModalProps {
  isOpen: boolean;
  shareUrl: string;
  isShortening: boolean;
  isShortened: boolean;
  recipientName: string;
  senderName: string;
  copied: boolean;
  exportOptions: ExportCardOptions;
  t: TranslationBundle;
  onClose: () => void;
  onCopyLink: () => Promise<void> | void;
}

type ModalTab = 'share' | 'export';

export function ShareCardModal({
  isOpen,
  shareUrl,
  isShortening,
  isShortened,
  recipientName,
  senderName,
  copied,
  exportOptions,
  t,
  onClose,
  onCopyLink,
}: ShareCardModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('share');
  const [platformNotice, setPlatformNotice] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [busyExport, setBusyExport] = useState<string | null>(null);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [videoNotice, setVideoNotice] = useState<string | null>(null);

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

  useEffect(() => {
    if (!isOpen || !shareUrl) return;
    let cancelled = false;
    void generateQrDataUrl(shareUrl, 280)
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, shareUrl]);

  const recipientLabel = recipientName.trim() || t.defaultRecipient;
  const senderLabel = senderName.trim() || 'Someone special';
  const occLabel = exportOptions.occasion.label;

  const shareTitle = `${exportOptions.headline}, ${recipientLabel}!`;
  const shareTextLine = `${senderLabel} sent you a wax-sealed animated ${occLabel} card with music. Tap to break the seal:`;
  const fullMessage = `${shareTitle}\n${shareTextLine}\n${shareUrl}`;

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedQuote = encodeURIComponent(`${shareTitle} ${shareTextLine}`);
  const encodedWhatsapp = encodeURIComponent(fullMessage);
  const encodedSubject = encodeURIComponent(shareTitle);
  const encodedBody = encodeURIComponent(fullMessage);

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
        // User dismissed native sheet
      }
    }

    if (platform === 'instagram') {
      setPlatformNotice(
        'Short link copied for Instagram! Paste it into your Story link sticker or DM—or grab the 9:16 Story image in the Download & Print tab.'
      );
    } else {
      setPlatformNotice(
        'Short link copied for Snapchat! Attach it to your Snap or paste it in chat.'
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
      // Canceled
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `atelier-${exportOptions.occasion.id}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const runExport = async (key: string, fn: () => Promise<void>) => {
    setBusyExport(key);
    setVideoNotice(null);
    try {
      await fn();
    } finally {
      window.setTimeout(() => setBusyExport(null), 450);
    }
  };

  const handleDownloadVideo = async () => {
    setBusyExport('video');
    setVideoProgress(0);
    setVideoNotice(null);
    try {
      const result = await downloadAnimatedStoryVideo(exportOptions, (pct) => {
        setVideoProgress(pct);
      });
      if (!result.supported) {
        setVideoNotice(
          'Your browser does not support local video recording. Please use the 9:16 Story Image (PNG) above instead.'
        );
      }
    } catch {
      setVideoNotice(
        'Could not record the video loop on this device. You can still save the crisp 9:16 Story PNG above.'
      );
    } finally {
      setBusyExport(null);
      setVideoProgress(0);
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030812]/82 p-4 backdrop-blur-md"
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
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-amber-200/25 bg-[#091529] p-5 shadow-[0_28px_70px_rgba(0,0,0,0.85)] sm:p-6"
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
                  Send your wax-sealed {occLabel} card to{' '}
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

            {/* Segmented Mode Tabs */}
            <div
              role="tablist"
              aria-label="Share and export modes"
              className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#060e1c] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'share'}
                onClick={() => setActiveTab('share')}
                className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-300 ${
                  activeTab === 'share'
                    ? 'bg-amber-300/20 text-amber-100'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <QrCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Share &amp; QR</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'export'}
                onClick={() => setActiveTab('export')}
                className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-300 ${
                  activeTab === 'export'
                    ? 'bg-amber-300/20 text-amber-100'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Download &amp; Print</span>
              </button>
            </div>

            {activeTab === 'share' ? (
              <div className="mt-5">
                {/* Scannable QR Code Panel */}
                {qrDataUrl && (
                  <div className="mb-5 flex flex-col items-center gap-3 rounded-xl border border-amber-200/18 bg-[#060e1c]/90 p-3.5 sm:flex-row">
                    <img
                      src={qrDataUrl}
                      alt={`QR code to open ${recipientLabel}'s card`}
                      className="h-24 w-24 shrink-0 rounded-lg border border-amber-200/35 bg-[#faf6ec] p-1 shadow-md"
                    />
                    <div className="flex-1 text-center sm:text-start">
                      <p className="text-xs font-semibold text-amber-100">
                        Scannable Card QR Code
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-300/80">
                        Print on party invites or let guests scan straight to break the wax seal.
                      </p>
                      <button
                        type="button"
                        onClick={handleDownloadQr}
                        className="mt-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-200/35 bg-amber-300/12 px-3 text-[11px] font-semibold text-amber-100 transition-colors hover:bg-amber-300/22 focus-visible:outline-2 focus-visible:outline-amber-300"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Save QR PNG</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Platform Share Grid */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <a
                    href={`https://wa.me/?text=${encodedWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[70px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2 text-center transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/15"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5 text-emerald-400" fill="currentColor" aria-hidden="true">
                      <path d="M12.04 2a9.9 9.9 0 0 0-8.56 14.87L2 22l5.3-1.39A9.93 9.93 0 1 0 12.04 2Zm5.8 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.82-4.21-4.96-4.4-.15-.2-1.19-1.58-1.19-3.02s.75-2.14 1.02-2.43c.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.51-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.76 1.26 1.64 2.04 1.13 1 2.08 1.32 2.38 1.46.29.15.46.12.63-.07.17-.2.74-.86.94-1.16.2-.29.39-.24.66-.15.27.1 1.72.81 2.01.96.3.15.49.22.56.34.07.12.07.7-.17 1.38Z" />
                    </svg>
                    <span className="text-[11px] font-medium text-slate-100">WhatsApp</span>
                  </a>

                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedQuote}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[70px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2 text-center transition-colors hover:border-blue-400/50 hover:bg-blue-500/15"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5 text-blue-400" fill="currentColor" aria-hidden="true">
                      <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V22h3.3Z" />
                    </svg>
                    <span className="text-[11px] font-medium text-slate-100">Facebook</span>
                  </a>

                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[70px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2 text-center transition-colors hover:border-sky-400/50 hover:bg-sky-500/15"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5 text-sky-400" fill="currentColor" aria-hidden="true">
                      <path d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3A1.96 1.96 0 1 0 5.3 6.92 1.96 1.96 0 0 0 5.25 3ZM20.44 13.02c0-3.23-1.72-4.74-4.02-4.74-1.85 0-2.68 1.02-3.14 1.74V8.5H9.9c.04.98 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.9.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1 1.85 2.47v5.91h3.32v-6.48Z" />
                    </svg>
                    <span className="text-[11px] font-medium text-slate-100">LinkedIn</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => void handleAppAssistedShare('instagram')}
                    className="flex min-h-[70px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2 text-center transition-colors hover:border-pink-400/50 hover:bg-pink-500/15"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5 text-pink-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                    </svg>
                    <span className="text-[11px] font-medium text-slate-100">Instagram</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleAppAssistedShare('snapchat')}
                    className="flex min-h-[70px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2 text-center transition-colors hover:border-yellow-300/55 hover:bg-yellow-400/15"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5 text-yellow-300" fill="currentColor" aria-hidden="true">
                      <path d="M12.06 2.5c2.97 0 5.36 2.24 5.36 5.6 0 .8-.08 1.54-.21 2.24.31.19.72.24 1.15.27.52.04.93.26.93.66 0 .45-.48.72-1.2.9-.31.08-.57.2-.7.42-.14.23-.07.55.17.9.64.94 1.66 1.72 2.86 2.04.35.1.54.34.48.62-.11.5-1.1.82-2.26 1.01-.19.03-.3.19-.34.42-.08.45-.23.76-.66.76-.37 0-.8-.22-1.38-.22-.55 0-1.08.28-1.66.62-.63.38-1.36.76-2.5.76s-1.87-.38-2.5-.76c-.58-.34-1.11-.62-1.66-.62-.58 0-1.01.22-1.38.22-.43 0-.58-.31-.66-.76-.04-.23-.15-.39-.34-.42-1.16-.19-2.15-.51-2.26-1.01-.06-.28.13-.52.48-.62 1.2-.32 2.22-1.1 2.86-2.04.24-.35.31-.67.17-.9-.13-.22-.39-.34-.7-.42-.72-.18-1.2-.45-1.2-.9 0-.4.41-.62.93-.66.43-.03.84-.08 1.15-.27-.13-.7-.21-1.44-.21-2.24 0-3.36 2.39-5.6 5.36-5.6Z" />
                    </svg>
                    <span className="text-[11px] font-medium text-slate-100">Snapchat</span>
                  </button>

                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodedQuote}&url=${encodedUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[70px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2 text-center transition-colors hover:border-slate-300/50 hover:bg-white/10"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-100" fill="currentColor" aria-hidden="true">
                      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.82l4.71 6.23 5.46-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
                    </svg>
                    <span className="text-[11px] font-medium text-slate-100">X / Twitter</span>
                  </a>

                  <a
                    href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedQuote}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[70px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2 text-center transition-colors hover:border-cyan-400/50 hover:bg-cyan-500/15"
                  >
                    <Send className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                    <span className="text-[11px] font-medium text-slate-100">Telegram</span>
                  </a>

                  <a
                    href={`mailto:?subject=${encodedSubject}&body=${encodedBody}`}
                    className="flex min-h-[70px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1c34] p-2 text-center transition-colors hover:border-amber-300/55 hover:bg-amber-400/15"
                  >
                    <Mail className="h-5 w-5 text-amber-200" aria-hidden="true" />
                    <span className="text-[11px] font-medium text-slate-100">Email</span>
                  </a>
                </div>

                {platformNotice && (
                  <p
                    role="status"
                    className="mt-3.5 rounded-xl border border-amber-300/30 bg-amber-300/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-100"
                  >
                    {platformNotice}
                  </p>
                )}

                {supportsNativeShare && (
                  <button
                    type="button"
                    onClick={() => void handleNativeShare()}
                    className="mt-3.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-amber-200/35 bg-amber-300/12 px-4 py-2 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-300/20"
                  >
                    <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>More Apps &amp; Messages</span>
                  </button>
                )}

                {/* Link Copy Row */}
                <div className="mt-4 border-t border-white/10 pt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-300/85">
                      {isShortening
                        ? 'Creating short link...'
                        : isShortened
                          ? 'Shortened share link ready'
                          : 'Compact shareable link'}
                    </span>
                    {isShortened && (
                      <span className="font-medium text-emerald-300">
                        Ready for WhatsApp
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={isShortening ? 'Shortening link...' : shareUrl}
                      aria-label="Shareable card link"
                      className="min-h-[44px] flex-1 truncate rounded-xl border border-white/15 bg-[#060e1c] px-3 py-2 text-xs text-slate-200 focus:border-amber-300/70 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={isShortening}
                      onClick={() => void onCopyLink()}
                      className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap ${
                        copied && !isShortening
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-amber-300 text-[#111927] hover:bg-amber-200'
                      }`}
                    >
                      {isShortening ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          <span>Wait</span>
                        </>
                      ) : copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Download & Print Studio */
              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  disabled={busyExport !== null}
                  onClick={() => void runExport('card', () => downloadCardPng(exportOptions))}
                  className="flex w-full items-center gap-3.5 rounded-xl border border-amber-200/20 bg-[#0d1c34] p-4 text-start transition-colors hover:border-amber-300/55 hover:bg-[#112442] disabled:opacity-60"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-300/15 text-amber-200">
                    {busyExport === 'card' ? (
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImageIcon className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-amber-50">
                      Download Card PNG (4:5)
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300/80">
                      High-resolution 1080×1350 keepsake with metallic foil border &amp; portrait.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={busyExport !== null}
                  onClick={() => void runExport('story', () => downloadStoryPng(exportOptions))}
                  className="flex w-full items-center gap-3.5 rounded-xl border border-amber-200/20 bg-[#0d1c34] p-4 text-start transition-colors hover:border-pink-300/55 hover:bg-[#112442] disabled:opacity-60"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pink-400/15 text-pink-200">
                    {busyExport === 'story' ? (
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Smartphone className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-amber-50">
                      Download Story Image (9:16)
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300/80">
                      Vertical 1080×1920 image sized perfectly for Instagram &amp; WhatsApp Status.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={busyExport !== null}
                  onClick={() => void handleDownloadVideo()}
                  className="flex w-full items-center gap-3.5 rounded-xl border border-amber-200/20 bg-[#0d1c34] p-4 text-start transition-colors hover:border-violet-300/55 hover:bg-[#112442] disabled:opacity-60"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200">
                    {busyExport === 'video' ? (
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Film className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-amber-50">
                      {busyExport === 'video'
                        ? `Recording Story Video... ${videoProgress}%`
                        : 'Download Animated Story Video (9:16)'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300/80">
                      5-second shimmering foil &amp; drifting particle loop for Stories &amp; Status.
                    </p>
                    {busyExport === 'video' && (
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-300 to-violet-300 transition-all duration-150"
                          style={{ width: `${videoProgress}%` }}
                        />
                      </div>
                    )}
                  </div>
                </button>

                {videoNotice && (
                  <p
                    role="status"
                    className="rounded-xl border border-amber-300/30 bg-amber-300/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-100"
                  >
                    {videoNotice}
                  </p>
                )}

                <div className="rounded-xl border border-amber-200/20 bg-[#0d1c34] p-4">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-200">
                      <Printer className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-amber-50">
                        Printable Folded Greeting Card
                      </p>
                      <p className="mt-0.5 text-xs text-slate-300/80">
                        2-up landscape layout with fold guide, front cover, inside note, and scannable QR code on the back.
                      </p>
                    </div>
                  </div>
                  <div className="mt-3.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={busyExport !== null}
                      onClick={() =>
                        void runExport('print-dl', () =>
                          downloadPrintableSheetPng(exportOptions)
                        )
                      }
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/6 px-3 text-xs font-semibold text-slate-100 transition-colors hover:border-amber-200/45 hover:text-amber-100 disabled:opacity-60"
                    >
                      {busyExport === 'print-dl' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>Save Sheet</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyExport !== null}
                      onClick={() =>
                        void runExport('print-now', () =>
                          printFoldedSheet(exportOptions)
                        )
                      }
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-amber-300 px-3 text-xs font-semibold text-[#111927] transition-colors hover:bg-amber-200 disabled:opacity-60"
                    >
                      {busyExport === 'print-now' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>Print Now</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
