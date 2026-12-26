import { METALLIC_FOILS } from '../data/metallicFoils';
import type { ExportCardOptions } from './cardExporter';

const FOIL_COLORS: Record<ExportCardOptions['foilFinish'], [string, string, string]> = {
  gold: ['#9a6c16', '#f7df91', '#fff4c6'],
  'rose-gold': ['#8e4740', '#f6c8be', '#ffebe6'],
  platinum: ['#536275', '#dce6f2', '#ffffff'],
};

function drawRoundRect(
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

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width <= maxW) {
      line = next;
    } else {
      if (line) lines.push(line);
      line = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

/**
 * Records a smooth 5-second vertical 9:16 animated greeting video loop locally
 * via HTML5 Canvas + MediaRecorder (zero servers, zero API keys).
 */
export async function downloadAnimatedStoryVideo(
  options: ExportCardOptions,
  onProgress?: (pct: number) => void
): Promise<{ supported: boolean; mimeType?: string }> {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return { supported: false };
  }

  const preferredMimes = [
    'video/mp4;codecs=avc1',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const supportedMime = preferredMimes.find((m) => MediaRecorder.isTypeSupported(m));
  if (!supportedMime) {
    return { supported: false };
  }

  const width = 720;
  const height = 1280;
  const fps = 30;
  const durationMs = 4800;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { supported: false };

  const [bgImg, photoImg] = await Promise.all([
    loadImg(options.template.imageSrc),
    options.photoDataUrl ? loadImg(options.photoDataUrl) : Promise.resolve(null),
  ]);

  const foil = FOIL_COLORS[options.foilFinish];
  const foilSpec = METALLIC_FOILS[options.foilFinish];

  // Drifting festive particles
  const particleStyle = options.occasion.particleStyle;
  const palette =
    particleStyle === 'confetti'
      ? ['#fde68a', '#fb7185', '#93c5fd', '#ffffff']
      : particleStyle === 'lanterns'
        ? ['#fef08a', '#fbbf24', '#fb923c']
        : particleStyle === 'petals'
          ? ['#f9a8d4', '#fde047', '#67e8f9', '#c4b5fd']
          : particleStyle === 'hearts'
            ? ['#fda4af', '#fb7185', '#fde68a']
            : ['#ffffff', '#e0f2fe', '#fef08a'];

  const particles = Array.from({ length: 56 }, (_, idx) => ({
    x: (idx * 73.1) % width,
    y: (idx * 131.7) % height,
    r: 2.2 + (idx % 4) * 1.4,
    vy: (particleStyle === 'lanterns' ? -0.9 : 1.15) + (idx % 3) * 0.45,
    phase: idx * 0.7,
    color: palette[idx % palette.length],
  }));

  const stream = canvas.captureStream(fps);
  const recorder = new MediaRecorder(stream, {
    mimeType: supportedMime,
    videoBitsPerSecond: 2_600_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const donePromise = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  recorder.start();
  const startTime = performance.now();

  await new Promise<void>((resolveLoop) => {
    const drawTick = () => {
      const elapsed = performance.now() - startTime;
      const t = Math.min(1, elapsed / durationMs);
      onProgress?.(Math.round(t * 100));

      // Night backdrop
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#050b1c');
      sky.addColorStop(0.5, '#0b1830');
      sky.addColorStop(1, '#040814');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // Gentle breathing aura behind card
      const pulse = 0.85 + Math.sin(elapsed * 0.004) * 0.15;
      const aura = ctx.createRadialGradient(width / 2, height * 0.49, 20, width / 2, height * 0.49, 430 * pulse);
      aura.addColorStop(0, options.occasion.cardAuraRgba);
      aura.addColorStop(1, 'transparent');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      // Card container
      const cw = 560;
      const ch = 760;
      const cx = (width - cw) / 2;
      const cy = 225 + Math.sin(elapsed * 0.0022) * 8;

      // Shimmering animated foil bezel angle
      const shim = Math.sin(elapsed * 0.0025) * 140;
      const bezelGrad = ctx.createLinearGradient(cx + shim, cy, cx + cw - shim, cy + ch);
      bezelGrad.addColorStop(0, foil[0]);
      bezelGrad.addColorStop(0.32, foil[1]);
      bezelGrad.addColorStop(0.55, foil[2]);
      bezelGrad.addColorStop(0.82, foil[1]);
      bezelGrad.addColorStop(1, foil[0]);

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.68)';
      ctx.shadowBlur = 40;
      drawRoundRect(ctx, cx, cy, cw, ch, 26);
      ctx.fillStyle = bezelGrad;
      ctx.fill();
      ctx.restore();

      ctx.save();
      drawRoundRect(ctx, cx + 6, cy + 6, cw - 12, ch - 12, 21);
      ctx.clip();
      ctx.fillStyle = options.template.isLightSurface ? '#f5efe2' : '#09142b';
      ctx.fillRect(cx + 6, cy + 6, cw - 12, ch - 12);

      if (bgImg) {
        ctx.save();
        ctx.globalAlpha = options.template.isLightSurface ? 0.35 : 0.48;
        ctx.drawImage(bgImg, cx + 6, cy + 6, cw - 12, ch - 12);
        ctx.restore();
      }

      const scrim = ctx.createLinearGradient(cx, cy, cx, cy + ch);
      if (options.template.isLightSurface) {
        scrim.addColorStop(0, 'rgba(248,242,230,0.52)');
        scrim.addColorStop(1, 'rgba(242,234,217,0.85)');
      } else {
        scrim.addColorStop(0, 'rgba(5,12,26,0.4)');
        scrim.addColorStop(1, 'rgba(5,12,26,0.82)');
      }
      ctx.fillStyle = scrim;
      ctx.fillRect(cx + 6, cy + 6, cw - 12, ch - 12);

      // Inner border
      ctx.strokeStyle = options.template.isLightSurface ? foilSpec.innerBorderLight : foilSpec.innerBorderDark;
      ctx.lineWidth = 1.5;
      drawRoundRect(ctx, cx + 26, cy + 26, cw - 52, ch - 52, 14);
      ctx.stroke();

      // Kicker
      const centerX = width / 2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = options.template.isLightSurface ? foilSpec.kickerHexLight : foilSpec.kickerHexDark;
      ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(options.kicker.toUpperCase(), centerX, cy + 84);

      let textY = cy + 225;
      if (photoImg) {
        const size = 148;
        ctx.save();
        ctx.fillStyle = '#faf7f0';
        drawRoundRect(ctx, centerX - size / 2 - 8, cy + 120, size + 16, size + 30, 6);
        ctx.fill();
        ctx.drawImage(photoImg, centerX - size / 2, cy + 128, size, size);
        ctx.restore();
        textY = cy + 345;
      }

      // Headline + Name
      ctx.fillStyle = bezelGrad;
      ctx.font = '600 38px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(options.headline, centerX, textY);

      ctx.font = '400 66px "Great Vibes", "Cormorant Garamond", cursive';
      ctx.fillText(options.recipientName.trim() || 'Dear Friend', centerX, textY + 62);

      // Message
      ctx.fillStyle = options.template.isLightSurface ? '#2c251c' : '#f1f5f9';
      ctx.font = '500 22px "Cormorant Garamond", Georgia, serif';
      const lines = wrapLines(ctx, options.message, cw - 110, 4);
      lines.forEach((line, i) => {
        ctx.fillText(line, centerX, textY + 135 + i * 31);
      });

      // Sender
      ctx.fillStyle = options.template.isLightSurface ? foilSpec.kickerHexLight : foilSpec.kickerHexDark;
      ctx.font = 'italic 600 28px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(
        options.senderName.trim() ? `From, ${options.senderName.trim()}` : 'Someone Special',
        centerX,
        cy + ch - 72
      );
      ctx.restore();

      // Header & footer captions on the Story frame
      ctx.textAlign = 'center';
      ctx.fillStyle = foil[2];
      ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(options.occasion.label.toUpperCase(), width / 2, 130);

      ctx.fillStyle = 'rgba(241,245,249,0.88)';
      ctx.font = '500 22px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Tap the link to break the wax seal & listen', width / 2, 1085);

      ctx.fillStyle = foil[1];
      ctx.font = '600 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('ATELIER GREETINGS', width / 2, 1138);

      // Ambient animated particles layered softly across the frame
      for (const p of particles) {
        p.y += p.vy;
        p.x += Math.sin(elapsed * 0.002 + p.phase) * 0.65;
        if (p.vy > 0 && p.y > height + 10) p.y = -10;
        if (p.vy < 0 && p.y < -10) p.y = height + 10;
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (elapsed < durationMs) {
        window.requestAnimationFrame(drawTick);
      } else {
        resolveLoop();
      }
    };

    window.requestAnimationFrame(drawTick);
  });

  recorder.stop();
  await donePromise;

  const blob = new Blob(chunks, { type: supportedMime });
  const ext = supportedMime.includes('mp4') ? 'mp4' : 'webm';
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `atelier-${options.occasion.id}-story.${ext}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);

  return { supported: true, mimeType: supportedMime };
}
