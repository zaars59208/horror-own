import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, goldText} from '../brand';
import {shake, slam, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';
import {Eyebrow} from './Heading';

/**
 * Kinetic typography: one short line per beat slams onto the screen with a camera shake and a
 * flash. The newest line is huge and gold; earlier lines step back.
 */
export const PunchScene: React.FC<SceneProps> = (p) => {
  const {data, reveals} = p.scene;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const items = data.items ?? [];
  const current = reveals.filter((r) => frame >= r).length - 1;
  const heading = useEnter(4);
  const lastHit = current >= 0 ? reveals[current] : -100;
  const offset = shake(frame, lastHit, 16);
  const flash = interpolate(frame - lastHit, [0, 1, 8], [0, 0.18, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <>
      <Frame {...p} center offset={offset}>
        {data.heading ? <Eyebrow text={data.heading} progress={heading} center /> : null}
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
          {items.map((item, i) => {
            if (i > current) return null;
            const active = i === current;
            const settle = interpolate(frame - (reveals[i + 1] ?? 1e9), [0, 10], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const s = slam(frame, reveals[i], fps);
            return (
              <div
                key={i}
                style={{
                  ...s,
                  fontFamily: fonts.display,
                  fontSize: 190 - 80 * settle,
                  lineHeight: 1.05,
                  textTransform: 'uppercase',
                  letterSpacing: 3,
                  ...(active ? {...goldText, filter: `${s.filter} drop-shadow(0 0 40px ${colors.gold}77)`} : {color: colors.ink, opacity: 1 - 0.5 * settle}),
                }}
              >
                {item.title}
              </div>
            );
          })}
        </div>
      </Frame>
      <div style={{position: 'absolute', inset: 0, background: colors.goldLight, opacity: flash, pointerEvents: 'none'}} />
    </>
  );
};
