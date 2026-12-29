export type NumberingMode = 'numbers' | 'abc' | 'hiragana';
export type ModePreference = NumberingMode | 'random';
export type ScreenName = 'title' | 'bookshelf' | 'playing' | 'create';

export type PuzzleCategory =
  | 'animals'
  | 'vehicles'
  | 'food'
  | 'nature'
  | 'everyday'
  | 'sea_bugs'
  | 'custom';

export type PuzzleDifficulty = 'easy' | 'medium' | 'hard';

export interface DotPoint {
  x: number;
  y: number;
  /** Label offset in SVG viewBox units (0..600) relative to (x, y) */
  lx?: number;
  ly?: number;
  /**
   * If true, pen lifts before this dot and starts a new stroke
   * (no line is drawn from dot[i-1] to dot[i]).
   */
  newStroke?: boolean;
  /**
   * Optional on the last dot of a stroke: if true, closes that stroke back
   * to its own starting dot.
   */
  closeStroke?: boolean;
  /**
   * Optional Japanese name of the illustration part started by this stroke
   * (e.g., 'しっぽ', 'まど', 'はね') for friendly HUD guidance.
   */
  partName?: string;
}

export interface StrokeRange {
  start: number;
  end: number;
  closeLoop: boolean;
  partName?: string;
}

export interface PuzzleDef {
  id: string;
  title: string;
  subtitle: string;
  category: PuzzleCategory;
  difficulty: PuzzleDifficulty;
  inkColor: string;
  accentColor: string;
  spineColor: string;
  closeLoop: boolean;
  dots: DotPoint[];
  /** Full-color storybook SVG inner markup (within 0 0 600 600 viewBox) */
  svgContent: string;
  /** True for user-created dot-to-dot puzzles */
  isCustom?: boolean;
  /** Creation timestamp (ms) for custom puzzles */
  createdAt?: number;
}

export interface CustomStrokeData {
  pts: [number, number][];
  closeLoop: boolean;
}

export interface CustomPuzzleRecord {
  id: string;
  title: string;
  themeId: string;
  strokes: CustomStrokeData[];
  createdAt: number;
}

export type FxMarkStyle = 'star' | 'heart' | 'flower' | 'sparkle' | 'random';
export type FxColorTheme = 'rainbow' | 'pastel' | 'gold' | 'theme';

export interface SaveData {
  schemaVersion: number;
  completedIds: string[];
  modePreference: ModePreference;
  lastPuzzleId: string;
  fxMark?: FxMarkStyle;
  fxColorTheme?: FxColorTheme;
}

export interface GameStateSnapshot {
  screen: ScreenName;
  score: number;
  completedCount: number;
  totalPuzzles: number;
  customPuzzleCount: number;
  puzzleId: string;
  puzzleTitle: string;
  puzzleCategory: PuzzleCategory;
  puzzleDifficulty: PuzzleDifficulty;
  connectedIndex: number;
  totalDots: number;
  strokeCount: number;
  currentStroke: number;
  isComplete: boolean;
  numberingMode: NumberingMode;
  modePreference: ModePreference;
  fxMark: FxMarkStyle;
  fxColorTheme: FxColorTheme;
  muted: boolean;
  coloringMode: boolean;
  coloredCount: number;
  selectedColor: string;
  filterCategory: PuzzleCategory | 'all';
  filterDifficulty: PuzzleDifficulty | 'all';
  createDotCount: number;
  createStrokeCount: number;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startPuzzle(puzzleId: string): void;
  openBookshelf(opts?: { category?: PuzzleCategory | 'all'; difficulty?: PuzzleDifficulty | 'all' }): void;
  openCreateMode(): void;
  connectNext(): boolean;
  setMode(mode: ModePreference): void;
  setFxStyle(mark?: FxMarkStyle, colorTheme?: FxColorTheme): void;
  triggerHint(): void;
  enterColoringMode(): boolean;
  exitColoringMode(): void;
  paintRegion(regionIndex: number, color?: string): boolean;
  toggleMute(): boolean;
  setMuted(muted: boolean): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
