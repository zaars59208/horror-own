import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

const poppins = loadPoppins('normal', {weights: ['500', '600', '700', '800'], subsets: ['latin']});
const inter = loadInter('normal', {weights: ['400', '500', '600'], subsets: ['latin']});

export const fonts = {
  heading: poppins.fontFamily,
  body: inter.fontFamily,
};

/** Dual palette: WebPenter green (#3DB44C) + ERPNext blue (#0089FF). */
export const colors = {
  green: '#3DB44C',
  greenDeep: '#23853A',
  greenDark: '#0F3D1F',
  greenSoft: '#E6F5E8',
  ink: '#10201A',
  muted: '#5B6B62',
  faint: '#9AA8A0',
  line: '#E1E9E3',
  bg: '#F4F7F5',
  card: '#FFFFFF',
  amber: '#F2A33A',
  amberSoft: '#FDF1E0',
  blue: '#0089FF',
  blueDeep: '#0066CC',
  blueDark: '#06305E',
  blueSoft: '#E3F1FF',
};

export const LOGO = 'brand/wp-logo.webp';
export const COMPANY = 'WebPenter';
export const ERP_LOGO = 'brand/erpnext-logo.png';
export const PRODUCT = 'ERPNext';

/** The signature green-to-blue blend used for bars, rings and dividers. */
export const DUAL = `linear-gradient(90deg, #3DB44C, #0089FF)`;

/** Name label shown beside the facecam bubble when it first appears. */
export const PRESENTER = {name: 'Zahid Khurshid', title: 'ERPNext Expert', seconds: 6};

export const SAFE = {top: 170, side: 150, bottom: 130, facecamReserve: 430};

export const shadow = '0 18px 50px rgba(16, 32, 26, 0.10), 0 2px 6px rgba(16, 32, 26, 0.06)';
