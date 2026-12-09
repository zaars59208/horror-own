import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, shadow} from '../brand';
import {SceneProps} from '../types';
import {Frame} from './Frame';
import {SceneHeading} from './Heading';

/** Items appear one by one as you talk about them; the current one is highlighted. */
export const BulletsScene: React.FC<SceneProps> = (p) => {
  const {data, reveals} = p.scene;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const items = data.items ?? [];
  const compact = data.compact || items.length > 4;
  const current = reveals.filter((r) => frame >= r).length - 1;
  return (
    <Frame {...p}>
      <SceneHeading text={data.heading ?? ''} />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: compact && items.length > 4 ? '1fr 1fr' : '1fr',
          gap: compact ? 22 : 26,
        }}
      >
        {items.map((item, i) => {
          const s = spring({frame: frame - reveals[i], fps, config: {damping: 16}});
          const active = i === current;
          const highlight = interpolate(frame - reveals[i], [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div
              key={i}
              style={{
                opacity: s * (active || current < 0 ? 1 : 0.72),
                transform: `translateX(${(1 - s) * -60}px)`,
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                background: colors.card,
                borderRadius: 22,
                padding: compact ? '22px 30px' : '28px 36px',
                boxShadow: active ? shadow : '0 2px 8px rgba(16,32,26,0.05)',
                border: `3px solid ${active ? colors.green : 'transparent'}`,
                transition: 'none',
              }}
            >
              <div
                style={{
                  flex: 'none',
                  width: compact ? 54 : 66,
                  height: compact ? 54 : 66,
                  borderRadius: '50%',
                  background: active ? colors.green : colors.greenSoft,
                  color: active ? 'white' : colors.greenDeep,
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: fonts.heading,
                  fontWeight: 700,
                  fontSize: compact ? 26 : 32,
                  transform: `scale(${0.8 + 0.2 * highlight})`,
                }}
              >
                {i + 1}
              </div>
              <div>
                <div style={{fontFamily: fonts.heading, fontWeight: 600, fontSize: compact ? 34 : 44, color: colors.ink, lineHeight: 1.2}}>
                  {item.title}
                </div>
                {item.text ? (
                  <div style={{fontFamily: fonts.body, fontSize: compact ? 26 : 30, color: colors.muted, marginTop: 6}}>
                    {item.text}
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
