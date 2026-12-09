import {AbsoluteFill} from 'remotion';
import {SAFE} from '../brand';
import {useExit} from '../components/anim';
import {SceneProps} from '../types';

/** Safe-area layout shared by all scenes; leaves room for the facecam bubble. */
export const Frame: React.FC<SceneProps & {children: React.ReactNode; center?: boolean}> = ({
  scene,
  props,
  children,
  center,
}) => {
  const exit = useExit(scene.durationInFrames, 9);
  const right = SAFE.side + (props.facecam ? SAFE.facecamReserve : 0);
  return (
    <AbsoluteFill
      style={{
        padding: `${SAFE.top}px ${right}px ${SAFE.bottom}px ${SAFE.side}px`,
        justifyContent: 'center',
        alignItems: center ? 'center' : 'stretch',
        textAlign: center ? 'center' : 'left',
        opacity: exit,
        transform: `translateY(${(1 - exit) * -24}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

