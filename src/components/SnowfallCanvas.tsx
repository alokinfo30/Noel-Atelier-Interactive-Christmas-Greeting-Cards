import { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmplitude: number;
  driftSpeed: number;
  phase: number;
  opacity: number;
  depth: number;
  isGolden?: boolean;
  life?: number;
}

interface SnowfallCanvasProps {
  burstSignal?: number;
}

export function SnowfallCanvas({ burstSignal = 0 }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstQueueRef = useRef(0);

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

    const flakeCount = width < 768 ? 60 : 115;
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () => {
      const depth = 0.35 + Math.random() * 0.65;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: (0.9 + Math.random() * 2.4) * depth,
        speedY: (0.45 + Math.random() * 1.15) * depth,
        driftAmplitude: (0.25 + Math.random() * 0.75) * depth,
        driftSpeed: 0.004 + Math.random() * 0.008,
        phase: Math.random() * Math.PI * 2,
        opacity: (0.28 + Math.random() * 0.58) * depth,
        depth,
      };
    });

    const burstParticles: Snowflake[] = [];

    const spawnBurst = () => {
      const count = width < 640 ? 45 : 75;
      for (let i = 0; i < count; i += 1) {
        const depth = 0.5 + Math.random() * 0.6;
        burstParticles.push({
          x: Math.random() * width,
          y: -12 - Math.random() * 120,
          radius: (1.5 + Math.random() * 2.8) * depth,
          speedY: (2.2 + Math.random() * 2.6) * depth,
          driftAmplitude: 0.9 + Math.random() * 1.4,
          driftSpeed: 0.009 + Math.random() * 0.01,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.85,
          depth,
          isGolden: i % 3 === 0,
          life: 220 + Math.random() * 110,
        });
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      const normalized = event.clientX / Math.max(width, 1) - 0.5;
      pointerWindTarget = normalized * 0.9;
    };

    const drawParticle = (flake: Snowflake) => {
      if (flake.isGolden) {
        const glow = ctx.createRadialGradient(
          flake.x,
          flake.y,
          0,
          flake.x,
          flake.y,
          flake.radius * 3
        );
        glow.addColorStop(0, `rgba(255, 245, 200, ${flake.opacity})`);
        glow.addColorStop(0.45, `rgba(251, 211, 105, ${flake.opacity * 0.55})`);
        glow.addColorStop(1, 'rgba(251, 211, 105, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius * 3, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      if (flake.radius > 1.7) {
        const glow = ctx.createRadialGradient(
          flake.x,
          flake.y,
          0,
          flake.x,
          flake.y,
          flake.radius * 2.4
        );
        glow.addColorStop(0, `rgba(255, 252, 245, ${flake.opacity})`);
        glow.addColorStop(0.45, `rgba(226, 240, 255, ${flake.opacity * 0.45})`);
        glow.addColorStop(1, 'rgba(226, 240, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius * 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(244, 248, 255, ${flake.opacity})`;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawFrame = (time: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      if (burstQueueRef.current > 0) {
        burstQueueRef.current = 0;
        spawnBurst();
      }

      pointerWind += (pointerWindTarget - pointerWind) * 0.03;

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];

        if (animate) {
          flake.y += flake.speedY;
          flake.x +=
            Math.sin(time * flake.driftSpeed + flake.phase) *
              flake.driftAmplitude +
            pointerWind * flake.depth;

          if (flake.y > height + 8) {
            flake.y = -8;
            flake.x = Math.random() * width;
          }
          if (flake.x > width + 10) {
            flake.x = -10;
          } else if (flake.x < -10) {
            flake.x = width + 10;
          }
        }

        drawParticle(flake);
      }

      // Draw & update temporary magic snowburst flurries
      for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
        const p = burstParticles[i];
        p.y += p.speedY;
        p.x += Math.sin(time * p.driftSpeed + p.phase) * p.driftAmplitude + 0.4;
        p.life = (p.life ?? 0) - 1;
        if (p.life < 50) {
          p.opacity = Math.max(0, (p.life / 50) * 0.85);
        }
        drawParticle(p);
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
      animationFrameId = window.requestAnimationFrame((t) =>
        drawFrame(t, true)
      );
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
