import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, shadow} from '../brand';
import {SceneProps} from '../types';
import {Frame} from './Frame';
import {SceneHeading} from './Heading';

const TINTS = [
  [colors.green, colors.greenSoft],
  [colors.blue, colors.blueSoft],
  [colors.amber, colors.amberSoft],
];

/** Cards that pop in one at a time. */
export const GridScene: React.FC<SceneProps> = (p) => {
  const {data, reveals} = p.scene;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const items = data.items ?? [];
  const cols = items.length <= 2 ? 2 : items.length === 4 ? 2 : 3;
  const tall = items.length <= 2;
  return (
    <Frame {...p}>
      <SceneHeading text={data.heading ?? ''} />
      <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 30}}>
        {items.map((item, i) => {
          const s = spring({frame: frame - reveals[i], fps, config: {damping: 13, mass: 0.7}});
          const [tint, soft] = TINTS[i % TINTS.length];
          return (
            <div
              key={i}
              style={{
                opacity: Math.min(1, s * 1.5),
                transform: `scale(${0.85 + 0.15 * s}) translateY(${(1 - s) * 30}px)`,
                background: colors.card,
                borderRadius: 26,
                padding: tall ? '44px 44px' : '32px 34px',
                boxShadow: shadow,
                borderTop: `8px solid ${tint}`,
                minHeight: tall ? 300 : 0,
              }}
            >
              <div
                style={{
                  width: tall ? 84 : 66,
                  height: tall ? 84 : 66,
                  borderRadius: 18,
                  background: soft,
                  color: tint,
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: fonts.heading,
                  fontWeight: 800,
                  fontSize: tall ? 40 : 32,
                  marginBottom: 22,
                }}
              >
                {item.title.charAt(0)}
              </div>
              <div style={{fontFamily: fonts.heading, fontWeight: 700, fontSize: tall ? 48 : 38, color: colors.ink}}>
                {item.title}
              </div>
              {item.text ? (
                <div style={{fontFamily: fonts.body, fontSize: tall ? 32 : 27, color: colors.muted, marginTop: 10, lineHeight: 1.35}}>
                  {item.text}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </Frame>
  );
};
