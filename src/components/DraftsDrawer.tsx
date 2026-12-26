import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, BookmarkPlus, Check, Copy, FolderOpen, Trash2, X } from 'lucide-react';
import { getOccasionById } from '../data/occasions';
import { METALLIC_FOILS } from '../data/metallicFoils';
import type { CardDraft } from '../utils/draftsStorage';

interface DraftsDrawerProps {
  isOpen: boolean;
  drafts: CardDraft[];
  currentRecipientName: string;
  onClose: () => void;
  onSaveCurrent: (customTitle?: string) => Promise<void> | void;
  onLoadDraft: (draft: CardDraft) => void;
  onDuplicateDraft: (id: string) => void;
  onDeleteDraft: (id: string) => void;
}

function formatSavedTime(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return 'Saved locally';
  }
}

export function DraftsDrawer({
  isOpen,
  drafts,
  currentRecipientName,
  onClose,
  onSaveCurrent,
  onLoadDraft,
  onDuplicateDraft,
  onDeleteDraft,
}: DraftsDrawerProps) {
  const [titleInput, setTitleInput] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const handleSave = async () => {
    await onSaveCurrent(titleInput.trim() || undefined);
    setTitleInput('');
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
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
          className="fixed inset-0 z-50 flex items-end justify-end bg-[#030812]/78 backdrop-blur-sm sm:items-stretch"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drafts-drawer-title"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[88vh] w-full flex-col border-t border-amber-200/20 bg-[#081326] shadow-[-24px_0_70px_rgba(0,0,0,0.8)] sm:h-full sm:max-w-md sm:border-t-0 sm:border-l"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <h2
                  id="drafts-drawer-title"
                  className="font-display flex items-center gap-2 text-2xl font-semibold text-amber-50"
                >
                  <Bookmark className="h-5 w-5 text-amber-300" aria-hidden="true" />
                  <span>Saved Drafts</span>
                </h2>
                <p className="mt-1 text-xs text-slate-300/85">
                  Stored privately in your browser — works 100% offline.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drafts drawer"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-white/10 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Save Current Form */}
            <div className="border-b border-white/10 bg-[#060f1f] px-5 py-4">
              <label
                htmlFor="draft-title-input"
                className="block text-[11px] font-medium tracking-wide text-amber-100/90 uppercase"
              >
                Save current card
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="draft-title-input"
                  type="text"
                  maxLength={48}
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder={
                    currentRecipientName.trim()
                      ? `For ${currentRecipientName.trim()}`
                      : 'e.g. Mom Diwali Card'
                  }
                  className="min-h-[44px] flex-1 rounded-xl border border-white/15 bg-[#0b182e] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400/75 focus:border-amber-300/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/40"
                />
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-300 ${
                    justSaved
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-amber-300 text-[#111927] hover:bg-amber-200'
                  }`}
                >
                  {justSaved ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                      <span>Save</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Saved Drafts List */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {drafts.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 px-6 py-12 text-center">
                  <FolderOpen className="h-8 w-8 text-amber-200/50" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium text-amber-50">
                    No saved drafts yet
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Save multiple holiday cards for family, friends, and colleagues to come back and edit anytime.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {drafts.map((draft) => {
                    const occasion = getOccasionById(draft.occasionId);
                    const foil = METALLIC_FOILS[draft.foilFinish ?? 'gold'];
                    return (
                      <div
                        key={draft.id}
                        className="rounded-xl border border-white/12 bg-[#0c1a30] p-3.5 transition-colors hover:border-amber-200/35"
                      >
                        <div className="flex items-start gap-3">
                          {draft.photoDataUrl ? (
                            <img
                              src={draft.photoDataUrl}
                              alt={`${draft.title} portrait thumbnail`}
                              referrerPolicy="no-referrer"
                              className="h-12 w-12 shrink-0 rounded-lg border border-amber-200/35 object-cover"
                            />
                          ) : (
                            <div
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/15"
                              style={{ backgroundImage: foil.swatchGradient }}
                            >
                              <span className="font-display text-lg font-bold text-[#141414]">
                                {(draft.recipientName.trim()[0] || occasion.shortLabel[0]).toUpperCase()}
                              </span>
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-amber-50">
                              {draft.title}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-300/80">
                              <span style={{ color: occasion.accentHex }}>
                                {occasion.shortLabel}
                              </span>
                              <span aria-hidden="true" className="mx-1.5 text-slate-500">
                                ·
                              </span>
                              <span>{foil.defaultName}</span>
                            </p>
                            <p className="mt-1 text-[11px] text-slate-400">
                              {formatSavedTime(draft.updatedAt)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center gap-2 border-t border-white/8 pt-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              onLoadDraft(draft);
                              onClose();
                            }}
                            className="inline-flex min-h-[38px] flex-1 items-center justify-center rounded-lg border border-amber-300/40 bg-amber-300/15 px-3 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-300/25 focus-visible:outline-2 focus-visible:outline-amber-300"
                          >
                            Open Draft
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateDraft(draft.id)}
                            aria-label={`Duplicate ${draft.title}`}
                            title="Duplicate draft"
                            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-white/12 bg-white/5 text-slate-200 transition-colors hover:border-amber-200/40 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-300"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteDraft(draft.id)}
                            aria-label={`Delete ${draft.title}`}
                            title="Delete draft"
                            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-rose-400/25 bg-rose-500/10 text-rose-200 transition-colors hover:bg-rose-500/20 focus-visible:outline-2 focus-visible:outline-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
