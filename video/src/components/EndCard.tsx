import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COMPANY, PRESENTER, fonts} from '../brand';
import {LessonProps} from '../types';
import {SplitPanels} from './SplitPanels';
import {rise, useEnter} from './anim';

/** End card: the two brand halves, the next lesson, and the trademark notice. */
export const EndCard: React.FC<{props: LessonProps}> = ({props}) => {
  const frame = useCurrentFrame();
  const open = interpolate(frame, [0, 18], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const content = useEnter(8, 14);
  const info = useEnter(22);
  const next = props.lesson.next;
  return (
    <AbsoluteFill>
      <SplitPanels open={open} content={Math.min(1, content)} logoSize={150}>
        <div
          style={{
            ...rise(info, 24),
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 120,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            color: 'white',
            fontFamily: fonts.body,
          }}
        >
          {next ? (
            <div
              style={{
                background: 'rgba(255,255,255,0.16)',
                border: '2px solid rgba(255,255,255,0.4)',
                borderRadius: 22,
                padding: '16px 40px',
                textAlign: 'center',
                backdropFilter: 'blur(6px)',
              }}
            >
              <span style={{fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', opacity: 0.85}}>Next &middot; {next.id}</span>
              <span style={{fontFamily: fonts.heading, fontWeight: 700, fontSize: 36, marginLeft: 18}}>{next.title}</span>
            </div>
          ) : null}
          <div style={{fontSize: 28, opacity: 0.95}}>
            with {PRESENTER.name} &middot; Subscribe for the full ERPNext course
          </div>
        </div>
      </SplitPanels>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 36,
          textAlign: 'center',
          fontFamily: fonts.body,
          fontSize: 19,
          color: 'rgba(255,255,255,0.78)',
          opacity: info,
        }}
      >
        ERPNext and the ERPNext logo are trademarks of Frappe Technologies Pvt. Ltd. This course is produced independently
        by {COMPANY} and is not affiliated with or endorsed by Frappe.
      </div>
    </AbsoluteFill>
  );
};
