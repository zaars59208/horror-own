import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../brand';

/** Calm, slowly drifting branded backdrop shared by every scene. */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = (speed: number, range: number, phase = 0) => Math.sin(frame / speed + phase) * range;
  return (
    <AbsoluteFill style={{backgroundColor: colors.bg, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          width: 1100,
          height: 1100,
          borderRadius: '50%',
          left: -420 + drift(140, 60),
          top: -520 + drift(170, 50, 1),
          background: `radial-gradient(circle, ${colors.green}2E 0%, ${colors.green}00 68%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          right: -360 + drift(160, 50, 2),
          bottom: -420 + drift(130, 60, 3),
          background: `radial-gradient(circle, ${colors.blue}1F 0%, ${colors.blue}00 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${colors.ink}14 1.6px, transparent 1.6px)`,
          backgroundSize: '36px 36px',
          backgroundPosition: `${interpolate(frame, [0, 3000], [0, 36 * 4])}px 0px`,
          maskImage: 'linear-gradient(115deg, rgba(0,0,0,0.9), rgba(0,0,0,0) 55%)',
          WebkitMaskImage: 'linear-gradient(115deg, rgba(0,0,0,0.9), rgba(0,0,0,0) 55%)',
        }}
      />
    </AbsoluteFill>
  );
};
