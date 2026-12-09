import {AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {colors} from '../brand';
import {useEnter} from './anim';

export const FACECAM_SIZE = 340;

/** Your camera as a round, branded bubble in the bottom-right corner. */
export const Facecam: React.FC<{src: string; duration: number}> = ({src, duration}) => {
  const frame = useCurrentFrame();
  const enter = useEnter(0, 14);
  const exit = interpolate(frame, [duration - 12, duration], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const scale = Math.min(enter, 1) * exit;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          right: 70,
          bottom: 60,
          width: FACECAM_SIZE,
          height: FACECAM_SIZE,
          borderRadius: '50%',
          padding: 8,
          background: `conic-gradient(from ${frame * 0.6}deg, ${colors.green}, ${colors.greenDeep}, #7FD88A, ${colors.green})`,
          boxShadow: '0 24px 60px rgba(16,32,26,0.28)',
          transform: `scale(${scale})`,
          transformOrigin: '75% 75%',
        }}
      >
        <div style={{width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', border: '6px solid white'}}>
          <OffthreadVideo src={staticFile(src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
