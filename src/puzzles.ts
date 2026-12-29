import type { PuzzleDef } from './types';
import { ANIMAL_PUZZLES } from './puzzles/animals';
import { ANIMAL_PUZZLES_EXTRA } from './puzzles/animalsExtra';
import { EVERYDAY_PUZZLES } from './puzzles/everyday';
import { EVERYDAY_PUZZLES_EXTRA } from './puzzles/everydayExtra';
import { FOOD_PUZZLES } from './puzzles/food';
import { FOOD_PUZZLES_EXTRA } from './puzzles/foodExtra';
import { NATURE_PUZZLES } from './puzzles/nature';
import { NATURE_PUZZLES_EXTRA } from './puzzles/natureExtra';
import { SEA_BUG_PUZZLES } from './puzzles/seaBugs';
import { SEA_BUG_PUZZLES_EXTRA } from './puzzles/seaBugsExtra';
import { VEHICLE_PUZZLES } from './puzzles/vehicles';
import { VEHICLE_PUZZLES_EXTRA } from './puzzles/vehiclesExtra';

export { CATEGORIES, DIFFICULTY_META } from './puzzles/helpers';

// 90 hand-crafted storybook puzzles across 6 categories (15 per category: outline-only/simple easy + multi-stroke medium/hard)
const ALL_RAW: PuzzleDef[] = [
  ...SEA_BUG_PUZZLES,
  ...SEA_BUG_PUZZLES_EXTRA,
  ...ANIMAL_PUZZLES,
  ...ANIMAL_PUZZLES_EXTRA,
  ...VEHICLE_PUZZLES,
  ...VEHICLE_PUZZLES_EXTRA,
  ...FOOD_PUZZLES,
  ...FOOD_PUZZLES_EXTRA,
  ...NATURE_PUZZLES,
  ...NATURE_PUZZLES_EXTRA,
  ...EVERYDAY_PUZZLES,
  ...EVERYDAY_PUZZLES_EXTRA,
];

const DIFF_ORDER = { easy: 0, medium: 1, hard: 2 } as const;

export const PUZZLES: PuzzleDef[] = [...ALL_RAW].sort((a, b) => {
  if (a.id === 'whale') return -1;
  if (b.id === 'whale') return 1;
  const diffCmp = DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty];
  if (diffCmp !== 0) return diffCmp;
  return a.dots.length - b.dots.length;
});
