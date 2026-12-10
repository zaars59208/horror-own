import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {fonts} from '../brand';
import {SplitPanels} from './SplitPanels';
import {rise, useEnter} from './anim';

/** 3-second opener: WebPenter (green) and ERPNext (blue) halves meet, then wipe to the lesson. */
export const IntroSting: React.FC<{duration: number; series: string; id: string}> = ({duration, series, id}) => {
  const frame = useCurrentFrame();
  const open = interpolate(frame, [0, 16], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const content = useEnter(10, 13);
  const tag = useEnter(26);
  const wipe = interpolate(frame, [duration - 16, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{clipPath: `circle(${(1 - wipe) * 1400}px at 50% 50%)`}}>
      <SplitPanels open={open} content={Math.min(1, content)}>
        <div
          style={{
            ...rise(tag, 20),
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 170,
            textAlign: 'center',
            fontFamily: fonts.body,
            fontWeight: 600,
            fontSize: 32,
            color: 'white',
            letterSpacing: 6,
            textTransform: 'uppercase',
          }}
        >
          <span style={{background: 'rgba(0,0,0,0.28)', padding: '12px 30px', borderRadius: 999}}>
            {series} &middot; {id}
          </span>
        </div>
      </SplitPanels>
    </AbsoluteFill>
  );
};
