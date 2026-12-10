import {interpolate, useCurrentFrame} from 'remotion';
import {BLOOD, colors, fonts, bloodText} from '../brand';
import {flicker} from '../components/Background';
import {focusIn, rise, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';

/** Episode title: engraved serif that focus-pulls in out of the dark, last word in red. */
export const TitleScene: React.FC<SceneProps> = (p) => {
  const {data} = p.scene;
  const frame = useCurrentFrame();
  const kicker = useEnter(4);
  const title = useEnter(10, 20);
  const sub = useEnter(24);
  const bar = useEnter(20, 22);
  const number = p.props.episode.id.slice(-2);
  const words = (data.title ?? '').split(' ');
  return (
    <Frame {...p}>
      <div
        style={{
          position: 'absolute',
          right: p.props.facecam ? 540 : 120,
          top: 90,
          fontFamily: fonts.display,
          fontSize: 640,
          lineHeight: 1,
          color: 'transparent',
          WebkitTextStroke: `3px ${colors.blood}`,
          opacity: 0.16 * title * flicker(frame),
          transform: `translateY(${interpolate(frame, [0, 300], [30, -30], {extrapolateRight: 'clamp'})}px)`,
        }}
      >
        {number}
      </div>
      {data.kicker ? (
        <div style={{...rise(kicker)}}>
          <span
            style={{
              display: 'inline-block',
              border: `2px solid ${colors.blood}`,
              color: colors.blood,
              fontFamily: fonts.body,
              fontWeight: 600,
              fontSize: 28,
              padding: '8px 26px',
              borderRadius: 6,
              letterSpacing: 8,
              textTransform: 'uppercase',
            }}
          >
            {data.kicker}
          </span>
        </div>
      ) : null}
      <h1
        style={{
          ...focusIn(title, 16, 0.08),
          transformOrigin: 'left center',
          margin: '34px 0 0',
          fontFamily: fonts.title,
          fontWeight: 700,
          fontSize: 132,
          lineHeight: 1.08,
          letterSpacing: 3 + (1 - title) * 24,
          textShadow: `0 0 40px rgba(0,0,0,0.9)`,
          textTransform: 'uppercase',
          color: colors.ink,
          maxWidth: 1350,
        }}
      >
        {words.map((w, i) => (
          <span key={i} style={i === words.length - 1 ? bloodText : undefined}>
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </h1>
      <div style={{height: 8, width: 300 * bar, background: BLOOD, borderRadius: 4, margin: '38px 0 30px', boxShadow: `0 0 20px ${colors.blood}`}} />
      {data.subtitle ? (
        <div style={{...rise(sub), fontFamily: fonts.quote, fontStyle: 'italic', fontSize: 50, color: colors.muted, maxWidth: 1200, lineHeight: 1.3}}>
          {data.subtitle}
        </div>
      ) : null}
    </Frame>
  );
};
