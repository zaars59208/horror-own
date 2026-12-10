import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts} from '../brand';
import {SceneProps} from '../types';
import {Frame} from './Frame';
import {SceneHeading, glass} from './Heading';

const ACCENTS = [colors.gold, colors.orange, colors.goldLight, colors.ember];

/** Cards that pop in one at a time; the newest one glows. */
export const GridScene: React.FC<SceneProps> = (p) => {
  const {data, reveals} = p.scene;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const items = data.items ?? [];
  const cols = items.length <= 2 ? 2 : items.length === 4 ? 4 : 3;
  const tall = items.length <= 4;
  const current = reveals.filter((r) => frame >= r).length - 1;
  return (
    <Frame {...p}>
      <SceneHeading text={data.heading ?? ''} />
      <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 28}}>
        {items.map((item, i) => {
          const s = spring({frame: frame - reveals[i], fps, config: {damping: 13, mass: 0.7}});
          const accent = ACCENTS[i % ACCENTS.length];
          const active = i === current;
          return (
            <div
              key={i}
              style={{
                ...glass(active),
                position: 'relative',
                overflow: 'hidden',
                opacity: Math.min(1, s * 1.5),
                transform: `scale(${0.85 + 0.15 * s}) translateY(${(1 - s) * 40}px)`,
                borderRadius: 24,
                padding: tall ? '40px 36px' : '30px 32px',
                minHeight: tall ? 330 : 0,
              }}
            >
              <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 6, background: accent, opacity: active ? 1 : 0.55}} />
              <div
                style={{
                  fontFamily: fonts.display,
                  fontSize: tall ? 110 : 80,
                  lineHeight: 1,
                  color: 'transparent',
                  WebkitTextStroke: `2px ${accent}`,
                  opacity: 0.9,
                  marginBottom: 18,
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </div>
              <div style={{fontFamily: fonts.display, fontSize: tall ? 66 : 50, textTransform: 'uppercase', letterSpacing: 2, color: colors.ink, lineHeight: 1.05}}>
                {item.title}
              </div>
              {item.text ? (
                <div style={{fontFamily: fonts.body, fontSize: tall ? 30 : 26, color: colors.muted, marginTop: 12, lineHeight: 1.35}}>{item.text}</div>
              ) : null}
            </div>
          );
        })}
      </div>
    </Frame>
  );
};
