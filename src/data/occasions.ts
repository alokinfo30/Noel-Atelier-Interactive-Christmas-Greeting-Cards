import type { RelationshipKey, WishStyleKey } from '../i18n/translations';

export type OccasionId =
  | 'christmas'
  | 'new-year'
  | 'diwali'
  | 'eid'
  | 'holi'
  | 'valentine'
  | 'easter'
  | 'mothers-day'
  | 'fathers-day'
  | 'thanksgiving'
  | 'birthday'
  | 'anniversary'
  | 'wedding';

export type OccasionParticleStyle =
  | 'snow'
  | 'confetti'
  | 'lanterns'
  | 'stars'
  | 'petals'
  | 'hearts';

export interface OccasionPhraseSet {
  openings: Record<WishStyleKey, string[]>;
  blessings: Record<WishStyleKey, string[]>;
  closings: Record<WishStyleKey, string[]>;
}

export interface OccasionSpec {
  id: OccasionId;
  shortCode: string;
  label: string;
  shortLabel: string;
  headline: string;
  kicker: string;
  countdownTitle: string;
  dayOfHeadline: string;
  dayOfSubtitle: string;
  defaultWish: string;
  defaultCoupon: string;
  presetLabels: [string, string, string, string];
  presetTexts: [string, string, string, string];
  particleStyle: OccasionParticleStyle;
  accentHex: string;
  skyGradient: string;
  requiresCustomDate?: boolean;
  /** Subtle ambient card glow color */
  cardAuraRgba: string;
  phrases: OccasionPhraseSet;
}

// Accurate astronomical / calendar dates for movable lunar festivals (month is 0-indexed)
const DIWALI_DATES: Record<number, [number, number]> = {
  2025: [9, 20], // Oct 20
  2026: [10, 8], // Nov 8
  2027: [9, 29], // Oct 29
  2028: [9, 17], // Oct 17
  2029: [10, 5], // Nov 5
  2030: [9, 26], // Oct 26
  2031: [10, 14], // Nov 14
  2032: [10, 2], // Nov 2
};

const EID_FITR_DATES: Record<number, [number, number]> = {
  2025: [2, 30], // Mar 30
  2026: [2, 20], // Mar 20
  2027: [2, 10], // Mar 10
  2028: [1, 27], // Feb 27
  2029: [1, 15], // Feb 15
  2030: [1, 5], // Feb 5
  2031: [0, 25], // Jan 25
  2032: [0, 14], // Jan 14
};

const HOLI_DATES: Record<number, [number, number]> = {
  2025: [2, 14], // Mar 14
  2026: [2, 4], // Mar 4
  2027: [2, 22], // Mar 22
  2028: [2, 11], // Mar 11
  2029: [2, 1], // Mar 1
  2030: [2, 20], // Mar 20
  2031: [2, 9], // Mar 9
  2032: [2, 27], // Mar 27
};

/** Exact Gregorian Easter Sunday (Meeus/Jones/Butcher algorithm) */
function computeEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day, 0, 0, 0, 0);
}

/** Returns nth weekday of a given month (weekday: 0=Sun..6=Sat, n is 1-based) */
function getNthWeekdayOfMonth(year: number, month: number, weekday: number, n: number): Date {
  const first = new Date(year, month, 1, 0, 0, 0, 0);
  const diff = (weekday - first.getDay() + 7) % 7;
  const day = 1 + diff + (n - 1) * 7;
  return new Date(year, month, day, 0, 0, 0, 0);
}

function getLookupDate(table: Record<number, [number, number]>, year: number, fallback: [number, number]): Date {
  const pair = table[year] ?? fallback;
  return new Date(year, pair[0], pair[1], 0, 0, 0, 0);
}

function getAnnualOccasionDate(id: OccasionId, year: number): Date {
  switch (id) {
    case 'christmas':
      return new Date(year, 11, 25, 0, 0, 0, 0);
    case 'new-year':
      return new Date(year, 0, 1, 0, 0, 0, 0);
    case 'diwali':
      return getLookupDate(DIWALI_DATES, year, [9, 28]);
    case 'eid':
      return getLookupDate(EID_FITR_DATES, year, [2, 18]);
    case 'holi':
      return getLookupDate(HOLI_DATES, year, [2, 14]);
    case 'valentine':
      return new Date(year, 1, 14, 0, 0, 0, 0);
    case 'easter':
      return computeEasterSunday(year);
    case 'mothers-day':
      return getNthWeekdayOfMonth(year, 4, 0, 2); // 2nd Sunday of May
    case 'fathers-day':
      return getNthWeekdayOfMonth(year, 5, 0, 3); // 3rd Sunday of June
    case 'thanksgiving':
      return getNthWeekdayOfMonth(year, 10, 4, 4); // 4th Thursday of Nov
    default:
      return new Date(year, 11, 25, 0, 0, 0, 0);
  }
}

export function getNextOccasionTarget(
  occasionId: OccasionId,
  now: Date,
  customDateIso?: string
): { target: Date; isToday: boolean; year: number } {
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);

  // Custom date occasions (Birthday, Anniversary, Wedding)
  if (
    (occasionId === 'birthday' || occasionId === 'anniversary' || occasionId === 'wedding') &&
    customDateIso
  ) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(customDateIso.trim());
    if (match) {
      const m = Number.parseInt(match[2], 10) - 1;
      const d = Number.parseInt(match[3], 10);
      if (m >= 0 && m <= 11 && d >= 1 && d <= 31) {
        if (occasionId === 'wedding') {
          // Allow wedding countdown to a specific future year or recurring anniversary
          const y = Number.parseInt(match[1], 10);
          const specific = new Date(y, m, d, 0, 0, 0, 0);
          if (specific.getTime() >= todayStart.getTime()) {
            const isToday = specific.getTime() === todayStart.getTime();
            return { target: specific, isToday, year: y };
          }
        }
        let candidate = new Date(now.getFullYear(), m, d, 0, 0, 0, 0);
        if (candidate.getTime() === todayStart.getTime()) {
          return { target: candidate, isToday: true, year: candidate.getFullYear() };
        }
        if (candidate.getTime() < todayStart.getTime()) {
          candidate = new Date(now.getFullYear() + 1, m, d, 0, 0, 0, 0);
        }
        return { target: candidate, isToday: false, year: candidate.getFullYear() };
      }
    }
  }

  // Fallback countdown for personal milestones without a chosen date yet
  if (occasionId === 'birthday' || occasionId === 'anniversary' || occasionId === 'wedding') {
    const fallback = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14, 0, 0, 0, 0);
    return { target: fallback, isToday: false, year: fallback.getFullYear() };
  }

  let candidate = getAnnualOccasionDate(occasionId, now.getFullYear());
  if (candidate.getTime() === todayStart.getTime()) {
    return { target: candidate, isToday: true, year: candidate.getFullYear() };
  }
  if (candidate.getTime() < todayStart.getTime()) {
    candidate = getAnnualOccasionDate(occasionId, now.getFullYear() + 1);
  }
  return { target: candidate, isToday: false, year: candidate.getFullYear() };
}

function defaultPhraseSet(occasionName: string): OccasionPhraseSet {
  return {
    openings: {
      heartfelt: [
        `Sending you my warmest wishes on this ${occasionName}, {name},`,
        `{name}, may this ${occasionName} fill your home with lasting joy`,
        `Celebrating you with deep gratitude this ${occasionName}, {name},`,
      ],
      funny: [
        `{name}, wishing you a joyful ${occasionName} with zero chores and extra dessert`,
        `Official ${occasionName} notice for {name}: calories do not count today`,
        `Cheers to you, {name}, may your ${occasionName} run on laughter and good food`,
      ],
      poetic: [
        `Like golden light upon quiet glass, may ${occasionName} grace your path, {name}`,
        `In every glowing spark and gentle breeze, {name}, may this ${occasionName} bring wonder`,
        `Soft glow, warm hearts, and memories stitched in gold for you, {name}`,
      ],
      formal: [
        `Warmest regards and sincere wishes to you this ${occasionName}, {name}`,
        `Wishing you peace, harmony, and continued prosperity on ${occasionName}, {name}`,
        `Please accept my heartfelt greetings for a memorable ${occasionName}, {name}`,
      ],
    },
    blessings: {
      heartfelt: [
        'and surround you with the people who make life truly luminous.',
        'bringing calm mornings, honest laughter, and dreams coming true.',
        'wrapping every corner of the year ahead in kindness and comfort.',
      ],
      funny: [
        'plus unlimited refills of your favorite comfort drink and perfect Wi-Fi.',
        'with only the best playlists, warmest hugs, and happiest surprises.',
        'and may every minor inconvenience kindly postpone itself until next year.',
      ],
      poetic: [
        'while tomorrow unfolds gently like a keepsake letter sealed in hope.',
        'turning small everyday moments into stories worth treasuring forever.',
        'carrying peace into your evenings and bright courage into your dawns.',
      ],
      formal: [
        'with gratitude for your presence and wishing you every future success.',
        'may this celebration mark the start of an inspiring and fulfilling season.',
        'extending warm wishes for good health, fulfillment, and joyful gatherings.',
      ],
    },
    closings: {
      heartfelt: [
        'With love always.',
        'Holding you close in warm thought.',
        'So grateful for you every single day.',
      ],
      funny: [
        'Now go celebrate properly!',
        'Party responsibly—or memorably.',
        'Save me a slice of whatever is delicious.',
      ],
      poetic: [
        'May the light always find you.',
        'Written in stardust and warm wishes.',
        'Here is to golden chapters ahead.',
      ],
      formal: [
        'With warmest regards.',
        'Wishing you all the very best.',
        'Sincerely and warmly.',
      ],
    },
  };
}

export const OCCASIONS: OccasionSpec[] = [
  {
    id: 'christmas',
    shortCode: 'x',
    label: 'Christmas',
    shortLabel: 'Christmas',
    headline: 'Merry Christmas',
    kicker: "Season's Greetings",
    countdownTitle: 'Countdown to Christmas',
    dayOfHeadline: 'Merry Christmas',
    dayOfSubtitle: 'Today is Christmas Day — share a warm wish with everyone you love.',
    defaultWish:
      'May your holidays glow with warm candlelight, unhurried laughter, and timeless memories with those you cherish most.',
    defaultCoupon: 'Good for 1 Cozy Hot Chocolate & Movie Night!',
    presetLabels: ['Classic', 'Heartfelt', 'Joyful', 'Peace'],
    presetTexts: [
      'May your holidays glow with warm candlelight, unhurried laughter, and timeless memories with those you cherish most.',
      'Sending love across every mile this Christmas—thank you for bringing warmth and light into every season.',
      'Wishing you sparkling mornings, sweet treats, loud laughter, and magic tucked under every ribbon!',
      'May silent snow and quiet grace fill your home with peace, health, and gentle joy into the New Year.',
    ],
    particleStyle: 'snow',
    accentHex: '#f5d07a',
    skyGradient:
      'radial-gradient(ellipse 80% 55% at 50% -8%, rgba(235, 191, 92, 0.14) 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 88% 32%, rgba(14, 68, 56, 0.42) 0%, transparent 68%), radial-gradient(ellipse 65% 65% at 12% 72%, rgba(18, 43, 86, 0.5) 0%, transparent 72%), linear-gradient(180deg, #050c1b 0%, #071923 48%, #040d18 100%)',
    cardAuraRgba: 'rgba(245, 208, 122, 0.35)',
    phrases: defaultPhraseSet('Christmas'),
  },
  {
    id: 'new-year',
    shortCode: 'ny',
    label: "New Year's Eve",
    shortLabel: 'New Year',
    headline: 'Happy New Year',
    kicker: 'January 1 Celebration',
    countdownTitle: 'Countdown to New Year',
    dayOfHeadline: 'Happy New Year!',
    dayOfSubtitle: 'A brand-new chapter begins today — toast to golden days ahead.',
    defaultWish:
      'As midnight strikes and a fresh year unfolds, may every new morning bring bold dreams, radiant health, and joyful company.',
    defaultCoupon: 'Good for 1 Celebratory Dinner Toast on Me!',
    presetLabels: ['Champagne', 'Fresh Start', 'Bold', 'Gratitude'],
    presetTexts: [
      'As midnight strikes and a fresh year unfolds, may every new morning bring bold dreams, radiant health, and joyful company.',
      'Here is to turning the page with a grateful heart—may this January 1 spark your happiest chapter yet.',
      'Out with the old worries, in with unforgettable adventures, golden memories, and unstoppable joy!',
      'Thank you for every laugh we shared this past year. Wishing you 365 days of warmth, peace, and wonder.',
    ],
    particleStyle: 'confetti',
    accentHex: '#fde68a',
    skyGradient:
      'radial-gradient(ellipse 82% 56% at 50% -10%, rgba(250, 204, 21, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 82% 28%, rgba(88, 28, 135, 0.34) 0%, transparent 68%), radial-gradient(ellipse 70% 60% at 18% 72%, rgba(23, 37, 84, 0.56) 0%, transparent 72%), linear-gradient(180deg, #07091b 0%, #0d122e 50%, #040712 100%)',
    cardAuraRgba: 'rgba(253, 230, 138, 0.4)',
    phrases: defaultPhraseSet('New Year'),
  },
  {
    id: 'diwali',
    shortCode: 'di',
    label: 'Diwali',
    shortLabel: 'Diwali',
    headline: 'Happy Diwali',
    kicker: 'Festival of Lights',
    countdownTitle: 'Countdown to Diwali',
    dayOfHeadline: 'Shubh Deepavali',
    dayOfSubtitle: 'May glowing diyas brighten every corner of your home today.',
    defaultWish:
      'May the warm glow of diyas illuminate your path with prosperity, peace, sweet mithai, and endless laughter with family.',
    defaultCoupon: 'Good for 1 Box of Homemade Sweets & Chai!',
    presetLabels: ['Lights', 'Prosperity', 'Family', 'Poetic'],
    presetTexts: [
      'May the warm glow of diyas illuminate your path with prosperity, peace, sweet mithai, and endless laughter with family.',
      'Shubh Deepavali! Wishing your home boundless abundance, bright beginnings, and golden blessings all year long.',
      'From glowing rangoli to sparkling skies, celebrating the joy and warmth you bring into our lives every day.',
      'May every flickering lamp chase away shadow and fill your evenings with calm beauty and sweet grace.',
    ],
    particleStyle: 'lanterns',
    accentHex: '#fbbf24',
    skyGradient:
      'radial-gradient(ellipse 80% 54% at 50% -8%, rgba(245, 158, 11, 0.24) 0%, transparent 62%), radial-gradient(ellipse 68% 60% at 86% 36%, rgba(127, 29, 29, 0.42) 0%, transparent 68%), radial-gradient(ellipse 70% 62% at 14% 72%, rgba(88, 28, 135, 0.36) 0%, transparent 72%), linear-gradient(180deg, #160a0d 0%, #241016 48%, #0d050a 100%)',
    cardAuraRgba: 'rgba(251, 191, 36, 0.42)',
    phrases: defaultPhraseSet('Diwali'),
  },
  {
    id: 'eid',
    shortCode: 'ei',
    label: 'Eid',
    shortLabel: 'Eid',
    headline: 'Eid Mubarak',
    kicker: 'Blessed Celebration',
    countdownTitle: 'Countdown to Eid',
    dayOfHeadline: 'Eid Mubarak',
    dayOfSubtitle: 'Wishing you a blessed, joyful, and peaceful Eid today.',
    defaultWish:
      'May this blessed Eid fill your home with serene peace, generous laughter, sweet feasts, and lasting grace for you and your family.',
    defaultCoupon: 'Good for 1 Special Eid Feast & Dessert Invite!',
    presetLabels: ['Blessings', 'Peace', 'Family', 'Warmth'],
    presetTexts: [
      'May this blessed Eid fill your home with serene peace, generous laughter, sweet feasts, and lasting grace for you and your family.',
      'Eid Mubarak! May your prayers be answered, your heart be light, and every doorstep open with warmth.',
      'Sending heartfelt hugs across the crescent moonlit sky—cherishing the kindness and light you share.',
      'Wishing you gleaming lanterns, joyful reunions, and abundant prosperity through every season ahead.',
    ],
    particleStyle: 'stars',
    accentHex: '#a7f3d0',
    skyGradient:
      'radial-gradient(ellipse 80% 54% at 50% -8%, rgba(52, 211, 153, 0.16) 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 86% 32%, rgba(6, 78, 59, 0.5) 0%, transparent 68%), radial-gradient(ellipse 68% 64% at 14% 72%, rgba(15, 23, 42, 0.6) 0%, transparent 72%), linear-gradient(180deg, #031515 0%, #052221 50%, #020b0d 100%)',
    cardAuraRgba: 'rgba(110, 231, 183, 0.34)',
    phrases: defaultPhraseSet('Eid'),
  },
  {
    id: 'holi',
    shortCode: 'ho',
    label: 'Holi',
    shortLabel: 'Holi',
    headline: 'Happy Holi',
    kicker: 'Festival of Colors',
    countdownTitle: 'Countdown to Holi',
    dayOfHeadline: 'Happy Holi!',
    dayOfSubtitle: 'May your day burst with radiant colors, music, and joy.',
    defaultWish:
      'May life splash your days with bright gulal hues of happiness, vibrant friendships, sweet gujiya, and carefree laughter.',
    defaultCoupon: 'Good for 1 Festive Brunch & Sweet Treat!',
    presetLabels: ['Colors', 'Playful', 'Friendship', 'Spring'],
    presetTexts: [
      'May life splash your days with bright gulal hues of happiness, vibrant friendships, sweet gujiya, and carefree laughter.',
      'Happy Holi! Paint every moment bold, dance a little louder, and soak up all the springtime magic.',
      'Wishing you joyful memories painted in rose, gold, teal, and marigold with the people you adore most.',
      'As spring arrives in brilliant bloom, may fresh beginnings brighten every corner of your year.',
    ],
    particleStyle: 'petals',
    accentHex: '#f472b6',
    skyGradient:
      'radial-gradient(ellipse 76% 52% at 22% -4%, rgba(236, 72, 153, 0.22) 0%, transparent 62%), radial-gradient(ellipse 70% 56% at 84% 24%, rgba(56, 189, 248, 0.2) 0%, transparent 66%), radial-gradient(ellipse 68% 60% at 50% 88%, rgba(245, 158, 11, 0.16) 0%, transparent 68%), linear-gradient(180deg, #120b24 0%, #191330 50%, #090814 100%)',
    cardAuraRgba: 'rgba(244, 114, 182, 0.36)',
    phrases: defaultPhraseSet('Holi'),
  },
  {
    id: 'valentine',
    shortCode: 'va',
    label: "Valentine's Day",
    shortLabel: 'Valentine',
    headline: "Happy Valentine's",
    kicker: 'With All My Heart',
    countdownTitle: "Countdown to Valentine's",
    dayOfHeadline: "Happy Valentine's Day",
    dayOfSubtitle: 'Celebrating love, devotion, and tender little moments today.',
    defaultWish:
      'Every quiet morning and shared laugh with you feels like my favorite love story. Thank you for filling my world with warmth.',
    defaultCoupon: 'Good for 1 Candlelight Dinner & Slow Dance!',
    presetLabels: ['Romantic', 'Sweet', 'Devoted', 'Playful'],
    presetTexts: [
      'Every quiet morning and shared laugh with you feels like my favorite love story. Thank you for filling my world with warmth.',
      'You are my calm place, my brightest spark, and my favorite adventure—today and every day.',
      'Here is to holding hands through every season and loving you even more deeply with each passing year.',
      'Roses fade and chocolates disappear, so I am officially keeping you forever. Happy Valentine’s Day!',
    ],
    particleStyle: 'hearts',
    accentHex: '#fda4af',
    skyGradient:
      'radial-gradient(ellipse 80% 54% at 50% -8%, rgba(225, 29, 72, 0.22) 0%, transparent 62%), radial-gradient(ellipse 68% 60% at 86% 34%, rgba(136, 19, 55, 0.42) 0%, transparent 68%), radial-gradient(ellipse 68% 62% at 14% 72%, rgba(76, 29, 74, 0.36) 0%, transparent 72%), linear-gradient(180deg, #16060d 0%, #240c16 50%, #0c0409 100%)',
    cardAuraRgba: 'rgba(253, 164, 175, 0.38)',
    phrases: defaultPhraseSet("Valentine's Day"),
  },
  {
    id: 'easter',
    shortCode: 'ea',
    label: 'Easter',
    shortLabel: 'Easter',
    headline: 'Happy Easter',
    kicker: 'Springtime Renewal',
    countdownTitle: 'Countdown to Easter',
    dayOfHeadline: 'Happy Easter Sunday',
    dayOfSubtitle: 'Celebrating hope, blossoming spring, and renewed joy.',
    defaultWish:
      'May this bright Easter morning bring fresh hope, gentle sunlight, blooming gardens, and sweet moments around your table.',
    defaultCoupon: 'Good for 1 Springtime Brunch & Coffee Date!',
    presetLabels: ['Renewal', 'Warmth', 'Joyful', 'Spring'],
    presetTexts: [
      'May this bright Easter morning bring fresh hope, gentle sunlight, blooming gardens, and sweet moments around your table.',
      'Wishing you pastel skies, abundant peace, and the sweet warmth of family gathered close.',
      'May the season of renewal open doors to calm happiness and bright new beginnings.',
      'Sending springtime smiles, sweet treats, and warm hugs to you and everyone you love.',
    ],
    particleStyle: 'petals',
    accentHex: '#fef08a',
    skyGradient:
      'radial-gradient(ellipse 80% 54% at 50% -8%, rgba(167, 243, 208, 0.16) 0%, transparent 62%), radial-gradient(ellipse 66% 58% at 86% 32%, rgba(196, 181, 253, 0.2) 0%, transparent 66%), radial-gradient(ellipse 68% 62% at 14% 72%, rgba(15, 50, 56, 0.5) 0%, transparent 72%), linear-gradient(180deg, #07131e 0%, #0f202c 50%, #060e16 100%)',
    cardAuraRgba: 'rgba(254, 240, 138, 0.32)',
    phrases: defaultPhraseSet('Easter'),
  },
  {
    id: 'mothers-day',
    shortCode: 'md',
    label: "Mother's Day",
    shortLabel: "Mother's Day",
    headline: "Happy Mother's Day",
    kicker: 'For Endless Grace & Love',
    countdownTitle: "Countdown to Mother's Day",
    dayOfHeadline: "Happy Mother's Day",
    dayOfSubtitle: 'Honoring the love, strength, and warmth that guide us home.',
    defaultWish:
      'Thank you for every sacrifice, gentle word, and warm embrace. You are the heart of our home and the grace behind every smile.',
    defaultCoupon: 'Good for 1 Full Pampering Day & Homemade Dinner!',
    presetLabels: ['Gratitude', 'Heartfelt', 'Flowers', 'Warm'],
    presetTexts: [
      'Thank you for every sacrifice, gentle word, and warm embrace. You are the heart of our home and the grace behind every smile.',
      'Everything kind and steady in me began with your love. Wishing you the peaceful, radiant day you deserve.',
      'Sending a bouquet of gratitude for your patience, wisdom, and endless warmth across every season.',
      'Today you lift zero fingers and receive all the tea, hugs, and appreciation in the world!',
    ],
    particleStyle: 'hearts',
    accentHex: '#f9a8d4',
    skyGradient:
      'radial-gradient(ellipse 80% 54% at 50% -8%, rgba(244, 114, 182, 0.18) 0%, transparent 62%), radial-gradient(ellipse 68% 58% at 86% 32%, rgba(157, 23, 77, 0.34) 0%, transparent 66%), radial-gradient(ellipse 68% 64% at 14% 72%, rgba(30, 41, 59, 0.56) 0%, transparent 72%), linear-gradient(180deg, #140a1a 0%, #1e1026 50%, #0b0610 100%)',
    cardAuraRgba: 'rgba(249, 168, 212, 0.34)',
    phrases: defaultPhraseSet("Mother's Day"),
  },
  {
    id: 'fathers-day',
    shortCode: 'fd',
    label: "Father's Day",
    shortLabel: "Father's Day",
    headline: "Happy Father's Day",
    kicker: 'To Our Guiding Compass',
    countdownTitle: "Countdown to Father's Day",
    dayOfHeadline: "Happy Father's Day",
    dayOfSubtitle: 'Celebrating steady wisdom, laughter, and lifelong support.',
    defaultWish:
      'Thank you for being our steady anchor, our quiet cheerleader, and our favorite storyteller. Wishing you relaxation and pride today.',
    defaultCoupon: 'Good for 1 Grill Master Evening & Favorite Treat!',
    presetLabels: ['Respect', 'Warmth', 'Funny', 'Thanks'],
    presetTexts: [
      'Thank you for being our steady anchor, our quiet cheerleader, and our favorite storyteller. Wishing you relaxation and pride today.',
      'Your strength, patience, and kindness taught me how to stand tall. Forever grateful to call you mine.',
      'Happy Father’s Day to the reigning champion of dad jokes, thermostat policing, and unconditional love!',
      'May your day be slow, your coffee strong, and your heart full knowing how deeply you are appreciated.',
    ],
    particleStyle: 'stars',
    accentHex: '#93c5fd',
    skyGradient:
      'radial-gradient(ellipse 80% 54% at 50% -8%, rgba(96, 165, 250, 0.16) 0%, transparent 62%), radial-gradient(ellipse 70% 58% at 86% 32%, rgba(30, 58, 138, 0.42) 0%, transparent 68%), radial-gradient(ellipse 68% 64% at 14% 72%, rgba(15, 23, 42, 0.62) 0%, transparent 72%), linear-gradient(180deg, #060d1c 0%, #0b1830 50%, #040914 100%)',
    cardAuraRgba: 'rgba(147, 197, 253, 0.34)',
    phrases: defaultPhraseSet("Father's Day"),
  },
  {
    id: 'thanksgiving',
    shortCode: 'th',
    label: 'Thanksgiving',
    shortLabel: 'Thanksgiving',
    headline: 'Happy Thanksgiving',
    kicker: 'Harvest & Gratitude',
    countdownTitle: 'Countdown to Thanksgiving',
    dayOfHeadline: 'Happy Thanksgiving',
    dayOfSubtitle: 'Giving thanks for warmth, friendship, and full hearts today.',
    defaultWish:
      'Wishing your table overflows with golden comfort food, honest conversation, and gratitude for every blessing gathered around you.',
    defaultCoupon: 'Good for 1 Autumn Pie & Evening Walk Together!',
    presetLabels: ['Gratitude', 'Harvest', 'Warmth', 'Funny'],
    presetTexts: [
      'Wishing your table overflows with golden comfort food, honest conversation, and gratitude for every blessing gathered around you.',
      'Above all else this year, I am deeply thankful for your laughter, loyalty, and steady presence.',
      'May crisp autumn skies and warm hearthlight surround you with peaceful joy all holiday long.',
      'Wishing you second helpings, comfy sweaters, zero dishes, and an elite post-dinner nap!',
    ],
    particleStyle: 'lanterns',
    accentHex: '#fdba74',
    skyGradient:
      'radial-gradient(ellipse 80% 54% at 50% -8%, rgba(249, 115, 22, 0.2) 0%, transparent 62%), radial-gradient(ellipse 68% 60% at 86% 36%, rgba(124, 45, 18, 0.44) 0%, transparent 68%), radial-gradient(ellipse 70% 62% at 14% 72%, rgba(69, 26, 3, 0.5) 0%, transparent 72%), linear-gradient(180deg, #140b06 0%, #24130a 50%, #0d0704 100%)',
    cardAuraRgba: 'rgba(253, 186, 116, 0.36)',
    phrases: defaultPhraseSet('Thanksgiving'),
  },
  {
    id: 'birthday',
    shortCode: 'bd',
    label: 'Birthday',
    shortLabel: 'Birthday',
    headline: 'Happy Birthday',
    kicker: 'Make a Wish Today',
    countdownTitle: 'Birthday Countdown',
    dayOfHeadline: 'Happy Birthday!',
    dayOfSubtitle: 'Celebrating another luminous trip around the sun!',
    defaultWish:
      'Wishing you a golden new year of life filled with bold adventures, sweet cake, effortless laughter, and dreams turned real.',
    defaultCoupon: 'Good for 1 Birthday Dinner & Dessert of Your Choice!',
    presetLabels: ['Classic', 'Milestone', 'Funny', 'Heartfelt'],
    presetTexts: [
      'Wishing you a golden new year of life filled with bold adventures, sweet cake, effortless laughter, and dreams turned real.',
      'May this next chapter bring you more freedom, deeper peace, and moments that make you smile in wonder.',
      'Another year wiser—or at least significantly better at pretending. Eat the extra slice of cake!',
      'The world is warmer, brighter, and far more joyful simply because you are in it. Happy Birthday!',
    ],
    particleStyle: 'confetti',
    accentHex: '#fde047',
    requiresCustomDate: true,
    skyGradient:
      'radial-gradient(ellipse 80% 54% at 50% -8%, rgba(250, 204, 21, 0.18) 0%, transparent 62%), radial-gradient(ellipse 68% 58% at 86% 32%, rgba(126, 34, 206, 0.34) 0%, transparent 68%), radial-gradient(ellipse 68% 64% at 14% 72%, rgba(15, 23, 42, 0.58) 0%, transparent 72%), linear-gradient(180deg, #0b0a1f 0%, #161133 50%, #070614 100%)',
    cardAuraRgba: 'rgba(253, 224, 71, 0.38)',
    phrases: defaultPhraseSet('Birthday'),
  },
  {
    id: 'anniversary',
    shortCode: 'an',
    label: 'Anniversary',
    shortLabel: 'Anniversary',
    headline: 'Happy Anniversary',
    kicker: 'Celebrating Together',
    countdownTitle: 'Anniversary Countdown',
    dayOfHeadline: 'Happy Anniversary!',
    dayOfSubtitle: 'Toasting every cherished memory written side by side.',
    defaultWish:
      'Here is to another year of shared sunrises, quiet understanding, and a love that only grows richer with time.',
    defaultCoupon: 'Good for 1 Weekend Getaway or Date Night!',
    presetLabels: ['Timeless', 'Romantic', 'Toast', 'Warmth'],
    presetTexts: [
      'Here is to another year of shared sunrises, quiet understanding, and a love that only grows richer with time.',
      'If I could live every chapter all over again, I would still choose you in a heartbeat. Happy Anniversary.',
      'May your home continue to echo with laughter, gentle devotion, and joyful milestones together.',
      'Cheering for the extraordinary team you two make—wishing you endless golden years ahead!',
    ],
    particleStyle: 'hearts',
    accentHex: '#fcd34d',
    requiresCustomDate: true,
    skyGradient:
      'radial-gradient(ellipse 80% 54% at 50% -8%, rgba(244, 160, 148, 0.18) 0%, transparent 62%), radial-gradient(ellipse 68% 58% at 86% 32%, rgba(136, 19, 55, 0.32) 0%, transparent 68%), radial-gradient(ellipse 68% 64% at 14% 72%, rgba(30, 41, 59, 0.56) 0%, transparent 72%), linear-gradient(180deg, #120b15 0%, #1d1122 50%, #09060c 100%)',
    cardAuraRgba: 'rgba(252, 211, 77, 0.35)',
    phrases: defaultPhraseSet('Anniversary'),
  },
  {
    id: 'wedding',
    shortCode: 'we',
    label: 'Wedding',
    shortLabel: 'Wedding',
    headline: 'Best Wishes',
    kicker: 'Forever Begins Here',
    countdownTitle: 'Wedding Countdown',
    dayOfHeadline: 'Congratulations!',
    dayOfSubtitle: 'Wishing you a lifetime of love, harmony, and joyful adventure.',
    defaultWish:
      'May your marriage be a sanctuary of laughter, gentle patience, and unforgettable journeys as two hearts walk forward as one.',
    defaultCoupon: 'Good for 1 Celebratory Dinner After the Honeymoon!',
    presetLabels: ['Classic', 'Blessing', 'Poetic', 'Toast'],
    presetTexts: [
      'May your marriage be a sanctuary of laughter, gentle patience, and unforgettable journeys as two hearts walk forward as one.',
      'Warmest congratulations! May your home be rich in grace, kindness, and golden memories for decades to come.',
      'Two paths braided into one radiant story—may every season bring deeper wonder and devotion.',
      'Raise a glass to the happy couple! Wishing you bright mornings, bold travels, and endless love.',
    ],
    particleStyle: 'stars',
    accentHex: '#f5f0e1',
    requiresCustomDate: true,
    skyGradient:
      'radial-gradient(ellipse 80% 54% at 50% -8%, rgba(254, 243, 199, 0.16) 0%, transparent 62%), radial-gradient(ellipse 68% 58% at 86% 32%, rgba(71, 85, 105, 0.38) 0%, transparent 68%), radial-gradient(ellipse 68% 64% at 14% 72%, rgba(15, 23, 42, 0.62) 0%, transparent 72%), linear-gradient(180deg, #0b101d 0%, #121a2d 50%, #070a13 100%)',
    cardAuraRgba: 'rgba(245, 240, 225, 0.34)',
    phrases: defaultPhraseSet('Wedding'),
  },
];

export function getOccasionById(id: string | null | undefined): OccasionSpec {
  return OCCASIONS.find((item) => item.id === id) ?? OCCASIONS[0];
}

export function occasionIdFromShortCode(code: unknown): OccasionId | undefined {
  if (typeof code !== 'string') return undefined;
  const matched = OCCASIONS.find((item) => item.shortCode === code || item.id === code);
  return matched?.id;
}

/** Generate a fresh tailored wish for non-Christmas occasions */
export function generateOccasionWish(options: {
  occasionId: OccasionId;
  tone: WishStyleKey;
  relationship: RelationshipKey;
  recipientName?: string;
  previousWish?: string;
}): string {
  const occasion = getOccasionById(options.occasionId);
  const name = options.recipientName?.trim() || 'friend';
  const openings = occasion.phrases.openings[options.tone];
  const blessings = occasion.phrases.blessings[options.tone];
  const closings = occasion.phrases.closings[options.tone];

  const relTag =
    options.relationship === 'parents'
      ? 'thank you for everything you do—'
      : options.relationship === 'partner'
        ? 'my heart feels so lucky beside you—'
        : options.relationship === 'kids'
          ? 'keep shining bright and dreaming big—'
          : options.relationship === 'colleague'
            ? 'it is a true pleasure working alongside you—'
            : '';

  const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const o = pick(openings).replace(/\{name\}/g, name);
    const b = pick(blessings);
    const c = pick(closings);
    const combined = relTag ? `${o} ${relTag}${b} ${c}` : `${o} ${b} ${c}`;
    if (!options.previousWish || combined.trim() !== options.previousWish.trim()) {
      return combined.slice(0, 260);
    }
  }

  return `${pick(openings).replace(/\{name\}/g, name)} ${pick(blessings)} ${pick(closings)}`.slice(0, 260);
}
