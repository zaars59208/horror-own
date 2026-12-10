import {useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, bloodText} from '../brand';
import {beatAt, rise, slam, useEnter} from '../components/anim';
import {SceneProps} from '../types';
import {Frame} from './Frame';

/** Next episode teaser, then the closing line lands big and red. */
export const OutroScene: React.FC<SceneProps> = (p) => {
  const {data, beats} = p.scene;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const next = p.props.episode.next;
  const card = useEnter(6, 15);
  const titleAt = Math.min(beatAt(beats, 1, 50), Math.max(20, p.scene.durationInFrames - 70));
  const s = slam(frame, titleAt, fps);
  return (
    <Frame {...p} center>
      {next ? (
        <div
          style={{
            ...rise(card, 40),
            background: colors.card,
            border: `1px solid ${colors.cardBorder}`,
            borderRadius: 24,
            padding: '36px 70px',
          }}
        >
          <div style={{fontFamily: fonts.body, fontWeight: 600, fontSize: 26, letterSpacing: 8, textTransform: 'uppercase', color: colors.blood}}>
            {data.nextLabel ?? 'Next episode'} &middot; EP {next.id.slice(-2)}
          </div>
          <div style={{fontFamily: fonts.display, fontSize: 84, textTransform: 'uppercase', letterSpacing: 2, color: colors.ink, marginTop: 10}}>
            {data.nextTitle ?? next.title}
          </div>
        </div>
      ) : null}
      <div
        style={{
          ...s,
          ...bloodText,
          filter: `${s.filter} drop-shadow(0 0 40px ${colors.blood}66)`,
          marginTop: 56,
          fontFamily: fonts.display,
          fontSize: 190,
          lineHeight: 1,
          textTransform: 'uppercase',
          letterSpacing: 4,
        }}
      >
        {data.title}
      </div>
    </Frame>
  );
};
