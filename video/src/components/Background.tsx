import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {colors} from '../brand';

const EMBERS = 46;

// Film grain: one noise tile rendered by the browser once, then jittered every frame.
const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>',
)}")`;

/** Dark cinematic backdrop: warm horizon glow, slow light rays, rising embers, grain, vignette. */
export const Background: React.FC<{intensity?: number}> = ({intensity = 1}) => {
  const frame = useCurrentFrame();
  const drift = (speed: number, range: number, phase = 0) => Math.sin(frame / speed + phase) * range;
  return (
    <AbsoluteFill style={{backgroundColor: colors.bg, overflow: 'hidden'}}>
      {/* warm horizon glow, breathing slowly */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 80% 60% at 50% 112%, ${colors.orange}${hex(0.32 * intensity)} 0%, ${colors.bgWarm} 45%, ${colors.bg} 78%)`,
          opacity: 0.85 + 0.15 * Math.sin(frame / 50),
        }}
      />
      {/* light rays from the top */}
      <AbsoluteFill
        style={{
          background: `repeating-conic-gradient(from ${-20 + drift(220, 6)}deg at 30% -25%, ${colors.goldLight}00 0deg, ${colors.goldLight}${hex(0.07 * intensity)} 3deg, ${colors.goldLight}00 7deg, ${colors.goldLight}00 15deg)`,
          maskImage: 'radial-gradient(ellipse 90% 85% at 30% 0%, black 0%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 85% at 30% 0%, black 0%, transparent 75%)',
        }}
      />
      <Orb size={1000} x={1350 + drift(170, 70)} y={-480 + drift(140, 50, 1)} color={colors.gold} alpha={0.13 * intensity} />
      <Orb size={900} x={-420 + drift(150, 60, 2)} y={560 + drift(190, 40, 3)} color={colors.ember} alpha={0.1 * intensity} />
      {Array.from({length: EMBERS}, (_, i) => (
        <Ember key={i} i={i} frame={frame} intensity={intensity} />
      ))}
      <AbsoluteFill
        style={{
          backgroundImage: GRAIN,
          backgroundPosition: `${Math.floor(random(`gx${frame}`) * 256)}px ${Math.floor(random(`gy${frame}`) * 256)}px`,
          opacity: 0.06,
          mixBlendMode: 'overlay',
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.7) 100%)'}} />
    </AbsoluteFill>
  );
};

const hex = (alpha: number) =>
  Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');

const Orb: React.FC<{size: number; x: number; y: number; color: string; alpha: number}> = ({size, x, y, color, alpha}) => (
  <div
    style={{
      position: 'absolute',
      width: size,
      height: size,
      left: x,
      top: y,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${color}${hex(alpha)} 0%, ${color}00 68%)`,
    }}
  />
);

/** A spark drifting up from the bottom, swaying and flickering; loops forever. */
const Ember: React.FC<{i: number; frame: number; intensity: number}> = ({i, frame, intensity}) => {
  const speed = 0.6 + random(`s${i}`) * 1.4; // px per frame
  const travel = 1250;
  const offset = random(`o${i}`) * travel;
  const y = 1120 - ((frame * speed + offset) % travel);
  const x = random(`x${i}`) * 1920 + Math.sin(frame / (40 + random(`w${i}`) * 60) + i) * 30;
  const size = 2 + random(`z${i}`) * 4;
  const life = interpolate(y, [-130, 200, 900, 1120], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const flicker = 0.55 + 0.45 * Math.sin(frame / (3 + random(`f${i}`) * 5) + i * 7);
  const color = random(`c${i}`) > 0.35 ? colors.gold : colors.orange;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        opacity: life * flicker * 0.75 * intensity,
        boxShadow: `0 0 ${size * 3}px ${color}`,
      }}
    />
  );
};
