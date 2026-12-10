import {interpolate, useCurrentFrame} from 'remotion';
import {BLOOD, colors, fonts} from '../brand';
import {beatAt, focusIn, rise, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';

const FRAMES_PER_WORD = 10;

/** Something someone (or something) said, in old-print italic; the words surface as they are spoken. */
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
          background: BLOOD,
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
          fontSize: 84,
          lineHeight: 1.3,
          color: colors.ink,
          maxWidth: 1450,
        }}
      >
        {words.map((w, i) => {
          const lit = interpolate(frame, [start + i * FRAMES_PER_WORD, start + i * FRAMES_PER_WORD + 8], [0.12, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <span key={i} style={{opacity: lit, filter: `blur(${(1 - lit) * 3}px)`, textShadow: lit > 0.9 ? `0 0 30px ${colors.blood}55` : undefined}}>
              {w}{' '}
            </span>
          );
        })}
      </div>
      {data.author ? (
        <div style={{...rise(cite, 16), marginTop: 46, display: 'flex', alignItems: 'center', gap: 18, justifyContent: 'center'}}>
          <span style={{width: 60, height: 3, background: BLOOD, borderRadius: 2}} />
          <span style={{fontFamily: fonts.heading, fontWeight: 700, fontSize: 36, letterSpacing: 4, textTransform: 'uppercase', color: colors.blood}}>
            {data.author}
          </span>
          {data.role ? <span style={{fontFamily: fonts.body, fontSize: 28, color: colors.muted}}>{data.role}</span> : null}
        </div>
      ) : null}
    </Frame>
  );
};
