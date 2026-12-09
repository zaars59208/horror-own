import {colors, fonts} from '../brand';
import {rise, useEnter} from '../components/anim';

export const SceneHeading: React.FC<{text: string; eyebrow?: string}> = ({text, eyebrow}) => {
  const enter = useEnter(2);
  const bar = useEnter(10, 20);
  return (
    <div style={{marginBottom: 46, ...rise(enter)}}>
      {eyebrow ? (
        <div
          style={{
            fontFamily: 'inherit',
            color: colors.greenDeep,
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: 4,
            textTransform: 'uppercase',
            marginBottom: 12,
          }}
        >
          {eyebrow}
        </div>
      ) : null}
      <h1 style={{margin: 0, fontFamily: fonts.heading, fontWeight: 700, fontSize: 72, lineHeight: 1.1, color: colors.ink}}>
        {text}
      </h1>
      <div style={{height: 8, width: 140 * bar, background: colors.green, borderRadius: 4, marginTop: 22}} />
    </div>
  );
};
