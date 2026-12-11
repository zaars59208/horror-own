import {Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {WITCH} from '../brand';

/**
 * The witch on the left of the screen, half lost in the dark. She breathes, her eyes burn like
 * red LEDs (with a slow pulse and a hot flare on every lightning strike), and the lightning
 * lights her up from the side.
 */
export const Witch: React.FC<{light: number}> = ({light}) => {
  const frame = useCurrentFrame();
  const height = WITCH.height;
  const width = (height * WITCH.size[0]) / WITCH.size[1];
  const breathe = Math.sin(frame / 38);
  // the eyes: a steady burn, a slow pulse, and now and then a quick flare
  const flare = Math.max(0, Math.sin(frame / 97) - 0.92) * 9;
  const eye = 0.78 + 0.16 * Math.sin(frame / 11) + 0.1 * flare + 0.5 * light;
  const fade = 'linear-gradient(90deg, black 0%, black 84%, transparent 100%)';
  const fadeV = 'linear-gradient(180deg, transparent 0%, black 22%, black 82%, transparent 100%)';
  return (
    <div
      style={{
        position: 'absolute',
        left: WITCH.left,
        bottom: WITCH.bottom,
        width,
        height,
        transformOrigin: '50% 100%',
        transform: `scale(${1 + 0.008 * breathe}) translateY(${-3 * breathe}px)`,
        maskImage: `${fade}, ${fadeV}`,
        WebkitMaskImage: `${fade}, ${fadeV}`,
        maskComposite: 'intersect',
        WebkitMaskComposite: 'source-in',
      }}
    >
      <Img
        src={staticFile(WITCH.src)}
        style={{
          width: '100%',
          height: '100%',
          filter: `brightness(${0.72 + 0.85 * light}) contrast(${1.08 + 0.2 * light}) saturate(${0.92 - 0.35 * light})`,
        }}
      />
      {/* cold lightning light, from the side the bolts strike */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(100deg, transparent 30%, rgba(170,195,255,0.9) 100%)',
          mixBlendMode: 'soft-light',
          opacity: light,
        }}
      />
      {WITCH.eyes.map(([x, y], i) => (
        <div key={i}>
          {/* red light spilling onto the skin around the eye */}
          <Glow x={x * width} y={y * height} r={WITCH.eyeRadius * width * 4.5} color={`rgba(255,20,10,${0.32 * eye})`} />
          {/* the LED itself: a hot core inside a red bloom */}
          <Glow x={x * width} y={y * height} r={WITCH.eyeRadius * width * 1.7} color={`rgba(255,40,20,${Math.min(1, 0.85 * eye)})`} />
          <Glow
            x={x * width}
            y={y * height}
            r={WITCH.eyeRadius * width * 0.55}
            color={`rgba(255,${Math.round(interpolate(eye, [0.6, 1.4], [150, 235], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}))},200,${Math.min(1, eye)})`}
          />
        </div>
      ))}
    </div>
  );
};

const Glow: React.FC<{x: number; y: number; r: number; color: string}> = ({x, y, r, color}) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - r,
      width: 2 * r,
      height: 2 * r,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${color} 0%, ${color.replace(/[\d.]+\)$/, '0)')} 70%)`,
      mixBlendMode: 'screen',
    }}
  />
);
