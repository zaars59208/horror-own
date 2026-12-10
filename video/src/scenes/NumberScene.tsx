import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, bloodText} from '../brand';
import {beatAt, rise, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';
import {Eyebrow} from './Heading';

const COUNT_START = 10;

/** A big number that counts up and lands with an impact. */
export const NumberScene: React.FC<SceneProps> = (p) => {
  const {data, beats} = p.scene;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const count = p.props.countFrames;
  const eyebrow = useEnter(2);
  const appear = useEnter(COUNT_START - 4, 16);
  const landed = frame - (COUNT_START + count);
  const pulse = spring({frame: landed, fps, config: {damping: 9, mass: 0.5}});
  const glowAmt = interpolate(landed, [0, 4, 40], [0, 1, 0.45], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const label = useEnter(COUNT_START + count + 2);
  const small = useEnter(Math.max(COUNT_START + count + 20, beatAt(beats, 1, 80)));
  const value = interpolate(frame, [COUNT_START, COUNT_START + count], [0, data.value ?? 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const shown = value.toLocaleString('en-US', {
    minimumFractionDigits: data.decimals ?? 0,
    maximumFractionDigits: data.decimals ?? 0,
  });
  return (
    <Frame {...p} center>
      {data.eyebrow ? <Eyebrow text={data.eyebrow} progress={eyebrow} center /> : null}
      <div
        style={{
          opacity: appear,
          transform: `scale(${0.85 + 0.15 * appear + (landed >= 0 ? 0.08 * (1 - pulse) : 0)})`,
          fontFamily: fonts.display,
          fontSize: 330,
          lineHeight: 1,
          fontVariantNumeric: 'tabular-nums',
          ...bloodText,
          filter: `drop-shadow(0 0 ${20 + 60 * glowAmt}px ${colors.blood}${Math.round(0x44 + 0x66 * glowAmt).toString(16)})`,
        }}
      >
        {data.prefix ?? ''}
        {shown}
        {data.suffix ?? ''}
      </div>
      {data.label ? (
        <div style={{...rise(label, 30), fontFamily: fonts.display, fontSize: 84, textTransform: 'uppercase', letterSpacing: 4, color: colors.ink, marginTop: 6}}>
          {data.label}
        </div>
      ) : null}
      {data.small ? (
        <div style={{...rise(small), marginTop: 30, fontFamily: fonts.heading, fontWeight: 600, fontSize: 36, color: colors.muted, maxWidth: 1250}}>
          {data.small}
        </div>
      ) : null}
    </Frame>
  );
};
