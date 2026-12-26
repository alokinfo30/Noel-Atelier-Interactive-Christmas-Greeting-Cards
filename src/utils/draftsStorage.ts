import type { OccasionId } from '../data/occasions';
import type { MetallicFoilId } from '../data/metallicFoils';
import type { PlacedSticker } from '../data/stickerStamps';
import type { LanguageCode, PhotoFrameStyle } from '../i18n/translations';
import {
  isSafeAudioDataUrl,
  isSafeImageDataUrl,
  safeJsonParse,
  sanitizeText,
  stripDangerousKeys,
} from './security';

export interface CardDraft {
  id: string;
  title: string;
  updatedAt: number;
  occasionId: OccasionId;
  customDateIso?: string;
  recipientName: string;
  senderName: string;
  message: string;
  couponText: string;
  cardId: number;
  songId: number;
  language: LanguageCode;
  foilFinish: MetallicFoilId;
  stickers: PlacedSticker[];
  photoDataUrl: string | null;
  photoFrameStyle: PhotoFrameStyle;
  photoCaption: string;
  voiceNoteDataUrl?: string | null;
}

const DRAFTS_STORAGE_KEY = 'noel_atelier_saved_drafts_v1';
const MAX_DRAFTS = 24;

function compressImageForStorage(dataUrl: string | null): Promise<string | null> {
  if (!dataUrl || typeof document === 'undefined') return Promise.resolve(dataUrl);
  // Skip compression if already compact
  if (dataUrl.length < 48_000) return Promise.resolve(dataUrl);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 400;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

export function loadDrafts(): CardDraft[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = safeJsonParse<unknown>(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is CardDraft =>
        Boolean(item && typeof item === 'object' && typeof (item as CardDraft).id === 'string')
      )
      .map((item) => {
        const clean = stripDangerousKeys(item);
        return {
          ...clean,
          title: sanitizeText(clean.title, 48) || 'Untitled Keepsake',
          recipientName: sanitizeText(clean.recipientName, 32),
          senderName: sanitizeText(clean.senderName, 32),
          message: sanitizeText(clean.message, 280),
          couponText: sanitizeText(clean.couponText, 90),
          photoCaption: sanitizeText(clean.photoCaption, 60),
          photoDataUrl: isSafeImageDataUrl(clean.photoDataUrl) ? clean.photoDataUrl : null,
          voiceNoteDataUrl: isSafeAudioDataUrl(clean.voiceNoteDataUrl)
            ? clean.voiceNoteDataUrl
            : null,
        };
      })
      .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
      .slice(0, MAX_DRAFTS);
  } catch {
    return [];
  }
}

function persistDrafts(drafts: CardDraft[]): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.setItem(
      DRAFTS_STORAGE_KEY,
      JSON.stringify(drafts.slice(0, MAX_DRAFTS))
    );
    return true;
  } catch {
    // Quota exceeded fallback: retry after dropping oldest or photo payloads
    try {
      const stripped = drafts.slice(0, MAX_DRAFTS).map((d, idx) =>
        idx > 2 ? { ...d, photoDataUrl: null } : d
      );
      window.localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(stripped));
      return true;
    } catch {
      return false;
    }
  }
}

export async function saveDraftEntry(
  input: Omit<CardDraft, 'id' | 'updatedAt' | 'title'> & { title?: string }
): Promise<{ drafts: CardDraft[]; saved: CardDraft | null }> {
  const existing = loadDrafts();
  const compactPhoto = await compressImageForStorage(input.photoDataUrl);
  const title =
    input.title?.trim() ||
    (input.recipientName.trim()
      ? `For ${input.recipientName.trim()}`
      : 'Untitled Keepsake');

  const safeVoice = isSafeAudioDataUrl(input.voiceNoteDataUrl)
    ? input.voiceNoteDataUrl
    : null;
  const saved: CardDraft = {
    ...input,
    id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: sanitizeText(title, 48),
    recipientName: sanitizeText(input.recipientName, 32),
    senderName: sanitizeText(input.senderName, 32),
    message: sanitizeText(input.message, 280),
    couponText: sanitizeText(input.couponText, 90),
    photoCaption: sanitizeText(input.photoCaption, 60),
    updatedAt: Date.now(),
    photoDataUrl: isSafeImageDataUrl(compactPhoto) ? compactPhoto : null,
    voiceNoteDataUrl: safeVoice,
  };

  const next = [saved, ...existing].slice(0, MAX_DRAFTS);
  const ok = persistDrafts(next);
  return { drafts: ok ? loadDrafts() : existing, saved: ok ? saved : null };
}

export function deleteDraftEntry(id: string): CardDraft[] {
  const next = loadDrafts().filter((d) => d.id !== id);
  persistDrafts(next);
  return next;
}

export function duplicateDraftEntry(id: string): CardDraft[] {
  const existing = loadDrafts();
  const source = existing.find((d) => d.id === id);
  if (!source) return existing;
  const copy: CardDraft = {
    ...source,
    id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: `${source.title} (Copy)`.slice(0, 48),
    updatedAt: Date.now(),
  };
  const next = [copy, ...existing].slice(0, MAX_DRAFTS);
  persistDrafts(next);
  return next;
}
