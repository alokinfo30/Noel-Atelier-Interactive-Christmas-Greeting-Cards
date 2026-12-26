import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampNumber,
  isAllowedShortenedUrl,
  isPublicSafeHttpUrl,
  isSafeAudioDataUrl,
  isSafeCustomMusicDataUrl,
  isSafeImageDataUrl,
  safeExternalUrl,
  safeJsonParse,
  sanitizeFileName,
  sanitizeText,
  stripDangerousKeys,
} from '../src/utils/security.ts';

test('sanitizeText strips ASCII control chars, bidi overrides, and enforces max length', () => {
  const malicious = 'Hello\u0000\u0007\u202EWorld\u2066!\u001B[31m';
  assert.equal(sanitizeText(malicious, 20), 'HelloWorld![31m');
  assert.equal(sanitizeText('a'.repeat(500), 32).length, 32);
  assert.equal(sanitizeText(12345 as unknown as string, 10), '');
  assert.equal(sanitizeText(null, 10), '');
});

test('sanitizeFileName removes path traversal and unsafe characters', () => {
  assert.equal(sanitizeFileName('../../etc/passwd'), 'etc-passwd');
  assert.equal(sanitizeFileName('atelier card<script>.png'), 'atelier-card-script-.png');
  assert.equal(sanitizeFileName('   '), 'atelier-card');
});

test('safeExternalUrl strictly permits http/https without credentials', () => {
  assert.equal(safeExternalUrl('https://example.com/card'), 'https://example.com/card');
  assert.equal(safeExternalUrl('http://example.com/path?a=1'), 'http://example.com/path?a=1');
  assert.equal(safeExternalUrl('javascript:alert(1)'), null);
  assert.equal(safeExternalUrl('JAVASCRIPT:alert(1)'), null);
  assert.equal(safeExternalUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(safeExternalUrl('vbscript:msgbox(1)'), null);
  assert.equal(safeExternalUrl('file:///etc/passwd'), null);
  assert.equal(safeExternalUrl('https://user:pass@example.com'), null);
  assert.equal(safeExternalUrl('//evil.com/phish'), null);
});

test('isSafeImageDataUrl allows png/jpeg/webp and blocks svg/html XSS payloads', () => {
  assert.equal(isSafeImageDataUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeImageDataUrl('data:image/jpeg;base64,/9j/4AAQ='), true);
  assert.equal(isSafeImageDataUrl('data:image/webp;base64,UklGRh=='), true);
  assert.equal(isSafeImageDataUrl('data:image/svg+xml;base64,PHN2Zy8+'), false);
  assert.equal(isSafeImageDataUrl('data:text/html;base64,PHNjcmlwdD4='), false);
  assert.equal(isSafeImageDataUrl('javascript:alert(1)'), false);
  assert.equal(isSafeImageDataUrl('data:image/png;base64,' + 'A'.repeat(7_000_000)), false);
});

test('isSafeAudioDataUrl validates allowed audio MIME types and size cap', () => {
  assert.equal(isSafeAudioDataUrl('data:audio/webm;base64,GkXfo59='), true);
  assert.equal(isSafeAudioDataUrl('data:audio/webm;codecs=opus;base64,GkXfo59='), true);
  assert.equal(isSafeAudioDataUrl('data:audio/wav;base64,UklGRg=='), true);
  assert.equal(isSafeAudioDataUrl('data:audio/mp4;base64,AAAAIG=='), true);
  assert.equal(isSafeAudioDataUrl('data:audio/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeAudioDataUrl('data:text/javascript;base64,YWxlcnQoMSk='), false);
  assert.equal(isSafeAudioDataUrl('data:audio/wav;base64,' + 'A'.repeat(300_000)), false);
});

test('isSafeCustomMusicDataUrl allows valid local music uploads up to 5 MB and blocks unsafe MIME types', () => {
  assert.equal(isSafeCustomMusicDataUrl('data:audio/mpeg;base64,SUQzAw=='), true);
  assert.equal(isSafeCustomMusicDataUrl('data:audio/wav;base64,UklGRg=='), true);
  assert.equal(isSafeCustomMusicDataUrl('data:audio/ogg;base64,T2dnUw=='), true);
  assert.equal(isSafeCustomMusicDataUrl('data:audio/mp4;base64,AAAAIG=='), true);
  assert.equal(isSafeCustomMusicDataUrl('data:audio/mpeg;base64,' + 'A'.repeat(600_000)), true);
  assert.equal(isSafeCustomMusicDataUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeCustomMusicDataUrl('data:text/html;base64,PHNjcmlwdD4='), false);
  assert.equal(isSafeCustomMusicDataUrl('data:audio/mpeg;base64,' + 'A'.repeat(7_000_000)), false);
});

test('safeJsonParse and stripDangerousKeys block prototype pollution', () => {
  const payload = '{"__proto__":{"polluted":true},"constructor":{"prototype":{"bad":1}},"safe":"ok"}';
  const parsed = safeJsonParse<Record<string, unknown>>(payload);
  assert.ok(parsed);
  assert.equal(({} as Record<string, unknown>).polluted, undefined);
  assert.equal(Object.prototype.hasOwnProperty.call(parsed, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(parsed, 'constructor'), false);
  assert.equal(parsed.safe, 'ok');

  const dirty = JSON.parse('{"a":1,"nested":{"prototype":{"x":2},"b":2}}');
  const cleaned = stripDangerousKeys(dirty) as { a: number; nested: { b: number; prototype?: unknown } };
  assert.equal(cleaned.a, 1);
  assert.equal(cleaned.nested.b, 2);
  assert.equal(cleaned.nested.prototype, undefined);
});

test('isPublicSafeHttpUrl blocks SSRF loopback, private, metadata, obfuscated, and credential URLs', () => {
  const blocked = [
    'http://localhost/admin',
    'http://127.0.0.1/secret',
    'http://127.5.6.7/',
    'http://0.0.0.0/',
    'http://[::1]/',
    'http://169.254.169.254/latest/meta-data/',
    'http://metadata.google.internal/computeMetadata/v1/',
    'http://10.0.0.1/internal',
    'http://172.16.0.1/internal',
    'http://192.168.1.1/router',
    'http://100.64.0.1/cgnat',
    'http://2130706433/',
    'http://0x7f000001/',
    'http://evil.local/',
    'http://admin:pass@example.com/',
    'https://example.com:8443/',
    'ftp://example.com/file',
    'file:///etc/passwd',
    'javascript:alert(1)',
  ];
  for (const url of blocked) {
    assert.equal(isPublicSafeHttpUrl(url), false, `Expected blocked URL: ${url}`);
  }

  assert.equal(isPublicSafeHttpUrl('https://atelier.example.com/?d=rabc'), true);
  assert.equal(isPublicSafeHttpUrl('http://example.com/hello'), true);
});

test('isAllowedShortenedUrl only permits HTTPS is.gd and tinyurl.com links', () => {
  assert.equal(isAllowedShortenedUrl('https://is.gd/abc123'), true);
  assert.equal(isAllowedShortenedUrl('https://tinyurl.com/y12345'), true);
  assert.equal(isAllowedShortenedUrl('http://is.gd/abc123'), false);
  assert.equal(isAllowedShortenedUrl('https://evil.com/is.gd/fake'), false);
  assert.equal(isAllowedShortenedUrl('javascript:alert(1)'), false);
});

test('clampNumber defends against NaN and Infinity', () => {
  assert.equal(clampNumber(150, 0, 100, 50), 100);
  assert.equal(clampNumber(-5, 0, 100, 50), 0);
  assert.equal(clampNumber(Number.NaN, 0, 100, 50), 50);
  assert.equal(clampNumber(Number.POSITIVE_INFINITY, 0, 100, 50), 50);
});
