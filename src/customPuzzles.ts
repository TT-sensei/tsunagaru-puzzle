import { loadState, saveState } from './storage';
import {
  bgCircle,
  combineStrokes,
  decoStar,
  difficultyFromCount,
  polyPath,
  smoothPath,
  type StrokeSpec,
} from './puzzles/helpers';
import type { CustomPuzzleRecord, CustomStrokeData, PuzzleDef } from './types';

export const CUSTOM_PUZZLES_STORAGE_KEY = 'tentsunagi_custom_puzzles_v1';
export const MAX_CUSTOM_PUZZLES = 24;

export interface CustomBookTheme {
  id: string;
  label: string;
  inkColor: string;
  accentColor: string;
  spineColor: string;
  fillColors: string[];
  backdropColor: string;
}

export const CUSTOM_BOOK_THEMES: readonly CustomBookTheme[] = [
  {
    id: 'starry',
    label: 'ほしぞら',
    inkColor: '#3558a8',
    accentColor: '#f5b841',
    spineColor: '#3658a6',
    fillColors: ['#b7dcff', '#ffe799', '#d2c6ff', '#a8ebd2'],
    backdropColor: '#e4f0ff',
  },
  {
    id: 'berry',
    label: 'いちご',
    inkColor: '#c23f6a',
    accentColor: '#ff8fb1',
    spineColor: '#c94872',
    fillColors: ['#ffc4d6', '#ffe3a8', '#ffd1e8', '#c6f0d8'],
    backdropColor: '#ffeaf1',
  },
  {
    id: 'forest',
    label: 'もり',
    inkColor: '#2d7a52',
    accentColor: '#7ad48b',
    spineColor: '#2f8257',
    fillColors: ['#b8ecc8', '#ffea9f', '#c7e9f5', '#ffd4b2'],
    backdropColor: '#e6f7ea',
  },
  {
    id: 'sunny',
    label: 'ひまわり',
    inkColor: '#c46b1a',
    accentColor: '#ffc84d',
    spineColor: '#d1771f',
    fillColors: ['#ffe299', '#ffc7a6', '#d8f0b0', '#c7e6ff'],
    backdropColor: '#fff3d6',
  },
  {
    id: 'violet',
    label: 'すみれ',
    inkColor: '#6f48a8',
    accentColor: '#c794ff',
    spineColor: '#744bb0',
    fillColors: ['#dfccff', '#ffcce3', '#c4e6ff', '#ffe8a8'],
    backdropColor: '#f1e8ff',
  },
  {
    id: 'cocoa',
    label: 'どんぐり',
    inkColor: '#7a4b2a',
    accentColor: '#e09a5b',
    spineColor: '#82502c',
    fillColors: ['#f2d2b1', '#ffe8a6', '#c8e8c8', '#f7c8c8'],
    backdropColor: '#f7ece0',
  },
];

export function getCustomBookTheme(themeId: string): CustomBookTheme {
  return CUSTOM_BOOK_THEMES.find((t) => t.id === themeId) ?? CUSTOM_BOOK_THEMES[0];
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function clampCoord(v: number): number {
  if (!Number.isFinite(v)) return 300;
  return round1(Math.max(36, Math.min(564, v)));
}

/**
 * Build a charming storybook SVG illustration from the creator's strokes so
 * completion reveal and Coloring Mode work seamlessly on custom puzzles.
 */
function buildCustomSvgContent(
  strokes: CustomStrokeData[],
  theme: CustomBookTheme,
): string {
  const parts: string[] = [
    bgCircle(theme.backdropColor, 0.62),
    decoStar(96, 102, 13, theme.accentColor),
    decoStar(506, 114, 11, '#ffd454'),
    decoStar(492, 492, 12, theme.accentColor),
    decoStar(108, 486, 9, '#ffd454'),
  ];

  strokes.forEach((stroke, sIdx) => {
    if (stroke.pts.length < 2) return;
    const isClosed = stroke.closeLoop && stroke.pts.length >= 3;
    const d =
      stroke.pts.length >= 4
        ? smoothPath(stroke.pts, isClosed)
        : polyPath(stroke.pts, isClosed);
    if (!d) return;

    if (isClosed) {
      const fillColor = theme.fillColors[sIdx % theme.fillColors.length];
      parts.push(
        `<path d="${d}" fill="${fillColor}" stroke="${theme.inkColor}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
      );
    } else {
      parts.push(
        `<path d="${d}" fill="none" stroke="${theme.inkColor}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`,
      );
    }
  });

  return parts.join('');
}

export function buildPuzzleFromCustomRecord(record: CustomPuzzleRecord): PuzzleDef {
  const theme = getCustomBookTheme(record.themeId);
  const validStrokes = record.strokes.filter((s) => s.pts.length >= 2);
  const specs: StrokeSpec[] = validStrokes.map((s, idx) => ({
    pts: s.pts,
    closeLoop: s.closeLoop && s.pts.length >= 3,
    partName: validStrokes.length > 1 ? `せん ${idx + 1}` : undefined,
  }));

  const dots = combineStrokes(specs);
  const firstClose = validStrokes[0]?.closeLoop && (validStrokes[0]?.pts.length ?? 0) >= 3;

  return {
    id: record.id,
    title: record.title.trim() || 'わたしの点つなぎ',
    subtitle: 'じぶんでつくった オリジナルえほん',
    category: 'custom',
    difficulty: difficultyFromCount(dots.length),
    inkColor: theme.inkColor,
    accentColor: theme.accentColor,
    spineColor: theme.spineColor,
    closeLoop: Boolean(firstClose),
    dots,
    svgContent: buildCustomSvgContent(validStrokes, theme),
    isCustom: true,
    createdAt: record.createdAt,
  };
}

function sanitizeRecord(raw: unknown): CustomPuzzleRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === 'string' && obj.id.startsWith('custom_') ? obj.id : '';
  if (!id) return null;

  const title =
    typeof obj.title === 'string' && obj.title.trim().length > 0
      ? obj.title.trim().slice(0, 24)
      : 'わたしの点つなぎ';
  const themeId = typeof obj.themeId === 'string' ? obj.themeId : CUSTOM_BOOK_THEMES[0].id;
  const createdAt = Number.isFinite(obj.createdAt) ? Number(obj.createdAt) : Date.now();

  if (!Array.isArray(obj.strokes)) return null;
  const strokes: CustomStrokeData[] = [];
  let totalDots = 0;

  for (const s of obj.strokes) {
    if (!s || typeof s !== 'object') continue;
    const sObj = s as Record<string, unknown>;
    if (!Array.isArray(sObj.pts)) continue;
    const pts: [number, number][] = [];
    for (const pt of sObj.pts) {
      if (Array.isArray(pt) && pt.length >= 2 && Number.isFinite(pt[0]) && Number.isFinite(pt[1])) {
        if (totalDots >= 80) break;
        pts.push([clampCoord(Number(pt[0])), clampCoord(Number(pt[1]))]);
        totalDots++;
      }
    }
    if (pts.length >= 2) {
      strokes.push({
        pts,
        closeLoop: Boolean(sObj.closeLoop) && pts.length >= 3,
      });
    }
  }

  if (totalDots < 3 || strokes.length === 0) return null;

  return { id, title, themeId, strokes, createdAt };
}

function sanitizeList(raw: unknown): CustomPuzzleRecord[] {
  if (!Array.isArray(raw)) return [];
  const out: CustomPuzzleRecord[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const clean = sanitizeRecord(item);
    if (clean && !seen.has(clean.id)) {
      seen.add(clean.id);
      out.push(clean);
    }
    if (out.length >= MAX_CUSTOM_PUZZLES) break;
  }
  return out;
}

export function loadCustomRecordsSync(): CustomPuzzleRecord[] {
  try {
    const raw = window.localStorage?.getItem(CUSTOM_PUZZLES_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeList(JSON.parse(raw));
  } catch {
    return [];
  }
}

export async function loadCustomRecordsAsync(): Promise<CustomPuzzleRecord[]> {
  const local = loadCustomRecordsSync();
  try {
    const remote = sanitizeList(
      await loadState<CustomPuzzleRecord[]>(CUSTOM_PUZZLES_STORAGE_KEY, []),
    );
    if (remote.length === 0) return local;
    if (local.length === 0) return remote;
    // Merge keeping newest first, deduplicated by id
    const map = new Map<string, CustomPuzzleRecord>();
    for (const r of [...local, ...remote]) {
      if (!map.has(r.id)) map.set(r.id, r);
    }
    return Array.from(map.values())
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, MAX_CUSTOM_PUZZLES);
  } catch {
    return local;
  }
}

export function saveCustomRecords(records: CustomPuzzleRecord[]): void {
  const trimmed = records.slice(0, MAX_CUSTOM_PUZZLES);
  try {
    window.localStorage?.setItem(CUSTOM_PUZZLES_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore localStorage quota or sandbox SecurityError
  }
  void saveState(CUSTOM_PUZZLES_STORAGE_KEY, trimmed).catch(() => undefined);
}

export function createCustomPuzzleId(): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `custom_${Date.now().toString(36)}_${rand}`;
}
