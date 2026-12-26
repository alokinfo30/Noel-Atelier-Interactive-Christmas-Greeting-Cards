import test from 'node:test';
import assert from 'node:assert/strict';
import { OCCASIONS, getNextOccasionTarget } from '../src/data/occasions.ts';
import { getLocalizedOccasionCopy } from '../src/data/occasionTranslations.ts';
import { getRecommendedStickersForOccasion, STICKER_CATALOG } from '../src/data/stickerStamps.ts';
import { CHRISTMAS_SONGS, getDefaultSongIdForOccasion } from '../src/utils/christmasJukebox.ts';
import { buildSongWavBuffer } from '../src/utils/musicWavSynth.ts';
import { FONT_PAIRINGS, fontPairingFromShortCode } from '../src/data/fontPairings.ts';
import { generateChristmasWish } from '../src/utils/wishGenerator.ts';
import { encodeCompactWavDataUrl, formatVoiceDuration, isVoiceEmbeddableInUrl } from '../src/utils/voiceNote.ts';
import { isSafeAudioDataUrl } from '../src/utils/security.ts';
import { TRANSLATIONS, type LanguageCode } from '../src/i18n/translations.ts';

test('all 13 occasions return valid future target dates, melodies, stickers, and 10-language copy', () => {
  const now = new Date('2026-12-25T12:00:00Z');
  const langs: LanguageCode[] = ['en', 'hi', 'es', 'fr', 'de', 'pt', 'ar', 'zh', 'ja', 'ru'];

  assert.equal(OCCASIONS.length, 13);

  for (const occ of OCCASIONS) {
    const targetInfo = getNextOccasionTarget(occ.id, now, '2027-06-15');
    assert.ok(targetInfo.target instanceof Date);
    assert.ok(!Number.isNaN(targetInfo.target.getTime()));

    const songId = getDefaultSongIdForOccasion(occ.id);
    assert.ok(CHRISTMAS_SONGS.some((s) => s.id === songId), `Missing song for ${occ.id}`);

    const recs = getRecommendedStickersForOccasion(occ.id);
    assert.ok(recs.length >= 2, `Expected sticker recommendations for ${occ.id}`);

    if (occ.id !== 'christmas') {
      for (const lang of langs) {
        const loc = getLocalizedOccasionCopy(occ.id, lang, occ);
        assert.ok(loc.headline.length > 0, `Missing headline for ${occ.id} (${lang})`);
        assert.ok(loc.shortLabel.length > 0, `Missing shortLabel for ${occ.id} (${lang})`);
      }
    }
  }
});

test('sticker catalog has 20 unique stamps', () => {
  const uniqueIds = new Set(STICKER_CATALOG.map((s) => s.type));
  assert.equal(STICKER_CATALOG.length, 20);
  assert.equal(uniqueIds.size, 20);
});

test('font pairing short codes resolve safely', () => {
  assert.equal(fontPairingFromShortCode('c'), 'calligraphy');
  assert.equal(fontPairingFromShortCode('r'), 'royal-serif');
  assert.equal(fontPairingFromShortCode('m'), 'modern-editorial');
  assert.equal(fontPairingFromShortCode('invalid'), undefined);
  assert.ok(FONT_PAIRINGS['royal-serif'].recipientClass.length > 0);
});

test('combinatorial wish generator produces unique personalized wishes', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 12; i += 1) {
    const wish = generateChristmasWish({
      language: 'en',
      relationship: 'bestFriend',
      tone: 'heartfelt',
      recipientName: 'Priya',
    });
    assert.ok(wish.length > 20);
    seen.add(wish);
  }
  assert.ok(seen.size >= 8, `Expected diverse wishes, got ${seen.size}`);
});

test('compact WAV voice encoder creates a valid, safe audio data URL', () => {
  const samples = [new Float32Array(8000).map((_, i) => Math.sin(i * 0.1) * 0.4)];
  const dataUrl = encodeCompactWavDataUrl(samples, 8000, 8000);
  assert.ok(dataUrl.startsWith('data:audio/wav;base64,'));
  assert.equal(isSafeAudioDataUrl(dataUrl), true);
  assert.equal(isVoiceEmbeddableInUrl(dataUrl), true);
  assert.equal(formatVoiceDuration(65), '1:05');
  assert.equal(formatVoiceDuration(Number.NaN), '0:00');
});

test('pure-JS WAV music synthesizer renders valid RIFF/WAVE PCM headers for built-in songs', () => {
  for (const song of CHRISTMAS_SONGS) {
    const buffer = buildSongWavBuffer(song);
    assert.ok(buffer.byteLength > 44_000, `Expected non-empty WAV for song ${song.id}`);
    const bytes = new Uint8Array(buffer);
    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const wave = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    assert.equal(riff, 'RIFF');
    assert.equal(wave, 'WAVE');
  }
});

test('sharedArrivalNotice is occasion-neutral across all 10 languages', () => {
  const langs: LanguageCode[] = ['en', 'hi', 'es', 'fr', 'de', 'pt', 'ar', 'zh', 'ja', 'ru'];
  for (const lang of langs) {
    const notice = TRANSLATIONS[lang].sharedArrivalNotice;
    assert.ok(notice.length > 0, `Empty arrival notice for ${lang}`);
    assert.equal(/christmas/i.test(notice), false, `Found "christmas" in ${lang}: ${notice}`);
  }
});
