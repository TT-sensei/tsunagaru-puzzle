import {
  CUSTOM_BOOK_THEMES,
  getCustomBookTheme,
  type CustomBookTheme,
} from './customPuzzles';
import { getDotLabel } from './numbering';
import type { CustomStrokeData, NumberingMode } from './types';

export type CreateToolMode = 'tap' | 'draw';

export const MAX_CREATE_DOTS = 60;
export const MIN_CREATE_DOTS = 3;

export interface CreateEditorCallbacks {
  onFirstInteraction: () => void;
  onDotAdded: (totalDots: number) => void;
  onStrokeComplete: (strokeCount: number) => void;
  onStateChange: () => void;
  onFeedback: (message: string) => void;
}

interface EditorSparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function clampBoard(v: number): number {
  return round1(Math.max(44, Math.min(556, v)));
}

function cloneStrokes(strokes: CustomStrokeData[]): CustomStrokeData[] {
  return strokes.map((s) => ({
    pts: s.pts.map(([x, y]) => [x, y] as [number, number]),
    closeLoop: s.closeLoop,
  }));
}

function pointToSegDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

/** Ramer-Douglas-Peucker simplification to preserve corners from freehand strokes */
function rdpSimplify(pts: [number, number][], epsilon: number): [number, number][] {
  if (pts.length <= 2) return pts;
  let maxDist = 0;
  let maxIdx = 0;
  const first = pts[0];
  const last = pts[pts.length - 1];
  for (let i = 1; i < pts.length - 1; i++) {
    const d = pointToSegDist(pts[i][0], pts[i][1], first[0], first[1], last[0], last[1]);
    if (d > maxDist) {
      maxDist = d;
      maxIdx = i;
    }
  }
  if (maxDist > epsilon) {
    const left = rdpSimplify(pts.slice(0, maxIdx + 1), epsilon);
    const right = rdpSimplify(pts.slice(maxIdx), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [first, last];
}

/** Convert a dense freehand trail into clean, well-spaced dot-to-dot points */
function convertFreehandToDots(
  rawPts: [number, number][],
  remainingBudget: number,
): { pts: [number, number][]; closeLoop: boolean } | null {
  if (rawPts.length < 2 || remainingBudget < 2) return null;

  let totalLen = 0;
  for (let i = 1; i < rawPts.length; i++) {
    totalLen += Math.hypot(
      rawPts[i][0] - rawPts[i - 1][0],
      rawPts[i][1] - rawPts[i - 1][1],
    );
  }
  if (totalLen < 28) return null;

  const start = rawPts[0];
  const end = rawPts[rawPts.length - 1];
  const endDist = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const closeLoop = totalLen >= 115 && endDist <= 46;

  // Trim the final tail if closing the loop so start and end don't overlap
  const working = closeLoop ? rawPts.slice(0, Math.max(3, rawPts.length - 2)) : rawPts;

  // First simplify gently to remove jitter while preserving corners
  const simplified = rdpSimplify(working, 7.5);

  // Subdivide any long straight segments so dots stay evenly spaced
  const maxSegLen = Math.max(44, Math.min(72, totalLen / Math.max(4, Math.min(18, remainingBudget))));
  const spaced: [number, number][] = [simplified[0]];

  for (let i = 1; i < simplified.length; i++) {
    const prev = spaced[spaced.length - 1];
    const curr = simplified[i];
    const dist = Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
    if (dist < 22 && i < simplified.length - 1) {
      continue;
    }
    if (dist > maxSegLen) {
      const steps = Math.ceil(dist / maxSegLen);
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        spaced.push([
          clampBoard(prev[0] + (curr[0] - prev[0]) * t),
          clampBoard(prev[1] + (curr[1] - prev[1]) * t),
        ]);
      }
    } else {
      spaced.push([clampBoard(curr[0]), clampBoard(curr[1])]);
    }
  }

  // If closing loop and last point is too close to first point, drop last point
  if (closeLoop && spaced.length > 3) {
    const last = spaced[spaced.length - 1];
    if (Math.hypot(last[0] - spaced[0][0], last[1] - spaced[0][1]) < 26) {
      spaced.pop();
    }
  }

  // Enforce remaining dot budget by uniform thinning if needed
  let finalPts = spaced;
  if (finalPts.length > remainingBudget) {
    const thinned: [number, number][] = [];
    for (let i = 0; i < remainingBudget; i++) {
      const idx = Math.min(
        finalPts.length - 1,
        Math.round((i * (finalPts.length - 1)) / Math.max(1, remainingBudget - 1)),
      );
      thinned.push(finalPts[idx]);
    }
    finalPts = thinned;
  }

  if (finalPts.length < 2) return null;
  return {
    pts: finalPts,
    closeLoop: closeLoop && finalPts.length >= 3,
  };
}

export class CreateEditorController {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: CreateEditorCallbacks;

  private tool: CreateToolMode = 'tap';
  private theme: CustomBookTheme = CUSTOM_BOOK_THEMES[0];
  private mode: NumberingMode = 'numbers';

  // Completed strokes + current active stroke being built
  private strokes: CustomStrokeData[] = [{ pts: [], closeLoop: false }];
  private undoStack: CustomStrokeData[][] = [];

  // Freehand drawing state
  private isDrawingFreehand = false;
  private activePointerId: number | null = null;
  private freehandTrail: [number, number][] = [];

  // Hover preview state (desktop mouse)
  private hoverPos: [number, number] | null = null;

  // Animation state
  private time = 0;
  private sparkles: EditorSparkle[] = [];
  private cssSize = 560;
  private scale = 1;

  constructor(canvas: HTMLCanvasElement, callbacks: CreateEditorCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for create editor canvas');
    }
    this.ctx = ctx;
    this.callbacks = callbacks;

    this.bindEvents();
    this.resize();
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', (e) => this.handlePointerDown(e));
    this.canvas.addEventListener('pointermove', (e) => this.handlePointerMove(e));
    this.canvas.addEventListener('pointerup', (e) => this.handlePointerUp(e));
    this.canvas.addEventListener('pointercancel', (e) => this.handlePointerUp(e));
    this.canvas.addEventListener('pointerleave', () => {
      this.hoverPos = null;
    });
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const size = Math.max(240, Math.min(rect.width || 560, rect.height || 560));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.cssSize = size;
    this.scale = size / 600;
    const targetW = Math.round(size * dpr);
    const targetH = Math.round(size * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setTool(tool: CreateToolMode): void {
    this.tool = tool;
    this.isDrawingFreehand = false;
    this.freehandTrail = [];
    this.callbacks.onStateChange();
  }

  getTool(): CreateToolMode {
    return this.tool;
  }

  setTheme(themeId: string): void {
    this.theme = getCustomBookTheme(themeId);
    this.callbacks.onStateChange();
  }

  getThemeId(): string {
    return this.theme.id;
  }

  setNumberingMode(mode: NumberingMode): void {
    this.mode = mode;
  }

  getTotalDotCount(): number {
    let total = 0;
    for (const s of this.strokes) {
      total += s.pts.length;
    }
    return total;
  }

  /** Number of strokes that have at least 1 dot */
  getActiveStrokeCount(): number {
    return this.strokes.filter((s) => s.pts.length > 0).length;
  }

  /** Number of valid playable strokes (>= 2 dots) */
  getValidStrokes(): CustomStrokeData[] {
    return this.strokes
      .filter((s) => s.pts.length >= 2)
      .map((s) => ({
        pts: s.pts.map(([x, y]) => [x, y] as [number, number]),
        closeLoop: s.closeLoop && s.pts.length >= 3,
      }));
  }

  getPlayableDotCount(): number {
    return this.getValidStrokes().reduce((sum, s) => sum + s.pts.length, 0);
  }

  canSave(): boolean {
    const valid = this.getValidStrokes();
    const playableDots = valid.reduce((sum, s) => sum + s.pts.length, 0);
    return valid.length > 0 && playableDots >= MIN_CREATE_DOTS;
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canStartNextStroke(): boolean {
    const current = this.getCurrentStroke();
    return current.pts.length >= 2 && this.getTotalDotCount() < MAX_CREATE_DOTS;
  }

  canToggleCloseLoop(): boolean {
    const target = this.getTargetStrokeForCloseToggle();
    return Boolean(target && target.pts.length >= 3);
  }

  isTargetStrokeClosed(): boolean {
    const target = this.getTargetStrokeForCloseToggle();
    return Boolean(target && target.closeLoop);
  }

  private getCurrentStroke(): CustomStrokeData {
    if (this.strokes.length === 0) {
      this.strokes.push({ pts: [], closeLoop: false });
    }
    return this.strokes[this.strokes.length - 1];
  }

  private getTargetStrokeForCloseToggle(): CustomStrokeData | null {
    const current = this.getCurrentStroke();
    if (current.pts.length >= 3) return current;
    if (current.pts.length === 0 && this.strokes.length >= 2) {
      const prev = this.strokes[this.strokes.length - 2];
      if (prev.pts.length >= 3) return prev;
    }
    return null;
  }

  private pushUndo(): void {
    this.undoStack.push(cloneStrokes(this.strokes));
    if (this.undoStack.length > 80) {
      this.undoStack.shift();
    }
  }

  undo(): boolean {
    if (this.undoStack.length === 0) return false;
    this.strokes = this.undoStack.pop()!;
    if (this.strokes.length === 0) {
      this.strokes = [{ pts: [], closeLoop: false }];
    }
    this.isDrawingFreehand = false;
    this.freehandTrail = [];
    this.callbacks.onStateChange();
    return true;
  }

  clear(): void {
    if (this.getTotalDotCount() === 0) return;
    this.pushUndo();
    this.strokes = [{ pts: [], closeLoop: false }];
    this.isDrawingFreehand = false;
    this.freehandTrail = [];
    this.sparkles = [];
    this.callbacks.onStateChange();
  }

  resetFresh(): void {
    this.strokes = [{ pts: [], closeLoop: false }];
    this.undoStack = [];
    this.isDrawingFreehand = false;
    this.freehandTrail = [];
    this.sparkles = [];
    this.hoverPos = null;
    this.callbacks.onStateChange();
  }

  nextStroke(): boolean {
    const current = this.getCurrentStroke();
    if (current.pts.length < 2) {
      this.callbacks.onFeedback('いまの線に 2てん いじょう打ってから「つぎの線へ」をおしてね');
      return false;
    }
    this.pushUndo();
    this.strokes.push({ pts: [], closeLoop: false });
    this.callbacks.onStrokeComplete(this.getActiveStrokeCount());
    this.callbacks.onStateChange();
    this.callbacks.onFeedback(`✨ あたらしい線（せん ${this.strokes.length}）を はじめるよ！`);
    return true;
  }

  toggleCloseLoop(): boolean {
    const target = this.getTargetStrokeForCloseToggle();
    if (!target || target.pts.length < 3) {
      this.callbacks.onFeedback('3てん いじょうある線なら わっかに とじられるよ');
      return false;
    }
    this.pushUndo();
    target.closeLoop = !target.closeLoop;
    // If the user just closed the active stroke, start a fresh stroke automatically
    if (target === this.getCurrentStroke() && target.closeLoop) {
      this.strokes.push({ pts: [], closeLoop: false });
    }
    this.callbacks.onStateChange();
    this.callbacks.onFeedback(
      target.closeLoop ? '⭕ せんを ぐるっと とじたよ！' : '➰ せんの とじを ひらいたよ',
    );
    return true;
  }

  private clientToBoard(clientX: number, clientY: number): [number, number] {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / (rect.width || 1)) * 600;
    const y = ((clientY - rect.top) / (rect.height || 1)) * 600;
    return [clampBoard(x), clampBoard(y)];
  }

  private spawnSparkles(x: number, y: number, count = 7): void {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 28 + Math.random() * 64;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.25,
        size: 3.5 + Math.random() * 3.5,
        color: i % 2 === 0 ? '#ffd859' : this.theme.accentColor,
      });
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    this.callbacks.onFirstInteraction();

    const pos = this.clientToBoard(e.clientX, e.clientY);

    if (this.tool === 'draw') {
      if (this.getTotalDotCount() >= MAX_CREATE_DOTS) {
        this.callbacks.onFeedback(`てんは ぜんぶで ${MAX_CREATE_DOTS}てん までだよ！`);
        return;
      }
      this.isDrawingFreehand = true;
      this.activePointerId = e.pointerId;
      this.freehandTrail = [pos];
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failures
      }
      return;
    }

    // Tap-to-place dot mode
    this.placeDotAt(pos[0], pos[1]);
  }

  private handlePointerMove(e: PointerEvent): void {
    const pos = this.clientToBoard(e.clientX, e.clientY);
    if (e.pointerType === 'mouse') {
      this.hoverPos = pos;
    }

    if (!this.isDrawingFreehand || e.pointerId !== this.activePointerId) return;
    e.preventDefault();

    const last = this.freehandTrail[this.freehandTrail.length - 1];
    if (!last || Math.hypot(pos[0] - last[0], pos[1] - last[1]) >= 6) {
      this.freehandTrail.push(pos);
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.isDrawingFreehand || e.pointerId !== this.activePointerId) return;
    e.preventDefault();
    this.isDrawingFreehand = false;
    this.activePointerId = null;

    const trail = this.freehandTrail;
    this.freehandTrail = [];

    const remaining = MAX_CREATE_DOTS - this.getTotalDotCount();
    const converted = convertFreehandToDots(trail, remaining);
    if (!converted) {
      this.callbacks.onFeedback('もう少し ながく なぞって線をかいてみてね');
      return;
    }

    this.pushUndo();
    const current = this.getCurrentStroke();
    if (current.pts.length === 0) {
      current.pts = converted.pts;
      current.closeLoop = converted.closeLoop;
    } else if (current.pts.length === 1) {
      // Replace stray single dot with drawn stroke
      current.pts = converted.pts;
      current.closeLoop = converted.closeLoop;
    } else {
      this.strokes.push({
        pts: converted.pts,
        closeLoop: converted.closeLoop,
      });
    }
    // Prepare next empty stroke automatically so the next drag starts a separate stroke
    this.strokes.push({ pts: [], closeLoop: false });

    const lastPt = converted.pts[converted.pts.length - 1];
    this.spawnSparkles(lastPt[0], lastPt[1], 10);
    this.callbacks.onStrokeComplete(this.getActiveStrokeCount());
    this.callbacks.onStateChange();
    this.callbacks.onFeedback(
      converted.closeLoop
        ? `✨ ${converted.pts.length}てんの わっかの線が できたよ！`
        : `✨ ${converted.pts.length}てんの 線が できたよ！ つぎの線もかいてみよう`,
    );
  }

  /** Programmatic or pointer tap dot placement */
  placeDotAt(x: number, y: number): boolean {
    const cx = clampBoard(x);
    const cy = clampBoard(y);
    const current = this.getCurrentStroke();

    // Check if tapping near the start dot of the current stroke to close the loop
    if (current.pts.length >= 3) {
      const first = current.pts[0];
      if (Math.hypot(cx - first[0], cy - first[1]) <= 26) {
        this.pushUndo();
        current.closeLoop = true;
        this.strokes.push({ pts: [], closeLoop: false });
        this.spawnSparkles(first[0], first[1], 12);
        this.callbacks.onStrokeComplete(this.getActiveStrokeCount());
        this.callbacks.onStateChange();
        this.callbacks.onFeedback('⭕ スタートの点につながって わっかができたよ！ つぎの線をかいてね');
        return true;
      }
    }

    if (this.getTotalDotCount() >= MAX_CREATE_DOTS) {
      this.callbacks.onFeedback(`てんは ぜんぶで ${MAX_CREATE_DOTS}てん までだよ！`);
      return false;
    }

    // Prevent accidental double-tap right on top of previous dot
    if (current.pts.length > 0) {
      const prev = current.pts[current.pts.length - 1];
      if (Math.hypot(cx - prev[0], cy - prev[1]) < 15) {
        return false;
      }
    }

    this.pushUndo();
    current.pts.push([cx, cy]);
    this.spawnSparkles(cx, cy, 7);
    this.callbacks.onDotAdded(this.getTotalDotCount());
    this.callbacks.onStateChange();
    return true;
  }

  update(dt: number): void {
    this.time += dt;
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const sp = this.sparkles[i];
      sp.life += dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      if (sp.life >= sp.maxLife) {
        this.sparkles.splice(i, 1);
      }
    }
  }

  render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.cssSize, this.cssSize);
    ctx.save();
    ctx.scale(this.scale, this.scale);

    // 1. Subtle parchment guide grid dots
    ctx.fillStyle = 'rgba(156, 122, 78, 0.22)';
    for (let gx = 60; gx <= 540; gx += 60) {
      for (let gy = 60; gy <= 540; gy += 60) {
        ctx.beginPath();
        ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Empty canvas welcoming guide
    if (this.getTotalDotCount() === 0 && !this.isDrawingFreehand) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(114, 88, 60, 0.56)';
      ctx.font = "700 22px 'Varela Round', 'Hiragino Maru Gothic ProN', sans-serif";
      ctx.fillText(
        this.tool === 'tap'
          ? '✨ キャンバスをタップして 点をうとう'
          : '✏️ ゆびやマウスで なぞって描こう',
        300,
        282,
      );
      ctx.fillStyle = 'rgba(130, 102, 72, 0.48)';
      ctx.font = "600 15px 'Varela Round', 'Hiragino Maru Gothic ProN', sans-serif";
      ctx.fillText(
        this.tool === 'tap'
          ? '3てん いじょう打つと 点つなぎパズルができるよ！'
          : '描きおわると じどうで 点つなぎになるよ！',
        300,
        318,
      );
      ctx.restore();
    }

    // 3. Draw strokes (subtle pastel fill preview for closed strokes + ink lines)
    let globalDotIdx = 0;
    const activeStrokeIdx = this.strokes.length - 1;

    this.strokes.forEach((stroke, sIdx) => {
      const pts = stroke.pts;
      if (pts.length === 0) return;
      const isActive = sIdx === activeStrokeIdx;

      // Soft pastel fill preview for closed loops
      if (stroke.closeLoop && pts.length >= 3) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i][0], pts[i][1]);
        }
        ctx.closePath();
        ctx.fillStyle = this.theme.fillColors[sIdx % this.theme.fillColors.length];
        ctx.globalAlpha = 0.28;
        ctx.fill();
        ctx.restore();
      }

      // Connecting ink lines
      if (pts.length >= 2) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i][0], pts[i][1]);
        }
        if (stroke.closeLoop && pts.length >= 3) {
          ctx.closePath();
        }
        ctx.strokeStyle = this.theme.inkColor;
        ctx.lineWidth = isActive ? 5.2 : 4.4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = isActive ? 0.88 : 0.62;
        ctx.stroke();
        ctx.restore();
      }

      // Hover preview line in Tap mode
      if (isActive && this.tool === 'tap' && this.hoverPos && pts.length > 0) {
        const last = pts[pts.length - 1];
        const nearFirst =
          pts.length >= 3 &&
          Math.hypot(this.hoverPos[0] - pts[0][0], this.hoverPos[1] - pts[0][1]) <= 26;
        const targetX = nearFirst ? pts[0][0] : this.hoverPos[0];
        const targetY = nearFirst ? pts[0][1] : this.hoverPos[1];

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(last[0], last[1]);
        ctx.lineTo(targetX, targetY);
        ctx.setLineDash([7, 7]);
        ctx.strokeStyle = nearFirst ? '#e89b1c' : this.theme.inkColor;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.55;
        ctx.stroke();

        if (nearFirst) {
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(pts[0][0], pts[0][1], 21 + Math.sin(this.time * 6) * 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = '#f5b841';
          ctx.lineWidth = 3.2;
          ctx.globalAlpha = 0.85;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw dots & numbers
      for (let i = 0; i < pts.length; i++) {
        const [x, y] = pts[i];
        const isStrokeStart = i === 0;
        const isLastPlaced = isActive && i === pts.length - 1;
        const label = getDotLabel(globalDotIdx, this.mode);

        // Glow ring on newest dot or stroke start
        if (isLastPlaced) {
          const pulse = 13 + Math.sin(this.time * 5.2) * 2.4;
          ctx.save();
          ctx.beginPath();
          ctx.arc(x, y, pulse, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(245, 184, 65, 0.28)';
          ctx.fill();
          ctx.restore();
        }

        // Dot circle
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, isStrokeStart ? 9.5 : 7.2, 0, Math.PI * 2);
        ctx.fillStyle = isStrokeStart ? '#f5b841' : '#ffffff';
        ctx.fill();
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = isStrokeStart ? '#9c5b0b' : this.theme.inkColor;
        ctx.stroke();

        // Inner dot center
        if (!isStrokeStart) {
          ctx.beginPath();
          ctx.arc(x, y, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = this.theme.inkColor;
          ctx.fill();
        }

        // Number label above-right of dot
        const lx = x + (x > 520 ? -16 : 14);
        const ly = y + (y < 76 ? 18 : -14);
        ctx.font = "700 14px 'Varela Round', 'Hiragino Maru Gothic ProN', sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(255, 251, 240, 0.94)';
        ctx.strokeText(label, lx, ly);
        ctx.fillStyle = isStrokeStart ? '#8f4d00' : '#2d243b';
        ctx.fillText(label, lx, ly);
        ctx.restore();

        globalDotIdx++;
      }
    });

    // 4. Live freehand drawing trail
    if (this.isDrawingFreehand && this.freehandTrail.length >= 2) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(this.freehandTrail[0][0], this.freehandTrail[0][1]);
      for (let i = 1; i < this.freehandTrail.length; i++) {
        ctx.lineTo(this.freehandTrail[i][0], this.freehandTrail[i][1]);
      }
      ctx.strokeStyle = this.theme.accentColor;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = 0.32;
      ctx.stroke();

      ctx.strokeStyle = this.theme.inkColor;
      ctx.lineWidth = 4.5;
      ctx.globalAlpha = 0.92;
      ctx.stroke();

      // Start marker
      const st = this.freehandTrail[0];
      ctx.beginPath();
      ctx.arc(st[0], st[1], 8, 0, Math.PI * 2);
      ctx.fillStyle = '#f5b841';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#9c5b0b';
      ctx.stroke();
      ctx.restore();
    }

    // 5. Sparkles
    for (const sp of this.sparkles) {
      const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }
}
