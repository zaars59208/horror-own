import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, shadow} from '../brand';
import {SceneProps} from '../types';
import {Frame} from './Frame';
import {SceneHeading} from './Heading';

/** A numbered path: the connecting line draws itself towards each step as it is spoken. */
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
      <div style={{position: 'relative', display: 'grid', gridTemplateColumns: `repeat(${n}, 1fr)`, gap: 28, marginTop: 20}}>
        <div
          style={{
            position: 'absolute',
            top: 46,
            left: `calc(${50 / n}%)`,
            right: `calc(${50 / n}%)`,
            height: 8,
            borderRadius: 4,
            background: colors.line,
          }}
        >
          <div style={{width: `${line * 100}%`, height: '100%', borderRadius: 4, background: colors.green}} />
        </div>
        {steps.map((step, i) => {
          const s = spring({frame: frame - reveals[i], fps, config: {damping: 14}});
          const active = i === shown - 1;
          return (
            <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
              <div
                style={{
                  position: 'relative',
                  width: 100,
                  height: 100,
                  borderRadius: '50%',
                  background: s > 0.5 ? colors.green : colors.card,
                  border: `6px solid ${s > 0.5 ? colors.green : colors.line}`,
                  color: s > 0.5 ? 'white' : colors.faint,
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: fonts.heading,
                  fontWeight: 800,
                  fontSize: 40,
                  boxShadow: active ? `0 0 0 14px ${colors.green}33` : 'none',
                  transform: `scale(${0.8 + 0.2 * s})`,
                }}
              >
                {i + 1}
              </div>
              <div
                style={{
                  opacity: s,
                  transform: `translateY(${(1 - s) * 30}px)`,
                  marginTop: 30,
                  background: colors.card,
                  borderRadius: 22,
                  padding: '26px 24px',
                  boxShadow: active ? shadow : '0 2px 8px rgba(16,32,26,0.05)',
                  width: '100%',
                }}
              >
                <div style={{fontFamily: fonts.heading, fontWeight: 700, fontSize: 36, color: colors.ink}}>{step.title}</div>
                {step.text ? (
                  <div style={{fontFamily: fonts.body, fontSize: 26, color: colors.muted, marginTop: 10, lineHeight: 1.35}}>
                    {step.text}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
};
