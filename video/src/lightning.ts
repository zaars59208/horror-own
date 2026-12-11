import {random} from 'remotion';
import {Flash} from './types';

/** How long one strike lights the scene (frames). */
export const STRIKE_FRAMES = 36;

/** The flicker of one strike: 2-4 sharp pulses in the first few frames, then a faint afterglow. */
const strikeLevel = (t: number, fl: Flash) => {
  if (t < 0 || t > STRIKE_FRAMES) return 0;
  const pulses = 2 + Math.floor(random(`np${fl.seed}`) * 3);
  let level = 0;
  let at = 0;
  for (let k = 0; k < pulses; k++) {
    const amp = k === 0 ? 1 : 0.45 + random(`pa${fl.seed}-${k}`) * 0.55;
    if (t >= at) level = Math.max(level, amp * Math.exp(-(t - at) / 1.8));
    at += 2 + Math.floor(random(`pg${fl.seed}-${k}`) * 5);
  }
  const glow = 0.12 * Math.exp(-t / 14);
  return Math.min(1, (level + glow) * fl.strength);
};

/** The flash that is lighting the scene on this frame (if any) and how bright it is (0..1). */
export const flashAt = (frame: number, flashes: Flash[]): {level: number; flash: Flash | null; t: number} => {
  let best = {level: 0, flash: null as Flash | null, t: 0};
  for (const fl of flashes) {
    const t = frame - fl.from;
    if (t < 0 || t > STRIKE_FRAMES) continue;
    const level = strikeLevel(t, fl);
    if (level > best.level) best = {level, flash: fl, t};
  }
  return best;
};
