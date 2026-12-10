import {colors, fonts, glow, shadow} from '../brand';
import {focusIn, rise, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';

const Flame: React.FC<{color: string}> = ({color}) => (
  <svg viewBox="0 0 24 24" width="110" height="110" fill={color}>
    <path d="M12 2c1 3.2-.4 5-1.8 6.6C8.8 10.2 7.5 11.8 7.5 14.3a4.5 4.5 0 0 0 9 0c0-1.6-.6-2.9-1.4-4 .1 1.3-.4 2.3-1.3 2.8.4-3.6-.4-7.6-1.8-11.1z" />
    <path d="M12 22a7 7 0 0 1-7-7c0-3.3 1.8-5.4 3.2-7-.3 1.9.1 3.3 1 4.3.3-2.8 1.9-5 3.4-6.7-.2 3 1 5 2.3 6.6 1.4 1.7 2.1 3.2 2.1 5.1A7 7 0 0 1 12 22z" opacity="0.45" />
  </svg>
);
const Spark: React.FC<{color: string}> = ({color}) => (
  <svg viewBox="0 0 24 24" width="110" height="110" fill={color}>
    <path d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z" />
  </svg>
);
const Alert: React.FC<{color: string}> = ({color}) => (
  <svg viewBox="0 0 24 24" width="110" height="110">
    <path d="M12 2.5L23 21.5H1z" fill={color} />
    <rect x="11" y="9" width="2" height="7" rx="1" fill={colors.bg} />
    <circle cx="12" cy="18.3" r="1.2" fill={colors.bg} />
  </svg>
);

const TONES = {
  action: {color: colors.gold, Icon: Flame},
  truth: {color: colors.goldLight, Icon: Spark},
  warning: {color: colors.danger, Icon: Alert},
};

/** A challenge, a hard truth or a warning, in a glowing panel. */
export const CalloutScene: React.FC<SceneProps> = (p) => {
  const {data} = p.scene;
  const tone = TONES[data.tone ?? 'action'];
  const card = useEnter(4, 15);
  const icon = useEnter(10, 9);
  const text = useEnter(16);
  return (
    <Frame {...p}>
      <div
        style={{
          ...focusIn(card, 12, 0.06),
          display: 'flex',
          gap: 60,
          alignItems: 'center',
          background: 'rgba(255,255,255,0.04)',
          border: `2px solid ${tone.color}66`,
          borderRadius: 30,
          padding: '76px 84px',
          boxShadow: `${shadow}, ${glow(tone.color, 0.8)}`,
        }}
      >
        <div
          style={{
            flex: 'none',
            width: 180,
            height: 180,
            borderRadius: '50%',
            border: `3px solid ${tone.color}`,
            background: `${tone.color}14`,
            display: 'grid',
            placeItems: 'center',
            transform: `scale(${icon})`,
            boxShadow: glow(tone.color, 0.7),
          }}
        >
          <tone.Icon color={tone.color} />
        </div>
        <div>
          <div style={{fontFamily: fonts.body, fontWeight: 600, fontSize: 30, letterSpacing: 8, textTransform: 'uppercase', color: tone.color}}>
            {data.title}
          </div>
          <div style={{...rise(text), marginTop: 18, fontFamily: fonts.display, fontSize: 84, lineHeight: 1.1, textTransform: 'uppercase', color: colors.ink}}>
            {data.text}
          </div>
        </div>
      </div>
    </Frame>
  );
};
