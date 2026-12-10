import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CHANNEL, BLOOD, colors, fonts} from '../brand';
import {EpisodeProps} from '../types';
import {Logo} from './Logo';
import {useEnter} from './anim';

/** Header (episode tag + channel mark) and the thin red progress bar. */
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
            border: `2px solid ${colors.blood}`,
            color: colors.blood,
            fontFamily: fonts.display,
            padding: '2px 14px',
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
        <span style={{fontFamily: fonts.quote, fontStyle: 'italic', fontSize: 27}}>{props.episode.title}</span>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 50,
          right: 150,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          fontFamily: fonts.title,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 4,
          textTransform: 'uppercase',
          color: colors.ink,
        }}
      >
        <Logo size={54} />
        {CHANNEL}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, background: 'rgba(255,255,255,0.05)'}}>
        <div
          style={{
            height: '100%',
            width: `${progress * 100}%`,
            background: BLOOD,
            boxShadow: `0 0 14px ${colors.blood}, 0 0 3px ${colors.bloodLight}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
