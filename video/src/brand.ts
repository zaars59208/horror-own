import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';

const anton = loadAnton('normal', {weights: ['400'], subsets: ['latin']});
const montserrat = loadMontserrat('normal', {weights: ['600', '700', '800'], subsets: ['latin']});
const inter = loadInter('normal', {weights: ['400', '500', '600'], subsets: ['latin']});
const playfair = loadPlayfair('italic', {weights: ['500', '600'], subsets: ['latin']});

export const fonts = {
  /** Tall, condensed impact type for the big lines. */
  display: anton.fontFamily,
  heading: montserrat.fontFamily,
  body: inter.fontFamily,
  /** Elegant italic serif for quotes. */
  quote: playfair.fontFamily,
};

/** Cinematic dark + gold palette. */
export const colors = {
  bg: '#08080B',
  bgWarm: '#1A1009',
  ink: '#F6F1E7',
  muted: '#B3AA9C',
  faint: '#6E685F',
  line: 'rgba(255,255,255,0.10)',
  card: 'rgba(255,255,255,0.045)',
  cardBorder: 'rgba(255,255,255,0.09)',
  gold: '#F5B83D',
  goldLight: '#FFD978',
  goldDeep: '#C98A17',
  orange: '#F07A1A',
  ember: '#E0452B',
  steel: '#8C98A8',
  danger: '#E5484D',
};

/** The signature gold blend used for bars, rings, numbers and highlighted words. */
export const GOLD = `linear-gradient(90deg, ${colors.goldLight}, ${colors.gold} 45%, ${colors.orange})`;
export const GOLD_V = `linear-gradient(180deg, ${colors.goldLight} 0%, ${colors.gold} 50%, ${colors.orange} 100%)`;

/** Gold gradient text (for spans and headings). */
export const goldText: React.CSSProperties = {
  backgroundImage: GOLD_V,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  WebkitTextFillColor: 'transparent',
};

/** Your channel. Change these two lines to rebrand every video. */
export const CHANNEL = 'Rise Daily';
export const TAGLINE = 'Discipline · Mindset · Growth';

/** Name label shown beside the facecam bubble when it first appears. */
export const PRESENTER = {name: 'Zahid Khurshid', title: 'Motivational Speaker', seconds: 6};

export const SAFE = {top: 170, side: 150, bottom: 130, facecamReserve: 430};

export const glow = (color: string, strength = 1) =>
  `0 0 ${24 * strength}px ${color}55, 0 0 ${70 * strength}px ${color}22`;

export const shadow = '0 30px 80px rgba(0, 0, 0, 0.55), 0 2px 8px rgba(0, 0, 0, 0.4)';
