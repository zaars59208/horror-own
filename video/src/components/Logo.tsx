import {useId} from 'react';
import {colors} from '../brand';

/**
 * The channel mark, drawn in code (no image file, nothing to license): an arrow rising out of
 * a sunrise, inside a gold ring.
 */
export const Logo: React.FC<{size: number; style?: React.CSSProperties; glowing?: boolean}> = ({size, style, glowing}) => {
  const id = useId().replace(/:/g, '');
  const g = `gold-${id}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{display: 'block', overflow: 'visible', filter: glowing ? `drop-shadow(0 0 ${size * 0.12}px ${colors.gold}AA)` : undefined, ...style}}
    >
      <defs>
        <linearGradient id={g} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor={colors.orange} />
          <stop offset="0.55" stopColor={colors.gold} />
          <stop offset="1" stopColor={colors.goldLight} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="46" fill="#0E0D11" stroke={`url(#${g})`} strokeWidth="4" />
      <path d="M22 70 A28 28 0 0 1 78 70 Z" fill={`url(#${g})`} />
      <rect x="16" y="74" width="68" height="4.5" rx="2.2" fill={`url(#${g})`} />
      <path
        d="M50 14 L67 33 H57 V62 H43 V33 H33 Z"
        fill="#0E0D11"
        stroke={`url(#${g})`}
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
    </svg>
  );
};
