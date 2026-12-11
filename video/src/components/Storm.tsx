import {useMemo} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {flashAt} from '../lightning';
import {Flash} from '../types';

const W = 1920;
const H = 1080;

// Storm clouds: one big sheet of cloud noise drawn by the browser once, then drifted.
const CLOUD_W = 3000;
const CLOUD_H = 760;
const cloudSheet = (seed: number, rgb: string, alpha: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${CLOUD_W}" height="${CLOUD_H}"><filter id="c" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0022 0.0055" numOctaves="5" seed="${seed}"/><feColorMatrix values="0 0 0 0 ${rgb}  0 0 0 0 ${rgb}  0 0 0 0 ${rgb}  0 0 0 ${alpha}"/></filter><rect width="100%" height="100%" filter="url(#c)"/></svg>`,
)}")`;
// Dark cloud bodies, and the same clouds lit from inside by the lightning.
const CLOUDS_DARK = cloudSheet(11, '0.11', '2.2 -0.75');
const CLOUDS_LIT = cloudSheet(11, '0.86', '2.0 -0.6');
const MIST = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="2600" height="420"><filter id="m" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.003 0.012" numOctaves="4" seed="4"/><feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.6  0 0 0 0 0.68  0 0 0 1.4 -0.5"/></filter><rect width="100%" height="100%" filter="url(#m)"/></svg>',
)}")`;

/** A lightning bolt: a jagged main channel from the clouds with a few forks. */
const boltPaths = (seed: number, x0: number): {d: string; w: number}[] => {
  const r = (k: string) => random(`${seed}-${k}`);
  const walk = (x: number, y: number, yEnd: number, steps: number, key: string, spread: number) => {
    const pts: [number, number][] = [[x, y]];
    const stepY = (yEnd - y) / steps;
    for (let i = 1; i <= steps; i++) {
      x += (r(`${key}x${i}`) - 0.5) * spread + (r(`${key}lean`) - 0.5) * spread * 0.35;
      y += stepY * (0.6 + r(`${key}y${i}`) * 0.8);
      pts.push([x, y]);
    }
    return pts;
  };
  const main = walk(x0, -30, 640 + r('end') * 180, 22, 'm', 70);
  const out = [{d: toPath(main), w: 1}];
  const forks = 2 + Math.floor(r('forks') * 3);
  for (let k = 0; k < forks; k++) {
    const from = main[3 + Math.floor(r(`f${k}`) * (main.length - 8))];
    const side = r(`fs${k}`) < 0.5 ? -1 : 1;
    const pts = walk(from[0], from[1], from[1] + 120 + r(`fl${k}`) * 220, 9, `f${k}`, 55).map(
      ([x, y], i) => [x + side * i * (8 + r(`fd${k}`) * 10), y] as [number, number],
    );
    out.push({d: toPath(pts), w: 0.45});
  }
  return out;
};
const toPath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Night sky in a storm: heavy clouds, lightning, a line of dead trees and mist on the ground. */
export const Storm: React.FC<{flashes: Flash[]}> = ({flashes}) => {
  const frame = useCurrentFrame();
  const {level, flash, t} = flashAt(frame, flashes);
  const bolt = useMemo(() => (flash && flash.bolt ? boltPaths(flash.seed, flash.x * W) : null), [flash]);
  const boltOn = bolt && t < 9 && level > 0.3;
  const drift = (frame * 0.35) % 600;
  const glowX = flash ? flash.x * 100 : 70;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #06080d 0%, #0b1019 45%, #0d121b 70%, #05060a 100%)', overflow: 'hidden'}}>
      {/* the sky lights up behind the clouds */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 55% 75% at ${glowX}% 18%, rgba(190,210,255,${0.95 * level}) 0%, rgba(110,130,190,${0.5 * level}) 40%, transparent 85%)`,
        }}
      />
      <Clouds image={CLOUDS_DARK} x={-700 + drift} opacity={0.95} />
      <Clouds image={CLOUDS_LIT} x={-700 + drift} opacity={level * 0.95} />
      {boltOn ? (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <defs>
            <filter id="boltGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          <g opacity={Math.min(1, level * 1.3)} strokeLinecap="round" strokeLinejoin="round" fill="none">
            {bolt.map((b, i) => (
              <path key={`g${i}`} d={b.d} stroke="#9fb8ff" strokeWidth={26 * b.w} opacity={0.55} filter="url(#boltGlow)" />
            ))}
            {bolt.map((b, i) => (
              <path key={`m${i}`} d={b.d} stroke="#dfe8ff" strokeWidth={6 * b.w} opacity={0.9} />
            ))}
            {bolt.map((b, i) => (
              <path key={`c${i}`} d={b.d} stroke="#ffffff" strokeWidth={2.4 * b.w} />
            ))}
          </g>
        </svg>
      ) : null}
      <Treeline />
      <div
        style={{
          position: 'absolute',
          left: -340 + Math.sin(frame / 260) * 260,
          top: 720,
          width: 2600,
          height: 420,
          backgroundImage: MIST,
          opacity: 0.22 + 0.35 * level,
          maskImage: 'linear-gradient(180deg, transparent 0%, black 45%, black 75%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, black 45%, black 75%, transparent 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const Clouds: React.FC<{image: string; x: number; opacity: number}> = ({image, x, opacity}) =>
  opacity <= 0.003 ? null : (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: -60,
        width: CLOUD_W,
        height: CLOUD_H,
        backgroundImage: image,
        opacity,
        maskImage: 'linear-gradient(180deg, black 0%, black 55%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(180deg, black 0%, black 55%, transparent 100%)',
      }}
    />
  );

/** Bare, crooked trees along the horizon, black against the sky (drawn once from a fixed seed). */
const Treeline: React.FC = () => {
  const d = useMemo(() => {
    const parts: string[] = [];
    // rolling ground
    let ground = `M0 ${H} L0 900`;
    for (let x = 0; x <= W; x += 40) ground += ` L${x} ${900 + Math.sin(x / 230) * 18 + Math.sin(x / 71) * 6}`;
    parts.push(`${ground} L${W} ${H} Z`);
    // dead trees: a trunk and a few crooked branches, as thin filled wedges
    for (let k = 0; k < 13; k++) {
      const x = 520 + random(`tx${k}`) * 1500;
      const h = 90 + random(`th${k}`) * 230;
      const base = 905 + Math.sin(x / 230) * 18;
      parts.push(branch(x, base, -Math.PI / 2 + (random(`ta${k}`) - 0.5) * 0.25, h, 7 + random(`tw${k}`) * 6, `t${k}`, 0));
    }
    return parts.join(' ');
  }, []);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <path d={d} fill="#020204" />
    </svg>
  );
};

const branch = (x: number, y: number, angle: number, len: number, width: number, key: string, depth: number): string => {
  const x2 = x + Math.cos(angle) * len;
  const y2 = y + Math.sin(angle) * len;
  const nx = Math.cos(angle + Math.PI / 2) * width * 0.5;
  const ny = Math.sin(angle + Math.PI / 2) * width * 0.5;
  let d = `M${x - nx} ${y - ny} L${x + nx} ${y + ny} L${x2} ${y2} Z`;
  if (depth < 3) {
    const n = depth === 0 ? 4 : 2;
    for (let i = 0; i < n; i++) {
      const at = 0.35 + random(`${key}p${i}`) * 0.6;
      const bx = x + (x2 - x) * at;
      const by = y + (y2 - y) * at;
      const turn = (random(`${key}s${i}`) < 0.5 ? -1 : 1) * (0.5 + random(`${key}r${i}`) * 0.7);
      d += ' ' + branch(bx, by, angle + turn, len * (0.35 + random(`${key}l${i}`) * 0.3), width * 0.55, `${key}${i}`, depth + 1);
    }
  }
  return d;
};
