import {colors, fonts, shadow} from '../brand';
import {beatAt, rise, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';
import {SceneHeading} from './Heading';

export const QuoteScene: React.FC<SceneProps> = (p) => {
  const {data, beats} = p.scene;
  const source = p.props.sources.find((s) => s.id === data.source);
  const card = useEnter(Math.max(0, beatAt(beats, 1, 20) - 6), 16);
  const cite = useEnter(beatAt(beats, 1, 20) + 20);
  return (
    <Frame {...p}>
      <SceneHeading text={data.label ?? 'From the documentation'} />
      <div
        style={{
          ...rise(card, 50),
          position: 'relative',
          background: colors.card,
          borderRadius: 32,
          padding: '64px 80px 56px 120px',
          boxShadow: shadow,
          borderLeft: `12px solid ${colors.green}`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 34,
            top: 10,
            fontFamily: 'Georgia, serif',
            fontSize: 200,
            lineHeight: 1,
            color: colors.green,
            opacity: 0.9,
          }}
        >
          &ldquo;
        </div>
        <div style={{fontFamily: fonts.heading, fontWeight: 600, fontSize: 54, lineHeight: 1.3, color: colors.ink}}>
          {data.text}
        </div>
        {source ? (
          <div style={{...rise(cite, 16), marginTop: 30, fontFamily: fonts.body, fontSize: 26, color: colors.muted}}>
            &mdash; {source.title}
            <span style={{color: colors.faint, marginLeft: 16}}>{source.url.replace(/^https?:\/\//, '')}</span>
          </div>
        ) : null}
      </div>
    </Frame>
  );
};
