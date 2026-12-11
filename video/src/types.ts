export type MediaRef = {src: string; from: number; volume?: number};

/** One word of a caption: it starts bleeding onto the screen on frame ``from``. */
export type CaptionWord = {text: string; from: number};

/** 5 to 7 words on screen together, from frame ``from`` until frame ``to``. */
export type Caption = {from: number; to: number; words: CaptionWord[]};

/** A lightning strike on frame ``from``. ``x`` is where the bolt comes down (0..1 of the width). */
export type Flash = {from: number; strength: number; seed: number; x: number; bolt: boolean};

export type EpisodeProps = {
  episode: {id: string; series: string; title: string};
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  voice: MediaRef | null;
  /** A seamless rain loop, played under the whole video. */
  rain: {src: string; volume: number} | null;
  captions: Caption[];
  flashes: Flash[];
  /** One thunder clap per flash. */
  sfx: MediaRef[];
};
