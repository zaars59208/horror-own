import {colors, fonts} from '../brand';
import {beatAt, rise, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';

export const StatementScene: React.FC<SceneProps> = (p) => {
  const {data, beats} = p.scene;
  const eyebrow = useEnter(2);
  const big = useEnter(8, 15);
  const small = useEnter(Math.min(beatAt(beats, 1, 40), 60));
  const words = (data.big ?? '').split(' ');
  return (
    <Frame {...p} center>
      {data.eyebrow ? (
        <div
          style={{
            ...rise(eyebrow),
            fontFamily: fonts.body,
            fontWeight: 600,
            fontSize: 30,
            letterSpacing: 6,
            textTransform: 'uppercase',
            color: colors.greenDeep,
            marginBottom: 28,
          }}
        >
          {data.eyebrow}
        </div>
      ) : null}
      <h1 style={{margin: 0, fontFamily: fonts.heading, fontWeight: 800, fontSize: 104, lineHeight: 1.08, color: colors.ink}}>
        {words.map((w, i) => {
          const e = Math.min(1, Math.max(0, big * 1.6 - i * 0.12));
          return (
            <span key={i} style={{display: 'inline-block', marginRight: '0.25em', ...rise(e, 30)}}>
              {w}
            </span>
          );
        })}
      </h1>
      {data.small ? (
        <div style={{...rise(small), marginTop: 44, fontFamily: fonts.body, fontSize: 40, color: colors.muted, maxWidth: 1200, lineHeight: 1.4}}>
          {data.small}
        </div>
      ) : null}
    </Frame>
  );
};
