export type StickerType =
  | 'star'
  | 'bell'
  | 'candy'
  | 'holly'
  | 'snowflake'
  | 'gift'
  | 'tree'
  | 'stocking';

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
  { type: 'candy', label: 'Candy Cane' },
  { type: 'holly', label: 'Holly' },
  { type: 'snowflake', label: 'Snowflake' },
  { type: 'gift', label: 'Gift' },
  { type: 'tree', label: 'Pine Tree' },
  { type: 'stocking', label: 'Stocking' },
];

export const MAX_PLACED_STICKERS = 16;

const VALID_TYPES = new Set<string>(STICKER_CATALOG.map((s) => s.type));

export function isValidStickerType(value: string): value is StickerType {
  return VALID_TYPES.has(value);
}

/**
 * Compact URL encoding: "star:18:22:-8,bell:84:18:10"
 */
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
