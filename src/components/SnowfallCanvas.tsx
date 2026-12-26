import { useEffect, useRef } from 'react';
import type { OccasionParticleStyle } from '../data/occasions';

interface AmbientParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmplitude: number;
  driftSpeed: number;
  phase: number;
  opacity: number;
  depth: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  isGolden?: boolean;
  life?: number;
}

interface SnowfallCanvasProps {
  burstSignal?: number;
  particleStyle?: OccasionParticleStyle;
}

const STYLE_PALETTES: Record<OccasionParticleStyle, string[]> = {
  snow: ['#ffffff', '#e6f1ff', '#f7fbff'],
  confetti: ['#fde68a', '#f59e0b', '#fb7185', '#93c5fd', '#f8fafc'],
  lanterns: ['#fef08a', '#fbbf24', '#fb923c', '#f59e0b'],
  stars: ['#ffffff', '#fef08a', '#a7f3d0', '#e0f2fe'],
  petals: ['#f9a8d4', '#fde047', '#67e8f9', '#c4b5fd', '#fdba74'],
  hearts: ['#fda4af', '#fb7185', '#fecdd3', '#fde68a'],
};

export function SnowfallCanvas({
  burstSignal = 0,
  particleStyle = 'snow',
}: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstQueueRef = useRef(0);
  const styleRef = useRef<OccasionParticleStyle>(particleStyle);

  useEffect(() => {
    styleRef.current = particleStyle;
  }, [particleStyle]);

  useEffect(() => {
    if (burstSignal > 0) {
      burstQueueRef.current += 1;
    }
  }, [burstSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationFrameId = 0;
    let pointerWindTarget = 0;
    let pointerWind = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const pickColor = (style: OccasionParticleStyle, idx: number) => {
      const palette = STYLE_PALETTES[style];
      return palette[idx % palette.length];
    };

    const count = width < 768 ? 55 : 105;
    const particles: AmbientParticle[] = Array.from({ length: count }, (_, idx) => {
      const depth = 0.35 + Math.random() * 0.65;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: (1.0 + Math.random() * 2.5) * depth,
        speedY: (0.42 + Math.random() * 1.1) * depth,
        driftAmplitude: (0.25 + Math.random() * 0.78) * depth,
        driftSpeed: 0.004 + Math.random() * 0.008,
        phase: Math.random() * Math.PI * 2,
        opacity: (0.3 + Math.random() * 0.56) * depth,
        depth,
        color: pickColor(styleRef.current, idx),
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.04,
      };
    });

    const burstParticles: AmbientParticle[] = [];

    const spawnBurst = () => {
      const style = styleRef.current;
      const bCount = width < 640 ? 45 : 75;
      for (let i = 0; i < bCount; i += 1) {
        const depth = 0.5 + Math.random() * 0.6;
        burstParticles.push({
          x: Math.random() * width,
          y: -12 - Math.random() * 120,
          radius: (1.6 + Math.random() * 2.8) * depth,
          speedY: (2.1 + Math.random() * 2.6) * depth,
          driftAmplitude: 0.9 + Math.random() * 1.4,
          driftSpeed: 0.009 + Math.random() * 0.01,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.88,
          depth,
          color: pickColor(style, i),
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.08,
          isGolden: i % 3 === 0,
          life: 220 + Math.random() * 110,
        });
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      const normalized = event.clientX / Math.max(width, 1) - 0.5;
      pointerWindTarget = normalized * 0.9;
    };

    const drawHeart = (x: number, y: number, r: number, color: string, opacity: number) => {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;
      ctx.translate(x, y);
      const s = r * 0.9;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.7);
      ctx.bezierCurveTo(-s * 1.8, -s * 0.4, -s * 1.1, -s * 2.0, 0, -s * 0.75);
      ctx.bezierCurveTo(s * 1.1, -s * 2.0, s * 1.8, -s * 0.4, 0, s * 0.7);
      ctx.fill();
      ctx.restore();
    };

    const drawStar = (x: number, y: number, r: number, color: string, opacity: number) => {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;
      ctx.translate(x, y);
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const rad = i % 2 === 0 ? r * 1.8 : r * 0.5;
        const angle = (i * Math.PI) / 4;
        const px = Math.cos(angle) * rad;
        const py = Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawParticle = (p: AmbientParticle, style: OccasionParticleStyle, idx: number) => {
      const activeColor = p.isGolden ? '#fde68a' : pickColor(style, idx);

      if (style === 'confetti') {
        ctx.save();
        ctx.globalAlpha = p.opacity * 0.9;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = activeColor;
        ctx.fillRect(-p.radius * 1.3, -p.radius * 0.6, p.radius * 2.6, p.radius * 1.2);
        ctx.restore();
        return;
      }

      if (style === 'petals') {
        ctx.save();
        ctx.globalAlpha = p.opacity * 0.78;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = activeColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 1.65, p.radius * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      if (style === 'hearts' && p.radius > 1.55) {
        drawHeart(p.x, p.y, p.radius * 1.55, activeColor, p.opacity * 0.72);
        return;
      }

      if (style === 'stars' && p.radius > 1.65) {
        drawStar(p.x, p.y, p.radius * 1.25, activeColor, p.opacity * 0.85);
        return;
      }

      if (style === 'lanterns' || p.isGolden) {
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3.4);
        glow.addColorStop(0, `rgba(255, 245, 200, ${p.opacity})`);
        glow.addColorStop(0.42, `rgba(251, 191, 36, ${p.opacity * 0.45})`);
        glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3.4, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      // Default soft snow
      if (p.radius > 1.7) {
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2.4);
        glow.addColorStop(0, `rgba(255, 252, 245, ${p.opacity})`);
        glow.addColorStop(0.45, `rgba(226, 240, 255, ${p.opacity * 0.45})`);
        glow.addColorStop(1, 'rgba(226, 240, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(244, 248, 255, ${p.opacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawFrame = (time: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);
      const style = styleRef.current;

      if (burstQueueRef.current > 0) {
        burstQueueRef.current = 0;
        spawnBurst();
      }

      pointerWind += (pointerWindTarget - pointerWind) * 0.03;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (animate) {
          // Lanterns float gracefully upward; everything else drifts downward
          const direction = style === 'lanterns' ? -0.68 : 1;
          p.y += p.speedY * direction;
          p.x +=
            Math.sin(time * p.driftSpeed + p.phase) * p.driftAmplitude +
            pointerWind * p.depth;
          p.rotation += p.rotationSpeed;

          if (direction > 0 && p.y > height + 10) {
            p.y = -10;
            p.x = Math.random() * width;
          } else if (direction < 0 && p.y < -16) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x > width + 12) p.x = -12;
          else if (p.x < -12) p.x = width + 12;
        }
        drawParticle(p, style, i);
      }

      for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
        const p = burstParticles[i];
        p.y += p.speedY;
        p.x += Math.sin(time * p.driftSpeed + p.phase) * p.driftAmplitude + 0.4;
        p.rotation += p.rotationSpeed;
        p.life = (p.life ?? 0) - 1;
        if (p.life < 50) {
          p.opacity = Math.max(0, (p.life / 50) * 0.88);
        }
        drawParticle(p, style, i);
        if (p.life <= 0 || p.y > height + 20) {
          burstParticles.splice(i, 1);
        }
      }

      if (animate) {
        animationFrameId = window.requestAnimationFrame((nextTime) =>
          drawFrame(nextTime, true)
        );
      }
    };

    if (prefersReducedMotion) {
      drawFrame(0, false);
    } else {
      animationFrameId = window.requestAnimationFrame((t) => drawFrame(t, true));
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10"
    />
  );
}
