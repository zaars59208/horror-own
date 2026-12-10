import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {COMPANY, DUAL, colors, fonts} from '../brand';
import {LessonProps} from '../types';
import {ErpLogo, Logo} from './Logo';
import {useEnter} from './anim';

/** Header (episode tag + company mark) and the lesson progress bar. */
export const Chrome: React.FC<{props: LessonProps}> = ({props}) => {
  const frame = useCurrentFrame();
  const start = props.introFrames;
  const end = props.endCardFrom;
  const enter = useEnter(start - 6);
  const progress = interpolate(frame, [start, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: enter}}>
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 150,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          fontFamily: fonts.body,
          fontSize: 24,
          color: colors.muted,
        }}
      >
        <ErpLogo size={48} />
        <span
          style={{
            background: colors.blue,
            color: 'white',
            fontFamily: fonts.heading,
            fontWeight: 700,
            padding: '6px 16px',
            borderRadius: 999,
            fontSize: 22,
            letterSpacing: 1,
          }}
        >
          {props.lesson.id}
        </span>
        <span style={{fontWeight: 600, color: colors.ink}}>{props.lesson.series}</span>
        <span style={{color: colors.faint}}>/</span>
        <span>{props.lesson.title}</span>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 48,
          right: 150,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          fontFamily: fonts.heading,
          fontWeight: 700,
          fontSize: 28,
          color: colors.ink,
        }}
      >
        <Logo size={52} />
        {COMPANY}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: colors.line}}>
        <div style={{height: '100%', width: `${progress * 100}%`, background: DUAL}} />
      </div>
    </AbsoluteFill>
  );
};
