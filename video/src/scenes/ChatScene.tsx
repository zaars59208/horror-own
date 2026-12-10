import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, glow, shadow} from '../brand';
import {useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';

const TYPING_FRAMES = 26;

/**
 * Text messages on a phone, glowing in a dark room. One message per beat after the first; their
 * replies are preceded by a "typing..." bubble. `heading` is the contact name, `label` the clock.
 */
export const ChatScene: React.FC<SceneProps> = (p) => {
  const {data, reveals} = p.scene;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const items = data.items ?? [];
  const phone = useEnter(2, 18);
  const next = reveals.findIndex((r) => frame < r);
  const typing = next >= 0 && (items[next]?.from ?? 'them') === 'them' && frame >= reveals[next] - TYPING_FRAMES;
  // the screen light pulses a little brighter whenever a message arrives
  const lastIn = reveals.filter((r) => frame >= r).pop() ?? -100;
  const pulse = interpolate(frame - lastIn, [0, 3, 30], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const name = data.heading ?? 'Unknown';
  return (
    <Frame {...p} center>
      {/* the light of the screen on the dark around it */}
      <div
        style={{
          position: 'absolute',
          width: 1100,
          height: 1100,
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(170,190,220,${0.1 + 0.08 * pulse}) 0%, transparent 60%)`,
          opacity: phone,
        }}
      />
      <div
        style={{
          position: 'relative',
          width: 600,
          height: 790,
          borderRadius: 64,
          padding: 16,
          background: 'linear-gradient(160deg, #2A2A2E, #0C0C0E)',
          boxShadow: `${shadow}, 0 0 0 2px #3A3A40`,
          opacity: phone,
          transform: `translateY(${(1 - phone) * 80}px) rotate(${1.5 - phone * 1.5}deg)`,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 50,
            overflow: 'hidden',
            background: '#0B0B0D',
            display: 'flex',
            flexDirection: 'column',
            textAlign: 'left',
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', padding: '20px 36px 0', fontFamily: fonts.body, fontWeight: 600, fontSize: 22, color: colors.ink}}>
            <span>{data.label ?? '3:17'}</span>
            <span style={{color: colors.danger}}>&#9646; 4%</span>
          </div>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '18px 0 20px', borderBottom: '1px solid #222'}}>
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: '50%',
                background: 'linear-gradient(160deg, #55555c, #2a2a30)',
                display: 'grid',
                placeItems: 'center',
                fontFamily: fonts.body,
                fontWeight: 600,
                fontSize: 34,
                color: colors.ink,
              }}
            >
              {name.slice(0, 1).toUpperCase()}
            </div>
            <div style={{fontFamily: fonts.body, fontWeight: 600, fontSize: 24, color: colors.ink}}>{name}</div>
          </div>
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 14, padding: '20px 24px 30px', overflow: 'hidden'}}>
            {items.map((item, i) => {
              if (frame < reveals[i]) return null;
              const me = item.from === 'me';
              const s = spring({frame: frame - reveals[i], fps, config: {damping: 15, mass: 0.6}});
              return (
                <Bubble key={i} me={me} progress={s}>
                  {item.title}
                </Bubble>
              );
            })}
            {typing ? (
              <Bubble me={false} progress={1}>
                <Dots frame={frame} />
              </Bubble>
            ) : null}
          </div>
        </div>
      </div>
    </Frame>
  );
};

const Bubble: React.FC<{me: boolean; progress: number; children: React.ReactNode}> = ({me, progress, children}) => (
  <div
    style={{
      alignSelf: me ? 'flex-end' : 'flex-start',
      maxWidth: '80%',
      padding: '16px 24px',
      borderRadius: 28,
      borderBottomRightRadius: me ? 8 : 28,
      borderBottomLeftRadius: me ? 28 : 8,
      background: me ? `linear-gradient(160deg, ${colors.blood}, ${colors.bloodDeep})` : '#26262B',
      boxShadow: me ? glow(colors.blood, 0.4) : 'none',
      color: colors.ink,
      fontFamily: fonts.body,
      fontSize: 29,
      lineHeight: 1.3,
      opacity: progress,
      transform: `scale(${0.7 + 0.3 * progress}) translateY(${(1 - progress) * 20}px)`,
      transformOrigin: me ? 'bottom right' : 'bottom left',
    }}
  >
    {children}
  </div>
);

const Dots: React.FC<{frame: number}> = ({frame}) => (
  <span style={{display: 'inline-flex', gap: 8, padding: '6px 2px'}}>
    {[0, 1, 2].map((k) => (
      <span
        key={k}
        style={{
          width: 12,
          height: 12,
          borderRadius: '50%',
          background: colors.muted,
          opacity: 0.35 + 0.65 * Math.max(0, Math.sin((frame - k * 5) / 4)),
        }}
      />
    ))}
  </span>
);
