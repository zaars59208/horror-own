import {CalculateMetadataFunction, Composition} from 'remotion';
import {Lesson} from './Lesson';
import {sampleProps} from './sample-props';
import {LessonProps} from './types';

const calculateMetadata: CalculateMetadataFunction<LessonProps> = ({props}) => ({
  durationInFrames: props.durationInFrames,
  fps: props.fps,
  width: props.width,
  height: props.height,
});

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Lesson"
    component={Lesson}
    durationInFrames={sampleProps.durationInFrames}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={sampleProps}
    calculateMetadata={calculateMetadata}
  />
);
