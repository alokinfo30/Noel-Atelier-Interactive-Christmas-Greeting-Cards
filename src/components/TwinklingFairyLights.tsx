import type { CSSProperties } from 'react';

interface FairyBulb {
  x: number;
  y: number;
  color: string;
  glow: string;
  duration: string;
  delay: string;
  tilt: number;
}

const BULB_PALETTE = [
  { color: '#ffd97d', glow: 'rgba(255, 217, 125, 0.92)' }, // warm gold
  { color: '#ff6b6b', glow: 'rgba(255, 107, 107, 0.88)' }, // festive ruby
  { color: '#5eead4', glow: 'rgba(94, 234, 212, 0.82)' }, // emerald mint
  { color: '#fff2cc', glow: 'rgba(255, 242, 204, 0.92)' }, // warm champagne
  { color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.84)' }, // frost sapphire
];

// Generate scalloped catenary points across a 1440px virtual width
const BULB_COUNT = 26;
const BULBS: FairyBulb[] = Array.from({ length: BULB_COUNT }, (_, idx) => {
  const t = (idx + 0.5) / BULB_COUNT;
  const x = t * 1440;
  // Four graceful swags across the top
  const swagPhase = (t * 4) % 1;
  const y = 8 + Math.sin(swagPhase * Math.PI) * 26;
  const palette = BULB_PALETTE[idx % BULB_PALETTE.length];
  const tilt = Math.cos(swagPhase * Math.PI) * 14;

  return {
    x,
    y,
    color: palette.color,
    glow: palette.glow,
    duration: `${2.2 + ((idx * 0.47) % 2.1)}s`,
    delay: `${(idx * 0.29) % 2.4}s`,
    tilt,
  };
});

export function TwinklingFairyLights() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-30 h-14 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1440 58"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <defs>
          <filter id="bulb-glow" x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Graceful scalloped dark wire */}
        <path
          d="M 0 8 Q 180 42 360 8 Q 540 42 720 8 Q 900 42 1080 8 Q 1260 42 1440 8"
          fill="none"
          stroke="rgba(195, 212, 224, 0.28)"
          strokeWidth="1.5"
        />

        {BULBS.map((bulb, index) => (
          <g
            key={index}
            transform={`translate(${bulb.x}, ${bulb.y}) rotate(${bulb.tilt})`}
          >
            {/* Tiny metallic socket */}
            <rect
              x="-2.2"
              y="-1"
              width="4.4"
              height="4.5"
              rx="1"
              fill="#334155"
            />
            {/* Ambient halo + bulb */}
            <g
              className="animate-fairy-twinkle origin-top"
              style={
                {
                  '--twinkle-duration': bulb.duration,
                  '--twinkle-delay': bulb.delay,
                } as CSSProperties
              }
            >
              <circle
                cx="0"
                cy="9"
                r="11"
                fill={bulb.glow}
                opacity="0.26"
                filter="url(#bulb-glow)"
              />
              <ellipse
                cx="0"
                cy="9"
                rx="3.4"
                ry="5.4"
                fill={bulb.color}
                filter="url(#bulb-glow)"
              />
              <ellipse
                cx="-0.9"
                cy="7.4"
                rx="1"
                ry="2"
                fill="#ffffff"
                opacity="0.85"
              />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
