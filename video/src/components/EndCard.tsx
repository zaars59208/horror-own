import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CHANNEL, GOLD, PRESENTER, TAGLINE, colors, fonts, goldText} from '../brand';
import {EpisodeProps} from '../types';
import {Background} from './Background';
import {Logo} from './Logo';
import {focusIn, rise, useEnter} from './anim';

/** End card: lands with the boom, then the next episode and a subscribe call to action. */
export const EndCard: React.FC<{props: EpisodeProps}> = ({props}) => {
  const frame = useCurrentFrame();
  const flash = interpolate(frame, [0, 2, 16], [0, 0.7, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const logo = useEnter(0, 12);
  const name = useEnter(6, 18);
  const next = useEnter(18);
  const cta = useEnter(30, 12);
  const pulse = 1 + 0.035 * Math.max(0, Math.sin((frame - 30) / 7));
  const ep = props.episode.next;
  return (
    <AbsoluteFill>
      <Background intensity={1.4} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 0, paddingBottom: 40}}>
        <div style={focusIn(logo, 10, 0.5)}>
          <Logo size={150} glowing />
        </div>
        <div
          style={{
            ...goldText,
            ...rise(name, 30),
            marginTop: 26,
            fontFamily: fonts.display,
            fontSize: 110,
            lineHeight: 1,
            letterSpacing: 6,
            textTransform: 'uppercase',
          }}
        >
          {CHANNEL}
        </div>
        <div style={{...rise(name, 20), marginTop: 14, fontFamily: fonts.body, fontWeight: 500, fontSize: 26, letterSpacing: 6, color: colors.muted, textTransform: 'uppercase'}}>
          {TAGLINE}
        </div>
        {ep ? (
          <div
            style={{
              ...rise(next, 30),
              marginTop: 54,
              background: colors.card,
              border: `1px solid ${colors.cardBorder}`,
              borderRadius: 18,
              padding: '18px 40px',
              display: 'flex',
              alignItems: 'baseline',
              gap: 22,
            }}
          >
            <span style={{fontFamily: fonts.body, fontWeight: 600, fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', color: colors.gold}}>
              Next &middot; EP {ep.id.slice(-2)}
            </span>
            <span style={{fontFamily: fonts.heading, fontWeight: 700, fontSize: 38, color: colors.ink}}>{ep.title}</span>
          </div>
        ) : null}
        <div
          style={{
            opacity: cta,
            transform: `scale(${(0.6 + 0.4 * cta) * pulse})`,
            marginTop: 40,
            background: GOLD,
            color: '#170E02',
            fontFamily: fonts.display,
            fontSize: 40,
            letterSpacing: 4,
            textTransform: 'uppercase',
            padding: '16px 54px',
            borderRadius: 999,
            boxShadow: `0 0 40px ${colors.gold}88`,
          }}
        >
          Subscribe &amp; keep rising
        </div>
        <div style={{...rise(cta, 16), marginTop: 26, fontFamily: fonts.body, fontSize: 24, color: colors.muted}}>
          with <span style={{color: colors.ink, fontWeight: 600}}>{PRESENTER.name}</span>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle, white, ${colors.gold})`, opacity: flash}} />
    </AbsoluteFill>
  );
};
