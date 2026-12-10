import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BLOOD_V, colors, fonts} from '../brand';
import {SceneProps} from '../types';
import {Frame} from './Frame';
import {SceneHeading, glass} from './Heading';

/** Items appear one by one as you talk about them; the current one glows red. */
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
      <div style={{display: 'grid', gridTemplateColumns: compact && items.length > 4 ? '1fr 1fr' : '1fr', gap: compact ? 20 : 24}}>
        {items.map((item, i) => {
          const s = spring({frame: frame - reveals[i], fps, config: {damping: 16}});
          const active = i === current;
          const highlight = interpolate(frame - reveals[i], [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div
              key={i}
              style={{
                ...glass(active),
                opacity: s * (active || current < 0 ? 1 : 0.6),
                transform: `translateX(${(1 - s) * -70}px)`,
                filter: `blur(${(1 - s) * 6}px)`,
                display: 'flex',
                alignItems: 'center',
                gap: 32,
                borderRadius: 20,
                padding: compact ? '20px 30px' : '26px 36px',
              }}
            >
              <div
                style={{
                  flex: 'none',
                  width: compact ? 58 : 72,
                  textAlign: 'center',
                  fontFamily: fonts.display,
                  fontSize: compact ? 48 : 64,
                  lineHeight: 1,
                  ...(active
                    ? {backgroundImage: BLOOD_V, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}
                    : {color: colors.faint}),
                  transform: `scale(${0.8 + 0.2 * highlight})`,
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </div>
              <div style={{width: 2, alignSelf: 'stretch', background: active ? colors.blood : colors.cardBorder}} />
              <div>
                <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: compact ? 36 : 48, color: colors.ink, lineHeight: 1.15}}>
                  {item.title}
                </div>
                {item.text ? (
                  <div style={{fontFamily: fonts.body, fontSize: compact ? 26 : 31, color: colors.muted, marginTop: 6}}>{item.text}</div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
};
