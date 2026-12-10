import {AbsoluteFill, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BLOOD_V, PRESENTER, colors, fonts} from '../brand';
import {useEnter} from './anim';

export const FACECAM_SIZE = 340;

/** Your camera as a round bubble with a slowly turning blood-red ring, bottom-right, graded dark and cold. */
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
          padding: 7,
          background: `conic-gradient(from ${frame * 0.6}deg, ${colors.bloodLight}, ${colors.rust}, ${colors.blood}, #1a0a0c, ${colors.bloodLight})`,
          boxShadow: `0 24px 70px rgba(0,0,0,0.6), 0 0 40px ${colors.blood}40`,
          transform: `scale(${scale})`,
          transformOrigin: '75% 75%',
        }}
      >
        <div style={{width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', border: `5px solid ${colors.bg}`}}>
          <OffthreadVideo src={staticFile(src)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.55) contrast(1.12) brightness(0.9) sepia(0.12)'}} />
        </div>
      </div>
      <NameLabel bubbleOut={exit} />
    </AbsoluteFill>
  );
};

/** Lower-third with the presenter's name, beside the bubble for the first few seconds. */
const NameLabel: React.FC<{bubbleOut: number}> = ({bubbleOut}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const showFor = PRESENTER.seconds * fps;
  const enter = spring({frame: frame - 12, fps, config: {damping: 16}});
  const leave = spring({frame: frame - showFor, fps, config: {damping: 20}});
  const t = Math.max(0, enter - leave) * bubbleOut;
  if (t <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        right: 70 + FACECAM_SIZE + 6,
        bottom: 60 + FACECAM_SIZE * 0.3,
        display: 'flex',
        alignItems: 'stretch',
        opacity: Math.min(1, t * 1.4),
        transform: `translateX(${(1 - t) * 60}px)`,
        clipPath: `inset(0 0 0 ${(1 - t) * 100}%)`,
        filter: 'drop-shadow(0 14px 30px rgba(0,0,0,0.6))',
      }}
    >
      <div
        style={{
          background: 'rgba(10,8,10,0.94)',
          border: `1px solid ${colors.cardBorder}`,
          borderRight: 'none',
          padding: '18px 30px 18px 28px',
          borderRadius: '16px 0 0 16px',
        }}
      >
        <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 38, color: colors.ink, lineHeight: 1.1, whiteSpace: 'nowrap'}}>
          {PRESENTER.name}
        </div>
        <div
          style={{
            fontFamily: fonts.body,
            fontWeight: 600,
            fontSize: 21,
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: colors.blood,
            marginTop: 6,
            whiteSpace: 'nowrap',
          }}
        >
          {PRESENTER.title}
        </div>
      </div>
      <div style={{width: 10, background: BLOOD_V, borderRadius: '0 6px 6px 0'}} />
    </div>
  );
};
