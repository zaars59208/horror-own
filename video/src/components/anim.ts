import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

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
