import {useId} from 'react';
import {colors} from '../brand';

/**
 * The channel mark, drawn in code (no image file, nothing to license): a lone house under a
 * crescent moon, one window lit red, inside a blood-red ring. `light` (0-1) dims the window
 * so the intro can make it flicker.
 */
export const Logo: React.FC<{size: number; style?: React.CSSProperties; glowing?: boolean; light?: number}> = ({
  size,
  style,
  glowing,
  light = 1,
}) => {
  const id = useId().replace(/:/g, '');
  const g = `blood-${id}`;
  const dark = '#0D0A0C';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{display: 'block', overflow: 'visible', filter: glowing ? `drop-shadow(0 0 ${size * 0.1}px ${colors.blood}AA)` : undefined, ...style}}
    >
      <defs>
        <linearGradient id={g} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor={colors.rust} />
          <stop offset="0.5" stopColor={colors.blood} />
          <stop offset="1" stopColor={colors.bloodLight} />
        </linearGradient>
        <clipPath id={`clip-${id}`}>
          <circle cx="50" cy="50" r="44" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="46" fill={dark} stroke={`url(#${g})`} strokeWidth="4" />
      {/* crescent moon */}
      <circle cx="66" cy="31" r="12" fill={colors.paper} opacity="0.92" />
      <circle cx="71.5" cy="27" r="11" fill={dark} />
      {/* hill */}
      <path d="M4 80 Q34 64 58 72 T96 70 V100 H4 Z" fill="#1A1416" clipPath={`url(#clip-${id})`} />
      {/* the house: a slightly crooked roof, a chimney, one lit window */}
      <path
        d="M27 77 V56 L41 42.5 L56 55.5 V77 Z"
        fill={dark}
        stroke={`url(#${g})`}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <rect x="47.5" y="43" width="4.5" height="8" fill={dark} stroke={`url(#${g})`} strokeWidth="2" />
      <rect x="37" y="59" width="8" height="8" rx="0.6" fill={colors.bloodLight} opacity={0.25 + 0.75 * light} />
      <rect x="37" y="59" width="8" height="8" rx="0.6" fill="none" stroke={dark} strokeWidth="1" />
      <path d="M41 59 V67 M37 63 H45" stroke={dark} strokeWidth="1.2" />
    </svg>
  );
};
