import {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

const W = 1920;
const H = 1080;
const WIND = 0.17; // sideways drift per pixel of fall

type Layer = {count: number; len: [number, number]; speed: [number, number]; width: number; alpha: number; blur: number};

// Far drops are thin, short and faint; near ones are long, fast and a little out of focus.
const LAYERS: Record<'back' | 'front', Layer[]> = {
  back: [
    {count: 650, len: [9, 18], speed: [24, 30], width: 1, alpha: 0.17, blur: 0},
    {count: 320, len: [22, 40], speed: [36, 46], width: 1.4, alpha: 0.24, blur: 0},
  ],
  front: [{count: 70, len: [70, 130], speed: [62, 80], width: 2.4, alpha: 0.2, blur: 1.6}],
};
const SPLASHES = 70;

/** Falling rain. ``light`` (0..1) is the lightning: drops catch the flash. */
export const Rain: React.FC<{layer: 'back' | 'front'; light: number}> = ({layer, light}) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const drops = useMemo(
    () =>
      LAYERS[layer].map((l, li) =>
        Array.from({length: l.count}, (_, i) => {
          const k = `${layer}${li}-${i}`;
          return {
            x: random(`x${k}`) * (W + 400) - 400,
            phase: random(`p${k}`),
            len: l.len[0] + random(`l${k}`) * (l.len[1] - l.len[0]),
            speed: l.speed[0] + random(`s${k}`) * (l.speed[1] - l.speed[0]),
          };
        }),
      ),
    [layer],
  );

  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    LAYERS[layer].forEach((l, li) => {
      ctx.filter = l.blur ? `blur(${l.blur}px)` : 'none';
      ctx.lineWidth = l.width;
      ctx.lineCap = 'round';
      const a = Math.min(0.9, l.alpha * (1 + 2.6 * light));
      ctx.strokeStyle = `rgba(${175 + 60 * light}, ${190 + 50 * light}, ${215 + 40 * light}, ${a})`;
      ctx.beginPath();
      for (const d of drops[li]) {
        const span = H + d.len + 120;
        const y = ((d.phase * span + frame * d.speed) % span) - d.len - 60;
        const x = d.x + y * WIND;
        ctx.moveTo(x, y);
        ctx.lineTo(x - d.len * WIND, y - d.len);
      }
      ctx.stroke();
    });
    ctx.filter = 'none';
    if (layer === 'front') {
      // splashes on the ground: small rings that spread and fade
      for (let i = 0; i < SPLASHES; i++) {
        const period = 10 + Math.floor(random(`sp${i}`) * 16);
        const local = frame + Math.floor(random(`so${i}`) * period);
        const age = local % period;
        if (age > 7) continue;
        const cycle = Math.floor(local / period);
        const sx = random(`sx${i}-${cycle}`) * W;
        const sy = 935 + random(`sy${i}-${cycle}`) * 140;
        const depth = (sy - 930) / 150; // nearer splashes are bigger
        const r = (2 + age * 2.4) * (0.6 + depth);
        ctx.strokeStyle = `rgba(185, 200, 225, ${(1 - age / 8) * (0.28 + 0.4 * light)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(sx, sy, r, r * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (age < 3) {
          // a few droplets thrown up
          ctx.fillStyle = `rgba(200, 212, 235, ${0.4 * (1 - age / 3)})`;
          for (let j = 0; j < 3; j++) {
            const dx = (random(`dx${i}-${cycle}-${j}`) - 0.5) * 18 * (1 + age);
            const dy = -(4 + random(`dy${i}-${cycle}-${j}`) * 10) * age + 2 * age * age;
            ctx.fillRect(sx + dx, sy + dy, 1.6, 1.6);
          }
        }
      }
    }
  }, [frame, light, layer, drops]);

  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%'}} />
    </AbsoluteFill>
  );
};
