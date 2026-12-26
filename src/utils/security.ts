/**
 * Central client- & server-safe security helpers (zero external dependencies).
 * Protects against XSS URI schemes, bidirectional Unicode spoofing,
 * prototype pollution, unsafe SVG/HTML data URLs, SSRF targets, and path traversal.
 */

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

// Strips ASCII control chars (except newline/tab) and Unicode bidi override characters
const CONTROL_AND_BIDI_RE =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g;

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);

export const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/x-wav',
  'audio/aac',
]);

export const MAX_IMAGE_DATA_URL_LENGTH = 6_500_000; // ~4.8MB binary
export const MAX_AUDIO_DATA_URL_LENGTH = 260_000; // ~190KB binary for safe offline storage

/**
 * Strip control bytes and bidi override characters from untrusted text
 * and enforce a strict character cap.
 */
export function sanitizeText(value: unknown, maxLength = 280): string {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_AND_BIDI_RE, '').slice(0, Math.max(0, maxLength));
}

/**
 * Sanitize a filename before assigning to <a download>.
 * Prevents path separators and control characters.
 */
export function sanitizeFileName(name: string, fallback = 'atelier-card'): string {
  const cleaned = sanitizeText(name, 80)
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/\.{2,}/g, '.')
    .replace(/^[-._]+|[-._]+$/g, '');
  return cleaned || fallback;
}

/**
 * Validate an external navigation/share URL: strictly allows http/https only.
 * Blocks javascript:, data:, vbscript:, file:, blob:, and protocol-relative bypasses.
 */
export function safeExternalUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 4096) return null;
  if (CONTROL_AND_BIDI_RE.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.username || parsed.password) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Strict image data URL validator: blocks SVG (embedded script vector), HTML, and oversized blobs.
 */
export function isSafeImageDataUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value.length === 0 || value.length > MAX_IMAGE_DATA_URL_LENGTH) return false;
  const match = /^data:(image\/[a-z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/i.exec(value);
  if (!match) return false;
  return ALLOWED_IMAGE_MIMES.has(match[1].toLowerCase());
}

/**
 * Strict audio data URL validator for Web Audio / MediaRecorder voice notes.
 * Rejects arbitrary data URIs, scripts, or oversized payloads.
 */
export function isSafeAudioDataUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value.length === 0 || value.length > MAX_AUDIO_DATA_URL_LENGTH) return false;
  const match = /^data:(audio\/[a-z0-9+.-]+)(?:;[a-z0-9=.-]+)?;base64,([A-Za-z0-9+/=]+)$/i.exec(
    value
  );
  if (!match) return false;
  return ALLOWED_AUDIO_MIMES.has(match[1].toLowerCase());
}

export const MAX_CUSTOM_MUSIC_DATA_URL_LENGTH = 6_800_000; // ~5MB binary audio file

/**
 * Strict audio data URL validator for user-uploaded custom music files embedded locally with a card.
 */
export function isSafeCustomMusicDataUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value.length === 0 || value.length > MAX_CUSTOM_MUSIC_DATA_URL_LENGTH) return false;
  const match = /^data:(audio\/[a-z0-9+.-]+)(?:;[a-z0-9=.-]+)?;base64,([A-Za-z0-9+/=]+)$/i.exec(
    value
  );
  if (!match) return false;
  return ALLOWED_AUDIO_MIMES.has(match[1].toLowerCase());
}

/**
 * Safely parse JSON while stripping prototype-pollution keys (__proto__, constructor, prototype).
 */
export function safeJsonParse<T = unknown>(raw: string): T | null {
  if (typeof raw !== 'string' || raw.length > 1_200_000) return null;
  try {
    return JSON.parse(raw, (key, value) => {
      if (DANGEROUS_KEYS.has(key)) return undefined;
      return value;
    }) as T;
  } catch {
    return null;
  }
}

/**
 * Clone a plain object shallowly/recursively while removing dangerous prototype keys.
 */
export function stripDangerousKeys<T>(input: T, depth = 0): T {
  if (depth > 8 || input === null || typeof input !== 'object') return input;
  if (Array.isArray(input)) {
    return input.map((item) => stripDangerousKeys(item, depth + 1)) as unknown as T;
  }
  const safeObj: Record<string, unknown> = Object.create(null);
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (DANGEROUS_KEYS.has(k)) continue;
    safeObj[k] = stripDangerousKeys(v, depth + 1);
  }
  return safeObj as T;
}

/**
 * Validate whether a URL is a safe public HTTP/HTTPS target (blocks loopback,
 * RFC1918 private networks, link-local cloud metadata, credentials, and non-HTTP schemes).
 */
export function isPublicSafeHttpUrl(urlStr: string): boolean {
  if (typeof urlStr !== 'string' || urlStr.length > 2048) return false;
  if (CONTROL_AND_BIDI_RE.test(urlStr)) return false;

  let parsed: URL;
  try {
    parsed = new URL(urlStr.trim());
  } catch {
    return false;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
  if (parsed.username || parsed.password) return false;
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') return false;

  const rawHost = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!rawHost) return false;

  if (
    rawHost === 'localhost' ||
    rawHost.endsWith('.localhost') ||
    rawHost.endsWith('.local') ||
    rawHost.endsWith('.internal') ||
    rawHost === 'metadata.google.internal' ||
    rawHost === '0.0.0.0' ||
    rawHost === '::' ||
    rawHost === '::1' ||
    rawHost.startsWith('fc') ||
    rawHost.startsWith('fd') ||
    rawHost.startsWith('fe80:') ||
    rawHost.startsWith('::ffff:')
  ) {
    return false;
  }

  // Block raw IPv4 private, loopback, link-local, carrier-grade NAT, and multicast ranges
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(rawHost);
  if (ipv4Match) {
    const octets = ipv4Match.slice(1).map((n) => Number.parseInt(n, 10));
    if (octets.some((o) => Number.isNaN(o) || o < 0 || o > 255)) return false;
    const [a, b] = octets;
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 169 && b === 254) return false; // Cloud metadata & link-local
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 100 && b >= 64 && b <= 127) return false; // CGNAT
    if (a >= 224) return false; // Multicast & reserved
  }

  // Reject decimal/hex integer IP obfuscation attempts (e.g. http://2130706433 or http://0x7f000001)
  if (/^\d+$/.test(rawHost) || /^0x[0-9a-f]+$/i.test(rawHost)) {
    return false;
  }

  return true;
}

const ALLOWED_SHORTENER_HOSTS = new Set(['is.gd', 'tinyurl.com']);

/**
 * Ensure a URL returned by a URL shortener actually points to an expected HTTPS shortener domain.
 */
export function isAllowedShortenedUrl(urlStr: unknown): urlStr is string {
  const safe = safeExternalUrl(urlStr);
  if (!safe) return false;
  try {
    const parsed = new URL(safe);
    return parsed.protocol === 'https:' && ALLOWED_SHORTENER_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Clamp a numeric value cleanly inside [min, max], returning fallback if NaN/Infinity.
 */
export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}
