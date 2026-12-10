import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CHANNEL, BLOOD, PRESENTER, TAGLINE, colors, fonts, bloodText} from '../brand';
import {EpisodeProps} from '../types';
import {Background} from './Background';
import {Logo} from './Logo';
import {focusIn, rise, useEnter} from './anim';

/** End card: lands with the boom out of the silence, then the next story and a subscribe call to action. */
export const EndCard: React.FC<{props: EpisodeProps}> = ({props}) => {
  const frame = useCurrentFrame();
  const flash = interpolate(frame, [0, 2, 18], [0, 0.6, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const logo = useEnter(0, 12);
  const name = useEnter(6, 18);
  const next = useEnter(18);
  const cta = useEnter(30, 12);
  const pulse = 1 + 0.03 * Math.max(0, Math.sin((frame - 30) / 9));
  const ep = props.episode.next;
  return (
    <AbsoluteFill>
      <Background intensity={1.3} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 0, paddingBottom: 40}}>
        <div style={focusIn(logo, 10, 0.5)}>
          <Logo size={150} glowing />
        </div>
        <div
          style={{
            ...bloodText,
            ...rise(name, 30),
            marginTop: 26,
            fontFamily: fonts.title,
            fontWeight: 700,
            fontSize: 104,
            lineHeight: 1,
            letterSpacing: 8,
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
            <span style={{fontFamily: fonts.body, fontWeight: 600, fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', color: colors.blood}}>
              Next story &middot; EP {ep.id.slice(-2)}
            </span>
            <span style={{fontFamily: fonts.quote, fontStyle: 'italic', fontSize: 44, color: colors.ink}}>{ep.title}</span>
          </div>
        ) : null}
        <div
          style={{
            opacity: cta,
            transform: `scale(${(0.6 + 0.4 * cta) * pulse})`,
            marginTop: 40,
            background: BLOOD,
            color: colors.ink,
            fontFamily: fonts.display,
            fontSize: 38,
            letterSpacing: 5,
            textTransform: 'uppercase',
            padding: '16px 54px',
            borderRadius: 999,
            boxShadow: `0 0 50px ${colors.blood}88`,
          }}
        >
          Subscribe &middot; if you dare
        </div>
        <div style={{...rise(cta, 16), marginTop: 26, fontFamily: fonts.body, fontSize: 24, color: colors.muted}}>
          told by <span style={{color: colors.ink, fontWeight: 600}}>{PRESENTER.name}</span>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle, ${colors.bloodLight}, ${colors.bloodDeep})`, opacity: flash, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};
