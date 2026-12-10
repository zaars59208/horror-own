import {Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';

/** 0 → 1 spring that starts at `delay` frames. */
export const useEnter = (delay = 0, damping = 18, durationInFrames?: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, mass: 0.8}, durationInFrames});
};

/** Fade + rise style for an element that enters at `delay`. */
export const rise = (progress: number, distance = 40): React.CSSProperties => ({
  opacity: progress,
  transform: `translateY(${(1 - progress) * distance}px)`,
});

/** Cinematic "focus pull": fades in from a blur while settling from a slight zoom. */
export const focusIn = (progress: number, blur = 14, zoom = 0.12): React.CSSProperties => ({
  opacity: Math.min(1, progress * 1.3),
  filter: `blur(${Math.max(0, (1 - progress) * blur)}px)`,
  transform: `scale(${1 + (1 - progress) * zoom})`,
});

/** A heavy "slam": starts big and blurred, lands hard (pair it with an impact sound). */
export const slam = (frame: number, at: number, fps: number): React.CSSProperties => {
  const s = spring({frame: frame - at, fps, config: {damping: 14, mass: 0.6, stiffness: 220}});
  return {
    opacity: interpolate(frame - at, [0, 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
    transform: `scale(${1 + (1 - s) * 0.9})`,
    filter: `blur(${Math.max(0, (1 - s) * 10)}px)`,
  };
};

/** Short camera shake after `at` (in px offsets), for impacts. */
export const shake = (frame: number, at: number, strength = 14, frames = 12) => {
  const t = frame - at;
  if (t < 0 || t > frames) return {x: 0, y: 0};
  const decay = (1 - t / frames) ** 2;
  return {
    x: (random(`sx${at}-${t}`) - 0.5) * 2 * strength * decay,
    y: (random(`sy${at}-${t}`) - 0.5) * 2 * strength * decay,
  };
};

/** 1 → 0 over the last `frames` frames of a sequence of length `duration`. */
export const useExit = (duration: number, frames = 10) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [duration - frames, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
};

/** Beat start frame, or a fallback when the script has fewer beats. */
export const beatAt = (beats: number[], index: number, fallback: number) =>
  beats[index] !== undefined ? beats[index] : fallback;

/** Rises out of the dark: fades up from black and blur, drifting up slightly (slow, uneasy). */
export const emerge = (frame: number, at: number, frames = 22): React.CSSProperties => {
  const p = interpolate(frame - at, [0, frames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  return {
    opacity: p,
    filter: `blur(${(1 - p) * 12}px) brightness(${0.4 + 0.6 * p})`,
    transform: `translateY(${(1 - p) * 18}px) scale(${1.04 - 0.04 * p})`,
  };
};

/** A few frames of horizontal glitch after `at`: returns a px offset (0 when calm). */
export const glitchAt = (frame: number, at: number, strength = 18, frames = 8) => {
  const t = frame - at;
  if (t < 0 || t >= frames) return 0;
  return (random(`gl${at}-${t}`) - 0.5) * 2 * strength * (1 - t / frames);
};
