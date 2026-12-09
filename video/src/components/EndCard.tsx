import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COMPANY, colors, fonts} from '../brand';
import {LessonProps} from '../types';
import {Logo} from './Logo';
import {rise, useEnter} from './anim';

/** Branded end card: next lesson, subscribe prompt and the trademark notice. */
export const EndCard: React.FC<{props: LessonProps}> = ({props}) => {
  const frame = useCurrentFrame();
  const open = interpolate(frame, [0, 20], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const logo = useEnter(10, 12);
  const line1 = useEnter(18);
  const line2 = useEnter(26);
  const next = props.lesson.next;
  return (
    <AbsoluteFill style={{clipPath: `circle(${open * 1500}px at 50% 50%)`}}>
      <AbsoluteFill
        style={{background: `linear-gradient(135deg, ${colors.greenDeep} 0%, ${colors.green} 55%, #5CC86A 100%)`}}
      />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 26}}>
        <div style={{transform: `scale(${logo})`}}>
          <Logo size={170} style={{border: '4px solid rgba(255,255,255,0.9)'}} />
        </div>
        <div style={{...rise(line1), fontFamily: fonts.heading, fontWeight: 800, fontSize: 76, color: 'white'}}>
          {COMPANY}
        </div>
        {next ? (
          <div
            style={{
              ...rise(line2),
              marginTop: 10,
              background: 'rgba(255,255,255,0.16)',
              border: '2px solid rgba(255,255,255,0.35)',
              borderRadius: 24,
              padding: '22px 40px',
              color: 'white',
              fontFamily: fonts.body,
              fontSize: 34,
              textAlign: 'center',
            }}
          >
            <div style={{fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', opacity: 0.85}}>
              Next &middot; {next.id}
            </div>
            <div style={{fontFamily: fonts.heading, fontWeight: 700, marginTop: 6}}>{next.title}</div>
          </div>
        ) : null}
        <div style={{...rise(line2), fontFamily: fonts.body, fontSize: 28, color: 'rgba(255,255,255,0.92)', marginTop: 10}}>
          Subscribe for the full ERPNext course
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 44,
          textAlign: 'center',
          fontFamily: fonts.body,
          fontSize: 19,
          color: 'rgba(255,255,255,0.75)',
        }}
      >
        ERPNext is a trademark of Frappe Technologies Pvt. Ltd. This course is produced independently by {COMPANY} and
        is not affiliated with or endorsed by Frappe.
      </div>
    </AbsoluteFill>
  );
};
