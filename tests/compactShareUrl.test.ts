import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeCardData,
  encodeCardData,
  parseCardUrlParams,
  type CompactCardPayload,
} from '../src/utils/compactShareUrl.ts';

test('compact URL encoding round-trips Unicode, RTL Arabic, Hindi, CJK, and emoji faithfully', () => {
  const payload: CompactCardPayload = {
    t: 'प्रिया & نور 🌸',
    f: 'Rahul 圣诞',
    c: 3,
    s: 6,
    l: 'hi',
    m: 'शुभ दीपावली! عيد مبارك ✨ 新年快乐 — repeat repeat repeat repeat repeat!',
    p: '1 special chai treat ☕',
    fl: 'r',
    oc: 'dw',
    cd: '2027-01-01',
    fp: 'm',
    k: 'star:12:34:5',
  };

  const encoded = encodeCardData(payload);
  assert.ok(encoded.length > 10);
  const decoded = decodeCardData(encoded);
  assert.ok(decoded);
  assert.equal(decoded.t, payload.t);
  assert.equal(decoded.f, payload.f);
  assert.equal(decoded.c, payload.c);
  assert.equal(decoded.s, payload.s);
  assert.equal(decoded.l, payload.l);
  assert.equal(decoded.m, payload.m);
  assert.equal(decoded.p, payload.p);
  assert.equal(decoded.fl, 'r');
  assert.equal(decoded.oc, 'dw');
  assert.equal(decoded.fp, 'm');
});

test('decodeCardData safely rejects malformed, truncated, oversized, and polluted payloads', () => {
  assert.equal(decodeCardData(null), null);
  assert.equal(decodeCardData(''), null);
  assert.equal(decodeCardData('xabc'), null);
  assert.equal(decodeCardData('r!!!not-base64!!!'), null);
  assert.equal(decodeCardData('z' + 'A'.repeat(200_000)), null);
  assert.equal(decodeCardData('z//8='), null);

  // Valid base64 JSON containing prototype-pollution attempt
  const hostileJson = '{"__proto__":{"hacked":true},"t":"Alice\u202E"}';
  const encoded = 'r' + Buffer.from(hostileJson, 'utf8').toString('base64url');
  const parsed = parseCardUrlParams(`?d=${encoded}`);
  assert.ok(parsed);
  assert.equal(({} as Record<string, unknown>).hacked, undefined);
  assert.equal(parsed.recipientName, 'Alice');
});

test('parseCardUrlParams rejects unsafe audio data URLs inside shared links', () => {
  const hostileAudio: CompactCardPayload = {
    t: 'Bob',
    vn: 'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==',
  };
  const encoded = encodeCardData(hostileAudio);
  const parsed = parseCardUrlParams(`?d=${encoded}`);
  assert.ok(parsed);
  assert.equal(parsed.voiceNoteDataUrl, null);
});
