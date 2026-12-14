interface SantaSleighOverlayProps {
  flightKey: number;
  isFlying: boolean;
}

const TRAIL_SPARKLES = [
  { right: '88%', top: '52%', size: 6, delay: '0s' },
  { right: '95%', top: '62%', size: 8, delay: '0.15s' },
  { right: '104%', top: '48%', size: 5, delay: '0.3s' },
  { right: '112%', top: '66%', size: 7, delay: '0.45s' },
  { right: '122%', top: '56%', size: 6, delay: '0.2s' },
  { right: '132%', top: '70%', size: 5, delay: '0.55s' },
  { right: '142%', top: '58%', size: 7, delay: '0.35s' },
];

export function SantaSleighOverlay({
  flightKey,
  isFlying,
}: SantaSleighOverlayProps) {
  if (!isFlying || flightKey === 0) return null;

  return (
    <div
      key={flightKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      <div className="animate-santa-flight absolute top-[18%] left-0 will-change-transform">
        <div className="relative flex items-center">
          {/* Golden Stardust Sparkle Trail */}
          {TRAIL_SPARKLES.map((s, idx) => (
            <svg
              key={idx}
              viewBox="0 0 16 16"
              className="animate-sparkle-trail absolute"
              style={{
                right: s.right,
                top: s.top,
                width: `${s.size * 2.2}px`,
                height: `${s.size * 2.2}px`,
                animationDelay: s.delay,
              }}
            >
              <path
                d="M8 0 L9.6 6.4 L16 8 L9.6 9.6 L8 16 L6.4 9.6 L0 8 L6.4 6.4 Z"
                fill="#fde68a"
              />
            </svg>
          ))}

          {/* Crisp Silhouette of Santa's Sleigh & Leaping Reindeer */}
          <svg
            viewBox="0 0 320 90"
            className="h-14 w-48 drop-shadow-[0_0_16px_rgba(253,224,138,0.65)] sm:h-20 sm:w-72"
          >
            <defs>
              <linearGradient id="sleighGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="55%" stopColor="#f5c65b" />
                <stop offset="100%" stopColor="#fff7d6" />
              </linearGradient>
            </defs>

            {/* Reins connecting sleigh to reindeer */}
            <path
              d="M 78 44 Q 145 50 282 32"
              fill="none"
              stroke="#fde68a"
              strokeWidth="1.2"
              strokeOpacity="0.8"
            />

            {/* Santa's Sleigh */}
            <g fill="url(#sleighGold)">
              {/* Runners */}
              <path
                d="M 14 70 L 82 70 Q 94 70 96 60"
                fill="none"
                stroke="#fde68a"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line x1="28" y1="60" x2="28" y2="70" stroke="#fde68a" strokeWidth="2.4" />
              <line x1="68" y1="60" x2="68" y2="70" stroke="#fde68a" strokeWidth="2.4" />
              {/* Sleigh body */}
              <path d="M 16 42 Q 16 62 34 62 L 74 62 Q 86 62 84 46 L 74 46 Q 68 54 56 50 L 42 42 Q 28 34 16 42 Z" />
              {/* Gift sack */}
              <circle cx="34" cy="40" r="10" />
              {/* Santa silhouette & hat */}
              <circle cx="56" cy="36" r="6" />
              <path d="M 48 48 Q 56 38 66 48 Z" />
              <path d="M 52 31 L 60 22 L 66 30 Z" />
              <circle cx="67" cy="30" r="2.2" fill="#fffbeb" />
            </g>

            {/* Three leaping reindeer */}
            {[135, 195, 255].map((offsetX, i) => (
              <g
                key={offsetX}
                transform={`translate(${offsetX}, ${28 - i * 4})`}
                fill="url(#sleighGold)"
              >
                {/* Body */}
                <ellipse cx="18" cy="22" rx="13" ry="6.5" transform="rotate(-10 18 22)" />
                {/* Neck & head */}
                <path d="M 27 18 L 35 9 L 42 11 L 39 16 L 31 22 Z" />
                {/* Antlers */}
                <path
                  d="M 34 9 L 32 1 M 34 6 L 38 2 M 36 9 L 40 3"
                  stroke="#fde68a"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Leaping legs */}
                <path
                  d="M 9 25 L 1 34 M 13 26 L 8 36 M 24 23 L 34 31 M 27 21 L 39 26"
                  stroke="#fde68a"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                {/* Rudolph's glowing red nose on the lead reindeer! */}
                {i === 2 && (
                  <>
                    <circle cx="43" cy="12" r="5" fill="#ef4444" opacity="0.45" />
                    <circle cx="43" cy="12" r="2.2" fill="#ff4d4f" />
                  </>
                )}
              </g>
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
