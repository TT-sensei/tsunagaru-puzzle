import {
  drawMarkShape,
  getFxColorPairs,
  getFxTrailColors,
  resolveMarkShape,
  type ConcreteMarkShape,
} from './fxStyle';
import { getDotLabel } from './numbering';
import { getStrokes } from './puzzles/helpers';
import type {
  DotPoint,
  FxColorTheme,
  FxMarkStyle,
  NumberingMode,
  PuzzleDef,
  StrokeRange,
} from './types';

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  strokeColor: string;
  shape: ConcreteMarkShape | 'dot';
  rotation: number;
  rotSpeed: number;
}

interface InkBloom {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface SegmentAnim {
  fromIdx: number;
  toIdx: number;
  progress: number; // 0..1
  isInner: boolean;
}

interface PenLiftArc {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number; // 0..1
  shape: ConcreteMarkShape;
  trailColor: string;
  fillColor: string;
  strokeColor: string;
  trailTimer: number;
}

export interface PuzzleCanvasCallbacks {
  onConnect: (newConnectedIndex: number, totalDots: number, startedNewStroke: boolean) => void;
  onWrongTap: (dotIndex: number) => void;
  onComplete: () => void;
  onFirstInteraction: () => void;
}

const VIEWBOX_SIZE = 600;

export class PuzzleCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private puzzle: PuzzleDef;
  private mode: NumberingMode;
  private callbacks: PuzzleCanvasCallbacks;

  private fxMark: FxMarkStyle = 'star';
  private fxColorTheme: FxColorTheme = 'rainbow';
  private arcCounter = 0;

  private strokes: StrokeRange[] = [];
  private dotStrokeIdx: number[] = [];

  private connectedIndex = 0; // Dot 0 starts lit as the origin star
  private isComplete = false;
  private completeTime = 0;
  private time = 0;

  private segments: SegmentAnim[] = [];
  private blooms: InkBloom[] = [];
  private particles: SparkleParticle[] = [];
  private penLiftArcs: PenLiftArc[] = [];
  private ambientStars: { x: number; y: number; r: number; phase: number; speed: number }[] = [];

  // Wrong-dot wobble feedback
  private wobbleDotIndex = -1;
  private wobbleTimer = 0;

  // Kid-friendly hint beacon
  private hintTimer = 0;

  private canvasCssSize = 500;
  private dpr = 1;
  private parchmentImg: HTMLImageElement | null = null;
  private parchmentReady = false;

  // Rasterized SVG illustration image so completion renders crisply on canvas
  private svgImg: HTMLImageElement | null = null;
  private svgImgReady = false;
  private svgLoadToken = 0;

  constructor(
    canvas: HTMLCanvasElement,
    puzzle: PuzzleDef,
    mode: NumberingMode,
    callbacks: PuzzleCanvasCallbacks,
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context');
    }
    this.ctx = ctx;
    this.puzzle = puzzle;
    this.mode = mode;
    this.callbacks = callbacks;

    const img = new Image();
    img.onload = () => {
      this.parchmentReady = true;
    };
    img.src = 'assets/bg_parchment_page.webp';
    this.parchmentImg = img;

    for (let i = 0; i < 20; i++) {
      this.ambientStars.push({
        x: 40 + Math.random() * 520,
        y: 40 + Math.random() * 520,
        r: 1.4 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.3,
      });
    }

    this.rebuildStrokeIndex();
    this.preloadPuzzleSvgImage();
    this.bindEvents();
    this.resize();
  }

  private rebuildStrokeIndex(): void {
    this.strokes = getStrokes(this.puzzle.dots, this.puzzle.closeLoop);
    this.dotStrokeIdx = new Array(this.puzzle.dots.length).fill(0);
    for (let s = 0; s < this.strokes.length; s++) {
      const range = this.strokes[s];
      for (let i = range.start; i <= range.end; i++) {
        this.dotStrokeIdx[i] = s;
      }
    }
  }

  private preloadPuzzleSvgImage(): void {
    const token = ++this.svgLoadToken;
    this.svgImgReady = false;
    this.svgImg = null;
    const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">${this.puzzle.svgContent}</svg>`;
    const img = new Image();
    img.onload = () => {
      if (token !== this.svgLoadToken) return;
      this.svgImg = img;
      this.svgImgReady = true;
    };
    img.onerror = () => {
      if (token !== this.svgLoadToken) return;
      this.svgImgReady = false;
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
  }

  setPuzzle(puzzle: PuzzleDef, mode: NumberingMode): void {
    this.puzzle = puzzle;
    this.mode = mode;
    this.rebuildStrokeIndex();
    this.preloadPuzzleSvgImage();
    this.reset();
  }

  setMode(mode: NumberingMode): void {
    this.mode = mode;
  }

  setFxStyle(mark: FxMarkStyle, colorTheme: FxColorTheme): void {
    this.fxMark = mark;
    this.fxColorTheme = colorTheme;
  }

  reset(): void {
    this.connectedIndex = 0;
    this.isComplete = false;
    this.completeTime = 0;
    this.segments = [];
    this.blooms = [];
    this.particles = [];
    this.penLiftArcs = [];
    this.wobbleDotIndex = -1;
    this.wobbleTimer = 0;
    this.hintTimer = 0;

    const startDot = this.puzzle.dots[0];
    if (startDot) {
      this.spawnInkBloom(startDot.x, startDot.y, this.puzzle.inkColor, 28);
    }
  }

  pulseHint(): void {
    if (this.isComplete) return;
    this.hintTimer = 2.6;
    const nextDot = this.puzzle.dots[this.connectedIndex + 1];
    if (nextDot) {
      this.spawnSparkles(nextDot.x, nextDot.y, 8, 70);
    }
  }

  getConnectedIndex(): number {
    return this.connectedIndex;
  }

  getIsComplete(): boolean {
    return this.isComplete;
  }

  getStrokeCount(): number {
    return this.strokes.length;
  }

  getCurrentStrokeIndex(): number {
    return this.dotStrokeIdx[this.connectedIndex] ?? 0;
  }

  isNextDotNewStroke(): boolean {
    if (this.isComplete) return false;
    const nextIdx = this.connectedIndex + 1;
    if (nextIdx >= this.puzzle.dots.length) return false;
    return Boolean(this.puzzle.dots[nextIdx]?.newStroke);
  }

  getNextPartName(): string | undefined {
    if (this.isComplete) return undefined;
    const nextIdx = this.connectedIndex + 1;
    return this.puzzle.dots[nextIdx]?.partName;
  }

  getCurrentPartName(): string | undefined {
    const stroke = this.strokes[this.getCurrentStrokeIndex()];
    return stroke?.partName;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const size = Math.max(120, Math.min(rect.width || 500, rect.height || 500));
    this.canvasCssSize = size;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(size * this.dpr);
    if (this.canvas.width !== px || this.canvas.height !== px) {
      this.canvas.width = px;
      this.canvas.height = px;
    }
  }

  connectNextProgrammatically(): boolean {
    if (this.isComplete) return false;
    const nextIdx = this.connectedIndex + 1;
    if (nextIdx >= this.puzzle.dots.length) return false;
    this.commitConnection(nextIdx);
    return true;
  }

  update(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.time += clampedDt;

    if (this.isComplete) {
      this.completeTime += clampedDt;
    }

    if (this.wobbleTimer > 0) {
      this.wobbleTimer = Math.max(0, this.wobbleTimer - clampedDt);
      if (this.wobbleTimer === 0) {
        this.wobbleDotIndex = -1;
      }
    }

    if (this.hintTimer > 0) {
      this.hintTimer = Math.max(0, this.hintTimer - clampedDt);
    }

    for (const seg of this.segments) {
      if (seg.progress < 1) {
        seg.progress = Math.min(1, seg.progress + clampedDt * 6.2);
      }
    }

    for (let i = this.penLiftArcs.length - 1; i >= 0; i--) {
      const arc = this.penLiftArcs[i];
      arc.progress += clampedDt * 1.9;
      arc.trailTimer += clampedDt;
      if (arc.progress < 0.92 && arc.trailTimer >= 0.055) {
        arc.trailTimer = 0;
        const t = this.easeOutCubic(Math.min(1, arc.progress));
        const mx = (arc.fromX + arc.toX) * 0.5;
        const my = (arc.fromY + arc.toY) * 0.5 - 32;
        const u = 1 - t;
        const px = u * u * arc.fromX + 2 * u * t * mx + t * t * arc.toX;
        const py = u * u * arc.fromY + 2 * u * t * my + t * t * arc.toY;
        const palette = getFxColorPairs(
          this.fxColorTheme,
          this.puzzle.accentColor,
          this.puzzle.inkColor,
        );
        const pair = palette[Math.floor(Math.random() * palette.length)] ?? palette[0];
        this.particles.push({
          x: px + (Math.random() - 0.5) * 6,
          y: py + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 26,
          vy: (Math.random() - 0.5) * 26 - 8,
          size: 3.6 + Math.random() * 2.8,
          alpha: 0.95,
          life: 0,
          maxLife: 0.36 + Math.random() * 0.24,
          color: pair.front,
          strokeColor: pair.back,
          shape: resolveMarkShape(this.fxMark, ++this.arcCounter),
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 5,
        });
      }
      if (arc.progress >= 1) {
        this.penLiftArcs.splice(i, 1);
      }
    }

    for (let i = this.blooms.length - 1; i >= 0; i--) {
      const b = this.blooms[i];
      b.radius += (b.maxRadius - b.radius) * Math.min(1, clampedDt * 6.5);
      b.alpha -= clampedDt * 0.68;
      if (b.alpha <= 0.01) {
        this.blooms.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clampedDt;
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.vy += 16 * clampedDt;
      p.rotation += p.rotSpeed * clampedDt;
      p.alpha = Math.max(0, 1 - p.life / p.maxLife);
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(): void {
    const ctx = this.ctx;
    const scale = (this.canvasCssSize * this.dpr) / VIEWBOX_SIZE;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, VIEWBOX_SIZE, VIEWBOX_SIZE);

    // Warm cream parchment page backdrop
    const parchmentAlpha =
      this.isComplete && !this.svgImgReady
        ? Math.max(0, 1 - this.completeTime * 1.6)
        : 1;
    if (parchmentAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = parchmentAlpha;
      if (this.parchmentReady && this.parchmentImg) {
        ctx.drawImage(this.parchmentImg, 0, 0, VIEWBOX_SIZE, VIEWBOX_SIZE);
      } else {
        ctx.fillStyle = '#fbf4e6';
        ctx.fillRect(0, 0, VIEWBOX_SIZE, VIEWBOX_SIZE);
      }
      ctx.restore();
    }

    // Subtle twinkling stardust on the parchment page
    this.renderAmbientStars(ctx);

    // On completion, smoothly reveal the full-color SVG illustration with a soft golden halo
    if (this.isComplete) {
      if (this.completeTime < 1.35) {
        const haloT = this.completeTime / 1.35;
        const haloR = 80 + this.easeOutCubic(haloT) * 260;
        const haloAlpha = (1 - haloT) * 0.42;
        ctx.save();
        ctx.globalAlpha = haloAlpha;
        const grad = ctx.createRadialGradient(
          VIEWBOX_SIZE * 0.5,
          VIEWBOX_SIZE * 0.5,
          haloR * 0.25,
          VIEWBOX_SIZE * 0.5,
          VIEWBOX_SIZE * 0.5,
          haloR,
        );
        grad.addColorStop(0, 'rgba(255, 240, 170, 0.0)');
        grad.addColorStop(0.62, 'rgba(255, 224, 118, 0.52)');
        grad.addColorStop(1, 'rgba(255, 210, 90, 0.0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(VIEWBOX_SIZE * 0.5, VIEWBOX_SIZE * 0.5, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (this.svgImgReady && this.svgImg) {
        const revealT = Math.min(1, this.completeTime * 1.45);
        const eased = this.easeOutCubic(revealT);
        const revealScale = 0.94 + 0.06 * eased;
        ctx.save();
        ctx.globalAlpha = eased;
        ctx.translate(VIEWBOX_SIZE * 0.5, VIEWBOX_SIZE * 0.5);
        ctx.scale(revealScale, revealScale);
        ctx.drawImage(
          this.svgImg,
          -VIEWBOX_SIZE * 0.5,
          -VIEWBOX_SIZE * 0.5,
          VIEWBOX_SIZE,
          VIEWBOX_SIZE,
        );
        ctx.restore();
      }
    }

    // Ink fade-out softens drawn lines into the revealed color SVG on completion
    const lineFade = this.isComplete
      ? Math.max(0.16, 1 - this.completeTime * 0.85)
      : 1;

    // Ink bloom ripples
    for (const b of this.blooms) {
      ctx.save();
      ctx.globalAlpha = b.alpha * 0.4 * lineFade;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Magical pen-lift comet arcs when transitioning between strokes
    this.renderPenLiftArcs(ctx);

    // Connected watercolor ink strokes
    ctx.save();
    ctx.globalAlpha = lineFade;
    for (const seg of this.segments) {
      const a = this.puzzle.dots[seg.fromIdx];
      const b = this.puzzle.dots[seg.toIdx];
      if (!a || !b) continue;
      const t = this.easeOutCubic(seg.progress);
      const ex = a.x + (b.x - a.x) * t;
      const ey = a.y + (b.y - a.y) * t;
      this.drawWatercolorStroke(
        ctx,
        a.x,
        a.y,
        ex,
        ey,
        this.puzzle.inkColor,
        seg.fromIdx,
        seg.isInner ? 0.78 : 1,
      );
    }
    ctx.restore();

    // Star nodes & labels (fade smoothly once completed so artwork shines)
    const nodeFade = this.isComplete
      ? Math.max(0, 1 - this.completeTime * 1.55)
      : 1;
    if (nodeFade > 0.01) {
      ctx.save();
      ctx.globalAlpha = nodeFade;
      this.renderDotsAndLabels(ctx);
      ctx.restore();
    }

    // Stardust burst particles
    this.renderParticles(ctx);

    ctx.restore();
  }

  private renderAmbientStars(ctx: CanvasRenderingContext2D): void {
    for (const s of this.ambientStars) {
      const twinkle = 0.22 + 0.32 * Math.sin(this.time * s.speed + s.phase);
      ctx.save();
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private renderPenLiftArcs(ctx: CanvasRenderingContext2D): void {
    for (const arc of this.penLiftArcs) {
      const t = this.easeOutCubic(Math.min(1, arc.progress));
      const fade = 1 - arc.progress;
      const mx = (arc.fromX + arc.toX) * 0.5;
      const my = (arc.fromY + arc.toY) * 0.5 - 32;
      const u = 1 - t;
      const px = u * u * arc.fromX + 2 * u * t * mx + t * t * arc.toX;
      const py = u * u * arc.fromY + 2 * u * t * my + t * t * arc.toY;

      ctx.save();
      ctx.strokeStyle = arc.trailColor;
      ctx.globalAlpha = fade * 0.62;
      ctx.lineWidth = 2.6;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.moveTo(arc.fromX, arc.fromY);
      ctx.quadraticCurveTo(mx, my, px, py);
      ctx.stroke();

      // Soft outer glow behind the flying mark
      ctx.setLineDash([]);
      ctx.globalAlpha = fade * 0.34;
      ctx.fillStyle = arc.fillColor;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = fade * 0.98;
      ctx.translate(px, py);
      ctx.rotate(t * Math.PI * 0.85);
      drawMarkShape(ctx, arc.shape, 0, 0, 10, arc.fillColor, arc.strokeColor, 1.3);
      ctx.restore();
    }
  }

  private drawWatercolorStroke(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    seed: number,
    widthScale = 1,
  ): void {
    const wobble = widthScale < 1 ? 1.8 : 3.2;
    const mx = (x1 + x2) * 0.5 + Math.sin(seed * 2.7) * wobble;
    const my = (y1 + y2) * 0.5 + Math.cos(seed * 3.1) * wobble;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.save();
    // Outer watercolor bleed halo
    ctx.strokeStyle = color;
    ctx.globalAlpha *= 0.16;
    ctx.lineWidth = 14 * widthScale;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();

    // Mid pigment wash
    ctx.globalAlpha *= 2.2;
    ctx.lineWidth = 8.4 * widthScale;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx + 1, my - 1, x2, y2);
    ctx.stroke();

    // Rich storybook ink core
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 4.4 * widthScale;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();

    // Soft golden shimmer highlight along the ink
    ctx.strokeStyle = '#fff5cc';
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = 1.4 * widthScale;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx - 0.8, my - 0.8, x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  private renderDotsAndLabels(ctx: CanvasRenderingContext2D): void {
    const dots = this.puzzle.dots;
    const count = dots.length;
    const densityScale = count >= 48 ? 0.84 : count >= 34 ? 0.92 : 1;
    const fontSize = count >= 48 ? 14 : count >= 34 ? 15 : 16.5;
    const labelStrokeW = 5.4;
    const dotR = 7.2 * densityScale;
    const innerR = 2.8 * densityScale;
    const currentOuter = 11 * densityScale;
    const currentInner = 5.2 * densityScale;
    const doneOuter = 6.8 * densityScale;
    const doneInner = 3.4 * densityScale;
    const nextIdx = this.connectedIndex + 1;

    // Build draw order so overlapping completed or future dots never bury the active target dot:
    // 1. Completed dots (dimmed)
    // 2. Future unconnected dots
    // 3. Wobbling wrong-tap dot (if any, so feedback remains visible)
    // 4. Currently connected endpoint
    // 5. Current target dot (nextIdx) on top
    const drawOrder: number[] = [];
    for (let i = 0; i < this.connectedIndex && i < count; i++) {
      drawOrder.push(i);
    }
    const activeWobbleIdx =
      this.wobbleTimer > 0 && this.wobbleDotIndex > nextIdx && this.wobbleDotIndex < count
        ? this.wobbleDotIndex
        : -1;
    for (let i = nextIdx + 1; i < count; i++) {
      if (i !== activeWobbleIdx) {
        drawOrder.push(i);
      }
    }
    if (activeWobbleIdx !== -1) {
      drawOrder.push(activeWobbleIdx);
    }
    if (this.connectedIndex >= 0 && this.connectedIndex < count) {
      drawOrder.push(this.connectedIndex);
    }
    if (nextIdx >= 0 && nextIdx < count) {
      drawOrder.push(nextIdx);
    }

    const currentStrokeIdx = this.dotStrokeIdx[this.connectedIndex] ?? 0;
    const currentStrokeRange = this.strokes[currentStrokeIdx];

    // Pass 1: Dot nodes, pulses, just-in-time active-stroke cues, and hint beacons
    for (const i of drawOrder) {
      const dot = dots[i];
      const isDone = i < this.connectedIndex;
      const isCurrent = i === this.connectedIndex;
      const isNext = i === nextIdx;
      const isWobbling = i === this.wobbleDotIndex && this.wobbleTimer > 0;
      const isDisconnectedEnd = i + 1 < count && Boolean(dots[i + 1]?.newStroke);
      // Only highlight the end of the CURRENT stroke (not all future strokes at once)
      const isActiveStrokeStop =
        !isDone &&
        !isCurrent &&
        isDisconnectedEnd &&
        Boolean(currentStrokeRange) &&
        i === currentStrokeRange.end;
      // Only spotlight a restart dot right when it becomes the NEXT dot to tap
      const isNextStrokeRestart = isNext && Boolean(dot.newStroke);

      const wobbleOffset = isWobbling
        ? Math.sin(this.wobbleTimer * 42) * 7 * (this.wobbleTimer / 0.38)
        : 0;
      const dx = dot.x + wobbleOffset;
      const dy = dot.y;

      // Hint beacon pulsing ring on the next target dot when player requests a hint
      if (isNext && this.hintTimer > 0) {
        const wave = (this.time * 2.2) % 1;
        const ringR = 12 + wave * 28;
        const ringAlpha = (1 - wave) * 0.82 * Math.min(1, this.hintTimer);
        ctx.save();
        ctx.strokeStyle = '#f2a81d';
        ctx.globalAlpha = ringAlpha;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(dx, dy, ringR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffd966';
        ctx.globalAlpha = 0.24 * Math.min(1, this.hintTimer);
        ctx.beginPath();
        ctx.arc(dx, dy, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Soft pulse on the currently connected endpoint
      if (isCurrent) {
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 3.0);
        ctx.save();
        ctx.fillStyle = this.puzzle.inkColor;
        ctx.globalAlpha = 0.16 + pulse * 0.12;
        ctx.beginPath();
        ctx.arc(dx, dy, (15 + pulse * 3.5) * densityScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Friendly pulsing beacon ONLY on the next restart dot when jumping to a new stroke
      if (isNextStrokeRestart) {
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 3.6);
        ctx.save();
        ctx.fillStyle = '#ffcf4d';
        ctx.globalAlpha = 0.22 + pulse * 0.16;
        ctx.beginPath();
        ctx.arc(dx, dy, (dotR + 7.5 + pulse * 4.5) * densityScale, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = this.puzzle.inkColor;
        ctx.globalAlpha = 0.78;
        ctx.lineWidth = 2.0 * densityScale;
        ctx.setLineDash([4.2 * densityScale, 3.0 * densityScale]);
        ctx.beginPath();
        ctx.arc(dx, dy, (dotR + 5.6 + pulse * 2.0) * densityScale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw connected stars vs calm uniform unconnected dots
      if (isCurrent) {
        this.drawStarShape(ctx, dx, dy, currentOuter, currentInner, this.puzzle.inkColor, '#fff9eb', 2.2);
      } else if (isDone) {
        this.drawStarShape(ctx, dx, dy, doneOuter, doneInner, '#ffcf4d', this.puzzle.inkColor, 1.3);
      } else if (isNextStrokeRestart) {
        // Warm highlighted restart dot so the jump target is unmistakable
        const fill = isWobbling ? '#ff7d7d' : '#fff4c2';
        const stroke = isWobbling ? '#c43b3b' : this.puzzle.inkColor;
        ctx.save();
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.6 * densityScale;
        ctx.beginPath();
        ctx.arc(dx, dy, dotR + 1.1 * densityScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isWobbling ? '#c43b3b' : this.puzzle.inkColor;
        ctx.beginPath();
        ctx.arc(dx, dy, innerR + 0.8 * densityScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (isActiveStrokeStop) {
        // Gentle coral double-ring ONLY on the end of the current stroke
        const stroke = isWobbling ? '#c43b3b' : '#c95645';
        const fill = isWobbling ? '#ff7d7d' : '#fff6f3';
        ctx.save();
        ctx.strokeStyle = stroke;
        ctx.globalAlpha = 0.48;
        ctx.lineWidth = 1.6 * densityScale;
        ctx.beginPath();
        ctx.arc(dx, dy, dotR + 3.6 * densityScale, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = fill;
        ctx.lineWidth = 2.4 * densityScale;
        ctx.beginPath();
        ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = stroke;
        ctx.beginPath();
        ctx.arc(dx, dy, innerR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const fill = isWobbling ? '#ff7d7d' : '#fffdf7';
        const stroke = isWobbling ? '#c43b3b' : '#4a3d5c';
        ctx.save();
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.4 * densityScale;
        ctx.beginPath();
        ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isWobbling ? '#c43b3b' : '#6c5a85';
        ctx.beginPath();
        ctx.arc(dx, dy, innerR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Pass 2: Clean labels with crisp parchment halo (drawn in z-order so the active target label stays legible)
    for (const i of drawOrder) {
      const dot = dots[i];
      const isDone = i < this.connectedIndex;
      const isCurrent = i === this.connectedIndex;
      const isNext = i === nextIdx;
      const isWobbling = i === this.wobbleDotIndex && this.wobbleTimer > 0;
      const isDisconnectedEnd = i + 1 < count && Boolean(dots[i + 1]?.newStroke);
      const isActiveStrokeStop =
        !isDone &&
        !isCurrent &&
        isDisconnectedEnd &&
        Boolean(currentStrokeRange) &&
        i === currentStrokeRange.end;
      const isNextStrokeRestart = isNext && Boolean(dot.newStroke);
      const wobbleOffset = isWobbling
        ? Math.sin(this.wobbleTimer * 42) * 7 * (this.wobbleTimer / 0.38)
        : 0;

      const labelPos = this.getLabelPos(dot, 22 * densityScale);
      const label = getDotLabel(i, this.mode);

      ctx.save();
      ctx.globalAlpha *= isDone ? 0.3 : 1;
      ctx.font = `700 ${fontSize}px 'Varela Round', 'Hiragino Maru Gothic ProN', 'Yu Gothic', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.lineWidth = labelStrokeW;
      ctx.strokeStyle = 'rgba(255, 251, 242, 0.96)';
      ctx.lineJoin = 'round';
      ctx.strokeText(label, labelPos.x + wobbleOffset, labelPos.y);

      ctx.fillStyle = isWobbling
        ? '#c93b3b'
        : isCurrent || isNextStrokeRestart
          ? this.puzzle.inkColor
          : isActiveStrokeStop
            ? '#b84a39'
            : '#382e47';
      ctx.fillText(label, labelPos.x + wobbleOffset, labelPos.y);
      ctx.restore();
    }
  }

  private renderParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      if (p.shape === 'dot') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        drawMarkShape(ctx, p.shape, 0, 0, p.size, p.color, p.strokeColor, 0.7);
      }
      ctx.restore();
    }
  }

  private drawStarShape(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    outerR: number,
    innerR: number,
    fill: string,
    stroke: string,
    lineWidth: number,
  ): void {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (lineWidth > 0 && stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  private getLabelPos(dot: DotPoint, fallbackRadius: number): { x: number; y: number } {
    if (typeof dot.lx === 'number' && typeof dot.ly === 'number') {
      return { x: dot.x + dot.lx, y: dot.y + dot.ly };
    }
    const dx = dot.x - 300;
    const dy = dot.y - 300;
    const len = Math.hypot(dx, dy) || 1;
    return {
      x: dot.x + (dx / len) * fallbackRadius,
      y: dot.y + (dy / len) * fallbackRadius,
    };
  }

  private spawnInkBloom(x: number, y: number, color: string, maxRadius: number): void {
    this.blooms.push({
      x,
      y,
      radius: 4,
      maxRadius,
      alpha: 0.95,
      color,
    });
  }

  private spawnSparkles(x: number, y: number, count: number, spreadSpeed = 120): void {
    const palette = getFxColorPairs(
      this.fxColorTheme,
      this.puzzle.accentColor,
      this.puzzle.inkColor,
    );
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 28 + Math.random() * spreadSpeed;
      const pair = palette[i % palette.length];
      const isMark = i % 4 !== 3;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        size: isMark ? 4.4 + Math.random() * 4.8 : 2.6 + Math.random() * 2.4,
        alpha: 1,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.5,
        color: pair.front,
        strokeColor: pair.back,
        shape: isMark ? resolveMarkShape(this.fxMark, i) : 'dot',
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 4.5,
      });
    }
  }

  private spawnCompletionPageSparkles(): void {
    const palette = getFxColorPairs(
      this.fxColorTheme,
      this.puzzle.accentColor,
      this.puzzle.inkColor,
    );
    // Ring of twinkling storybook marks framing the revealed illustration
    const ringCount = 32;
    for (let i = 0; i < ringCount; i++) {
      const angle = (i / ringCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const radius = 175 + Math.random() * 90;
      const px = VIEWBOX_SIZE * 0.5 + Math.cos(angle) * radius;
      const py = VIEWBOX_SIZE * 0.5 + Math.sin(angle) * radius;
      const speed = 28 + Math.random() * 72;
      const pair = palette[i % palette.length];
      this.particles.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        size: 6 + Math.random() * 6.5,
        alpha: 1,
        life: 0,
        maxLife: 1.05 + Math.random() * 0.85,
        color: pair.front,
        strokeColor: pair.back,
        shape: resolveMarkShape(this.fxMark, i),
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 3.6,
      });
    }
  }

  private commitConnection(targetIndex: number): void {
    const prevIdx = this.connectedIndex;
    const prevDot = this.puzzle.dots[prevIdx];
    const targetDot = this.puzzle.dots[targetIndex];
    const strokeIdx = this.dotStrokeIdx[targetIndex] ?? 0;
    const strokeRange = this.strokes[strokeIdx];
    const isInner = strokeIdx > 0;
    const isPenLift = Boolean(targetDot?.newStroke);

    this.hintTimer = 0;

    if (!isPenLift) {
      this.segments.push({ fromIdx: prevIdx, toIdx: targetIndex, progress: 0, isInner });
    } else if (prevDot && targetDot) {
      const trailColors = getFxTrailColors(
        this.fxColorTheme,
        this.puzzle.accentColor,
        this.puzzle.inkColor,
      );
      this.penLiftArcs.push({
        fromX: prevDot.x,
        fromY: prevDot.y,
        toX: targetDot.x,
        toY: targetDot.y,
        progress: 0,
        shape: resolveMarkShape(this.fxMark, ++this.arcCounter),
        trailColor: trailColors.trail,
        fillColor: trailColors.fill,
        strokeColor: trailColors.stroke,
        trailTimer: 0,
      });
    }

    this.connectedIndex = targetIndex;

    if (targetDot) {
      this.spawnInkBloom(
        targetDot.x,
        targetDot.y,
        isPenLift ? this.puzzle.accentColor : this.puzzle.inkColor,
        isPenLift ? 30 : 34,
      );
      this.spawnSparkles(targetDot.x, targetDot.y, isPenLift ? 16 : 12, 115);
    }

    // Close the current stroke back to its own start dot if it's a closed loop
    if (
      strokeRange &&
      targetIndex === strokeRange.end &&
      strokeRange.closeLoop &&
      strokeRange.end - strokeRange.start + 1 >= 3
    ) {
      this.segments.push({
        fromIdx: strokeRange.end,
        toIdx: strokeRange.start,
        progress: 0,
        isInner,
      });
    }

    if (navigator.vibrate) {
      navigator.vibrate(12);
    }

    this.callbacks.onConnect(this.connectedIndex, this.puzzle.dots.length, isPenLift);

    // Check puzzle completion
    if (this.connectedIndex >= this.puzzle.dots.length - 1) {
      this.isComplete = true;
      this.completeTime = 0;

      this.spawnCompletionPageSparkles();
      this.callbacks.onComplete();
    }
  }

  private toViewBoxCoords(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / (rect.width || 1)) * VIEWBOX_SIZE;
    const y = ((clientY - rect.top) / (rect.height || 1)) * VIEWBOX_SIZE;
    return { x, y };
  }

  private findNearestUnconnectedDot(x: number, y: number, maxDist: number): number {
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = this.connectedIndex + 1; i < this.puzzle.dots.length; i++) {
      const d = Math.hypot(this.puzzle.dots[i].x - x, this.puzzle.dots[i].y - y);
      if (d <= maxDist && d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  private bindEvents(): void {
    // Strictly tap-to-connect (pointerdown only, no accidental drag auto-connect)
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.isComplete) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      this.callbacks.onFirstInteraction();

      const pt = this.toViewBoxCoords(e.clientX, e.clientY);
      const nextIdx = this.connectedIndex + 1;
      const count = this.puzzle.dots.length;
      const densityScale = count >= 48 ? 0.84 : count >= 34 ? 0.92 : 1;
      const hitRadius = Math.round(36 * (0.76 + 0.24 * densityScale));

      // Always prioritize the current target dot when taps fall within the hit radius
      // of multiple overlapping or clustered dots (e.g. shared vertices across strokes).
      const nextDot = this.puzzle.dots[nextIdx];
      if (nextDot && Math.hypot(nextDot.x - pt.x, nextDot.y - pt.y) <= hitRadius) {
        this.commitConnection(nextIdx);
        return;
      }

      const tappedIdx = this.findNearestUnconnectedDot(pt.x, pt.y, hitRadius);
      if (tappedIdx > nextIdx) {
        this.wobbleDotIndex = tappedIdx;
        this.wobbleTimer = 0.38;
        this.callbacks.onWrongTap(tappedIdx);
      }
    });
  }

  private easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }
}
