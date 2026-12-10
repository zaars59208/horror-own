import {interpolate, useCurrentFrame} from 'remotion';
import {colors, fonts, glow, shadow} from '../brand';
import {beatAt, focusIn, glitchAt, rise, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';

const Alert: React.FC<{color: string}> = ({color}) => (
  <svg viewBox="0 0 24 24" width="110" height="110">
    <path d="M12 2.5L23 21.5H1z" fill={color} />
    <rect x="11" y="9" width="2" height="7" rx="1" fill={colors.bg} />
    <circle cx="12" cy="18.3" r="1.2" fill={colors.bg} />
  </svg>
);

/** An eye that opens, and keeps watching. */
const Eye: React.FC<{color: string}> = ({color}) => {
  const frame = useCurrentFrame();
  const open = interpolate(frame, [10, 22], [0.05, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const look = Math.sin(frame / 40) * 1.6;
  return (
    <svg viewBox="0 0 24 24" width="120" height="120">
      <g transform={`translate(0 ${12 * (1 - open)}) scale(1 ${open})`}>
        <path d="M1.5 12C4.5 6.5 8 4.5 12 4.5S19.5 6.5 22.5 12C19.5 17.5 16 19.5 12 19.5S4.5 17.5 1.5 12z" fill="none" stroke={color} strokeWidth="1.6" />
        <circle cx={12 + look} cy="12" r="4.6" fill={color} />
        <circle cx={12 + look} cy="12" r="1.9" fill={colors.bg} />
      </g>
    </svg>
  );
};

const Page: React.FC<{color: string}> = ({color}) => (
  <svg viewBox="0 0 24 24" width="104" height="104" fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round">
    <path d="M5 2.5h10l4 4v15H5z" />
    <path d="M15 2.5v4h4" />
    <path d="M8 10h8M8 13.5h8M8 17h5" strokeLinecap="round" />
  </svg>
);

const TONES = {
  warning: {color: colors.danger, Icon: Alert, typed: false},
  secret: {color: colors.bloodLight, Icon: Eye, typed: false},
  rule: {color: colors.blood, Icon: Page, typed: true},
};

/**
 * A warning, a secret or a rule. The panel waits in the dark; the text lands with the stinger on
 * the second beat (same rule as timeline.py), or straight away if there is only one beat.
 */
export const CalloutScene: React.FC<SceneProps> = (p) => {
  const {data, beats} = p.scene;
  const frame = useCurrentFrame();
  const tone = TONES[data.tone ?? 'warning'];
  const card = useEnter(4, 15);
  const icon = useEnter(10, 9);
  const hit = Math.min(beatAt(beats, 1, 16), Math.max(16, p.scene.durationInFrames - 90));
  const text = useEnter(hit, 14);
  const glitch = glitchAt(frame, hit, 24, 10);
  const body = data.text ?? '';
  // a rule types itself out, like the others on the sheet
  const typed = tone.typed ? body.slice(0, Math.max(0, Math.floor((frame - hit) * 1.3))) : body;
  return (
    <Frame {...p}>
      <div
        style={{
          ...focusIn(card, 12, 0.06),
          translate: `${glitch}px 0`,
          display: 'flex',
          gap: 60,
          alignItems: 'center',
          background: 'rgba(12,6,8,0.72)',
          border: `2px solid ${tone.color}77`,
          borderRadius: 18,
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
          <div style={{fontFamily: fonts.body, fontWeight: 600, fontSize: 28, letterSpacing: 8, textTransform: 'uppercase', color: tone.color}}>
            {data.title}
          </div>
          {tone.typed ? (
            <div style={{...rise(text, 16), marginTop: 22, fontFamily: fonts.type, fontSize: 64, lineHeight: 1.3, color: colors.paper, minHeight: 170}}>
              {typed}
              {frame >= hit ? <span style={{opacity: Math.floor(frame / 12) % 2 ? 0 : 1, color: tone.color}}>|</span> : null}
            </div>
          ) : (
            <div style={{...rise(text), marginTop: 18, fontFamily: fonts.display, fontSize: 84, lineHeight: 1.1, textTransform: 'uppercase', color: colors.ink}}>
              {body}
            </div>
          )}
        </div>
      </div>
    </Frame>
  );
};
