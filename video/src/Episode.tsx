import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Background} from './components/Background';
import {Chrome} from './components/Chrome';
import {EndCard} from './components/EndCard';
import {Facecam} from './components/Facecam';
import {IntroSting} from './components/IntroSting';
import {fonts} from './brand';
import {BulletsScene} from './scenes/BulletsScene';
import {CalloutScene} from './scenes/CalloutScene';
import {ChatScene} from './scenes/ChatScene';
import {ContrastScene} from './scenes/ContrastScene';
import {GridScene} from './scenes/GridScene';
import {NoteScene} from './scenes/NoteScene';
import {NumberScene} from './scenes/NumberScene';
import {OutroScene} from './scenes/OutroScene';
import {PunchScene} from './scenes/PunchScene';
import {QuoteScene} from './scenes/QuoteScene';
import {StatementScene} from './scenes/StatementScene';
import {StepsScene} from './scenes/StepsScene';
import {TitleScene} from './scenes/TitleScene';
import {EpisodeProps, SceneProps, SceneType} from './types';

const SCENES: Record<SceneType, React.FC<SceneProps>> = {
  title: TitleScene,
  statement: StatementScene,
  punch: PunchScene,
  quote: QuoteScene,
  number: NumberScene,
  contrast: ContrastScene,
  bullets: BulletsScene,
  grid: GridScene,
  steps: StepsScene,
  callout: CalloutScene,
  note: NoteScene,
  chat: ChatScene,
  outro: OutroScene,
};

export const Episode: React.FC<EpisodeProps> = (props) => {
  const endCardLength = props.durationInFrames - props.endCardFrom;
  return (
    <AbsoluteFill style={{fontFamily: fonts.body, backgroundColor: 'black'}}>
      <Background />
      {props.scenes.map((scene) => {
        const Component = SCENES[scene.type];
        return (
          <Sequence key={scene.id} from={scene.from} durationInFrames={scene.durationInFrames} name={`${scene.type}: ${scene.id}`}>
            <Component scene={scene} props={props} />
          </Sequence>
        );
      })}
      <Chrome props={props} />
      {props.facecam ? (
        <Sequence
          from={props.facecam.from}
          durationInFrames={(props.facecam.until ?? props.endCardFrom) - props.facecam.from}
          name="facecam"
        >
          <Facecam src={props.facecam.src} duration={(props.facecam.until ?? props.endCardFrom) - props.facecam.from} />
        </Sequence>
      ) : null}
      <Sequence durationInFrames={props.introFrames} name="intro sting">
        <IntroSting duration={props.introFrames} hit={props.introHitFrame} series={props.episode.series} id={props.episode.id} />
      </Sequence>
      <Sequence from={props.endCardFrom} durationInFrames={endCardLength} name="end card">
        <EndCard props={props} />
      </Sequence>

      {props.voice ? (
        <Sequence from={props.voice.from} name="voice">
          <Audio src={staticFile(props.voice.src)} />
        </Sequence>
      ) : null}
      {props.music ? (
        <Sequence name="music">
          <Audio src={staticFile(props.music.src)} volume={props.music.volume} loop={props.music.src.startsWith('music/')} />
        </Sequence>
      ) : null}
      {props.sfx.map((s, i) => (
        <Sequence key={`sfx-${i}`} from={s.from} durationInFrames={180} name={`sfx ${s.src.split('/').pop()}`}>
          <Audio src={staticFile(s.src)} volume={s.volume ?? 0.3} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
