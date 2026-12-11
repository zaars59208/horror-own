import {AbsoluteFill, Audio, interpolate, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BloodCaptions} from './components/BloodCaptions';
import {Rain} from './components/Rain';
import {Storm} from './components/Storm';
import {Witch} from './components/Witch';
import {flashAt} from './lightning';
import {EpisodeProps} from './types';

// Film grain: one noise tile rendered by the browser once, then jittered every frame.
const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>',
)}")`;

/**
 * One continuous shot: a storm at night, rain and lightning, the witch on the left, and the story
 * bleeding onto the middle of the screen as it is told. Sound: the voice, rain, and a thunder
 * clap on every lightning strike.
 */
export const Episode: React.FC<EpisodeProps> = (props) => {
  const frame = useCurrentFrame();
  const {level} = flashAt(frame, props.flashes);
  const fadeIn = interpolate(frame, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  const fadeOut = interpolate(frame, [props.durationInFrames - 40, props.durationInFrames - 1], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <AbsoluteFill style={{opacity: Math.max(fadeIn, level) * fadeOut}}>
        <Storm flashes={props.flashes} />
        {/* the witch stands in the dark: the sky behind her stays black, even in a flash */}
        <AbsoluteFill style={{background: 'linear-gradient(90deg, #020205 0%, #020205 24%, rgba(2,2,5,0.85) 34%, transparent 52%)'}} />
        <Rain layer="back" light={level} />
        <Witch light={level} />
        <Rain layer="front" light={level} />
        {/* the whole scene blinks white-blue with the strike */}
        <AbsoluteFill style={{background: 'rgb(200,215,255)', mixBlendMode: 'screen', opacity: 0.22 * level}} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 75% at 55% 50%, transparent 50%, rgba(0,0,0,0.85) 100%)'}} />
        <BloodCaptions captions={props.captions} />
        <AbsoluteFill
          style={{
            backgroundImage: GRAIN,
            backgroundPosition: `${Math.floor(random(`gx${frame}`) * 256)}px ${Math.floor(random(`gy${frame}`) * 256)}px`,
            opacity: 0.08,
            mixBlendMode: 'overlay',
          }}
        />
      </AbsoluteFill>

      {props.voice ? (
        <Sequence from={props.voice.from} name="voice">
          <Audio src={staticFile(props.voice.src)} />
        </Sequence>
      ) : null}
      {props.rain ? (
        <Sequence name="rain">
          <Audio
            src={staticFile(props.rain.src)}
            loop
            volume={(f) =>
              props.rain!.volume *
              interpolate(f, [0, 20, props.durationInFrames - 45, props.durationInFrames], [0, 1, 1, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })
            }
          />
        </Sequence>
      ) : null}
      {props.sfx.filter((s) => s.from < props.durationInFrames).map((s, i) => (
        <Sequence key={`sfx-${i}`} from={s.from} durationInFrames={Math.min(240, props.durationInFrames - s.from)} name={`sfx ${s.src.split('/').pop()}`}>
          <Audio src={staticFile(s.src)} volume={s.volume ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
