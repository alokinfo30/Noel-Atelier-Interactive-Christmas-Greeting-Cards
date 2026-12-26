export type FontPairingId = 'calligraphy' | 'royal-serif' | 'modern-editorial';

export interface FontPairingSpec {
  id: FontPairingId;
  shortCode: 'c' | 'r' | 'm';
  label: string;
  previewText: string;
  recipientClass: string;
  headingClass: string;
  messageClass: string;
  canvasRecipientFont: (px: number) => string;
  canvasHeadingFont: (px: number) => string;
}

export const FONT_PAIRINGS: Record<FontPairingId, FontPairingSpec> = {
  calligraphy: {
    id: 'calligraphy',
    shortCode: 'c',
    label: 'Calligraphy',
    previewText: 'Aa',
    recipientClass: 'font-calligraphy leading-[1.18]',
    headingClass: 'font-display font-semibold tracking-[0.06em]',
    messageClass: 'font-display font-medium',
    canvasRecipientFont: (px) => `400 ${px}px "Great Vibes", "Cormorant Garamond", cursive`,
    canvasHeadingFont: (px) => `600 ${px}px "Cormorant Garamond", Georgia, serif`,
  },
  'royal-serif': {
    id: 'royal-serif',
    shortCode: 'r',
    label: 'Royal Serif',
    previewText: 'Aa',
    recipientClass: 'font-display italic font-semibold tracking-tight leading-[1.1]',
    headingClass: 'font-display font-semibold tracking-[0.14em] uppercase',
    messageClass: 'font-display italic font-medium',
    canvasRecipientFont: (px) => `italic 600 ${px}px "Cormorant Garamond", Georgia, serif`,
    canvasHeadingFont: (px) => `600 ${px}px "Cormorant Garamond", Georgia, serif`,
  },
  'modern-editorial': {
    id: 'modern-editorial',
    shortCode: 'm',
    label: 'Editorial',
    previewText: 'Aa',
    recipientClass: 'font-ui font-bold tracking-[-0.03em] leading-[1.12]',
    headingClass: 'font-ui font-semibold tracking-[0.2em] uppercase',
    messageClass: 'font-ui font-normal',
    canvasRecipientFont: (px) => `700 ${Math.round(px * 0.74)}px "Plus Jakarta Sans", system-ui, sans-serif`,
    canvasHeadingFont: (px) => `600 ${Math.round(px * 0.72)}px "Plus Jakarta Sans", system-ui, sans-serif`,
  },
};

export const FONT_PAIRING_LIST: FontPairingSpec[] = [
  FONT_PAIRINGS.calligraphy,
  FONT_PAIRINGS['royal-serif'],
  FONT_PAIRINGS['modern-editorial'],
];

export function fontPairingFromShortCode(code: unknown): FontPairingId | undefined {
  if (code === 'c' || code === 'calligraphy') return 'calligraphy';
  if (code === 'r' || code === 'royal-serif') return 'royal-serif';
  if (code === 'm' || code === 'modern-editorial') return 'modern-editorial';
  return undefined;
}
