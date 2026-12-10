import {CalculateMetadataFunction, Composition} from 'remotion';
import {Episode} from './Episode';
import {sampleProps} from './sample-props';
import {EpisodeProps} from './types';

const calculateMetadata: CalculateMetadataFunction<EpisodeProps> = ({props}) => ({
  durationInFrames: props.durationInFrames,
  fps: props.fps,
  width: props.width,
  height: props.height,
});

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Episode"
    component={Episode}
    durationInFrames={sampleProps.durationInFrames}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={sampleProps}
    calculateMetadata={calculateMetadata}
  />
);
