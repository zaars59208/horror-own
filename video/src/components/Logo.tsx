import {Img, staticFile} from 'remotion';
import {LOGO} from '../brand';

export const Logo: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <Img
    src={staticFile(LOGO)}
    style={{width: size, height: size, borderRadius: size * 0.22, display: 'block', ...style}}
  />
);
