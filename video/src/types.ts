export type Item = {title: string; text?: string};

export type SceneType =
  | 'title'
  | 'quote'
  | 'statement'
  | 'bullets'
  | 'grid'
  | 'steps'
  | 'callout'
  | 'outro';

export type SceneData = {
  kicker?: string;
  title?: string;
  subtitle?: string;
  label?: string;
  text?: string;
  source?: string;
  eyebrow?: string;
  big?: string;
  small?: string;
  heading?: string;
  compact?: boolean;
  items?: Item[];
  steps?: Item[];
  tone?: 'tip' | 'note' | 'warning';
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

export type Source = {id: string; title: string; url: string};

export type LessonProps = {
  lesson: {
    id: string;
    series: string;
    title: string;
    subtitle: string;
    next: {id: string; title: string} | null;
  };
  sources: Source[];
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  introFrames: number;
  endCardFrom: number;
  voice: MediaRef | null;
  facecam: MediaRef | null;
  music: {src: string; volume: number} | null;
  scenes: ScenePlan[];
  sfx: MediaRef[];
};

export type SceneProps = {scene: ScenePlan; props: LessonProps};
