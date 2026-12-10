import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BLOOD, colors, fonts, glow} from '../brand';
import {SceneProps} from '../types';
import {Frame} from './Frame';
import {SceneHeading} from './Heading';

/** What you tell yourself vs. the truth: the first side appears, then the second wins and the first is struck out. */
export const ContrastScene: React.FC<SceneProps> = (p) => {
  const {data, reveals} = p.scene;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const [left, right] = data.items ?? [];
  const l = spring({frame: frame - reveals[0], fps, config: {damping: 16}});
  const r = spring({frame: frame - reveals[1], fps, config: {damping: 13, mass: 0.7}});
  const strike = interpolate(frame - reveals[1], [6, 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const vs = spring({frame: frame - reveals[0] - 8, fps, config: {damping: 12}});
  return (
    <Frame {...p}>
      {data.heading ? <SceneHeading text={data.heading} /> : null}
      <div style={{display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 40, alignItems: 'stretch'}}>
        <div
          style={{
            opacity: l * (1 - 0.45 * strike),
            transform: `translateX(${(1 - l) * -80}px)`,
            filter: `grayscale(${strike})`,
            background: colors.card,
            border: `2px solid ${colors.cardBorder}`,
            borderRadius: 24,
            padding: '46px 48px',
          }}
        >
          <div style={{fontFamily: fonts.body, fontWeight: 600, fontSize: 28, letterSpacing: 6, textTransform: 'uppercase', color: colors.steel}}>
            {left?.title}
          </div>
          <div style={{position: 'relative', marginTop: 20, fontFamily: fonts.display, fontSize: 82, lineHeight: 1.08, textTransform: 'uppercase', color: colors.ink}}>
            {left?.text}
            <div
              style={{
                position: 'absolute',
                left: -8,
                top: '52%',
                height: 8,
                width: `calc(${strike * 100}% + 16px)`,
                background: colors.danger,
                borderRadius: 4,
                transform: 'rotate(-3deg)',
                boxShadow: `0 0 16px ${colors.danger}`,
              }}
            />
          </div>
        </div>
        <div style={{alignSelf: 'center', opacity: vs, transform: `scale(${vs})`}}>
          <div
            style={{
              width: 110,
              height: 110,
              borderRadius: '50%',
              border: `3px solid ${colors.blood}`,
              display: 'grid',
              placeItems: 'center',
              fontFamily: fonts.display,
              fontSize: 40,
              color: colors.bloodLight,
              background: colors.bg,
              boxShadow: glow(colors.blood, 0.6),
            }}
          >
            BUT
          </div>
        </div>
        <div
          style={{
            opacity: Math.min(1, r * 1.4),
            transform: `translateX(${(1 - r) * 80}px) scale(${0.92 + 0.08 * r})`,
            background: 'rgba(193,18,31,0.10)',
            border: `2px solid ${colors.blood}`,
            borderRadius: 24,
            padding: '46px 48px',
            boxShadow: glow(colors.blood, r),
          }}
        >
          <div style={{fontFamily: fonts.body, fontWeight: 600, fontSize: 28, letterSpacing: 6, textTransform: 'uppercase', color: colors.blood}}>
            {right?.title}
          </div>
          <div style={{marginTop: 20, fontFamily: fonts.display, fontSize: 82, lineHeight: 1.08, textTransform: 'uppercase', color: colors.ink}}>
            {right?.text}
          </div>
          <div style={{height: 6, width: 140 * r, background: BLOOD, borderRadius: 3, marginTop: 28}} />
        </div>
      </div>
    </Frame>
  );
};
