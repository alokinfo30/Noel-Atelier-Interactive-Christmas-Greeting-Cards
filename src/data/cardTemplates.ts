export type CardAnimationStyle =
  | 'royal-shimmer'
  | 'fireplace-hearth'
  | 'winter-frost'
  | 'workshop-candy'
  | 'nordic-botanical'
  | 'starry-bokeh';

export interface CardTemplate {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  editionLabel: string;
  imageSrc: string;
  imageFramingClass: string;
  fallbackGradient: string;
  scrimClass: string;
  borderGradient: string;
  innerBorderColor: string;
  outerGlowShadow: string;
  kickerTextClass: string;
  greetingHeadingClass: string;
  recipientTextClass: string;
  messageTextClass: string;
  senderLabelClass: string;
  senderNameClass: string;
  dividerClass: string;
  accentHex: string;
  secondaryHex: string;
  isLightSurface: boolean;
  animationStyle: CardAnimationStyle;
}

export const CARD_TEMPLATES: CardTemplate[] = [
  {
    id: 1,
    slug: 'royal-midnight-gold',
    name: 'Royal Midnight & Gold',
    subtitle: 'Velvet midnight navy with embossed gold foil pine',
    editionLabel: '01 · Classic Luxury',
    imageSrc: '/src/assets/images/card_royal_midnight_1797237890650.jpg',
    imageFramingClass: 'scale-[1.26] object-center',
    fallbackGradient:
      'radial-gradient(circle at 50% 25%, #162b56 0%, #09142b 58%, #040917 100%)',
    scrimClass:
      'bg-gradient-to-b from-[#060f24]/65 via-[#071229]/55 to-[#050c1c]/80',
    borderGradient:
      'linear-gradient(125deg, #8f6b29, #f7e199, #c89b3c, #fff3c4, #8f6b29)',
    innerBorderColor: 'rgba(245, 212, 135, 0.38)',
    outerGlowShadow:
      '0 28px 70px -16px rgba(4, 10, 26, 0.9), 0 0 42px -8px rgba(235, 191, 92, 0.34)',
    kickerTextClass: 'text-amber-200/85',
    greetingHeadingClass: 'text-amber-50',
    recipientTextClass:
      'bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(245,198,90,0.42)]',
    messageTextClass: 'text-slate-100/95',
    senderLabelClass: 'text-amber-200/75',
    senderNameClass: 'text-amber-100',
    dividerClass: 'from-transparent via-amber-300/60 to-transparent',
    accentHex: '#f5d487',
    secondaryHex: '#c89b3c',
    isLightSurface: false,
    animationStyle: 'royal-shimmer',
  },
  {
    id: 2,
    slug: 'cozy-fireplace-red',
    name: 'Cozy Fireplace Red',
    subtitle: 'Warm crimson tartan with fireside holly & gold',
    editionLabel: '02 · Fireside Warmth',
    imageSrc: '/src/assets/images/card_fireplace_red_1797237892539.jpg',
    imageFramingClass: 'scale-[1.54] object-[50%_52%]',
    fallbackGradient:
      'radial-gradient(circle at 50% 30%, #6b1523 0%, #3d0a13 62%, #22050a 100%)',
    scrimClass:
      'bg-gradient-to-b from-[#2b070e]/55 via-[#390a13]/52 to-[#22050a]/75',
    borderGradient:
      'linear-gradient(125deg, #9e2a2b, #f3c87d, #b83b3b, #fae2b0, #7f1d1d)',
    innerBorderColor: 'rgba(246, 206, 138, 0.42)',
    outerGlowShadow:
      '0 28px 70px -16px rgba(34, 5, 10, 0.9), 0 0 46px -8px rgba(220, 82, 62, 0.36)',
    kickerTextClass: 'text-amber-200/90',
    greetingHeadingClass: 'text-rose-50',
    recipientTextClass:
      'bg-gradient-to-r from-amber-100 via-orange-100 to-amber-300 bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(245,165,92,0.45)]',
    messageTextClass: 'text-rose-50/95',
    senderLabelClass: 'text-amber-200/80',
    senderNameClass: 'text-amber-100',
    dividerClass: 'from-transparent via-amber-300/65 to-transparent',
    accentHex: '#f6ce8a',
    secondaryHex: '#dc523e',
    isLightSurface: false,
    animationStyle: 'fireplace-hearth',
  },
  {
    id: 3,
    slug: 'winter-wonderland',
    name: 'Winter Wonderland',
    subtitle: 'Icy silver frost filigree & crystalline snowflakes',
    editionLabel: '03 · Frosted Silver',
    imageSrc: '/src/assets/images/card_winter_wonderland_1797237893503.jpg',
    imageFramingClass: 'scale-[1.16] object-center',
    fallbackGradient:
      'radial-gradient(circle at 50% 25%, #2b4e6e 0%, #173047 58%, #0d1d2e 100%)',
    scrimClass:
      'bg-gradient-to-b from-[#0d2236]/55 via-[#132f48]/45 to-[#0a1b2c]/72',
    borderGradient:
      'linear-gradient(125deg, #6b8fae, #f0f9ff, #9ec4e0, #ffffff, #5f83a3)',
    innerBorderColor: 'rgba(219, 239, 255, 0.45)',
    outerGlowShadow:
      '0 28px 70px -16px rgba(9, 25, 42, 0.88), 0 0 44px -8px rgba(173, 219, 255, 0.36)',
    kickerTextClass: 'text-sky-100/90',
    greetingHeadingClass: 'text-white',
    recipientTextClass:
      'bg-gradient-to-r from-white via-sky-100 to-slate-200 bg-clip-text text-transparent drop-shadow-[0_2px_16px_rgba(186,230,253,0.5)]',
    messageTextClass: 'text-sky-50/95',
    senderLabelClass: 'text-sky-200/80',
    senderNameClass: 'text-white',
    dividerClass: 'from-transparent via-sky-200/70 to-transparent',
    accentHex: '#e0f2fe',
    secondaryHex: '#93c5fd',
    isLightSurface: false,
    animationStyle: 'winter-frost',
  },
  {
    id: 4,
    slug: 'santas-workshop',
    name: "Santa's Workshop",
    subtitle: 'Playful scarlet, spruce evergreen & candy cane trim',
    editionLabel: '04 · Storybook Holiday',
    imageSrc: '/src/assets/images/card_santas_workshop_1797237894185.jpg',
    imageFramingClass: 'scale-[1.02] object-center',
    fallbackGradient:
      'radial-gradient(circle at 50% 35%, #5c281b 0%, #372a18 58%, #1e1810 100%)',
    scrimClass:
      'bg-[radial-gradient(ellipse_at_center,rgba(36,16,12,0.72)_0%,rgba(28,18,12,0.45)_62%,rgba(20,12,10,0.35)_100%)]',
    borderGradient:
      'repeating-linear-gradient(135deg, #c81d25 0px, #c81d25 14px, #fbf6ee 14px, #fbf6ee 28px, #1b5e3a 28px, #1b5e3a 42px)',
    innerBorderColor: 'rgba(252, 232, 185, 0.48)',
    outerGlowShadow:
      '0 28px 70px -16px rgba(24, 10, 8, 0.9), 0 0 42px -8px rgba(212, 62, 54, 0.34)',
    kickerTextClass: 'text-amber-100/95',
    greetingHeadingClass: 'text-amber-50',
    recipientTextClass:
      'bg-gradient-to-r from-amber-100 via-yellow-50 to-rose-200 bg-clip-text text-transparent drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]',
    messageTextClass: 'text-amber-50/95',
    senderLabelClass: 'text-amber-200/90',
    senderNameClass: 'text-amber-50',
    dividerClass: 'from-transparent via-amber-200/75 to-transparent',
    accentHex: '#fcd34d',
    secondaryHex: '#dc2626',
    isLightSurface: false,
    animationStyle: 'workshop-candy',
  },
  {
    id: 5,
    slug: 'minimalist-nordic-pine',
    name: 'Minimalist Nordic Pine',
    subtitle: 'Archival cream cotton paper & forest pine botanicals',
    editionLabel: '05 · Scandinavian Print',
    imageSrc: '/src/assets/images/card_nordic_pine_1797237896710.jpg',
    imageFramingClass: 'scale-[1.48] object-[50%_54%]',
    fallbackGradient:
      'linear-gradient(165deg, #f5efe2 0%, #ebe3d2 55%, #e2d7c2 100%)',
    scrimClass:
      'bg-[radial-gradient(ellipse_at_center,rgba(247,242,231,0.82)_0%,rgba(244,238,225,0.45)_68%,rgba(232,223,205,0.18)_100%)]',
    borderGradient:
      'linear-gradient(125deg, #1b4332, #b89855, #2d5a43, #d8be82, #1b4332)',
    innerBorderColor: 'rgba(27, 67, 50, 0.28)',
    outerGlowShadow:
      '0 28px 70px -16px rgba(4, 15, 14, 0.85), 0 0 38px -10px rgba(214, 198, 158, 0.3)',
    kickerTextClass: 'text-[#28543d]',
    greetingHeadingClass: 'text-[#153526]',
    recipientTextClass:
      'text-[#173d2b] drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]',
    messageTextClass: 'text-[#23382c]',
    senderLabelClass: 'text-[#486353]',
    senderNameClass: 'text-[#153526]',
    dividerClass: 'from-transparent via-[#28543d]/45 to-transparent',
    accentHex: '#1f4d36',
    secondaryHex: '#a3823e',
    isLightSurface: true,
    animationStyle: 'nordic-botanical',
  },
  {
    id: 6,
    slug: 'golden-starry-night',
    name: 'Golden Starry Night',
    subtitle: 'Obsidian sky with sparkling gold stars & bokeh lights',
    editionLabel: '06 · Celestial Glow',
    imageSrc: '/src/assets/images/card_starry_night_1797237895672.jpg',
    imageFramingClass: 'scale-[1.02] object-center',
    fallbackGradient:
      'radial-gradient(circle at 50% 25%, #2b2216 0%, #15120e 58%, #0a0907 100%)',
    scrimClass:
      'bg-[radial-gradient(ellipse_at_center,rgba(14,12,10,0.74)_0%,rgba(16,13,10,0.52)_58%,rgba(10,9,8,0.28)_100%)]',
    borderGradient:
      'linear-gradient(125deg, #7a591c, #fce39d, #d4a441, #fff6d6, #7a591c)',
    innerBorderColor: 'rgba(252, 227, 157, 0.44)',
    outerGlowShadow:
      '0 28px 70px -16px rgba(8, 7, 5, 0.92), 0 0 48px -6px rgba(246, 200, 95, 0.42)',
    kickerTextClass: 'text-amber-200/90',
    greetingHeadingClass: 'text-amber-50',
    recipientTextClass:
      'bg-gradient-to-r from-amber-100 via-yellow-200 to-amber-300 bg-clip-text text-transparent drop-shadow-[0_2px_18px_rgba(251,211,105,0.55)]',
    messageTextClass: 'text-amber-50/95',
    senderLabelClass: 'text-amber-200/80',
    senderNameClass: 'text-amber-100',
    dividerClass: 'from-transparent via-amber-300/70 to-transparent',
    accentHex: '#fce39d',
    secondaryHex: '#d4a441',
    isLightSurface: false,
    animationStyle: 'starry-bokeh',
  },
];

export interface WishPreset {
  id: string;
  label: string;
  text: string;
}

export const WISH_PRESETS: WishPreset[] = [
  {
    id: 'classic',
    label: 'Warm & Classic',
    text: 'May your home glow with warmth, laughter, and the quiet magic of the season. Wishing you peace and wonder this Christmas and throughout the New Year.',
  },
  {
    id: 'family',
    label: 'For Family',
    text: 'Grateful beyond words for every cherished memory we share. May this Christmas wrap you in comfort, joy, and bright moments together.',
  },
  {
    id: 'friends',
    label: 'For Friends',
    text: 'Sending starlight, cozy evenings, and endless cheer across the miles. Here is to another unforgettable year of friendship and adventure.',
  },
  {
    id: 'poetic',
    label: 'Poetic Winter',
    text: 'Beneath the hushed glow of winter snow and evergreen boughs, may every wish in your heart find its brightest light this holiday season.',
  },
];

export function getTemplateById(id: number): CardTemplate {
  return CARD_TEMPLATES.find((t) => t.id === id) ?? CARD_TEMPLATES[0];
}
