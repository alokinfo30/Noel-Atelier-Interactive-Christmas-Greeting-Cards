export type MetallicFoilId = 'gold' | 'rose-gold' | 'platinum';

export interface MetallicFoilSpec {
  id: MetallicFoilId;
  shortCode: 'g' | 'r' | 'p';
  defaultName: string;
  swatchGradient: string;
  /** Outer animated 3D metallic foil frame gradient */
  borderGradient: string;
  /** Inner stationery border hairline color (dark vs light paper) */
  innerBorderDark: string;
  innerBorderLight: string;
  /** Outer glow shadow around the card */
  outerGlowShadow: string;
  /** Corner bracket & sparkle star accent */
  accentHexDark: string;
  accentHexLight: string;
  /** 3D Foil-stamped typography gradient (background-clip: text) */
  textFoilDark: string;
  textFoilLight: string;
  /** Embossed 3D bevel drop shadow for metallic typography */
  textShadowDark: string;
  textShadowLight: string;
  /** Secondary foil typography for kicker & sender signature */
  kickerHexDark: string;
  kickerHexLight: string;
  /** Horizontal ornamental divider gradient */
  dividerGradientDark: string;
  dividerGradientLight: string;
  /** Specular 3D glare tint on pointer tilt */
  glareRgba: string;
  /** Luxury portrait bezel metallic gradient */
  portraitBezelGradient: string;
  /** Wax seal radial metallic stops for the 3D envelope intro */
  waxOuterStops: [string, string, string, string];
  waxInnerStops: [string, string, string];
  waxGlowRgba: string;
  moltenParticleColors: string[];
}

export const METALLIC_FOILS: Record<MetallicFoilId, MetallicFoilSpec> = {
  gold: {
    id: 'gold',
    shortCode: 'g',
    defaultName: '24K Gold',
    swatchGradient:
      'linear-gradient(135deg, #fff5c2 0%, #eab949 38%, #a67115 72%, #fce294 100%)',
    borderGradient:
      'linear-gradient(125deg, #7c5816 0%, #f8e196 22%, #c9962f 44%, #fff6cf 62%, #b27e1d 82%, #f4d67c 100%)',
    innerBorderDark: 'rgba(247, 217, 136, 0.5)',
    innerBorderLight: 'rgba(166, 118, 28, 0.46)',
    outerGlowShadow:
      '0 28px 72px -16px rgba(4, 10, 24, 0.92), 0 0 46px -8px rgba(242, 198, 92, 0.42)',
    accentHexDark: '#f7d983',
    accentHexLight: '#9c6e18',
    textFoilDark:
      'linear-gradient(115deg, #c9972e 0%, #fff4c4 28%, #e8ba4f 52%, #fff8dc 74%, #b8821d 100%)',
    textFoilLight:
      'linear-gradient(115deg, #6e4a0c 0%, #b88322 30%, #7d540e 56%, #c99630 78%, #5c3c08 100%)',
    textShadowDark:
      '0 1px 0 rgba(78, 49, 6, 0.85), 0 3px 16px rgba(247, 206, 102, 0.42)',
    textShadowLight:
      '0 1px 0 rgba(255, 248, 224, 0.9), 0 2px 6px rgba(110, 74, 12, 0.22)',
    kickerHexDark: '#f7dca0',
    kickerHexLight: '#7b5512',
    dividerGradientDark:
      'linear-gradient(90deg, transparent 0%, rgba(248, 219, 134, 0.85) 50%, transparent 100%)',
    dividerGradientLight:
      'linear-gradient(90deg, transparent 0%, rgba(164, 116, 26, 0.65) 50%, transparent 100%)',
    glareRgba: 'rgba(255, 246, 206, 0.92)',
    portraitBezelGradient:
      'linear-gradient(145deg, #fff4c4 0%, #e1b24a 36%, #946312 72%, #f7dc92 100%)',
    waxOuterStops: ['#fff6cc', '#eab94f', '#b57d1e', '#72480b'],
    waxInnerStops: ['#f3ca68', '#b98122', '#7d500e'],
    waxGlowRgba: 'rgba(251, 191, 36, 0.48)',
    moltenParticleColors: ['#fffbeb', '#fef08a', '#fcd34d', '#f59e0b', '#ea8c1b', '#fde68a'],
  },
  'rose-gold': {
    id: 'rose-gold',
    shortCode: 'r',
    defaultName: 'Rose Gold',
    swatchGradient:
      'linear-gradient(135deg, #ffe9e4 0%, #e5a399 38%, #9c564e 72%, #f7c9be 100%)',
    borderGradient:
      'linear-gradient(125deg, #7d4039 0%, #f8cfc6 22%, #c97d72 44%, #ffece7 62%, #a85d54 82%, #f2bdb2 100%)',
    innerBorderDark: 'rgba(244, 194, 184, 0.5)',
    innerBorderLight: 'rgba(154, 83, 74, 0.46)',
    outerGlowShadow:
      '0 28px 72px -16px rgba(18, 6, 10, 0.92), 0 0 46px -8px rgba(232, 152, 140, 0.42)',
    accentHexDark: '#f5c2b6',
    accentHexLight: '#994e45',
    textFoilDark:
      'linear-gradient(115deg, #be7368 0%, #ffece7 28%, #e4a196 52%, #fff3f0 74%, #a85e55 100%)',
    textFoilLight:
      'linear-gradient(115deg, #6e312b 0%, #b06258 30%, #7d3a33 56%, #c27469 78%, #592621 100%)',
    textShadowDark:
      '0 1px 0 rgba(74, 29, 25, 0.85), 0 3px 16px rgba(242, 165, 152, 0.44)',
    textShadowLight:
      '0 1px 0 rgba(255, 240, 236, 0.92), 0 2px 6px rgba(110, 49, 43, 0.22)',
    kickerHexDark: '#f7ccc3',
    kickerHexLight: '#7f3c35',
    dividerGradientDark:
      'linear-gradient(90deg, transparent 0%, rgba(245, 194, 184, 0.85) 50%, transparent 100%)',
    dividerGradientLight:
      'linear-gradient(90deg, transparent 0%, rgba(158, 86, 77, 0.65) 50%, transparent 100%)',
    glareRgba: 'rgba(255, 234, 228, 0.92)',
    portraitBezelGradient:
      'linear-gradient(145deg, #ffebe6 0%, #e09a8f 36%, #8e4a43 72%, #f5c6bc 100%)',
    waxOuterStops: ['#ffece8', '#e59f94', '#a65c53', '#6b322c'],
    waxInnerStops: ['#f0b2a8', '#ac6057', '#743731'],
    waxGlowRgba: 'rgba(244, 160, 148, 0.48)',
    moltenParticleColors: ['#fff5f2', '#ffd6cc', '#f3a89c', '#e07d70', '#fbcfc5', '#ffe8e2'],
  },
  platinum: {
    id: 'platinum',
    shortCode: 'p',
    defaultName: 'Platinum Silver',
    swatchGradient:
      'linear-gradient(135deg, #ffffff 0%, #cfd9e5 38%, #6c7a8c 72%, #eef4fa 100%)',
    borderGradient:
      'linear-gradient(125deg, #5c6a7d 0%, #eef5fc 22%, #9eb0c4 44%, #ffffff 62%, #76869b 82%, #dce7f3 100%)',
    innerBorderDark: 'rgba(220, 234, 248, 0.5)',
    innerBorderLight: 'rgba(84, 98, 117, 0.45)',
    outerGlowShadow:
      '0 28px 72px -16px rgba(6, 12, 22, 0.92), 0 0 46px -8px rgba(196, 218, 240, 0.4)',
    accentHexDark: '#e2edf8',
    accentHexLight: '#475569',
    textFoilDark:
      'linear-gradient(115deg, #98a9bd 0%, #ffffff 28%, #cdd9e6 52%, #f8fbff 74%, #8293a8 100%)',
    textFoilLight:
      'linear-gradient(115deg, #334155 0%, #64748b 30%, #3b495c 56%, #77889e 78%, #1e293b 100%)',
    textShadowDark:
      '0 1px 0 rgba(30, 41, 59, 0.85), 0 3px 16px rgba(214, 232, 250, 0.45)',
    textShadowLight:
      '0 1px 0 rgba(255, 255, 255, 0.95), 0 2px 6px rgba(51, 65, 85, 0.22)',
    kickerHexDark: '#dbe8f6',
    kickerHexLight: '#475569',
    dividerGradientDark:
      'linear-gradient(90deg, transparent 0%, rgba(226, 238, 250, 0.85) 50%, transparent 100%)',
    dividerGradientLight:
      'linear-gradient(90deg, transparent 0%, rgba(92, 108, 128, 0.6) 50%, transparent 100%)',
    glareRgba: 'rgba(240, 248, 255, 0.94)',
    portraitBezelGradient:
      'linear-gradient(145deg, #ffffff 0%, #c8d5e3 36%, #64748b 72%, #e8f1fa 100%)',
    waxOuterStops: ['#ffffff', '#cfdbe8', '#7d8fa4', '#465466'],
    waxInnerStops: ['#e4edf7', '#899cb2', '#4f5f73'],
    waxGlowRgba: 'rgba(203, 224, 246, 0.46)',
    moltenParticleColors: ['#ffffff', '#f1f5f9', '#dbeafe', '#cbd5e1', '#94a3b8', '#e2e8f0'],
  },
};

export const METALLIC_FOIL_LIST: MetallicFoilSpec[] = [
  METALLIC_FOILS.gold,
  METALLIC_FOILS['rose-gold'],
  METALLIC_FOILS.platinum,
];

export function isMetallicFoilId(value: unknown): value is MetallicFoilId {
  return value === 'gold' || value === 'rose-gold' || value === 'platinum';
}

export function foilIdFromShortCode(code: unknown): MetallicFoilId | undefined {
  if (code === 'g' || code === 'gold') return 'gold';
  if (code === 'r' || code === 'rose-gold') return 'rose-gold';
  if (code === 'p' || code === 'platinum') return 'platinum';
  return undefined;
}
