import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {CHANNEL, colors, fonts, goldText} from '../brand';
import {Background} from './Background';
import {Logo} from './Logo';

/**
 * 3-second cinematic opener. A light streak builds in the dark (the riser), the logo slams in
 * with a flash and a shockwave on `hit` (the boom), the channel name tightens into place, then
 * everything pushes forward and dissolves into the first scene.
 */
export const IntroSting: React.FC<{duration: number; hit: number; series: string; id: string}> = ({duration, hit, series, id}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

  const streak = interpolate(frame, [0, hit], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const streakOut = interpolate(frame, [hit, hit + 10], [1, 0], clamp);
  const logo = spring({frame: frame - hit, fps, config: {damping: 13, mass: 0.7, stiffness: 180}});
  const flash = interpolate(frame, [hit, hit + 2, hit + 14], [0, 0.85, 0], clamp);
  const wave = interpolate(frame, [hit, hit + 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const name = spring({frame: frame - hit - 6, fps, config: {damping: 20}});
  const tag = spring({frame: frame - hit - 18, fps, config: {damping: 20}});
  const push = interpolate(frame, [hit, duration], [1, 1.06], clamp);
  const out = interpolate(frame, [duration - 14, duration], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});

  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <AbsoluteFill style={{opacity: frame >= hit ? 1 : 0}}>
        <Background intensity={1.3} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: colors.bg, opacity: frame >= hit ? 0 : 1}} />
      {/* the building light streak */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '46%',
          width: 1900 * streak,
          height: 3 + 5 * streak,
          transform: 'translate(-50%, -50%)',
          borderRadius: 99,
          background: `linear-gradient(90deg, transparent, ${colors.goldLight}, white, ${colors.goldLight}, transparent)`,
          boxShadow: `0 0 ${40 * streak}px ${colors.gold}, 0 0 ${120 * streak}px ${colors.orange}`,
          opacity: streak * streakOut,
        }}
      />
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${push + out * 0.25})`,
          filter: `blur(${out * 12}px)`,
        }}
      >
        {/* shockwave ring */}
        <div
          style={{
            position: 'absolute',
            top: '42%',
            left: '50%',
            width: 260 + 1500 * wave,
            height: 260 + 1500 * wave,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            border: `${6 * (1 - wave) + 1}px solid ${colors.gold}`,
            opacity: frame >= hit ? (1 - wave) * 0.8 : 0,
          }}
        />
        <div style={{opacity: Math.min(1, logo * 2), transform: `scale(${1 + (1 - logo) * 1.4})`, marginTop: -60}}>
          <Logo size={230} glowing />
        </div>
        <div
          style={{
            ...goldText,
            marginTop: 34,
            fontFamily: fonts.display,
            fontSize: 132,
            lineHeight: 1,
            textTransform: 'uppercase',
            letterSpacing: 8 + (1 - name) * 60,
            opacity: name,
            filter: `drop-shadow(0 0 30px ${colors.gold}55)`,
          }}
        >
          {CHANNEL}
        </div>
        <div
          style={{
            marginTop: 26,
            opacity: tag,
            transform: `translateY(${(1 - tag) * 20}px)`,
            fontFamily: fonts.body,
            fontWeight: 600,
            fontSize: 28,
            color: colors.ink,
            letterSpacing: 8,
            textTransform: 'uppercase',
          }}
        >
          {series} <span style={{color: colors.gold}}>&middot;</span> {id}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, white, ${colors.goldLight} 40%, ${colors.orange})`, opacity: flash}} />
    </AbsoluteFill>
  );
};
