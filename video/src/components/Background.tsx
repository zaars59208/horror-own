import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {colors} from '../brand';

const MOTES = 40;

// Film grain: one noise tile rendered by the browser once, then jittered every frame.
const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>',
)}")`;

// Fog: one big, soft sheet of cloud noise in a cold grey (wider than the frame, never tiled,
// so there are no seams); it drifts back and forth instead of scrolling.
const FOG_W = 2600;
const FOG_H = 700;
const fogSheet = (seed: number) => `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${FOG_W}" height="${FOG_H}"><filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0028 0.008" numOctaves="4" seed="${seed}"/><feColorMatrix values="0 0 0 0 0.72  0 0 0 0 0.78  0 0 0 0 0.86  0 0 0 1.5 -0.55"/></filter><rect width="100%" height="100%" filter="url(#f)"/></svg>`,
)}")`;
const FOG_A = fogSheet(7);
const FOG_B = fogSheet(23);

/** How bright the room is this frame: mostly steady, with a failing-bulb flicker now and then. */
export const flicker = (frame: number) => {
  const slot = Math.floor(frame / 3);
  const bad = random(`flick-${Math.floor(frame / 90)}`) < 0.35; // some stretches have a bad bulb
  const dip = bad && random(`dip-${slot}`) < 0.18 ? 0.45 + random(`d-${slot}`) * 0.3 : 1;
  return dip * (0.94 + 0.06 * Math.sin(frame / 7));
};

/** Cold moonlight through fog, falling ash, a dying light, grain and a heavy vignette. */
export const Background: React.FC<{intensity?: number}> = ({intensity = 1}) => {
  const frame = useCurrentFrame();
  const drift = (speed: number, range: number, phase = 0) => Math.sin(frame / speed + phase) * range;
  const light = flicker(frame);
  return (
    <AbsoluteFill style={{backgroundColor: colors.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{opacity: light}}>
        {/* cold moonlight from the top left */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 60% 70% at 22% -10%, ${colors.fog}${hex(0.16 * intensity)} 0%, ${colors.bgCold} 45%, ${colors.bg} 80%)`,
          }}
        />
        {/* a red glow rising from below, like something burning far away */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 70% 45% at 60% 118%, ${colors.blood}${hex(0.22 * intensity)} 0%, transparent 70%)`,
            opacity: 0.75 + 0.25 * Math.sin(frame / 45),
          }}
        />
        {/* shafts of light through a window, very faint */}
        <AbsoluteFill
          style={{
            background: `repeating-linear-gradient(105deg, transparent 0px, transparent 90px, ${colors.fog}${hex(0.035 * intensity)} 120px, transparent 170px)`,
            transform: `translateX(${drift(260, 40)}px)`,
            maskImage: 'radial-gradient(ellipse 70% 80% at 20% 0%, black 0%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(ellipse 70% 80% at 20% 0%, black 0%, transparent 70%)',
          }}
        />
        {/* two layers of fog drifting at different speeds */}
        <FogLayer image={FOG_A} x={-340 + drift(420, 300)} y={420} opacity={0.3 * intensity} />
        <FogLayer image={FOG_B} x={-340 + drift(300, 320, 2)} y={600} opacity={0.38 * intensity} />
        {Array.from({length: MOTES}, (_, i) => (
          <Mote key={i} i={i} frame={frame} intensity={intensity} />
        ))}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          backgroundImage: GRAIN,
          backgroundPosition: `${Math.floor(random(`gx${frame}`) * 256)}px ${Math.floor(random(`gy${frame}`) * 256)}px`,
          opacity: 0.09,
          mixBlendMode: 'overlay',
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 70% at 50% 48%, transparent 45%, rgba(0,0,0,0.88) 100%)'}} />
    </AbsoluteFill>
  );
};

const hex = (alpha: number) =>
  Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');

const FogLayer: React.FC<{image: string; x: number; y: number; opacity: number}> = ({image, x, y, opacity}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: FOG_W,
      height: FOG_H,
      backgroundImage: image,
      backgroundRepeat: 'no-repeat',
      opacity,
      maskImage: 'linear-gradient(180deg, transparent 0%, black 40%, black 70%, transparent 100%)',
      WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, black 40%, black 70%, transparent 100%)',
    }}
  />
);

/** Dust or ash drifting slowly down through the light; loops forever. */
const Mote: React.FC<{i: number; frame: number; intensity: number}> = ({i, frame, intensity}) => {
  const speed = 0.25 + random(`s${i}`) * 0.6; // px per frame
  const travel = 1250;
  const offset = random(`o${i}`) * travel;
  const y = -100 + ((frame * speed + offset) % travel);
  const x = random(`x${i}`) * 1920 + Math.sin(frame / (60 + random(`w${i}`) * 80) + i) * 40;
  const size = 1.5 + random(`z${i}`) * 3;
  const life = interpolate(y, [-100, 100, 900, 1150], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const red = random(`c${i}`) > 0.8;
  const color = red ? colors.bloodLight : colors.paper;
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
        opacity: life * (red ? 0.5 : 0.35) * intensity,
        boxShadow: red ? `0 0 ${size * 3}px ${color}` : undefined,
        filter: size > 3.5 ? 'blur(1px)' : undefined,
      }}
    />
  );
};
