import {AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CHANNEL, bloodText, colors, fonts} from '../brand';
import {Background} from './Background';
import {Logo} from './Logo';
import {shake} from './anim';

/**
 * The opener. Darkness, and the riser: the logo stutters in and out like a failing bulb. On
 * `hit` (the boom) it slams on with a red flash, a glitch and a shake, the channel name
 * tightens into place, then everything sinks back into the dark and the story begins.
 */
export const IntroSting: React.FC<{duration: number; hit: number; series: string; id: string}> = ({duration, hit, series, id}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

  // before the hit: brief, irregular flickers that get more frequent
  const build = interpolate(frame, [0, hit], [0, 1], clamp);
  const stutter = frame < hit && random(`st-${Math.floor(frame / 2)}`) < 0.08 + 0.4 * build ** 2 ? 0.15 + 0.45 * build : 0;
  const on = spring({frame: frame - hit, fps, config: {damping: 14, mass: 0.6, stiffness: 200}});
  const logoLight = frame >= hit ? 1 : stutter;
  const flash = interpolate(frame, [hit, hit + 2, hit + 16], [0, 0.75, 0], clamp);
  const glitch = frame >= hit && frame < hit + 10 ? (random(`gl-${frame}`) - 0.5) * 26 * (1 - (frame - hit) / 10) : 0;
  const jolt = shake(frame, hit, 22, 14);
  const name = spring({frame: frame - hit - 6, fps, config: {damping: 22}});
  const tag = spring({frame: frame - hit - 20, fps, config: {damping: 22}});
  const sink = interpolate(frame, [hit, duration], [1, 1.07], clamp);
  const out = interpolate(frame, [duration - 16, duration], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});

  return (
    <AbsoluteFill style={{opacity: 1 - out, backgroundColor: colors.bg}}>
      <AbsoluteFill style={{opacity: frame >= hit ? 1 : 0}}>
        <Background intensity={1.3} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translate(${jolt.x}px, ${jolt.y}px) scale(${sink})`,
          filter: `blur(${out * 10}px)`,
        }}
      >
        <div style={{position: 'relative', marginTop: -60, opacity: frame >= hit ? Math.min(1, on * 2) : stutter, transform: `scale(${frame >= hit ? 1 + (1 - on) * 0.6 : 0.94})`}}>
          {/* red/cyan split while it glitches */}
          {glitch !== 0 ? (
            <>
              <div style={{position: 'absolute', inset: 0, transform: `translateX(${glitch}px)`, opacity: 0.6, mixBlendMode: 'screen', filter: 'hue-rotate(160deg)'}}>
                <Logo size={230} light={logoLight} />
              </div>
              <div style={{position: 'absolute', inset: 0, transform: `translateX(${-glitch}px)`, opacity: 0.6, mixBlendMode: 'screen'}}>
                <Logo size={230} light={logoLight} />
              </div>
            </>
          ) : null}
          <Logo size={230} glowing={frame >= hit} light={logoLight} />
        </div>
        <div
          style={{
            ...bloodText,
            marginTop: 40,
            fontFamily: fonts.title,
            fontWeight: 700,
            fontSize: 118,
            lineHeight: 1,
            textTransform: 'uppercase',
            letterSpacing: 10 + (1 - name) * 50,
            opacity: name,
            transform: `translateX(${glitch * 0.6}px)`,
            filter: `drop-shadow(0 0 30px ${colors.blood}66)`,
          }}
        >
          {CHANNEL}
        </div>
        <div
          style={{
            marginTop: 28,
            opacity: tag,
            transform: `translateY(${(1 - tag) * 16}px)`,
            fontFamily: fonts.body,
            fontWeight: 600,
            fontSize: 26,
            color: colors.muted,
            letterSpacing: 10,
            textTransform: 'uppercase',
          }}
        >
          {series} <span style={{color: colors.blood}}>&middot;</span> {id}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${colors.bloodLight}, ${colors.blood} 35%, ${colors.bloodDeep} 75%)`, opacity: flash, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};
