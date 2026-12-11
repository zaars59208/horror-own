import {loadFont as loadOswald} from '@remotion/google-fonts/Oswald';

const oswald = loadOswald('normal', {weights: ['700'], subsets: ['latin']});

export const fonts = {
  /** Tall, heavy type: flat letter bottoms for the blood to run from. */
  caption: oswald.fontFamily,
};

/** Your channel. */
export const CHANNEL = 'Hollow Hours';

/**
 * The witch on the left. ``src`` is in video/public; ``size`` is the image's pixel size;
 * ``eyes`` are the centres of her eyes as fractions of the image (x, y), where the LED glow goes.
 * To use your own picture, replace witch.jpg and update size, eyes and eyeRadius.
 */
export const WITCH = {
  src: 'witch.jpg',
  size: [832, 1216] as const,
  eyes: [
    [0.3225, 0.3205],
    [0.5775, 0.347],
  ] as const,
  eyeRadius: 0.018,
  height: 1080,
  left: -30,
  bottom: 0,
};

/** The bleeding captions: centred in the open sky to the right of the witch's stick. */
export const CAPTION = {
  centerX: 1090,
  centerY: 500,
  maxWidth: 960,
  fontSize: 96,
  /** Fresh blood, and the darker red it turns as it dries. */
  fresh: '#d4000f',
  dry: '#98000c',
};
