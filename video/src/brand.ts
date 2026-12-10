import {loadFont as loadOswald} from '@remotion/google-fonts/Oswald';
import {loadFont as loadCinzel} from '@remotion/google-fonts/Cinzel';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadFell} from '@remotion/google-fonts/IMFellEnglish';
import {loadFont as loadElite} from '@remotion/google-fonts/SpecialElite';

// One weight each on purpose: every weight asked for in the scenes resolves to these faces.
const oswald = loadOswald('normal', {weights: ['600'], subsets: ['latin']});
const cinzel = loadCinzel('normal', {weights: ['700'], subsets: ['latin']});
const inter = loadInter('normal', {weights: ['400', '500', '600', '700', '800'], subsets: ['latin']});
const fell = loadFell('italic', {weights: ['400'], subsets: ['latin']});
loadFell('normal', {weights: ['400'], subsets: ['latin']});
const elite = loadElite('normal', {weights: ['400'], subsets: ['latin']});

export const fonts = {
  /** Tall, condensed type for the big lines and scares. */
  display: oswald.fontFamily,
  /** Engraved, old-poster serif for titles and the channel name. */
  title: cinzel.fontFamily,
  heading: inter.fontFamily,
  body: inter.fontFamily,
  /** Old-print italic for things people (or other things) say. */
  quote: fell.fontFamily,
  /** Typewriter, for notes and rules. */
  type: elite.fontFamily,
};

/** Near-black, bone white and blood red. */
export const colors = {
  bg: '#060507',
  bgCold: '#0C0E14',
  ink: '#ECE4D6',
  muted: '#A39A90',
  faint: '#5F5852',
  line: 'rgba(255,255,255,0.09)',
  card: 'rgba(255,255,255,0.035)',
  cardBorder: 'rgba(255,255,255,0.08)',
  blood: '#C1121F',
  bloodLight: '#FF4655',
  bloodDeep: '#5E0B13',
  rust: '#8A1C1C',
  ember: '#7D2E2E',
  fog: '#9FB3C8',
  paper: '#D8CEB9',
  steel: '#7C8794',
  danger: '#E5303F',
};

/** The signature blood blend used for bars, rings, numbers and highlighted words. */
export const BLOOD = `linear-gradient(90deg, ${colors.bloodLight}, ${colors.blood} 50%, ${colors.rust})`;
export const BLOOD_V = `linear-gradient(180deg, #FF6670 0%, ${colors.blood} 58%, #8E101C 100%)`;

/** Blood-red gradient text (for spans and headings). */
export const bloodText: React.CSSProperties = {
  backgroundImage: BLOOD_V,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  WebkitTextFillColor: 'transparent',
};

/** Your channel. Change these two lines to rebrand every video. */
export const CHANNEL = 'Hollow Hours';
export const TAGLINE = 'Stories for after midnight';

/** Name label shown beside the facecam bubble when it first appears. */
export const PRESENTER = {name: 'Zahid Khurshid', title: 'Your storyteller tonight', seconds: 6};

export const SAFE = {top: 170, side: 150, bottom: 130, facecamReserve: 430};

export const glow = (color: string, strength = 1) =>
  `0 0 ${24 * strength}px ${color}55, 0 0 ${70 * strength}px ${color}22`;

export const shadow = '0 30px 80px rgba(0, 0, 0, 0.65), 0 2px 8px rgba(0, 0, 0, 0.5)';
