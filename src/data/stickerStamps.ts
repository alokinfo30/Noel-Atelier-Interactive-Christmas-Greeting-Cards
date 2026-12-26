import type { OccasionId } from './occasions';

export type StickerType =
  | 'star'
  | 'bell'
  | 'candy'
  | 'holly'
  | 'snowflake'
  | 'gift'
  | 'tree'
  | 'stocking'
  // Festival & year-round stamps
  | 'diya'
  | 'rangoli'
  | 'crescent'
  | 'lantern'
  | 'champagne'
  | 'firework'
  | 'gulal'
  | 'heart'
  | 'rose'
  | 'rings'
  | 'cake'
  | 'balloon';

export interface StickerDefinition {
  type: StickerType;
  label: string;
}

export interface PlacedSticker {
  id: string;
  type: StickerType;
  /** Horizontal percentage within card (8–92) */
  x: number;
  /** Vertical percentage within card (8–92) */
  y: number;
  /** Subtle playful tilt in degrees (-18 to +18) */
  rotation: number;
}

export const STICKER_CATALOG: StickerDefinition[] = [
  { type: 'star', label: 'Star' },
  { type: 'bell', label: 'Bells' },
  { type: 'candy', label: 'Candy' },
  { type: 'holly', label: 'Holly' },
  { type: 'snowflake', label: 'Snow' },
  { type: 'gift', label: 'Gift' },
  { type: 'tree', label: 'Pine' },
  { type: 'stocking', label: 'Stocking' },
  { type: 'diya', label: 'Diya' },
  { type: 'rangoli', label: 'Lotus' },
  { type: 'crescent', label: 'Moon' },
  { type: 'lantern', label: 'Lantern' },
  { type: 'champagne', label: 'Toast' },
  { type: 'firework', label: 'Burst' },
  { type: 'gulal', label: 'Colors' },
  { type: 'heart', label: 'Heart' },
  { type: 'rose', label: 'Rose' },
  { type: 'rings', label: 'Rings' },
  { type: 'cake', label: 'Cake' },
  { type: 'balloon', label: 'Balloon' },
];

const OCCASION_STICKERS: Record<OccasionId, StickerType[]> = {
  christmas: ['star', 'bell', 'candy', 'holly', 'snowflake', 'gift', 'tree', 'stocking'],
  'new-year': ['champagne', 'firework', 'star', 'balloon', 'heart', 'gift', 'lantern', 'snowflake'],
  diwali: ['diya', 'rangoli', 'lantern', 'firework', 'star', 'gift', 'rose', 'heart'],
  eid: ['crescent', 'lantern', 'star', 'rangoli', 'rose', 'gift', 'heart', 'firework'],
  holi: ['gulal', 'rangoli', 'balloon', 'firework', 'star', 'heart', 'rose', 'gift'],
  valentine: ['heart', 'rose', 'champagne', 'rings', 'star', 'balloon', 'gift', 'lantern'],
  easter: ['rose', 'balloon', 'gift', 'star', 'heart', 'rangoli', 'gulal', 'bell'],
  'mothers-day': ['rose', 'heart', 'rangoli', 'gift', 'star', 'lantern', 'balloon', 'champagne'],
  'fathers-day': ['star', 'gift', 'champagne', 'balloon', 'firework', 'heart', 'lantern', 'bell'],
  thanksgiving: ['lantern', 'diya', 'gift', 'rose', 'star', 'heart', 'bell', 'rangoli'],
  birthday: ['cake', 'balloon', 'firework', 'champagne', 'gift', 'star', 'heart', 'gulal'],
  anniversary: ['rings', 'heart', 'rose', 'champagne', 'star', 'lantern', 'gift', 'firework'],
  wedding: ['rings', 'rose', 'champagne', 'heart', 'star', 'lantern', 'firework', 'gift'],
};

export function getRecommendedStickersForOccasion(occasionId: OccasionId): StickerDefinition[] {
  const types = OCCASION_STICKERS[occasionId] ?? OCCASION_STICKERS.christmas;
  const list = types
    .map((type) => STICKER_CATALOG.find((item) => item.type === type))
    .filter((item): item is StickerDefinition => Boolean(item));
  return list.length >= 8 ? list.slice(0, 8) : STICKER_CATALOG.slice(0, 8);
}

export const MAX_PLACED_STICKERS = 16;

const VALID_TYPES = new Set<string>(STICKER_CATALOG.map((s) => s.type));

export function isValidStickerType(value: string): value is StickerType {
  return VALID_TYPES.has(value);
}

export function encodeStickersToParam(stickers: PlacedSticker[]): string {
  return stickers
    .slice(0, MAX_PLACED_STICKERS)
    .map(
      (s) =>
        `${s.type}:${Math.round(s.x)}:${Math.round(s.y)}:${Math.round(s.rotation)}`
    )
    .join(',');
}

export function decodeStickersFromParam(raw: string | null): PlacedSticker[] {
  if (!raw) return [];
  const items = raw.split(',').slice(0, MAX_PLACED_STICKERS);
  const result: PlacedSticker[] = [];

  items.forEach((entry, idx) => {
    const [type, xStr, yStr, rotStr] = entry.split(':');
    if (!type || !isValidStickerType(type)) return;
    const x = Number.parseFloat(xStr);
    const y = Number.parseFloat(yStr);
    const rot = Number.parseFloat(rotStr ?? '0');
    if (Number.isNaN(x) || Number.isNaN(y)) return;

    result.push({
      id: `url-stamp-${idx}-${type}`,
      type,
      x: Math.max(8, Math.min(92, x)),
      y: Math.max(8, Math.min(92, y)),
      rotation: Number.isNaN(rot) ? 0 : Math.max(-24, Math.min(24, rot)),
    });
  });

  return result;
}
