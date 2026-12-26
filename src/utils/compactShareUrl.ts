import type { PlacedSticker } from '../data/stickerStamps';
import {
  decodeStickersFromParam,
  encodeStickersToParam,
} from '../data/stickerStamps';
import type { LanguageCode } from '../i18n/translations';
import { isSupportedLanguage } from '../i18n/translations';
import {
  METALLIC_FOILS,
  foilIdFromShortCode,
  type MetallicFoilId,
} from '../data/metallicFoils';
import {
  getOccasionById,
  occasionIdFromShortCode,
  type OccasionId,
} from '../data/occasions';
import {
  FONT_PAIRINGS,
  fontPairingFromShortCode,
  type FontPairingId,
} from '../data/fontPairings';
import {
  isAllowedShortenedUrl,
  isPublicSafeHttpUrl,
  isSafeAudioDataUrl,
  safeJsonParse,
  sanitizeText,
  stripDangerousKeys,
} from './security';

export interface CompactCardPayload {
  /** recipientName */
  t?: string;
  /** senderName */
  f?: string;
  /** cardId */
  c?: number;
  /** songId */
  s?: number;
  /** language */
  l?: LanguageCode;
  /** message */
  m?: string;
  /** couponText */
  p?: string;
  /** encoded stickers */
  k?: string;
  /** metallic foil finish shortCode: g | r | p */
  fl?: 'g' | 'r' | 'p';
  /** occasion shortCode */
  oc?: string;
  /** optional custom date ISO (YYYY-MM-DD) for birthday/anniversary/wedding */
  cd?: string;
  /** font pairing shortCode: c | r | m */
  fp?: 'c' | 'r' | 'm';
  /** optional compact base64 audio data URL for short voice greetings */
  vn?: string;
}

// --- Lossless UTF-8 LZ-Byte Compression -> URL-Safe Base64 ---
// Uses an escape byte (0xFF) for back-references [0xFF, distance(1..255), length(4..255)]
// Literal 0xFF bytes are encoded as [0xFF, 0x00]. Guaranteed 100% lossless for all UTF-8.

function lzCompressBytes(input: Uint8Array): Uint8Array {
  const out: number[] = [];
  let i = 0;

  while (i < input.length) {
    let bestLen = 0;
    let bestDist = 0;
    const maxDist = Math.min(i, 255);
    const maxLen = Math.min(input.length - i, 255);

    if (maxLen >= 4) {
      for (let dist = 1; dist <= maxDist; dist += 1) {
        let len = 0;
        while (len < maxLen && input[i - dist + len] === input[i + len]) {
          len += 1;
        }
        if (len > bestLen) {
          bestLen = len;
          bestDist = dist;
          if (bestLen === maxLen) break;
        }
      }
    }

    if (bestLen >= 4) {
      out.push(0xff, bestDist, bestLen);
      i += bestLen;
    } else {
      const byte = input[i];
      if (byte === 0xff) {
        out.push(0xff, 0x00);
      } else {
        out.push(byte);
      }
      i += 1;
    }
  }

  return new Uint8Array(out);
}

function lzDecompressBytes(input: Uint8Array): Uint8Array {
  const out: number[] = [];
  let i = 0;

  while (i < input.length) {
    const byte = input[i];
    if (byte === 0xff) {
      const next = input[i + 1];
      if (next === 0x00) {
        out.push(0xff);
        i += 2;
      } else {
        const dist = next;
        const len = input[i + 2];
        if (!dist || !len || dist > out.length) {
          throw new Error('Invalid compressed stream');
        }
        for (let k = 0; k < len; k += 1) {
          out.push(out[out.length - dist]);
        }
        i += 3;
      }
    } else {
      out.push(byte);
      i += 1;
    }
  }

  return new Uint8Array(out);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeCardData(payload: CompactCardPayload): string {
  const json = JSON.stringify(payload);
  const rawBytes = new TextEncoder().encode(json);
  const compressed = lzCompressBytes(rawBytes);

  // Prefix 'z' if compressed is smaller, else 'r' (raw) for shortest possible URL
  if (compressed.length < rawBytes.length) {
    return `z${bytesToBase64Url(compressed)}`;
  }
  return `r${bytesToBase64Url(rawBytes)}`;
}

export function decodeCardData(encoded: string | null): CompactCardPayload | null {
  if (!encoded || encoded.length < 2 || encoded.length > 160_000) return null;
  try {
    const mode = encoded[0];
    if (mode !== 'z' && mode !== 'r') return null;
    const body = encoded.slice(1);
    const bytes = base64UrlToBytes(body);
    const jsonBytes = mode === 'z' ? lzDecompressBytes(bytes) : bytes;
    if (jsonBytes.length > 320_000) return null;
    const json = new TextDecoder().decode(jsonBytes);
    const parsed = safeJsonParse<CompactCardPayload>(json);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return stripDangerousKeys(parsed);
  } catch {
    return null;
  }
}

export function buildCompactCardUrl(options: {
  recipientName: string;
  senderName: string;
  cardId: number;
  songId: number;
  language: LanguageCode;
  message: string;
  defaultMessage: string;
  couponText: string;
  defaultCoupon: string;
  stickers: PlacedSticker[];
  foilFinish: MetallicFoilId;
  occasionId?: OccasionId;
  customDateIso?: string;
  fontPairing?: FontPairingId;
  voiceNoteDataUrl?: string | null;
}): string {
  if (typeof window === 'undefined') return '';

  const payload: CompactCardPayload = {};
  const cleanRecipient = sanitizeText(options.recipientName, 32).trim();
  const cleanSender = sanitizeText(options.senderName, 32).trim();
  if (cleanRecipient) payload.t = cleanRecipient;
  if (cleanSender) payload.f = cleanSender;
  if (options.cardId !== 1) payload.c = options.cardId;
  if (options.songId !== 1) payload.s = options.songId;
  if (options.language !== 'en') payload.l = options.language;
  if (options.foilFinish !== 'gold') {
    payload.fl = METALLIC_FOILS[options.foilFinish].shortCode;
  }
  if (options.occasionId && options.occasionId !== 'christmas') {
    payload.oc = getOccasionById(options.occasionId).shortCode;
  }
  if (options.customDateIso && /^\d{4}-\d{2}-\d{2}$/.test(options.customDateIso)) {
    payload.cd = options.customDateIso;
  }
  if (options.fontPairing && options.fontPairing !== 'calligraphy') {
    payload.fp = FONT_PAIRINGS[options.fontPairing].shortCode;
  }

  const trimmedMsg = sanitizeText(options.message, 280).trim();
  if (trimmedMsg && trimmedMsg !== options.defaultMessage.trim()) {
    payload.m = trimmedMsg;
  }

  const trimmedCoupon = sanitizeText(options.couponText, 90).trim();
  if (trimmedCoupon && trimmedCoupon !== options.defaultCoupon.trim()) {
    payload.p = trimmedCoupon;
  }

  if (options.stickers.length > 0) {
    payload.k = encodeStickersToParam(options.stickers);
  }

  // Only embed compact safe audio clips inside the URL so links stay fast & shareable
  if (
    options.voiceNoteDataUrl &&
    options.voiceNoteDataUrl.length <= 28_000 &&
    isSafeAudioDataUrl(options.voiceNoteDataUrl)
  ) {
    payload.vn = options.voiceNoteDataUrl;
  }

  const encoded = encodeCardData(payload);
  const url = new URL(window.location.href);
  url.search = `d=${encoded}`;
  return url.toString();
}

export function parseCardUrlParams(search: string) {
  const params = new URLSearchParams(search);
  const compactParam = params.get('d');

  if (compactParam) {
    const decoded = decodeCardData(compactParam);
    if (decoded) {
      return {
        hasSharedData: true,
        recipientName:
          typeof decoded.t === 'string' ? sanitizeText(decoded.t, 32) : undefined,
        senderName:
          typeof decoded.f === 'string' ? sanitizeText(decoded.f, 32) : undefined,
        cardId:
          typeof decoded.c === 'number' && Number.isInteger(decoded.c)
            ? decoded.c
            : undefined,
        songId:
          typeof decoded.s === 'number' && Number.isInteger(decoded.s)
            ? decoded.s
            : undefined,
        language: isSupportedLanguage(decoded.l) ? decoded.l : undefined,
        message:
          typeof decoded.m === 'string' ? sanitizeText(decoded.m, 280) : undefined,
        couponText:
          typeof decoded.p === 'string' ? sanitizeText(decoded.p, 90) : undefined,
        stickers:
          typeof decoded.k === 'string' ? decodeStickersFromParam(decoded.k) : [],
        foilFinish: foilIdFromShortCode(decoded.fl),
        occasionId: occasionIdFromShortCode(decoded.oc),
        customDateIso:
          typeof decoded.cd === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(decoded.cd)
            ? decoded.cd
            : undefined,
        fontPairing: fontPairingFromShortCode(decoded.fp),
        voiceNoteDataUrl: isSafeAudioDataUrl(decoded.vn) ? decoded.vn : null,
      };
    }
  }

  // Backward compatibility with legacy ?to=&from=&card=... links
  const toParam = params.get('to');
  const fromParam = params.get('from');
  const cardParam = params.get('card');
  const msgParam = params.get('msg');
  const songParam = params.get('song');
  const couponParam = params.get('coupon');
  const langParam = params.get('lang');
  const stampsParam = params.get('stamps');
  const foilParam = params.get('foil');

  const hasLegacy = Boolean(
    toParam ||
      fromParam ||
      cardParam ||
      msgParam ||
      couponParam ||
      stampsParam ||
      langParam ||
      foilParam
  );

  if (!hasLegacy) return null;

  return {
    hasSharedData: true,
    recipientName: toParam !== null ? sanitizeText(toParam, 32) : undefined,
    senderName: fromParam !== null ? sanitizeText(fromParam, 32) : undefined,
    cardParam,
    songParam,
    language: isSupportedLanguage(langParam) ? langParam : undefined,
    message:
      msgParam !== null && msgParam.trim() ? sanitizeText(msgParam, 280) : undefined,
    couponText:
      couponParam !== null && couponParam.trim()
        ? sanitizeText(couponParam, 90)
        : undefined,
    stickers: decodeStickersFromParam(stampsParam),
    foilFinish: foilIdFromShortCode(foilParam),
    occasionId: occasionIdFromShortCode(params.get('occasion')),
    customDateIso: undefined as string | undefined,
    fontPairing: fontPairingFromShortCode(params.get('font')),
    voiceNoteDataUrl: null as string | null,
  };
}

// --- Automatic URL Shortener (Server Proxy -> is.gd -> TinyURL -> Compact Fallback) ---
const shortUrlCache = new Map<string, string>();

export async function shortenCardUrl(compactUrl: string): Promise<{
  url: string;
  isShortened: boolean;
}> {
  if (!compactUrl) {
    return { url: '', isShortened: false };
  }

  const cached = shortUrlCache.get(compactUrl);
  if (cached) {
    return { url: cached, isShortened: true };
  }

  if (!isPublicSafeHttpUrl(compactUrl)) {
    return { url: compactUrl, isShortened: false };
  }

  // 1. Try server-side proxy (/api/shorten-url) to avoid browser CORS restrictions
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch('/api/shorten-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: compactUrl }),
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (res.ok) {
      const data = (await res.json()) as { shortUrl?: unknown };
      if (isAllowedShortenedUrl(data?.shortUrl)) {
        shortUrlCache.set(compactUrl, data.shortUrl);
        return { url: data.shortUrl, isShortened: true };
      }
    }
  } catch {
    // Fall through to direct CORS-friendly APIs
  }

  // 2. Direct CORS-friendly is.gd HTTPS JSON API
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3800);
    const res = await fetch(
      `https://is.gd/create.php?format=json&url=${encodeURIComponent(compactUrl)}`,
      { signal: controller.signal }
    );
    window.clearTimeout(timer);

    if (res.ok) {
      const data = (await res.json()) as { shorturl?: unknown };
      if (isAllowedShortenedUrl(data?.shorturl)) {
        shortUrlCache.set(compactUrl, data.shorturl);
        return { url: data.shorturl, isShortened: true };
      }
    }
  } catch {
    // Fall through to TinyURL
  }

  // 3. Direct TinyURL HTTPS fallback
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3800);
    const res = await fetch(
      `https://tinyurl.com/api-create.php?url=${encodeURIComponent(compactUrl)}`,
      { signal: controller.signal }
    );
    window.clearTimeout(timer);

    if (res.ok) {
      const text = (await res.text()).trim();
      if (isAllowedShortenedUrl(text)) {
        shortUrlCache.set(compactUrl, text);
        return { url: text, isShortened: true };
      }
    }
  } catch {
    // Offline or blocked — fall back to compact ?d= URL
  }

  return { url: compactUrl, isShortened: false };
}
