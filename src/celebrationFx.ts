/**
 * Full-viewport celebratory confetti & twinkling mark overlay
 * designed for the warm, whimsical storybook dot-to-dot aesthetic.
 *
 * Particles launch from around the storybook page frame so they frame
 * the revealed illustration joyfully without obscuring its center or
 * blocking any UI controls (pointer-events: none).
 */

import {
  drawMarkShape,
  getFxColorPairs,
  resolveMarkShape,
  type ConcreteMarkShape,
} from './fxStyle';
import type { FxColorTheme, FxMarkStyle } from './types';

type ConfettiShape = 'rect' | 'ribbon' | 'circle' | ConcreteMarkShape;

interface CelebrationParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  size: number;
  aspect: number;
  rotation: number;
  rotSpeed: number;
  flipPhase: number;
  flipSpeed: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  life: number;
  maxLife: number;
  delay: number;
  color: string;
  backColor: string;
  shape: ConfettiShape;
  twinkleSpeed: number;
  twinklePhase: number;
  hasGlow: boolean;
}

export class CelebrationOverlay {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: CelebrationParticle[] = [];
  private width = 0;
  private height = 0;
  private dpr = 1;
  private hasDrawn = false;
  private fxMark: FxMarkStyle = 'star';
  private fxColorTheme: FxColorTheme = 'rainbow';

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) {
      throw new Error('Could not initialize celebration 2D context');
    }
    this.ctx = ctx;
    this.resize();
  }

  setFxStyle(mark: FxMarkStyle, colorTheme: FxColorTheme): void {
    this.fxMark = mark;
    this.fxColorTheme = colorTheme;
  }

  resize(): void {
    const w = Math.max(1, window.innerWidth || 800);
    const h = Math.max(1, window.innerHeight || 600);
    this.width = w;
    this.height = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pxW = Math.round(w * this.dpr);
    const pxH = Math.round(h * this.dpr);
    if (this.canvas.width !== pxW || this.canvas.height !== pxH) {
      this.canvas.width = pxW;
      this.canvas.height = pxH;
    }
  }

  /**
   * Triggers a multi-wave celebratory burst of confetti and
   * twinkling marks around the given page bounding rect.
   */
  trigger(pageRect?: DOMRect | null, accentColor?: string, inkColor?: string): void {
    this.resize();
    this.particles = [];

    const w = this.width;
    const h = this.height;
    const isCompact = w < 640 || h < 480;

    // Anchor launchers to the left/right edges & top corners of the storybook page
    const rect =
      pageRect && pageRect.width > 40 && pageRect.height > 40
        ? pageRect
        : {
            left: w * 0.25,
            right: w * 0.75,
            top: h * 0.16,
            bottom: h * 0.84,
            width: w * 0.5,
            height: h * 0.68,
          };

    const leftX = Math.max(24, rect.left + 8);
    const rightX = Math.min(w - 24, rect.right - 8);
    const midY = rect.top + rect.height * 0.56;
    const topY = Math.max(28, rect.top + 12);

    const palette = getFxColorPairs(this.fxColorTheme, accentColor, inkColor);

    const sideCount = isCompact ? 20 : 30;
    const topShowerCount = isCompact ? 14 : 22;
    const sparkleCount = isCompact ? 22 : 34;

    // Wave 1: Left & right storybook cannons arcing gracefully outward & upward
    for (let side = 0; side < 2; side++) {
      const isLeft = side === 0;
      const originX = isLeft ? leftX : rightX;
      for (let i = 0; i < sideCount; i++) {
        const pair = palette[Math.floor(Math.random() * palette.length)];
        // Fan upward and outward into the starry sky around the book so the illustration stays clear
        const baseAngle = isLeft ? -Math.PI * 0.58 : -Math.PI * 0.42;
        const spread = (Math.random() - 0.5) * 1.05;
        const angle = baseAngle + spread;
        const speed = (isCompact ? 270 : 360) + Math.random() * (isCompact ? 240 : 330);

        const shapeRoll = Math.random();
        const isMark = shapeRoll < 0.56;
        const shape: ConfettiShape = isMark
          ? resolveMarkShape(this.fxMark, i + side * 7)
          : shapeRoll < 0.78
            ? 'ribbon'
            : shapeRoll < 0.92
              ? 'rect'
              : 'circle';

        this.particles.push({
          x: originX + (Math.random() - 0.5) * 18,
          y: midY + (Math.random() - 0.5) * rect.height * 0.32,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          gravity: 240 + Math.random() * 140,
          drag: 0.982,
          size: isMark
            ? 7.5 + Math.random() * 5
            : shape === 'ribbon'
              ? 6.5 + Math.random() * 4
              : 5.5 + Math.random() * 4.5,
          aspect: shape === 'ribbon' ? 2.4 + Math.random() * 0.9 : 1.45 + Math.random() * 0.6,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * (isMark ? 5.2 : 8.5),
          flipPhase: Math.random() * Math.PI * 2,
          flipSpeed: 4.5 + Math.random() * 6.5,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 2.2 + Math.random() * 2.4,
          swayAmp: 26 + Math.random() * 34,
          life: 0,
          maxLife: 2.2 + Math.random() * 1.4,
          delay: Math.random() * 0.14,
          color: pair.front,
          backColor: pair.back,
          shape,
          twinkleSpeed: isMark ? 5 + Math.random() * 4 : 0,
          twinklePhase: Math.random() * Math.PI * 2,
          hasGlow: isMark && shape === 'sparkle',
        });
      }
    }

    // Wave 2: Gentle top-edge flutter drifting softly down
    for (let i = 0; i < topShowerCount; i++) {
      const pair = palette[Math.floor(Math.random() * palette.length)];
      // Favor left/right thirds of the top edge so the center artwork stays crisp
      const edgeBias =
        i % 3 === 0
          ? 0.5 + (Math.random() - 0.5) * 0.85
          : i % 2 === 0
            ? Math.random() * 0.35
            : 0.65 + Math.random() * 0.35;
      const startX = Math.max(18, Math.min(w - 18, rect.left - 30 + edgeBias * (rect.width + 60)));
      const shapeRoll = Math.random();
      const isMark = shapeRoll < 0.48;
      const shape: ConfettiShape = isMark
        ? resolveMarkShape(this.fxMark, i + 3)
        : shapeRoll < 0.76
          ? 'rect'
          : 'ribbon';

      this.particles.push({
        x: startX,
        y: Math.max(8, topY - 18 - Math.random() * 28),
        vx: (Math.random() - 0.5) * 85,
        vy: 30 + Math.random() * 75,
        gravity: 115 + Math.random() * 75,
        drag: 0.988,
        size: isMark ? 6.5 + Math.random() * 4.5 : 5 + Math.random() * 4,
        aspect: 1.6 + Math.random() * 0.8,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * (isMark ? 4.2 : 6),
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 3.5 + Math.random() * 5,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 2.0 + Math.random() * 2.0,
        swayAmp: 32 + Math.random() * 38,
        life: 0,
        maxLife: 2.6 + Math.random() * 1.4,
        delay: 0.18 + Math.random() * 0.45,
        color: pair.front,
        backColor: pair.back,
        shape,
        twinkleSpeed: isMark ? 4.5 + Math.random() * 4 : 0,
        twinklePhase: Math.random() * Math.PI * 2,
        hasGlow: false,
      });
    }

    // Wave 3: Twinkling marks around the page perimeter
    for (let i = 0; i < sparkleCount; i++) {
      const perimeterAngle = (i / sparkleCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      const rx = rect.width * 0.52 + (Math.random() - 0.25) * 44;
      const ry = rect.height * 0.52 + (Math.random() - 0.25) * 44;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const sx = Math.max(14, Math.min(w - 14, cx + Math.cos(perimeterAngle) * rx));
      const sy = Math.max(14, Math.min(h - 14, cy + Math.sin(perimeterAngle) * ry));

      const outSpeed = 18 + Math.random() * 46;
      const pair = palette[i % palette.length];
      const markShape = resolveMarkShape(this.fxMark, i);

      this.particles.push({
        x: sx,
        y: sy,
        vx: Math.cos(perimeterAngle) * outSpeed,
        vy: Math.sin(perimeterAngle) * outSpeed - 18,
        gravity: -8, // Gentle dreamy upward float
        drag: 0.975,
        size: 6.2 + Math.random() * 6.5,
        aspect: 1,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 2.2,
        flipPhase: 0,
        flipSpeed: 0,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 1.8 + Math.random() * 1.6,
        swayAmp: 8 + Math.random() * 10,
        life: 0,
        maxLife: 1.5 + Math.random() * 1.3,
        delay: Math.random() * 0.55,
        color: pair.front,
        backColor: pair.back,
        shape: markShape,
        twinkleSpeed: 7 + Math.random() * 6,
        twinklePhase: Math.random() * Math.PI * 2,
        hasGlow: true,
      });
    }
  }

  /**
   * Triggers a compact preview burst around the selector so players immediately
   * see their newly chosen mark and color theme fly across the screen.
   */
  triggerPreview(anchorRect?: DOMRect | null, accentColor?: string, inkColor?: string): void {
    this.resize();
    const w = this.width;
    const h = this.height;
    const cx = anchorRect ? anchorRect.left + anchorRect.width * 0.5 : w * 0.5;
    const cy = anchorRect ? Math.max(48, anchorRect.top + anchorRect.height * 0.28) : h * 0.42;
    const palette = getFxColorPairs(this.fxColorTheme, accentColor, inkColor);

    const count = 26;
    for (let i = 0; i < count; i++) {
      const pair = palette[i % palette.length];
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const speed = 150 + Math.random() * 210;
      const isMark = i % 5 !== 0;
      const shape: ConfettiShape = isMark
        ? resolveMarkShape(this.fxMark, i)
        : 'ribbon';

      this.particles.push({
        x: cx + (Math.random() - 0.5) * 32,
        y: cy + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        gravity: 210 + Math.random() * 90,
        drag: 0.972,
        size: isMark ? 8.5 + Math.random() * 4.5 : 6 + Math.random() * 3,
        aspect: 2.1,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 5.2,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 5,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 2.4,
        swayAmp: 18,
        life: 0,
        maxLife: 1.2 + Math.random() * 0.7,
        delay: Math.random() * 0.08,
        color: pair.front,
        backColor: pair.back,
        shape,
        twinkleSpeed: isMark ? 6.5 : 0,
        twinklePhase: Math.random() * Math.PI * 2,
        hasGlow: isMark,
      });
    }

    // Keep total particle count bounded if tapped rapidly
    if (this.particles.length > 140) {
      this.particles.splice(0, this.particles.length - 140);
    }
  }

  /** Immediately clears all particles and resets the overlay canvas. */
  clear(): void {
    this.particles.length = 0;
    if (this.hasDrawn) {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.hasDrawn = false;
    }
  }

  getActiveCount(): number {
    return this.particles.length;
  }

  update(dt: number): void {
    if (this.particles.length === 0) return;
    const clampedDt = Math.min(dt, 0.05);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (p.delay > 0) {
        p.delay -= clampedDt;
        continue;
      }

      p.life += clampedDt;
      if (p.life >= p.maxLife || p.y > this.height + 40) {
        this.particles.splice(i, 1);
        continue;
      }

      const dragFactor = Math.pow(p.drag, clampedDt * 60);
      p.vx *= dragFactor;
      p.vy *= dragFactor;
      p.vy += p.gravity * clampedDt;

      p.swayPhase += p.swaySpeed * clampedDt;
      const swayVx = Math.cos(p.swayPhase) * p.swayAmp;

      p.x += (p.vx + swayVx) * clampedDt;
      p.y += p.vy * clampedDt;
      p.rotation += p.rotSpeed * clampedDt;
      p.flipPhase += p.flipSpeed * clampedDt;
    }
  }

  render(): void {
    if (this.particles.length === 0) {
      if (this.hasDrawn) {
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.hasDrawn = false;
      }
      return;
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    for (const p of this.particles) {
      if (p.delay > 0) continue;

      const t = p.life / p.maxLife;
      // Smooth fade-in and gentle fade-out in the final 30% of lifetime
      const fadeIn = Math.min(1, p.life / 0.12);
      const fadeOut = t > 0.7 ? Math.max(0, 1 - (t - 0.7) / 0.3) : 1;
      let alpha = fadeIn * fadeOut;

      if (p.twinkleSpeed > 0) {
        const twinkle = 0.65 + 0.35 * Math.sin(p.life * p.twinkleSpeed + p.twinklePhase);
        alpha *= twinkle;
      }

      if (alpha <= 0.01) continue;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.shape === 'rect' || p.shape === 'ribbon') {
        const cosFlip = Math.cos(p.flipPhase);
        const scaleY = Math.max(0.18, Math.abs(cosFlip));
        ctx.scale(1, scaleY);
        ctx.fillStyle = cosFlip >= 0 ? p.color : p.backColor;
        const w = p.size * p.aspect;
        const h = p.size;
        ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      } else if (p.shape === 'circle') {
        const cosFlip = Math.cos(p.flipPhase);
        ctx.scale(1, Math.max(0.25, Math.abs(cosFlip)));
        ctx.fillStyle = cosFlip >= 0 ? p.color : p.backColor;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const pulse =
          p.twinkleSpeed > 0
            ? 0.86 + 0.22 * Math.sin(p.life * p.twinkleSpeed + p.twinklePhase)
            : 1;
        const r = p.size * pulse;

        if (p.hasGlow) {
          ctx.save();
          ctx.fillStyle = p.color;
          ctx.globalAlpha = alpha * 0.26;
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        drawMarkShape(ctx, p.shape, 0, 0, r, p.color, p.backColor, 0.7);
      }

      ctx.restore();
    }

    ctx.restore();
    this.hasDrawn = true;
  }
}
