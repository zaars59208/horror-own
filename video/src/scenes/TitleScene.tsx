import {interpolate, useCurrentFrame} from 'remotion';
import {colors, fonts} from '../brand';
import {rise, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';

export const TitleScene: React.FC<SceneProps> = (p) => {
  const {data} = p.scene;
  const frame = useCurrentFrame();
  const kicker = useEnter(4);
  const title = useEnter(10, 16);
  const sub = useEnter(20);
  const bar = useEnter(24, 22);
  const number = p.props.lesson.id.slice(-2);
  return (
    <Frame {...p}>
      <div
        style={{
          position: 'absolute',
          right: p.props.facecam ? 560 : 150,
          top: 140,
          fontFamily: fonts.heading,
          fontWeight: 800,
          fontSize: 520,
          lineHeight: 1,
          color: colors.green,
          opacity: 0.08 * title,
          transform: `translateY(${interpolate(frame, [0, 300], [20, -20], {extrapolateRight: 'clamp'})}px)`,
        }}
      >
        {number}
      </div>
      {data.kicker ? (
        <div style={{...rise(kicker)}}>
          <span
            style={{
              display: 'inline-block',
              background: colors.greenSoft,
              color: colors.greenDeep,
              fontFamily: fonts.body,
              fontWeight: 600,
              fontSize: 28,
              padding: '10px 24px',
              borderRadius: 999,
              letterSpacing: 2,
              textTransform: 'uppercase',
            }}
          >
            {data.kicker}
          </span>
        </div>
      ) : null}
      <h1
        style={{
          ...rise(title, 60),
          margin: '30px 0 0',
          fontFamily: fonts.heading,
          fontWeight: 800,
          fontSize: 124,
          lineHeight: 1.04,
          color: colors.ink,
          maxWidth: 1300,
        }}
      >
        {data.title}
      </h1>
      <div style={{height: 12, width: 260 * bar, background: colors.green, borderRadius: 6, margin: '36px 0 30px'}} />
      {data.subtitle ? (
        <div style={{...rise(sub), fontFamily: fonts.body, fontSize: 44, color: colors.muted, maxWidth: 1200}}>
          {data.subtitle}
        </div>
      ) : null}
    </Frame>
  );
};
