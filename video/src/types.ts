export type Item = {title: string; text?: string; from?: 'me' | 'them'};

export type SceneType =
  | 'title'
  | 'statement'
  | 'punch'
  | 'quote'
  | 'number'
  | 'contrast'
  | 'bullets'
  | 'grid'
  | 'steps'
  | 'callout'
  | 'note'
  | 'chat'
  | 'outro';

export type SceneData = {
  kicker?: string;
  title?: string;
  subtitle?: string;
  text?: string;
  author?: string;
  role?: string;
  eyebrow?: string;
  big?: string;
  small?: string;
  /** Words (case-insensitive) painted red in a statement. */
  highlight?: string[];
  heading?: string;
  compact?: boolean;
  items?: Item[];
  steps?: Item[];
  value?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label?: string;
  tone?: 'warning' | 'secret' | 'rule';
  nextLabel?: string;
  nextTitle?: string;
};

export type ScenePlan = {
  id: string;
  type: SceneType;
  data: SceneData;
  from: number;
  durationInFrames: number;
  /** Start frame (relative to the scene) of every narration beat. */
  beats: number[];
  /** Frame (relative to the scene) at which each list item appears. */
  reveals: number[];
};

export type MediaRef = {src: string; from: number; until?: number; volume?: number};

export type EpisodeProps = {
  episode: {
    id: string;
    series: string;
    title: string;
    subtitle: string;
    next: {id: string; title: string} | null;
  };
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  introFrames: number;
  /** Frame in the intro where the logo slams in (the boom sound). */
  introHitFrame: number;
  endCardFrom: number;
  /** How long a number scene counts up. */
  countFrames: number;
  voice: MediaRef | null;
  facecam: MediaRef | null;
  music: {src: string; volume: number} | null;
  scenes: ScenePlan[];
  sfx: MediaRef[];
};

export type SceneProps = {scene: ScenePlan; props: EpisodeProps};
