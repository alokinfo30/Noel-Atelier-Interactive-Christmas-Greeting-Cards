import type { StickerType } from '../data/stickerStamps';

interface StickerArtProps {
  type: StickerType;
  className?: string;
}

export function StickerArt({ type, className = 'h-9 w-9' }: StickerArtProps) {
  switch (type) {
    case 'star':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="stStarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff7cc" />
              <stop offset="50%" stopColor="#f6c954" />
              <stop offset="100%" stopColor="#c7871e" />
            </linearGradient>
          </defs>
          <path
            d="M24 4 L29.4 16.2 L42.8 17.6 L32.6 26.5 L35.6 39.8 L24 32.8 L12.4 39.8 L15.4 26.5 L5.2 17.6 L18.6 16.2 Z"
            fill="url(#stStarGrad)"
            stroke="#fef3c7"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="22" r="3" fill="#fffbeb" opacity="0.85" />
        </svg>
      );

    case 'bell':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="stBellGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#e3a835" />
              <stop offset="100%" stopColor="#9c6411" />
            </linearGradient>
          </defs>
          {/* Left & Right Jingle Bells */}
          <path
            d="M19 14 C13 15 11 23 9 30 L25 32 C24 25 24 16 19 14 Z"
            fill="url(#stBellGrad)"
            stroke="#fef3c7"
            strokeWidth="1.2"
          />
          <circle cx="16.5" cy="33.5" r="2.8" fill="#b45309" />
          <path
            d="M29 14 C35 15 37 23 39 30 L23 32 C24 25 24 16 29 14 Z"
            fill="url(#stBellGrad)"
            stroke="#fef3c7"
            strokeWidth="1.2"
          />
          <circle cx="31.5" cy="33.5" r="2.8" fill="#b45309" />
          {/* Crimson holiday bow */}
          <path
            d="M24 14 C18 8 11 10 14 15 C16 18 22 16 24 15 C26 16 32 18 34 15 C37 10 30 8 24 14 Z"
            fill="#dc2626"
            stroke="#fecaca"
            strokeWidth="1"
          />
          <circle cx="24" cy="14.5" r="2.6" fill="#ef4444" />
        </svg>
      );

    case 'candy':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path
            d="M29 18 C29 10 17 10 17 18 L17 40"
            fill="none"
            stroke="#fff7ed"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M29 18 C29 10 17 10 17 18 L17 40"
            fill="none"
            stroke="#dc2626"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeDasharray="5 6"
          />
          {/* Small green ribbon tie */}
          <path
            d="M12 25 L22 25 M14 23 L17 25 L14 28 M20 23 L17 25 L20 28"
            stroke="#16a34a"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );

    case 'holly':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path
            d="M24 25 C18 16 8 18 6 26 C12 27 14 31 12 36 C18 34 22 31 24 25 Z"
            fill="#15803d"
            stroke="#86efac"
            strokeWidth="1.2"
          />
          <path
            d="M24 25 C30 16 40 18 42 26 C36 27 34 31 36 36 C30 34 26 31 24 25 Z"
            fill="#166534"
            stroke="#86efac"
            strokeWidth="1.2"
          />
          <path
            d="M24 24 C20 15 22 8 24 6 C26 8 28 15 24 24 Z"
            fill="#16a34a"
            stroke="#86efac"
            strokeWidth="1.1"
          />
          <circle cx="24" cy="25" r="3.6" fill="#dc2626" />
          <circle cx="20.5" cy="28.5" r="3.4" fill="#ef4444" />
          <circle cx="27.5" cy="28.5" r="3.4" fill="#b91c1c" />
          <circle cx="23.2" cy="24" r="1" fill="#fecaca" />
        </svg>
      );

    case 'snowflake':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <g stroke="#e0f2fe" strokeWidth="2.2" strokeLinecap="round" fill="none">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 24 24)`}>
                <line x1="24" y1="24" x2="24" y2="6" />
                <path d="M20 11 L24 15 L28 11" />
                <circle cx="24" cy="5.5" r="1.4" fill="#bae6fd" stroke="none" />
              </g>
            ))}
          </g>
          <circle cx="24" cy="24" r="3.4" fill="#7dd3fc" stroke="#ffffff" strokeWidth="1.2" />
        </svg>
      );

    case 'gift':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect
            x="9"
            y="19"
            width="30"
            height="22"
            rx="3"
            fill="#b91c1c"
            stroke="#fde68a"
            strokeWidth="1.4"
          />
          <rect
            x="7"
            y="14"
            width="34"
            height="7"
            rx="2"
            fill="#dc2626"
            stroke="#fde68a"
            strokeWidth="1.4"
          />
          <rect x="21.5" y="14" width="5" height="27" fill="#f5c65b" />
          <path
            d="M24 14 C19 7 13 9 15 13 C16.5 15.5 21.5 14.5 24 14 Z M24 14 C29 7 35 9 33 13 C31.5 15.5 26.5 14.5 24 14 Z"
            fill="#fde047"
          />
        </svg>
      );

    case 'tree':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <polygon
            points="24,10 13,24 18,24 10,36 38,36 30,24 35,24"
            fill="#15803d"
            stroke="#fde68a"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <rect x="21" y="36" width="6" height="6" rx="1" fill="#92400e" />
          <path
            d="M24 4 L25.6 8.2 L30 9.4 L25.6 10.6 L24 14.8 L22.4 10.6 L18 9.4 L22.4 8.2 Z"
            fill="#fde047"
          />
          <circle cx="20" cy="23" r="1.8" fill="#ef4444" />
          <circle cx="27" cy="27" r="1.8" fill="#fde047" />
          <circle cx="19" cy="32" r="1.8" fill="#fde047" />
          <circle cx="29" cy="33" r="1.8" fill="#ef4444" />
        </svg>
      );

    case 'stocking':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path
            d="M17 12 L31 12 L31 28 C31 35 24 39 17 39 C12 39 10 35 12 31 C13.5 28 17 28 17 26 Z"
            fill="#dc2626"
            stroke="#fecaca"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <rect
            x="15"
            y="8"
            width="18"
            height="6.5"
            rx="3"
            fill="#fffbeb"
            stroke="#fde68a"
            strokeWidth="1.2"
          />
          <circle cx="24" cy="22" r="2.2" fill="#fde047" />
          <circle cx="15" cy="34" r="2.5" fill="#fffbeb" opacity="0.85" />
        </svg>
      );
  }
}
