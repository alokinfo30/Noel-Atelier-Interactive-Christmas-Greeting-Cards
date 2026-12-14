import type { CardAnimationStyle } from '../data/cardTemplates';

interface CardOrnamentIllustrationProps {
  styleType: CardAnimationStyle;
  compact?: boolean;
}

export function CardOrnamentIllustration({
  styleType,
  compact = false,
}: CardOrnamentIllustrationProps) {
  const sizeClass = compact ? 'h-12 w-12' : 'h-24 w-24 sm:h-28 sm:w-28';

  if (styleType === 'fireplace-hearth') {
    return (
      <svg
        viewBox="0 0 120 120"
        className={`${sizeClass} animate-ornament-float overflow-visible`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="hearthGlow" cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle
          cx="60"
          cy="64"
          r="46"
          fill="url(#hearthGlow)"
          className="animate-hearth-breathe"
        />
        {/* Golden hanging clasp */}
        <path
          d="M 60 12 L 60 26"
          stroke="#f6ce8a"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle
          cx="60"
          cy="29"
          r="4"
          fill="none"
          stroke="#f6ce8a"
          strokeWidth="1.6"
        />
        {/* Luxury crimson & gold bauble */}
        <circle
          cx="60"
          cy="68"
          r="32"
          fill="#6e1120"
          stroke="#f6ce8a"
          strokeWidth="1.8"
        />
        <circle
          cx="60"
          cy="68"
          r="26"
          fill="none"
          stroke="#f6ce8a"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        {/* Glowing holly & star inside ornament */}
        <path
          d="M 60 47 L 64 60 L 77 64 L 64 68 L 60 81 L 56 68 L 43 64 L 56 60 Z"
          fill="#fef3c7"
        />
        {/* Decorative berries */}
        <circle cx="48" cy="54" r="2.2" fill="#f59e0b" />
        <circle cx="72" cy="54" r="2.2" fill="#f59e0b" />
        <circle cx="48" cy="78" r="2.2" fill="#f59e0b" />
        <circle cx="72" cy="78" r="2.2" fill="#f59e0b" />
      </svg>
    );
  }

  if (styleType === 'winter-frost') {
    return (
      <svg
        viewBox="0 0 120 120"
        className={`${sizeClass} animate-ornament-float overflow-visible`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="frostGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="46" fill="url(#frostGlow)" />
        {/* Intricate 6-fold crystal snowflake */}
        <g
          stroke="#f0f9ff"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="animate-frost-glint origin-center"
        >
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 60 60)`}>
              <line x1="60" y1="60" x2="60" y2="20" />
              <path d="M 52 30 L 60 38 L 68 30" fill="none" />
              <path d="M 54 42 L 60 48 L 66 42" fill="none" />
              <circle cx="60" cy="18" r="2" fill="#e0f2fe" stroke="none" />
            </g>
          ))}
        </g>
        <circle
          cx="60"
          cy="60"
          r="7"
          fill="#bae6fd"
          stroke="#ffffff"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  if (styleType === 'workshop-candy') {
    return (
      <svg
        viewBox="0 0 120 120"
        className={`${sizeClass} animate-ornament-float overflow-visible`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="bellGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="46" fill="url(#bellGlow)" />
        {/* Evergreen pine tree emblem with red & gold ornaments */}
        <polygon
          points="60,24 34,62 46,62 28,88 92,88 74,62 86,62"
          fill="#1b5e3a"
          stroke="#fde68a"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="54" y="88" width="12" height="12" rx="1.5" fill="#92400e" />
        {/* Top brass star */}
        <path
          d="M 60 11 L 63 19 L 71 21 L 63 23 L 60 31 L 57 23 L 49 21 L 57 19 Z"
          fill="#fde047"
        />
        {/* Playful festive baubles */}
        <circle cx="52" cy="54" r="3.4" fill="#ef4444" stroke="#fef3c7" strokeWidth="1" />
        <circle cx="68" cy="62" r="3.4" fill="#fbbf24" stroke="#fffbeb" strokeWidth="1" />
        <circle cx="48" cy="76" r="3.4" fill="#fbbf24" stroke="#fffbeb" strokeWidth="1" />
        <circle cx="66" cy="78" r="3.4" fill="#ef4444" stroke="#fef3c7" strokeWidth="1" />
        <circle cx="59" cy="43" r="2.6" fill="#fef3c7" />
      </svg>
    );
  }

  if (styleType === 'nordic-botanical') {
    return (
      <svg
        viewBox="0 0 120 120"
        className={`${sizeClass} overflow-visible`}
        aria-hidden="true"
      >
        {/* Minimalist Scandinavian fine-line pine tree */}
        <line
          x1="60"
          y1="26"
          x2="60"
          y2="98"
          stroke="#1b4332"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M 60 34 L 46 48 M 60 34 L 74 48 M 60 48 L 38 66 M 60 48 L 82 66 M 60 63 L 31 84 M 60 63 L 89 84"
          stroke="#1b4332"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        {/* Matte gold geometric star */}
        <path
          d="M 60 12 L 62.5 19 L 69.5 21.5 L 62.5 24 L 60 31 L 57.5 24 L 50.5 21.5 L 57.5 19 Z"
          fill="#b89446"
        />
        {/* Minimalist gold botanical berries */}
        <circle cx="46" cy="48" r="2.4" fill="#b89446" />
        <circle cx="74" cy="48" r="2.4" fill="#b89446" />
        <circle cx="38" cy="66" r="2.6" fill="#b89446" />
        <circle cx="82" cy="66" r="2.6" fill="#b89446" />
        <circle cx="31" cy="84" r="2.8" fill="#b89446" />
        <circle cx="89" cy="84" r="2.8" fill="#b89446" />
      </svg>
    );
  }

  if (styleType === 'starry-bokeh') {
    return (
      <svg
        viewBox="0 0 120 120"
        className={`${sizeClass} animate-ornament-float overflow-visible`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="celestialGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#d97706" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="50" fill="url(#celestialGlow)" />
        {/* Delicate celestial orbit ring */}
        <circle
          cx="60"
          cy="60"
          r="34"
          fill="none"
          stroke="#fde68a"
          strokeOpacity="0.38"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        {/* 8-point North Star */}
        <path
          d="M 60 16 L 64 52 L 100 60 L 64 68 L 60 104 L 56 68 L 20 60 L 56 52 Z"
          fill="#fef9c3"
        />
        <path
          d="M 60 32 L 64 56 L 88 60 L 64 64 L 60 88 L 56 64 L 32 60 L 56 56 Z"
          fill="#f59e0b"
          opacity="0.45"
          transform="rotate(45 60 60)"
        />
        <circle cx="32" cy="34" r="2.2" fill="#fde68a" className="animate-star-pulse" />
        <circle cx="88" cy="36" r="1.8" fill="#fef3c7" className="animate-star-pulse" />
        <circle cx="86" cy="86" r="2.2" fill="#fde68a" className="animate-star-pulse" />
      </svg>
    );
  }

  // Default: Royal Midnight & Gold glowing Christmas Tree
  return (
    <svg
      viewBox="0 0 120 120"
      className={`${sizeClass} animate-ornament-float overflow-visible`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="treeGoldGlow" cx="50%" cy="55%" r="52%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.72" />
          <stop offset="55%" stopColor="#c89b3c" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#c89b3c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="goldTreeStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff7d6" />
          <stop offset="50%" stopColor="#e8bf63" />
          <stop offset="100%" stopColor="#a87928" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="64" r="50" fill="url(#treeGoldGlow)" />
      {/* Glowing Star of Bethlehem */}
      <path
        d="M 60 10 L 63 21 L 74 24 L 63 27 L 60 38 L 57 27 L 46 24 L 57 21 Z"
        fill="#fff7d6"
      />
      {/* Stylized luxury golden filigree Christmas tree */}
      <path
        d="M 60 28 L 40 56 L 51 56 L 33 78 L 46 78 L 28 96 L 92 96 L 74 78 L 87 78 L 69 56 L 80 56 Z"
        fill="rgba(232, 191, 99, 0.16)"
        stroke="url(#goldTreeStroke)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Glowing garland curves */}
      <path
        d="M 47 52 Q 60 60 73 52 M 40 73 Q 60 83 80 73"
        fill="none"
        stroke="#fde68a"
        strokeWidth="1.2"
        strokeOpacity="0.8"
      />
      {/* Base pedestal */}
      <rect x="55" y="96" width="10" height="8" rx="1" fill="#d4a441" />
      {/* Twinkling tree lights */}
      <circle cx="52" cy="54" r="2.2" fill="#fffbeb" className="animate-star-pulse" />
      <circle cx="68" cy="54" r="2" fill="#fde68a" className="animate-star-pulse" />
      <circle cx="46" cy="76" r="2.4" fill="#fffbeb" className="animate-star-pulse" />
      <circle cx="60" cy="71" r="2.3" fill="#fde68a" className="animate-star-pulse" />
      <circle cx="74" cy="76" r="2.2" fill="#fffbeb" className="animate-star-pulse" />
      <circle cx="40" cy="91" r="2" fill="#fde68a" className="animate-star-pulse" />
      <circle cx="80" cy="91" r="2" fill="#fffbeb" className="animate-star-pulse" />
    </svg>
  );
}
