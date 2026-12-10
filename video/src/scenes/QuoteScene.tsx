import {interpolate, useCurrentFrame} from 'remotion';
import {GOLD, colors, fonts} from '../brand';
import {beatAt, focusIn, rise, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';

const FRAMES_PER_WORD = 10;

/** A famous line in elegant italic serif; the words light up as they are read. */
export const QuoteScene: React.FC<SceneProps> = (p) => {
  const {data, beats} = p.scene;
  const frame = useCurrentFrame();
  const words = (data.text ?? '').split(' ');
  const start = beatAt(beats, 1, 24);
  const mark = useEnter(2, 20);
  const card = useEnter(Math.max(0, start - 14), 18);
  const end = start + words.length * FRAMES_PER_WORD;
  const cite = useEnter(Math.min(end, p.scene.durationInFrames - 40));
  return (
    <Frame {...p} center>
      <div
        style={{
          ...focusIn(mark, 10, 0.4),
          fontFamily: fonts.quote,
          fontSize: 300,
          lineHeight: 0.6,
          height: 130,
          background: GOLD,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        }}
      >
        &ldquo;
      </div>
      <div
        style={{
          ...rise(card, 30),
          fontFamily: fonts.quote,
          fontStyle: 'italic',
          fontWeight: 500,
          fontSize: 76,
          lineHeight: 1.32,
          color: colors.ink,
          maxWidth: 1450,
        }}
      >
        {words.map((w, i) => {
          const lit = interpolate(frame, [start + i * FRAMES_PER_WORD, start + i * FRAMES_PER_WORD + 8], [0.22, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <span key={i} style={{opacity: lit}}>
              {w}{' '}
            </span>
          );
        })}
      </div>
      {data.author ? (
        <div style={{...rise(cite, 16), marginTop: 46, display: 'flex', alignItems: 'center', gap: 18, justifyContent: 'center'}}>
          <span style={{width: 60, height: 3, background: GOLD, borderRadius: 2}} />
          <span style={{fontFamily: fonts.heading, fontWeight: 700, fontSize: 36, letterSpacing: 4, textTransform: 'uppercase', color: colors.gold}}>
            {data.author}
          </span>
          {data.role ? <span style={{fontFamily: fonts.body, fontSize: 28, color: colors.muted}}>{data.role}</span> : null}
        </div>
      ) : null}
    </Frame>
  );
};
