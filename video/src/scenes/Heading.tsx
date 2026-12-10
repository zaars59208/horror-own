import {BLOOD, colors, fonts} from '../brand';
import {rise, useEnter} from '../components/anim';

export const Eyebrow: React.FC<{text: string; progress: number; center?: boolean}> = ({text, progress, center}) => (
  <div
    style={{
      ...rise(progress, 20),
      display: 'flex',
      alignItems: 'center',
      justifyContent: center ? 'center' : 'flex-start',
      gap: 18,
      fontFamily: fonts.body,
      fontWeight: 600,
      fontSize: 28,
      letterSpacing: 8,
      textTransform: 'uppercase',
      color: colors.blood,
      marginBottom: 26,
    }}
  >
    <span style={{width: 50 * progress, height: 3, background: BLOOD, borderRadius: 2}} />
    {text}
    {center ? <span style={{width: 50 * progress, height: 3, background: BLOOD, borderRadius: 2}} /> : null}
  </div>
);

export const SceneHeading: React.FC<{text: string; eyebrow?: string; center?: boolean}> = ({text, eyebrow, center}) => {
  const enter = useEnter(2);
  const bar = useEnter(10, 20);
  return (
    <div style={{marginBottom: 50, ...rise(enter)}}>
      {eyebrow ? <Eyebrow text={eyebrow} progress={enter} center={center} /> : null}
      <h1
        style={{
          margin: 0,
          fontFamily: fonts.display,
          fontWeight: 400,
          fontSize: 92,
          lineHeight: 1.05,
          letterSpacing: 1,
          textTransform: 'uppercase',
          color: colors.ink,
        }}
      >
        {text}
      </h1>
      <div
        style={{
          height: 6,
          width: 160 * bar,
          background: BLOOD,
          borderRadius: 3,
          marginTop: 22,
          marginLeft: center ? 'auto' : undefined,
          marginRight: center ? 'auto' : undefined,
          boxShadow: `0 0 16px ${colors.blood}88`,
        }}
      />
    </div>
  );
};

/** Dark glass panel used by list scenes. */
export const glass = (active: boolean): React.CSSProperties => ({
  background: active ? 'rgba(193,18,31,0.10)' : colors.card,
  border: `2px solid ${active ? colors.blood : colors.cardBorder}`,
  boxShadow: active ? `0 0 40px ${colors.blood}30, inset 0 0 30px ${colors.blood}10` : 'none',
  backdropFilter: 'blur(4px)',
});
