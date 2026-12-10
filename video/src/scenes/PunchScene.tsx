import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, bloodText} from '../brand';
import {glitchAt, shake, slam, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';
import {Eyebrow} from './Heading';

/**
 * The scare: one short line per beat slams onto the screen with a camera shake, a glitch and a
 * red flash. The newest line is huge and red; earlier lines step back. The last line hits hardest
 * (it lands on the stinger).
 */
export const PunchScene: React.FC<SceneProps> = (p) => {
  const {data, reveals} = p.scene;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const items = data.items ?? [];
  const current = reveals.filter((r) => frame >= r).length - 1;
  const heading = useEnter(4);
  const lastHit = current >= 0 ? reveals[current] : -100;
  const scare = current >= 0 && current === items.length - 1;
  const offset = shake(frame, lastHit, scare ? 34 : 16, scare ? 20 : 12);
  const glitch = glitchAt(frame, lastHit, scare ? 40 : 18, scare ? 12 : 7);
  const flash = interpolate(frame - lastHit, [0, 1, scare ? 14 : 8], [0, scare ? 0.5 : 0.2, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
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
                  textShadow: active && glitch ? `${glitch}px 0 ${colors.blood}, ${-glitch}px 0 rgba(120,220,255,0.6)` : undefined,
                  translate: active ? `${glitch * 0.5}px 0` : undefined,
                  ...(active ? {...bloodText, filter: `${s.filter} drop-shadow(0 0 40px ${colors.blood}77)`} : {color: colors.ink, opacity: 1 - 0.5 * settle}),
                }}
              >
                {item.title}
              </div>
            );
          })}
        </div>
      </Frame>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle, ${colors.blood}, ${colors.bloodDeep})`, opacity: flash, mixBlendMode: 'screen', pointerEvents: 'none'}} />
    </>
  );
};
