import QRCode from 'qrcode';
import type { CardTemplate } from '../data/cardTemplates';
import { METALLIC_FOILS, type MetallicFoilId } from '../data/metallicFoils';
import type { OccasionSpec } from '../data/occasions';
import type { PlacedSticker } from '../data/stickerStamps';
import type { PhotoFrameStyle } from '../i18n/translations';

export interface ExportCardOptions {
  template: CardTemplate;
  foilFinish: MetallicFoilId;
  occasion: OccasionSpec;
  headline: string;
  kicker: string;
  recipientName: string;
  senderName: string;
  message: string;
  couponText: string;
  photoDataUrl: string | null;
  photoFrameStyle: PhotoFrameStyle;
  photoCaption: string;
  stickers: PlacedSticker[];
  shareUrl: string;
}

const FOIL_HEX_STOPS: Record<MetallicFoilId, [string, string, string, string]> = {
  gold: ['#9a6c16', '#f7df91', '#c9932c', '#fff4c6'],
  'rose-gold': ['#8e4740', '#f6c8be', '#c77a6e', '#ffebe6'],
  platinum: ['#536275', '#dce6f2', '#8fa1b7', '#ffffff'],
};

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.width / Math.max(img.height, 1);
  const boxRatio = w / Math.max(h, 1);
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawStarBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  color: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? outerR : outerR * 0.28;
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStickerEmblem(
  ctx: CanvasRenderingContext2D,
  type: PlacedSticker['type'],
  cx: number,
  cy: number,
  size: number,
  foilHex: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(10, 18, 34, 0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.44, 0, Math.PI * 2);
  ctx.fill();

  const glyphMap: Record<PlacedSticker['type'], string> = {
    star: '★',
    bell: '♪',
    candy: '✦',
    snowflake: '❄',
    gift: '◆',
    holly: '✿',
    tree: '▲',
    stocking: '♥',
    diya: '☀',
    rangoli: '❀',
    crescent: '☾',
    lantern: '◈',
    champagne: '✦',
    firework: '✸',
    gulal: '◉',
    heart: '♥',
    rose: '✿',
    rings: '∞',
    cake: '♛',
    balloon: '●',
  };

  ctx.fillStyle = foilHex;
  ctx.font = `700 ${Math.round(size * 0.52)}px "Cormorant Garamond", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(glyphMap[type] ?? '✦', 0, 2);
  ctx.restore();
}

async function renderCardFace(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: ExportCardOptions
) {
  const { template, foilFinish, headline, kicker, recipientName, senderName, message, couponText, photoDataUrl, photoFrameStyle, photoCaption, stickers } = options;
  const foil = METALLIC_FOILS[foilFinish];
  const stops = FOIL_HEX_STOPS[foilFinish];
  const isLight = template.isLightSurface;
  const accentHex = isLight ? foil.accentHexLight : foil.accentHexDark;
  const kickerHex = isLight ? foil.kickerHexLight : foil.kickerHexDark;

  const cornerR = Math.round(w * 0.044);
  const borderPad = Math.max(4, Math.round(w * 0.01));

  // Outer animated-look metallic foil bezel
  const borderGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  borderGrad.addColorStop(0, stops[0]);
  borderGrad.addColorStop(0.28, stops[1]);
  borderGrad.addColorStop(0.55, stops[2]);
  borderGrad.addColorStop(0.82, stops[3]);
  borderGrad.addColorStop(1, stops[0]);

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, cornerR);
  ctx.fillStyle = borderGrad;
  ctx.fill();

  // Inner surface clip
  const ix = x + borderPad;
  const iy = y + borderPad;
  const iw = w - borderPad * 2;
  const ih = h - borderPad * 2;
  drawRoundedRect(ctx, ix, iy, iw, ih, Math.max(8, cornerR - borderPad));
  ctx.clip();

  // Base gradient surface
  const bgGrad = ctx.createLinearGradient(ix, iy, ix, iy + ih);
  if (isLight) {
    bgGrad.addColorStop(0, '#faf6ec');
    bgGrad.addColorStop(0.5, '#f2ead9');
    bgGrad.addColorStop(1, '#e8dcc5');
  } else if (template.id === 2) {
    bgGrad.addColorStop(0, '#3a0d16');
    bgGrad.addColorStop(0.5, '#25070e');
    bgGrad.addColorStop(1, '#140409');
  } else if (template.id === 3) {
    bgGrad.addColorStop(0, '#132a45');
    bgGrad.addColorStop(0.5, '#0c1f36');
    bgGrad.addColorStop(1, '#071324');
  } else if (template.id === 4) {
    bgGrad.addColorStop(0, '#16382c');
    bgGrad.addColorStop(0.5, '#2f0e16');
    bgGrad.addColorStop(1, '#0e1d18');
  } else if (template.id === 6) {
    bgGrad.addColorStop(0, '#171226');
    bgGrad.addColorStop(0.5, '#0f0c1d');
    bgGrad.addColorStop(1, '#070610');
  } else {
    bgGrad.addColorStop(0, '#0b1c3d');
    bgGrad.addColorStop(0.5, '#07132c');
    bgGrad.addColorStop(1, '#040a1a');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(ix, iy, iw, ih);

  // Subtle template background artwork
  const bgImg = await loadImage(template.imageSrc);
  if (bgImg) {
    ctx.save();
    ctx.globalAlpha = isLight ? 0.35 : 0.42;
    drawCoverImage(ctx, bgImg, ix, iy, iw, ih);
    ctx.restore();

    // Legibility scrim
    const scrimGrad = ctx.createLinearGradient(ix, iy, ix, iy + ih);
    if (isLight) {
      scrimGrad.addColorStop(0, 'rgba(250,246,236,0.58)');
      scrimGrad.addColorStop(0.5, 'rgba(250,246,236,0.78)');
      scrimGrad.addColorStop(1, 'rgba(242,234,217,0.88)');
    } else {
      scrimGrad.addColorStop(0, 'rgba(5,12,26,0.46)');
      scrimGrad.addColorStop(0.5, 'rgba(5,12,26,0.68)');
      scrimGrad.addColorStop(1, 'rgba(5,12,26,0.86)');
    }
    ctx.fillStyle = scrimGrad;
    ctx.fillRect(ix, iy, iw, ih);
  }

  // Ambient foil sparkles
  drawStarBurst(ctx, ix + iw * 0.14, iy + ih * 0.13, w * 0.018, accentHex, 0.72);
  drawStarBurst(ctx, ix + iw * 0.86, iy + ih * 0.16, w * 0.022, accentHex, 0.8);
  drawStarBurst(ctx, ix + iw * 0.12, iy + ih * 0.76, w * 0.015, accentHex, 0.65);
  drawStarBurst(ctx, ix + iw * 0.88, iy + ih * 0.82, w * 0.018, accentHex, 0.68);

  // Inner filigree border & corner brackets
  const innerPad = Math.round(w * 0.045);
  ctx.strokeStyle = isLight ? foil.innerBorderLight : foil.innerBorderDark;
  ctx.lineWidth = Math.max(1.5, w * 0.0022);
  drawRoundedRect(ctx, ix + innerPad, iy + innerPad, iw - innerPad * 2, ih - innerPad * 2, Math.round(w * 0.02));
  ctx.stroke();

  const brk = Math.round(w * 0.03);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = Math.max(2.5, w * 0.004);
  const bx1 = ix + innerPad;
  const by1 = iy + innerPad;
  const bx2 = ix + iw - innerPad;
  const by2 = iy + ih - innerPad;
  // TL
  ctx.beginPath();
  ctx.moveTo(bx1, by1 + brk); ctx.lineTo(bx1, by1); ctx.lineTo(bx1 + brk, by1);
  // TR
  ctx.moveTo(bx2 - brk, by1); ctx.lineTo(bx2, by1); ctx.lineTo(bx2, by1 + brk);
  // BL
  ctx.moveTo(bx1, by2 - brk); ctx.lineTo(bx1, by2); ctx.lineTo(bx1 + brk, by2);
  // BR
  ctx.moveTo(bx2 - brk, by2); ctx.lineTo(bx2, by2); ctx.lineTo(bx2, by2 - brk);
  ctx.stroke();

  // Top kicker
  const centerX = ix + iw / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = kickerHex;
  ctx.font = `600 ${Math.round(w * 0.025)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(kicker.toUpperCase(), centerX, iy + ih * 0.115);

  // Portrait photo OR ornamental foil star emblem
  const photoImg = photoDataUrl ? await loadImage(photoDataUrl) : null;
  let contentStartY = iy + ih * 0.35;

  if (photoImg) {
    const frameW = Math.round(w * 0.31);
    const frameH = photoFrameStyle === 'polaroid' ? Math.round(frameW * 1.18) : Math.round(frameW * 1.1);
    const fx = centerX - frameW / 2;
    const fy = iy + ih * 0.155;

    ctx.save();
    if (photoFrameStyle === 'polaroid') {
      ctx.fillStyle = '#faf7f0';
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = w * 0.03;
      drawRoundedRect(ctx, fx, fy, frameW, frameH, 8);
      ctx.fill();
      ctx.shadowBlur = 0;

      const pad = Math.round(frameW * 0.055);
      drawCoverImage(ctx, photoImg, fx + pad, fy + pad, frameW - pad * 2, frameW - pad * 2);

      if (photoCaption.trim()) {
        ctx.fillStyle = '#2d241b';
        ctx.font = `400 ${Math.round(w * 0.036)}px "Great Vibes", "Cormorant Garamond", cursive`;
        ctx.fillText(photoCaption.trim().slice(0, 26), centerX, fy + frameH - pad * 2.1);
      }
    } else if (photoFrameStyle === 'gold-oval') {
      ctx.fillStyle = borderGrad;
      ctx.beginPath();
      ctx.ellipse(centerX, fy + frameH / 2, frameW / 2, frameH / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(centerX, fy + frameH / 2, frameW / 2 - 7, frameH / 2 - 7, 0, 0, Math.PI * 2);
      ctx.clip();
      drawCoverImage(ctx, photoImg, fx + 7, fy + 7, frameW - 14, frameH - 14);
    } else {
      ctx.fillStyle = borderGrad;
      drawRoundedRect(ctx, fx, fy, frameW, frameH, photoFrameStyle === 'arch' ? frameW / 2 : 14);
      ctx.fill();
      drawRoundedRect(ctx, fx + 6, fy + 6, frameW - 12, frameH - 12, photoFrameStyle === 'arch' ? (frameW - 12) / 2 : 10);
      ctx.clip();
      drawCoverImage(ctx, photoImg, fx + 6, fy + 6, frameW - 12, frameH - 12);
    }
    ctx.restore();
    contentStartY = fy + frameH + ih * 0.065;
  } else {
    // Sculpted metallic sunburst ornament
    const oy = iy + ih * 0.245;
    ctx.save();
    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = Math.max(1.5, w * 0.0028);
    ctx.beginPath();
    ctx.arc(centerX, oy, w * 0.088, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.9;
    drawStarBurst(ctx, centerX, oy, w * 0.068, accentHex, 0.95);
    ctx.restore();
    contentStartY = iy + ih * 0.375;
  }

  // Foil text gradient helper
  const foilTextGrad = ctx.createLinearGradient(centerX - w * 0.3, 0, centerX + w * 0.3, 0);
  if (isLight) {
    foilTextGrad.addColorStop(0, stops[0]);
    foilTextGrad.addColorStop(0.5, stops[2]);
    foilTextGrad.addColorStop(1, stops[0]);
  } else {
    foilTextGrad.addColorStop(0, stops[2]);
    foilTextGrad.addColorStop(0.32, stops[3]);
    foilTextGrad.addColorStop(0.55, stops[1]);
    foilTextGrad.addColorStop(0.8, stops[3]);
    foilTextGrad.addColorStop(1, stops[2]);
  }

  // Occasion Headline
  ctx.fillStyle = foilTextGrad;
  ctx.font = `600 ${Math.round(w * 0.062)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(headline, centerX, contentStartY);

  // Live Calligraphy Recipient Name
  const nameText = recipientName.trim() || 'Dear Friend';
  const nameSize = nameText.length > 18 ? w * 0.082 : w * 0.11;
  ctx.font = `400 ${Math.round(nameSize)}px "Great Vibes", "Cormorant Garamond", cursive`;
  ctx.fillText(nameText, centerX, contentStartY + ih * 0.085);

  // Ornamental divider
  const divY = contentStartY + ih * 0.145;
  const divGrad = ctx.createLinearGradient(centerX - w * 0.18, divY, centerX + w * 0.18, divY);
  divGrad.addColorStop(0, 'transparent');
  divGrad.addColorStop(0.5, accentHex);
  divGrad.addColorStop(1, 'transparent');
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = Math.max(1.5, w * 0.0025);
  ctx.beginPath();
  ctx.moveTo(centerX - w * 0.18, divY);
  ctx.lineTo(centerX + w * 0.18, divY);
  ctx.stroke();

  // Message copy
  ctx.fillStyle = isLight ? '#2c251c' : '#f1f5f9';
  const msgFontSize = Math.round(w * 0.036);
  ctx.font = `500 ${msgFontSize}px "Cormorant Garamond", Georgia, serif`;
  const lines = wrapTextLines(ctx, message, iw * 0.76, 5);
  lines.forEach((line, idx) => {
    ctx.fillText(line, centerX, divY + ih * 0.055 + idx * msgFontSize * 1.45);
  });

  // Keepsake Coupon Pill
  if (couponText.trim()) {
    const couponY = iy + ih * 0.79;
    const couponW = iw * 0.74;
    const couponH = ih * 0.068;
    ctx.save();
    drawRoundedRect(ctx, centerX - couponW / 2, couponY - couponH / 2, couponW, couponH, 12);
    ctx.fillStyle = isLight ? 'rgba(180,132,42,0.12)' : 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = isLight ? foil.innerBorderLight : foil.innerBorderDark;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = kickerHex;
    ctx.font = `600 ${Math.round(w * 0.024)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(couponText.trim().slice(0, 56), centerX, couponY);
    ctx.restore();
  }

  // Bottom sender signature
  ctx.fillStyle = kickerHex;
  ctx.font = `600 ${Math.round(w * 0.02)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText('WITH WARMEST WISHES', centerX, iy + ih * 0.875);

  ctx.fillStyle = foilTextGrad;
  ctx.font = `italic 600 ${Math.round(w * 0.045)}px "Cormorant Garamond", Georgia, serif`;
  const senderLabel = senderName.trim() ? `From, ${senderName.trim()}` : 'Someone Special';
  ctx.fillText(senderLabel, centerX, iy + ih * 0.918);

  // Placed stickers
  for (const sticker of stickers) {
    const sx = ix + (sticker.x / 100) * iw;
    const sy = iy + (sticker.y / 100) * ih;
    drawStickerEmblem(ctx, sticker.type, sx, sy, w * 0.075, accentHex);
  }

  ctx.restore();
}

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function safeSlug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'card';
}

export async function generateQrDataUrl(url: string, size = 320): Promise<string> {
  if (!url) return '';
  return QRCode.toDataURL(url, {
    width: size,
    margin: 2,
    color: {
      dark: '#091529',
      light: '#faf6ec',
    },
    errorCorrectionLevel: 'M',
  });
}

export async function downloadCardPng(options: ExportCardOptions): Promise<void> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  await renderCardFace(ctx, 0, 0, width, height, options);
  const slug = safeSlug(`${options.occasion.id}-${options.recipientName}`);
  triggerDownload(canvas.toDataURL('image/png'), `noel-atelier-${slug}.png`);
}

export async function downloadStoryPng(options: ExportCardOptions): Promise<void> {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const stops = FOIL_HEX_STOPS[options.foilFinish];

  // Atmospheric night background
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#050c1d');
  sky.addColorStop(0.5, '#091a2e');
  sky.addColorStop(1, '#040914');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(width / 2, height * 0.48, 40, width / 2, height * 0.48, 620);
  glow.addColorStop(0, options.occasion.cardAuraRgba);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 42; i += 1) {
    const sx = (i * 197.3) % width;
    const sy = (i * 311.7) % height;
    const sr = 2 + (i % 4) * 1.4;
    drawStarBurst(ctx, sx, sy, sr * 2.2, stops[1], 0.35 + (i % 3) * 0.16);
  }

  // Story top heading
  ctx.textAlign = 'center';
  ctx.fillStyle = stops[3];
  ctx.font = '600 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(options.occasion.label.toUpperCase(), width / 2, 175);

  // Centered greeting card
  const cardW = 860;
  const cardH = 1140;
  const cx = (width - cardW) / 2;
  const cy = 280;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.68)';
  ctx.shadowBlur = 55;
  ctx.shadowOffsetY = 24;
  drawRoundedRect(ctx, cx, cy, cardW, cardH, 38);
  ctx.fillStyle = '#061020';
  ctx.fill();
  ctx.restore();

  await renderCardFace(ctx, cx, cy, cardW, cardH, options);

  // Subtle footer CTA
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.font = '500 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Tap the link to break the wax seal & play music', width / 2, 1595);

  ctx.fillStyle = stops[1];
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('NOEL ATELIER  ·  INTERACTIVE GREETING CARD', width / 2, 1660);

  const slug = safeSlug(`${options.occasion.id}-${options.recipientName}-story`);
  triggerDownload(canvas.toDataURL('image/png'), `noel-atelier-${slug}.png`);
}

export async function renderPrintableSheetDataUrl(options: ExportCardOptions): Promise<string> {
  // Landscape 2-up print sheet (~3:2 ratio, fits Letter/A4 nicely)
  const width = 2000;
  const height = 1414;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Clean archival white print canvas
  ctx.fillStyle = '#fdfbf6';
  ctx.fillRect(0, 0, width, height);

  // Subtle center fold dashed line
  ctx.save();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(width / 2, 36);
  ctx.lineTo(width / 2, height - 36);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOLD HERE', width / 2, 24);
  ctx.fillText('FOLD HERE', width / 2, height - 12);
  ctx.restore();

  const margin = 72;
  const panelW = width / 2 - margin * 1.5;
  const panelH = height - margin * 2;

  // LEFT PANEL: Back Keepsake Page + QR Code
  const lx = margin;
  const ly = margin;
  ctx.save();
  ctx.strokeStyle = '#d6c7a1';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, lx, ly, panelW, panelH, 16);
  ctx.stroke();

  const lCenter = lx + panelW / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7b5512';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(options.occasion.kicker.toUpperCase(), lCenter, ly + 170);

  ctx.fillStyle = '#1e293b';
  ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`For ${options.recipientName.trim() || 'Dear Friend'}`, lCenter, ly + 250);

  ctx.fillStyle = '#334155';
  ctx.font = '500 30px "Cormorant Garamond", Georgia, serif';
  const backLines = wrapTextLines(ctx, options.message, panelW - 140, 7);
  backLines.forEach((line, idx) => {
    ctx.fillText(line, lCenter, ly + 360 + idx * 44);
  });

  if (options.couponText.trim()) {
    ctx.fillStyle = '#7b5512';
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('SURPRISE BLESSING', lCenter, ly + 715);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'italic 600 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(options.couponText.trim().slice(0, 56), lCenter, ly + 762);
  }

  // Scannable QR Code linking back to the animated digital card
  if (options.shareUrl) {
    try {
      const qrUrl = await generateQrDataUrl(options.shareUrl, 260);
      const qrImg = await loadImage(qrUrl);
      if (qrImg) {
        ctx.drawImage(qrImg, lCenter - 115, ly + 855, 230, 230);
        ctx.fillStyle = '#475569';
        ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText('Scan to open musical animated card', lCenter, ly + 1118);
      }
    } catch {
      // Ignore QR draw errors
    }
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('CRAFTED WITH NOEL ATELIER', lCenter, ly + panelH - 54);
  ctx.restore();

  // RIGHT PANEL: Front Greeting Card Cover
  const rx = width / 2 + margin * 0.5;
  await renderCardFace(ctx, rx, ly, panelW, panelH, options);

  return canvas.toDataURL('image/png');
}

export async function downloadPrintableSheetPng(options: ExportCardOptions): Promise<void> {
  const dataUrl = await renderPrintableSheetDataUrl(options);
  if (!dataUrl) return;
  const slug = safeSlug(`${options.occasion.id}-${options.recipientName}-print-folded`);
  triggerDownload(dataUrl, `noel-atelier-${slug}.png`);
}

/** Print folded card cleanly via hidden iframe (avoids window.open popup blocks) */
export async function printFoldedSheet(options: ExportCardOptions): Promise<void> {
  const dataUrl = await renderPrintableSheetDataUrl(options);
  if (!dataUrl) return;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(`<!doctype html>
<html>
  <head>
    <title>Noel Atelier Print Sheet</title>
    <style>
      @page { size: landscape; margin: 0.25in; }
      body { margin: 0; display: flex; align-items: center; justify-content: center; background: #fff; }
      img { max-width: 100%; max-height: 98vh; object-fit: contain; }
    </style>
  </head>
  <body>
    <img src="${dataUrl}" alt="Printable folded greeting card" />
  </body>
</html>`);
  doc.close();

  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1500);
    }
  }, 350);
}
