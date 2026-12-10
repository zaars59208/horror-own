import {useCurrentFrame} from 'remotion';
import {colors, fonts, bloodText} from '../brand';
import {beatAt, emerge, rise, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';
import {Eyebrow} from './Heading';

const clean = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');

/** One big line, word by word, each word surfacing out of the dark. Highlighted words bleed red. */
export const StatementScene: React.FC<SceneProps> = (p) => {
  const {data, beats} = p.scene;
  const frame = useCurrentFrame();
  const eyebrow = useEnter(2);
  const small = useEnter(Math.min(beatAt(beats, 1, 45), 70));
  const words = (data.big ?? '').split(' ');
  const highlight = new Set((data.highlight ?? []).map(clean));
  return (
    <Frame {...p} center>
      {data.eyebrow ? <Eyebrow text={data.eyebrow} progress={eyebrow} center /> : null}
      <h1
        style={{
          margin: 0,
          fontFamily: fonts.display,
          fontWeight: 400,
          fontSize: 140,
          lineHeight: 1.02,
          textTransform: 'uppercase',
          color: colors.ink,
          letterSpacing: 2,
        }}
      >
        {words.map((w, i) => {
          const s = emerge(frame, 8 + i * 7);
          const red = highlight.has(clean(w));
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                marginRight: '0.22em',
                ...s,
                ...(red ? {...bloodText, filter: `${s.filter} drop-shadow(0 0 26px ${colors.blood}88)`} : {}),
              }}
            >
              {w}
            </span>
          );
        })}
      </h1>
      {data.small ? (
        <div style={{...rise(small), marginTop: 46, fontFamily: fonts.heading, fontWeight: 600, fontSize: 42, color: colors.muted, maxWidth: 1250, lineHeight: 1.4}}>
          {data.small}
        </div>
      ) : null}
    </Frame>
  );
};
