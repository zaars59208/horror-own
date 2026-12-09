import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COMPANY, colors, fonts} from '../brand';
import {Logo} from './Logo';
import {rise, useEnter} from './anim';

/** 3-second logo sting that opens every lesson, then wipes away to the first scene. */
export const IntroSting: React.FC<{duration: number; series: string; id: string}> = ({duration, series, id}) => {
  const frame = useCurrentFrame();
  const logo = useEnter(4, 11);
  const name = useEnter(16);
  const tag = useEnter(26);
  const ring = interpolate(frame, [0, 40], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const wipe = interpolate(frame, [duration - 18, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const radius = (1 - wipe) * 1400;
  return (
    <AbsoluteFill style={{clipPath: `circle(${radius}px at 50% 50%)`}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 45%, ${colors.green} 0%, ${colors.greenDeep} 60%, ${colors.greenDark} 100%)`,
        }}
      />
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: '50%',
            top: '42%',
            width: 300 + i * 260,
            height: 300 + i * 260,
            marginLeft: -(150 + i * 130),
            marginTop: -(150 + i * 130),
            borderRadius: '50%',
            border: '2px solid rgba(255,255,255,0.22)',
            transform: `scale(${0.6 + ring * 0.4 + i * 0.02 * Math.sin(frame / 10)})`,
            opacity: ring * (1 - i * 0.25),
          }}
        />
      ))}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 34}}>
        <div style={{transform: `scale(${logo}) rotate(${(1 - logo) * -12}deg)`, filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.25))'}}>
          <Logo size={230} style={{border: '5px solid rgba(255,255,255,0.9)'}} />
        </div>
        <div style={{...rise(name), fontFamily: fonts.heading, fontWeight: 800, fontSize: 84, color: 'white', letterSpacing: 2}}>
          {COMPANY}
        </div>
        <div
          style={{
            ...rise(tag, 20),
            fontFamily: fonts.body,
            fontWeight: 500,
            fontSize: 32,
            color: 'rgba(255,255,255,0.88)',
            letterSpacing: 6,
            textTransform: 'uppercase',
          }}
        >
          {series} &middot; {id}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
