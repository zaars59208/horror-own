import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BLOOD, colors, fonts} from '../brand';
import {SceneProps} from '../types';
import {Frame} from './Frame';
import {SceneHeading, glass} from './Heading';

/** A climbing path: the glowing line burns towards each step as it is spoken. */
export const StepsScene: React.FC<SceneProps> = (p) => {
  const {data, reveals} = p.scene;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const steps = data.steps ?? [];
  const n = steps.length;
  const shown = reveals.filter((r) => frame >= r).length;
  const lineTarget = n > 1 ? Math.max(0, shown - 1) / (n - 1) : 1;
  const lastReveal = reveals[Math.max(0, shown - 1)] ?? 0;
  const prevTarget = n > 1 ? Math.max(0, shown - 2) / (n - 1) : 0;
  const line = interpolate(frame, [lastReveal - 12, lastReveal], [prevTarget, lineTarget], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <Frame {...p}>
      <SceneHeading text={data.heading ?? ''} />
      <div style={{position: 'relative', display: 'grid', gridTemplateColumns: `repeat(${n}, 1fr)`, gap: 28, marginTop: 10}}>
        <div
          style={{
            position: 'absolute',
            top: 46,
            left: `calc(${50 / n}%)`,
            right: `calc(${50 / n}%)`,
            height: 6,
            borderRadius: 3,
            background: colors.line,
          }}
        >
          <div style={{width: `${line * 100}%`, height: '100%', borderRadius: 3, background: BLOOD, boxShadow: `0 0 18px ${colors.blood}`}} />
        </div>
        {steps.map((step, i) => {
          const s = spring({frame: frame - reveals[i], fps, config: {damping: 14}});
          const active = i === shown - 1;
          const lit = s > 0.5;
          return (
            <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
              <div
                style={{
                  position: 'relative',
                  width: 98,
                  height: 98,
                  borderRadius: '50%',
                  background: lit ? BLOOD : colors.bg,
                  border: `4px solid ${lit ? colors.bloodLight : colors.cardBorder}`,
                  color: lit ? colors.ink : colors.faint,
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: fonts.display,
                  fontSize: 48,
                  boxShadow: active ? `0 0 0 12px ${colors.blood}26, 0 0 40px ${colors.blood}` : 'none',
                  transform: `scale(${0.8 + 0.2 * s})`,
                }}
              >
                {i + 1}
              </div>
              <div
                style={{
                  ...glass(active),
                  opacity: s,
                  transform: `translateY(${(1 - s) * 36}px)`,
                  marginTop: 30,
                  borderRadius: 20,
                  padding: '26px 22px',
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{fontFamily: fonts.display, fontSize: 44, textTransform: 'uppercase', letterSpacing: 1, color: active ? colors.bloodLight : colors.ink}}>
                  {step.title}
                </div>
                {step.text ? (
                  <div style={{fontFamily: fonts.body, fontSize: 26, color: colors.muted, marginTop: 10, lineHeight: 1.35}}>{step.text}</div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
};
