import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {SAFE} from '../brand';
import {useExit} from '../components/anim';
import {SceneProps} from '../types';

/**
 * Safe-area layout shared by all scenes; leaves room for the facecam bubble. Adds a slow
 * cinematic push-in over the scene and a blur-out exit.
 */
export const Frame: React.FC<SceneProps & {children: React.ReactNode; center?: boolean; offset?: {x: number; y: number}}> = ({
  scene,
  props,
  children,
  center,
  offset,
}) => {
  const frame = useCurrentFrame();
  const exit = useExit(scene.durationInFrames, 10);
  const push = interpolate(frame, [0, scene.durationInFrames], [1, 1.035]);
  const right = SAFE.side + (props.facecam ? SAFE.facecamReserve : 0);
  return (
    <AbsoluteFill
      style={{
        padding: `${SAFE.top}px ${right}px ${SAFE.bottom}px ${SAFE.side}px`,
        justifyContent: 'center',
        alignItems: center ? 'center' : 'stretch',
        textAlign: center ? 'center' : 'left',
        opacity: exit,
        filter: exit < 1 ? `blur(${(1 - exit) * 10}px)` : undefined,
        transform: `translate(${offset?.x ?? 0}px, ${offset?.y ?? 0}px) scale(${push + (1 - exit) * 0.06})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
