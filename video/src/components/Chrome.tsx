import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CHANNEL, GOLD, colors, fonts} from '../brand';
import {EpisodeProps} from '../types';
import {Logo} from './Logo';
import {useEnter} from './anim';

/** Header (episode tag + channel mark) and the glowing progress bar. */
export const Chrome: React.FC<{props: EpisodeProps}> = ({props}) => {
  const frame = useCurrentFrame();
  const start = props.introFrames;
  const end = props.endCardFrom;
  const enter = useEnter(start - 6);
  const progress = interpolate(frame, [start, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const number = props.episode.id.slice(-2);
  return (
    <AbsoluteFill style={{opacity: enter}}>
      <div
        style={{
          position: 'absolute',
          top: 58,
          left: 150,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          fontFamily: fonts.body,
          fontSize: 23,
          color: colors.muted,
        }}
      >
        <span
          style={{
            border: `2px solid ${colors.gold}`,
            color: colors.gold,
            fontFamily: fonts.display,
            padding: '4px 16px',
            borderRadius: 6,
            fontSize: 24,
            letterSpacing: 3,
          }}
        >
          EP {number}
        </span>
        <span style={{fontWeight: 600, color: colors.ink, letterSpacing: 2, textTransform: 'uppercase', fontSize: 21}}>
          {props.episode.series}
        </span>
        <span style={{color: colors.faint}}>/</span>
        <span>{props.episode.title}</span>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 50,
          right: 150,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          fontFamily: fonts.display,
          fontSize: 32,
          letterSpacing: 3,
          textTransform: 'uppercase',
          color: colors.ink,
        }}
      >
        <Logo size={54} />
        {CHANNEL}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 6, background: 'rgba(255,255,255,0.07)'}}>
        <div
          style={{
            height: '100%',
            width: `${progress * 100}%`,
            background: GOLD,
            boxShadow: `0 0 18px ${colors.gold}, 0 0 4px ${colors.goldLight}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
