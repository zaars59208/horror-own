import {AbsoluteFill} from 'remotion';
import {COMPANY, PRODUCT, colors, fonts} from '../brand';
import {ErpLogo, Logo} from './Logo';
import {rise} from './anim';

/**
 * Half WebPenter (green, left) / half ERPNext (blue, right), split on a diagonal.
 * `open` 0→1 slides the halves in; `content` 0→1 brings in the logos and names.
 */
export const SplitPanels: React.FC<{open: number; content: number; logoSize?: number; children?: React.ReactNode}> = ({
  open,
  content,
  logoSize = 190,
  children,
}) => {
  const slant = 120; // px the divider leans
  const leftEdge = 50 * open; // % covered by each half while opening
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 30% 45%, ${colors.green} 0%, ${colors.greenDeep} 65%, ${colors.greenDark} 100%)`,
          clipPath: `polygon(0 0, calc(${leftEdge}% + ${slant}px) 0, calc(${leftEdge}% - ${slant}px) 100%, 0 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 70% 45%, ${colors.blue} 0%, ${colors.blueDeep} 65%, ${colors.blueDark} 100%)`,
          clipPath: `polygon(calc(${100 - leftEdge}% + ${slant}px) 0, 100% 0, 100% 100%, calc(${100 - leftEdge}% - ${slant}px) 100%)`,
        }}
      />
      {/* thin white seam on the diagonal */}
      <AbsoluteFill
        style={{
          opacity: content,
          background: 'white',
          clipPath: `polygon(calc(50% + ${slant + 3}px) 0, calc(50% + ${slant - 3}px) 0, calc(50% - ${slant + 3}px) 100%, calc(50% - ${slant - 3}px) 100%)`,
        }}
      />
      <Half side="left" content={content}>
        <Logo size={logoSize} style={{border: '5px solid rgba(255,255,255,0.9)'}} />
        <Name text={COMPANY} />
      </Half>
      <Half side="right" content={content}>
        <div style={{background: 'white', borderRadius: logoSize * 0.26, padding: 5}}>
          <ErpLogo size={logoSize} />
        </div>
        <Name text={PRODUCT} />
      </Half>
      {children}
    </AbsoluteFill>
  );
};

const Half: React.FC<{side: 'left' | 'right'; content: number; children: React.ReactNode}> = ({side, content, children}) => (
  <div
    style={{
      position: 'absolute',
      top: 0,
      bottom: 0,
      [side]: 0,
      width: '50%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 30,
      paddingBottom: 120,
      transform: `translateX(${(1 - content) * (side === 'left' ? -80 : 80)}px) scale(${0.85 + 0.15 * content})`,
      opacity: content,
      filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.25))',
    }}
  >
    {children}
  </div>
);

const Name: React.FC<{text: string}> = ({text}) => (
  <div style={{...rise(1), fontFamily: fonts.heading, fontWeight: 800, fontSize: 76, color: 'white', letterSpacing: 1}}>
    {text}
  </div>
);
