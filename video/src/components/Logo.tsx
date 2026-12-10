import {Img, staticFile} from 'remotion';
import {ERP_LOGO, LOGO} from '../brand';

export const Logo: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <Img
    src={staticFile(LOGO)}
    style={{width: size, height: size, borderRadius: size * 0.22, display: 'block', ...style}}
  />
);

/** The ERPNext logo, shown as supplied (never recoloured or merged with ours). */
export const ErpLogo: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <Img src={staticFile(ERP_LOGO)} style={{width: size, height: size, display: 'block', ...style}} />
);
