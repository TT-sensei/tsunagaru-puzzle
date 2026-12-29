import type { DotPoint, PuzzleCategory, PuzzleDifficulty, StrokeRange } from '../types';

export interface CategoryMeta {
  id: PuzzleCategory;
  label: string;
  icon: string;
  color: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'animals', label: 'どうぶつ', icon: '🐾', color: '#c97b3a' },
  { id: 'vehicles', label: 'のりもの', icon: '🚂', color: '#3b6db8' },
  { id: 'food', label: 'たべもの', icon: '🍓', color: '#d9536f' },
  { id: 'nature', label: 'しぜん・うちゅう', icon: '🌈', color: '#4c9e64' },
  { id: 'everyday', label: 'せいかつ・おもちゃ', icon: '🎀', color: '#8f5bc2' },
  { id: 'sea_bugs', label: 'うみ・むし', icon: '🦋', color: '#2b91a8' },
];

export const DIFFICULTY_META: Record<
  PuzzleDifficulty,
  { label: string; color: string; bg: string; range: string }
> = {
  easy: { label: 'かんたん', color: '#1f6334', bg: '#daf5e0', range: '〜32てん' },
  medium: { label: 'ふつう', color: '#8a5200', bg: '#fff0c2', range: '33〜46てん' },
  hard: { label: 'むずかしい', color: '#9c2542', bg: '#ffe0e8', range: '47てん〜' },
};

export function difficultyFromCount(count: number): PuzzleDifficulty {
  if (count <= 32) return 'easy';
  if (count <= 46) return 'medium';
  return 'hard';
}

export type Pt = [number, number];

function r1(v: number): number {
  return Math.round(v * 10) / 10;
}

/** Generate points along an elliptical arc from startDeg to endDeg (degrees, 0 = right, 90 = down). */
export function arcPts(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  startDeg: number,
  endDeg: number,
  count: number,
): Pt[] {
  const out: Pt[] = [];
  const steps = Math.max(2, count);
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const a = ((startDeg + (endDeg - startDeg) * t) * Math.PI) / 180;
    out.push([r1(cx + Math.cos(a) * rx), r1(cy + Math.sin(a) * ry)]);
  }
  return out;
}

/** Generate a closed circle or ellipse of `count` evenly spaced points. */
export function circlePts(
  cx: number,
  cy: number,
  rx: number,
  ry = rx,
  count = 6,
  startDeg = -90,
): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < count; i++) {
    const a = ((startDeg + (i / count) * 360) * Math.PI) / 180;
    out.push([r1(cx + Math.cos(a) * rx), r1(cy + Math.sin(a) * ry)]);
  }
  return out;
}

/** Sample points along a quadratic Bezier curve p0 -> p1 -> p2. */
export function quadPts(p0: Pt, p1: Pt, p2: Pt, count: number): Pt[] {
  const out: Pt[] = [];
  const steps = Math.max(2, count);
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    out.push([r1(x), r1(y)]);
  }
  return out;
}

/** Sample points along a cubic Bezier curve p0 -> p1 -> p2 -> p3. */
export function bezierPts(p0: Pt, p1: Pt, p2: Pt, p3: Pt, count: number): Pt[] {
  const out: Pt[] = [];
  const steps = Math.max(2, count);
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const u = 1 - t;
    const x =
      u * u * u * p0[0] +
      3 * u * u * t * p1[0] +
      3 * u * t * t * p2[0] +
      t * t * t * p3[0];
    const y =
      u * u * u * p0[1] +
      3 * u * u * t * p1[1] +
      3 * u * t * t * p2[1] +
      t * t * t * p3[1];
    out.push([r1(x), r1(y)]);
  }
  return out;
}

/** Generate a radial shape (star, flower petals, mane, sun). */
export function radialPts(
  cx: number,
  cy: number,
  count: number,
  radiusFn: (i: number, angle: number) => number,
  startAngle = -Math.PI / 2,
): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < count; i++) {
    const a = startAngle + (i / count) * Math.PI * 2;
    const rad = radiusFn(i, a);
    out.push([r1(cx + Math.cos(a) * rad), r1(cy + Math.sin(a) * rad)]);
  }
  return out;
}

/** Resample a polyline to `targetCount` evenly spaced points. */
export function resamplePoly(pts: Pt[], targetCount: number, closeLoop = false): Pt[] {
  if (pts.length < 2) return pts.map(([x, y]) => [r1(x), r1(y)]);
  const poly: Pt[] = closeLoop ? [...pts, pts[0]] : [...pts];
  const segLens: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < poly.length - 1; i++) {
    const len = Math.hypot(poly[i + 1][0] - poly[i][0], poly[i + 1][1] - poly[i][1]);
    segLens.push(len);
    totalLen += len;
  }
  const sampled: Pt[] = [];
  const step = closeLoop
    ? totalLen / targetCount
    : totalLen / Math.max(1, targetCount - 1);

  for (let k = 0; k < targetCount; k++) {
    const targetDist = Math.min(totalLen, k * step);
    let acc = 0;
    let found: Pt = poly[poly.length - 1];
    for (let i = 0; i < segLens.length; i++) {
      const sl = segLens[i];
      if (acc + sl >= targetDist - 1e-6 || i === segLens.length - 1) {
        const t = sl > 1e-6 ? Math.max(0, Math.min(1, (targetDist - acc) / sl)) : 0;
        const x = poly[i][0] + (poly[i + 1][0] - poly[i][0]) * t;
        const y = poly[i][1] + (poly[i + 1][1] - poly[i][1]) * t;
        found = [r1(x), r1(y)];
        break;
      }
      acc += sl;
    }
    sampled.push(found);
  }
  return sampled;
}

/** Smooth Catmull-Rom subdivision of control points, resampled to exact `targetCount`. */
export function sampleSmoothPts(controlPts: Pt[], targetCount: number, closeLoop = false): Pt[] {
  const n = controlPts.length;
  if (n < 3) return resamplePoly(controlPts, targetCount, closeLoop);

  const dense: Pt[] = [];
  const subSteps = 8;
  const segCount = closeLoop ? n : n - 1;
  for (let i = 0; i < segCount; i++) {
    const p0 = controlPts[closeLoop ? (i - 1 + n) % n : Math.max(0, i - 1)];
    const p1 = controlPts[i];
    const p2 = controlPts[(i + 1) % n];
    const p3 = controlPts[closeLoop ? (i + 2) % n : Math.min(n - 1, i + 2)];
    for (let s = 0; s < subSteps; s++) {
      const t = s / subSteps;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      dense.push([x, y]);
    }
  }
  if (!closeLoop) {
    dense.push(controlPts[n - 1]);
  }
  return resamplePoly(dense, targetCount, closeLoop);
}

/** Generate a crisp straight-segment SVG path `d` string from points. */
export function polyPath(pts: Pt[], closeLoop = true): string {
  if (pts.length === 0) return '';
  const parts = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  return closeLoop ? `${parts.join(' ')} Z` : parts.join(' ');
}

/** Generate a smooth SVG cubic bezier path `d` string through points (Catmull-Rom -> Cubic). */
export function smoothPath(pts: Pt[], closeLoop = true): string {
  const n = pts.length;
  if (n < 3) return polyPath(pts, closeLoop);
  const parts: string[] = [`M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`];
  const segs = closeLoop ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = pts[closeLoop ? (i - 1 + n) % n : Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[closeLoop ? (i + 2) % n : Math.min(n - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    parts.push(
      `C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`,
    );
  }
  if (closeLoop) parts.push('Z');
  return parts.join(' ');
}

/** Soft pastel storybook backdrop circle */
export function bgCircle(color: string, opacity = 0.58): string {
  return `<circle cx="300" cy="300" r="248" fill="${color}" opacity="${opacity}"/>`;
}

/** Cute glossy picture-book eye */
export function cuteEye(cx: number, cy: number, r = 9): string {
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#261d30"/>` +
    `<circle cx="${(cx - r * 0.3).toFixed(1)}" cy="${(cy - r * 0.32).toFixed(1)}" r="${(r * 0.36).toFixed(1)}" fill="#ffffff"/>` +
    `<circle cx="${(cx + r * 0.28).toFixed(1)}" cy="${(cy + r * 0.28).toFixed(1)}" r="${(r * 0.16).toFixed(1)}" fill="#ffffff" opacity="0.75"/>`
  );
}

/** Soft rosy cheeks */
export function blush(cx: number, cy: number, rx = 13, ry = 7.5): string {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ff96b0" opacity="0.55"/>`;
}

/** 5-point decorative star */
export function decoStar(cx: number, cy: number, r: number, fill = '#ffd454'): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.44;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
}

/**
 * Split a puzzle's flat `dots` array into contiguous stroke ranges.
 * Each dot with `newStroke: true` (for index > 0) begins a new stroke where the pen lifts.
 */
export function getStrokes(dots: DotPoint[], defaultCloseLoop: boolean): StrokeRange[] {
  if (dots.length === 0) return [];
  const ranges: StrokeRange[] = [];
  let start = 0;

  for (let i = 1; i < dots.length; i++) {
    if (dots[i].newStroke) {
      const end = i - 1;
      const closeLoop = dots[end].closeStroke ?? (start === 0 ? defaultCloseLoop : false);
      ranges.push({ start, end, closeLoop, partName: dots[start].partName });
      start = i;
    }
  }

  const lastEnd = dots.length - 1;
  const lastClose = dots[lastEnd].closeStroke ?? (start === 0 ? defaultCloseLoop : false);
  ranges.push({ start, end: lastEnd, closeLoop: lastClose, partName: dots[start].partName });
  return ranges;
}

export interface StrokeSpec {
  pts: Pt[];
  /** Number of dots to resample into; when omitted, uses pts directly */
  count?: number;
  /** Apply Catmull-Rom smoothing before resampling (only when count is provided) */
  smooth?: boolean;
  /** Whether this stroke closes back to its first dot */
  closeLoop?: boolean;
  /** Preferred label offset distance in SVG units */
  labelOffset?: number;
  /** Japanese name of this illustration part (shown when starting a new stroke) */
  partName?: string;
}

/** Compute outward-pointing default normals for a stroke's dots. */
function computeBaseNormals(pts: Pt[], closeLoop: boolean, dist: number): DotPoint[] {
  const n = pts.length;
  let area2 = 0;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % n];
    area2 += x1 * y2 - x2 * y1;
  }
  const cw = area2 >= 0;

  let cx = 0;
  let cy = 0;
  for (const [x, y] of pts) {
    cx += x;
    cy += y;
  }
  cx /= n || 1;
  cy /= n || 1;

  return pts.map(([x, y], i) => {
    const prev = pts[closeLoop ? (i - 1 + n) % n : Math.max(0, i - 1)];
    const next = pts[closeLoop ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const tx = next[0] - prev[0];
    const ty = next[1] - prev[1];
    const tlen = Math.hypot(tx, ty);

    let nx: number;
    let ny: number;
    if (tlen > 1e-4 && closeLoop) {
      nx = cw ? ty / tlen : -ty / tlen;
      ny = cw ? -tx / tlen : tx / tlen;
    } else if (tlen > 1e-4) {
      // For open strokes, pick the perpendicular side pointing away from stroke centroid
      const perp1x = ty / tlen;
      const perp1y = -tx / tlen;
      const dotSign = perp1x * (x - cx) + perp1y * (y - cy);
      nx = dotSign >= 0 ? perp1x : -perp1x;
      ny = dotSign >= 0 ? perp1y : -perp1y;
    } else {
      const dx = x - cx;
      const dy = y - cy;
      const dlen = Math.hypot(dx, dy) || 1;
      nx = dx / dlen;
      ny = dy / dlen;
    }

    return {
      x: r1(x),
      y: r1(y),
      lx: Math.round(nx * dist),
      ly: Math.round(ny * dist),
    };
  });
}

function pointToSegmentDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const b = c1 / c2;
  return Math.hypot(px - (ax + b * vx), py - (ay + b * vy));
}

/**
 * Combine multiple strokes (outer outline + inner detail lines) into a single
 * DotPoint[] array with `newStroke`, `closeStroke`, `partName`, and segment-aware
 * collision-free label placement.
 */
export function combineStrokes(strokes: StrokeSpec[]): DotPoint[] {
  const all: DotPoint[] = [];

  for (let sIdx = 0; sIdx < strokes.length; sIdx++) {
    const spec = strokes[sIdx];
    const closeLoop = Boolean(spec.closeLoop);
    const defaultOffset = sIdx === 0 ? 22 : 19;
    const offset = spec.labelOffset ?? defaultOffset;

    let rawPts: Pt[];
    if (typeof spec.count === 'number') {
      rawPts = spec.smooth
        ? sampleSmoothPts(spec.pts, spec.count, closeLoop)
        : resamplePoly(spec.pts, spec.count, closeLoop);
    } else {
      rawPts = spec.pts.map(([x, y]) => [r1(x), r1(y)]);
    }

    if (rawPts.length === 0) continue;

    const strokeDots = computeBaseNormals(rawPts, closeLoop, offset);
    if (sIdx > 0) {
      strokeDots[0] = { ...strokeDots[0], newStroke: true };
    }
    if (spec.partName) {
      strokeDots[0] = { ...strokeDots[0], partName: spec.partName };
    }
    const last = strokeDots.length - 1;
    strokeDots[last] = { ...strokeDots[last], closeStroke: closeLoop };
    all.push(...strokeDots);
  }

  return resolveLabelOverlaps(all);
}

/**
 * Two-pass deterministic label placement solver that avoids dots, stroke segments,
 * other labels, and page borders so every number/letter reads cleanly on screen and print.
 */
function resolveLabelOverlaps(dots: DotPoint[]): DotPoint[] {
  const result = dots.map((d) => ({ ...d }));
  const strokeRanges = getStrokes(result, true);

  // Build all line segments for segment-clearance checks
  const segments: [number, number, number, number][] = [];
  for (const sr of strokeRanges) {
    for (let i = sr.start; i < sr.end; i++) {
      segments.push([result[i].x, result[i].y, result[i + 1].x, result[i + 1].y]);
    }
    if (sr.closeLoop && sr.end - sr.start + 1 >= 3) {
      segments.push([result[sr.end].x, result[sr.end].y, result[sr.start].x, result[sr.start].y]);
    }
  }

  const placed: { x: number; y: number }[] = result.map((d) => ({
    x: d.x + (d.lx ?? 0),
    y: d.y + (d.ly ?? -19),
  }));

  const angleOffsets = [
    0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.8, -1.8, 2.25, -2.25, 2.7, -2.7, Math.PI,
  ];

  // Two passes: pass 0 places sequentially, pass 1 refines against all final neighbors
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < result.length; i++) {
      const d = result[i];
      const baseLx = d.lx ?? 0;
      const baseLy = d.ly ?? -19;
      const baseDist = Math.max(17, Math.min(25, Math.hypot(baseLx, baseLy) || 20));
      const baseAngle = Math.atan2(baseLy, baseLx);

      let bestLx = baseLx;
      let bestLy = baseLy;
      let bestPenalty = Infinity;

      const distOptions = [baseDist, baseDist + 4, Math.max(15, baseDist - 3)];

      for (const dist of distOptions) {
        const distPen = Math.abs(dist - baseDist) * 0.8;
        for (const delta of angleOffsets) {
          const a = baseAngle + delta;
          let lx = Math.round(Math.cos(a) * dist);
          let ly = Math.round(Math.sin(a) * dist);
          const px = d.x + lx;
          const py = d.y + ly;

          // Keep inside safe parchment margin [24, 576]
          let marginPen = 0;
          if (px < 24) {
            marginPen += (24 - px) * 8;
            lx = Math.round(24 - d.x);
          } else if (px > 576) {
            marginPen += (px - 576) * 8;
            lx = Math.round(576 - d.x);
          }
          if (py < 24) {
            marginPen += (24 - py) * 8;
            ly = Math.round(24 - d.y);
          } else if (py > 576) {
            marginPen += (py - 576) * 8;
            ly = Math.round(576 - d.y);
          }

          const fx = d.x + lx;
          const fy = d.y + ly;
          let penalty = Math.abs(delta) * 2.2 + distPen + marginPen;

          // Avoid all dots (including own dot if clamped)
          for (let j = 0; j < result.length; j++) {
            const dd = Math.hypot(fx - result[j].x, fy - result[j].y);
            const minDotClear = j === i ? 14 : 23;
            if (dd < minDotClear) {
              penalty += (minDotClear - dd) * 10;
            }
          }

          // Avoid all stroke segments so labels don't sit on drawn lines
          for (let s = 0; s < segments.length; s++) {
            const [ax, ay, bx, by] = segments[s];
            const sd = pointToSegmentDist(fx, fy, ax, ay, bx, by);
            if (sd < 13) {
              penalty += (13 - sd) * 4.5;
            }
          }

          // Avoid other labels
          const checkLimit = pass === 0 ? i : result.length;
          for (let j = 0; j < checkLimit; j++) {
            if (j === i) continue;
            const dl = Math.hypot(fx - placed[j].x, fy - placed[j].y);
            if (dl < 25) {
              penalty += (25 - dl) * 9;
            }
          }

          if (penalty < bestPenalty) {
            bestPenalty = penalty;
            bestLx = lx;
            bestLy = ly;
            if (penalty < 0.6) break;
          }
        }
        if (bestPenalty < 0.6) break;
      }

      d.lx = bestLx;
      d.ly = bestLy;
      placed[i] = { x: d.x + bestLx, y: d.y + bestLy };
    }
  }

  return result;
}
