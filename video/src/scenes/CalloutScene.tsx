import {colors, fonts, shadow} from '../brand';
import {rise, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';

const TONES = {
  tip: {color: colors.green, soft: colors.greenSoft, mark: '✓'},
  note: {color: colors.blue, soft: colors.blueSoft, mark: 'i'},
  warning: {color: colors.amber, soft: colors.amberSoft, mark: '!'},
};

export const CalloutScene: React.FC<SceneProps> = (p) => {
  const {data} = p.scene;
  const tone = TONES[data.tone ?? 'tip'];
  const card = useEnter(4, 15);
  const icon = useEnter(12, 10);
  const text = useEnter(18);
  return (
    <Frame {...p}>
      <div
        style={{
          ...rise(card, 50),
          display: 'flex',
          gap: 56,
          alignItems: 'center',
          background: colors.card,
          borderRadius: 36,
          padding: '70px 80px',
          boxShadow: shadow,
          borderLeft: `14px solid ${tone.color}`,
        }}
      >
        <div
          style={{
            flex: 'none',
            width: 170,
            height: 170,
            borderRadius: '50%',
            background: tone.soft,
            color: tone.color,
            display: 'grid',
            placeItems: 'center',
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: 96,
            transform: `scale(${icon})`,
          }}
        >
          {tone.mark}
        </div>
        <div>
          <div
            style={{
              fontFamily: fonts.body,
              fontWeight: 600,
              fontSize: 30,
              letterSpacing: 5,
              textTransform: 'uppercase',
              color: tone.color,
            }}
          >
            {data.title}
          </div>
          <div style={{...rise(text), marginTop: 18, fontFamily: fonts.heading, fontWeight: 600, fontSize: 52, lineHeight: 1.3, color: colors.ink}}>
            {data.text}
          </div>
        </div>
      </div>
    </Frame>
  );
};
