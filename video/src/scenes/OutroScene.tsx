import {colors, fonts, shadow} from '../brand';
import {beatAt, rise, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';

export const OutroScene: React.FC<SceneProps> = (p) => {
  const {data, beats} = p.scene;
  const next = p.props.lesson.next;
  const card = useEnter(6, 15);
  const thanks = useEnter(Math.min(beatAt(beats, 1, 50), 120));
  return (
    <Frame {...p} center>
      {next ? (
        <div
          style={{
            ...rise(card, 50),
            background: colors.card,
            borderRadius: 32,
            padding: '50px 80px',
            boxShadow: shadow,
            borderTop: `10px solid ${colors.green}`,
          }}
        >
          <div style={{fontFamily: fonts.body, fontWeight: 600, fontSize: 28, letterSpacing: 5, textTransform: 'uppercase', color: colors.greenDeep}}>
            {data.nextLabel ?? 'Next lesson'} &middot; {next.id}
          </div>
          <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 80, color: colors.ink, marginTop: 14}}>
            {data.nextTitle ?? next.title}
          </div>
        </div>
      ) : null}
      <div style={{...rise(thanks), marginTop: 60, fontFamily: fonts.heading, fontWeight: 700, fontSize: 56, color: colors.muted}}>
        {data.title}
      </div>
    </Frame>
  );
};
