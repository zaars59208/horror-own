import {interpolate, interpolateColors, random, useCurrentFrame} from 'remotion';
import {CAPTION, fonts} from '../brand';
import {Caption, CaptionWord} from '../types';

const FADE_OUT = 8; // frames
const SOAK_IN = 10; // frames for a word to soak onto the screen
const BOX_W = CAPTION.maxWidth + 140;
const ABOVE = 240; // room above the text's centre line inside the filtered box
const DRIP_TOP = 0.9; // where drips leave the letters, in em from the top of the line

/**
 * The SVG filter that makes it look like blood: drips and drops merge with the letters like a
 * liquid (a "goo" blur-and-threshold), and a wet highlight runs along the top-left edges.
 * Built only from cheap primitives (blur, offset, colour matrix), so it renders fast.
 */
const BloodFilter: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <filter id="blood" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation={2.6} result="blur" />
        <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo" />
        <feComposite in="SourceGraphic" in2="goo" operator="atop" result="shape" />
        {/* wet shine: the part of the shape that a copy shifted down-right doesn't cover */}
        <feOffset in="goo" dx={3} dy={4} result="shifted" />
        <feComposite in="goo" in2="shifted" operator="out" result="rim" />
        <feGaussianBlur in="rim" stdDeviation={1.3} result="rimSoft" />
        <feColorMatrix in="rimSoft" type="matrix" values="0 0 0 0 1  0 0 0 0 0.82  0 0 0 0 0.82  0 0 0 0.6 0" result="shine" />
        <feComposite in="shine" in2="goo" operator="in" result="shineIn" />
        {/* and a darker lower edge, where the blood is thickest */}
        <feOffset in="goo" dx={-2} dy={-3} result="up" />
        <feComposite in="goo" in2="up" operator="out" result="under" />
        <feGaussianBlur in="under" stdDeviation={1.5} result="underSoft" />
        <feColorMatrix in="underSoft" type="matrix" values="0 0 0 0 0.18  0 0 0 0 0  0 0 0 0 0.01  0 0 0 0.55 0" result="shade" />
        <feComposite in="shade" in2="goo" operator="in" result="shadeIn" />
        <feMerge>
          <feMergeNode in="shape" />
          <feMergeNode in="shadeIn" />
          <feMergeNode in="shineIn" />
        </feMerge>
      </filter>
    </defs>
  </svg>
);

/** The story, 5-7 words at a time, each word bleeding onto the screen as it is spoken. */
export const BloodCaptions: React.FC<{captions: Caption[]}> = ({captions}) => {
  const frame = useCurrentFrame();
  const cue = captions.find((c) => frame >= c.from && frame < c.to);
  return (
    <>
      <BloodFilter />
      {cue ? <Cue key={cue.from} cue={cue} frame={frame} /> : null}
    </>
  );
};

const Cue: React.FC<{cue: Caption; frame: number}> = ({cue, frame}) => {
  const out = interpolate(frame, [cue.to - FADE_OUT, cue.to], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: CAPTION.centerX - BOX_W / 2,
        top: CAPTION.centerY - ABOVE,
        width: BOX_W,
        height: 1080 - (CAPTION.centerY - ABOVE),
        opacity: out,
        transform: `translateY(${(1 - out) * 10}px)`,
        filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.95))',
      }}
    >
      <div style={{position: 'absolute', inset: 0, filter: 'url(#blood)'}}>
        <div
          style={{
            position: 'absolute',
            left: (BOX_W - CAPTION.maxWidth) / 2,
            width: CAPTION.maxWidth,
            top: ABOVE,
            transform: 'translateY(-50%)',
            textAlign: 'center',
            fontFamily: fonts.caption,
            fontWeight: 700,
            fontSize: CAPTION.fontSize,
            lineHeight: 1.18,
            letterSpacing: '0.02em',
            textTransform: 'uppercase',
          }}
        >
          {cue.words.map((w, i) => (
            <Word key={i} word={w} seed={`${cue.from}-${i}`} frame={frame} />
          ))}
        </div>
      </div>
    </div>
  );
};

type Drip = {x: number; w: number; max: number; delay: number; tau: number; detach: boolean};

const makeDrips = (text: string, seed: string): Drip[] => {
  const r = (k: string) => random(`${seed}-${k}`);
  const letters = text.replace(/[^a-z0-9]/gi, '').length;
  const n = letters <= 2 ? (r('n') < 0.6 ? 1 : 0) : 1 + Math.floor(r('n') * Math.min(3, letters / 2.5));
  const drips: Drip[] = [];
  for (let k = 0; k < n * 3 && drips.length < n; k++) {
    const x = 8 + r(`x${k}`) * 84;
    if (drips.some((d) => Math.abs(d.x - x) < 18)) continue;
    const long = r(`long${k}`) < 0.3;
    drips.push({
      x,
      w: 8 + r(`w${k}`) * 7,
      max: long ? 140 + r(`m${k}`) * 190 : 22 + r(`m${k}`) * 90,
      delay: 4 + r(`d${k}`) * 16,
      tau: 22 + r(`t${k}`) * 45,
      detach: long || r(`det${k}`) < 0.35,
    });
  }
  return drips;
};

const Word: React.FC<{word: CaptionWord; seed: string; frame: number}> = ({word, seed, frame}) => {
  const t = frame - word.from;
  const p = interpolate(t, [0, SOAK_IN], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 2});
  const color = interpolateColors(Math.max(0, t), [0, 25, 120], ['#ff1e1e', CAPTION.fresh, CAPTION.dry]);
  // the word soaks in from the top, with a ragged, liquid front
  const front = p * 130 - 15;
  const edge = Array.from({length: 13}, (_, i) => {
    const x = 100 - (i * 100) / 12;
    const y = front + 7 * Math.sin(i * 1.9 + random(`${seed}e`) * 6 + t * 0.4);
    return `${x}% ${Math.max(0, y)}%`;
  });
  const clip = p >= 1 ? 'none' : `polygon(0% 0%, 100% 0%, ${edge.join(', ')})`;
  return (
    <span style={{position: 'relative', display: 'inline-block', margin: '0 0.15em'}}>
      <span style={{color, clipPath: clip, WebkitClipPath: clip, opacity: t < 0 ? 0 : 1, display: 'inline-block'}}>{word.text}</span>
      {t >= 0 ? <Blood t={t} seed={seed} text={word.text} color={color} /> : null}
    </span>
  );
};

/** Drips running down from the letters, drops falling from the longest ones, and a few spatters. */
const Blood: React.FC<{t: number; seed: string; text: string; color: string}> = ({t, seed, text, color}) => {
  const drips = makeDrips(text, seed);
  const top = DRIP_TOP * CAPTION.fontSize;
  const spatters = Array.from({length: 1 + Math.floor(random(`${seed}sn`) * 2)}, (_, k) => ({
    x: 10 + random(`${seed}sx${k}`) * 80,
    y: 1.0 + random(`${seed}sy${k}`) * 0.2,
    size: 7 + random(`${seed}ss${k}`) * 6,
    at: 1 + Math.floor(random(`${seed}sa${k}`) * 6),
  }));
  const abs: React.CSSProperties = {position: 'absolute', background: color, borderRadius: '50%'};
  return (
    <>
      {spatters.map((s, k) =>
        t < s.at ? null : (
          <div
            key={`s${k}`}
            style={{...abs, left: `${s.x}%`, top: `${s.y}em`, width: s.size, height: s.size * (0.8 + 0.4 * random(`${seed}sr${k}`))}}
          />
        ),
      )}
      {drips.map((d, k) => {
        const tt = t - d.delay;
        if (tt <= 0) return null;
        // blood runs in fits and starts: fast at first, slowing, with small hitches
        const grow = 1 - Math.exp(-tt / d.tau);
        const len = d.max * grow * (1 + 0.025 * Math.sin(tt / 2.3));
        const tDetach = d.tau * 2.6;
        const detached = d.detach && tt > tDetach;
        const bulb = d.w * (detached ? 0.95 : 1.15 + 0.3 * grow);
        const stem = d.w * 0.55;
        const nodes = [
          // the neck where the drip leaves the letter
          <div key="n" style={{...abs, left: `calc(${d.x}% - ${d.w * 0.75}px)`, top: top - d.w * 0.6, width: d.w * 1.5, height: d.w * 1.1}} />,
          <div key="s" style={{...abs, borderRadius: stem, left: `calc(${d.x}% - ${stem / 2}px)`, top, width: stem, height: Math.max(1, len)}} />,
          <div key="b" style={{...abs, left: `calc(${d.x}% - ${bulb / 2}px)`, top: top + len - bulb * 0.55, width: bulb, height: bulb * 1.12}} />,
        ];
        if (detached) {
          const dt = tt - tDetach;
          const y = top + len + 2 * dt + 0.75 * dt * dt;
          const size = d.w * 1.05;
          if (y < top + 600) {
            nodes.push(
              <div
                key="d"
                style={{...abs, left: `calc(${d.x}% - ${size / 2}px)`, top: y, width: size, height: size * (1.1 + Math.min(0.6, dt * 0.05))}}
              />,
            );
          }
        }
        return <div key={k}>{nodes}</div>;
      })}
    </>
  );
};
