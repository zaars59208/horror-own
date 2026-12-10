import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, shadow} from '../brand';
import {flicker} from '../components/Background';
import {useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';

const CHARS_PER_FRAME = 1.5;
const INK = '#1E1A17';

/**
 * A typed note on old paper (rules, a letter, a diary page). Each line types itself out as you
 * read it (one per beat after the first); the newest line gets a red mark in the margin.
 */
export const NoteScene: React.FC<SceneProps> = (p) => {
  const {data, reveals} = p.scene;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const items = data.items ?? [];
  const sheet = useEnter(2, 18);
  const current = reveals.filter((r) => frame >= r).length - 1;
  const light = 0.82 + 0.18 * flicker(frame);
  const small = items.length > 5;
  return (
    <Frame {...p} center>
      <div
        style={{
          position: 'relative',
          width: 1240,
          maxWidth: '100%',
          padding: small ? '56px 80px 60px 110px' : '70px 90px 76px 120px',
          textAlign: 'left',
          opacity: sheet,
          transform: `translateY(${(1 - sheet) * 60}px) rotate(${-1.4 + (1 - sheet) * 3}deg)`,
          background: `radial-gradient(ellipse 85% 75% at 45% 40%, ${colors.paper} 0%, #C2B497 70%, #8F7F63 100%)`,
          boxShadow: `${shadow}, inset 0 0 90px rgba(60,40,20,0.45)`,
          filter: `brightness(${light}) sepia(0.15)`,
          borderRadius: 4,
        }}
      >
        {/* a water stain and a fold, so it looks handled */}
        <div style={{position: 'absolute', right: 120, bottom: 70, width: 230, height: 230, borderRadius: '50%', border: '10px solid rgba(110,80,40,0.10)', filter: 'blur(2px)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: '50%', height: 2, background: 'linear-gradient(90deg, rgba(0,0,0,0.04), rgba(0,0,0,0.12), rgba(0,0,0,0.04))'}} />
        <div style={{position: 'absolute', left: 80, top: 0, bottom: 0, width: 2, background: 'rgba(160,30,30,0.25)'}} />
        {data.heading ? (
          <div style={{fontFamily: fonts.type, fontSize: 40, color: INK, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 34, opacity: 0.85}}>
            {data.heading}
          </div>
        ) : null}
        <div style={{display: 'flex', flexDirection: 'column', gap: small ? 16 : 26}}>
          {items.map((item, i) => {
            const t = frame - reveals[i];
            const shown = Math.max(0, Math.floor(t * CHARS_PER_FRAME));
            const text = item.title.slice(0, shown);
            const typing = t >= 0 && shown < item.title.length;
            const active = i === current;
            const mark = spring({frame: frame - reveals[i] - Math.ceil(item.title.length / CHARS_PER_FRAME), fps, config: {damping: 14}});
            const fade = interpolate(frame - (reveals[i + 1] ?? 1e9), [0, 12], [1, 0.55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return (
              <div key={i} style={{position: 'relative', minHeight: small ? 46 : 60, opacity: t >= 0 ? fade : 0}}>
                {active ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: -78,
                      top: small ? 4 : 8,
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      border: `4px solid ${colors.blood}`,
                      opacity: 0.85 * mark,
                      transform: `scale(${0.6 + 0.4 * mark}) rotate(-12deg)`,
                    }}
                  />
                ) : null}
                <span style={{fontFamily: fonts.type, fontSize: small ? 40 : 50, lineHeight: 1.25, color: INK}}>
                  {text}
                  {typing || (active && Math.floor(frame / 14) % 2 === 0) ? <span style={{color: colors.blood}}>&#9608;</span> : null}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Frame>
  );
};
