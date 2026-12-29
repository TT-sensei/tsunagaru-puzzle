/**
 * Storybook Coloring Mode (ぬりえモード) controller.
 *
 * Turns the completed puzzle's inline SVG illustration into an interactive
 * tap-to-fill coloring canvas with watercolor-bloom feedback, undo history,
 * reset-to-original support, and clean preservation of custom artwork.
 */

export interface ColorSwatch {
  id: string;
  color: string;
  label: string;
  isEraser?: boolean;
}

export const STORYBOOK_PALETTE: readonly ColorSwatch[] = [
  { id: 'red', color: '#f25c6b', label: 'いちごあか' },
  { id: 'orange', color: '#ff9642', label: 'みかんオレンジ' },
  { id: 'yellow', color: '#ffd84d', label: 'ひまわりきいろ' },
  { id: 'lime', color: '#9ed95b', label: 'ライムグリーン' },
  { id: 'green', color: '#4cb87a', label: 'もりみどり' },
  { id: 'mint', color: '#58ccb8', label: 'ミントいろ' },
  { id: 'sky', color: '#5ec2f7', label: 'そらいろ' },
  { id: 'blue', color: '#5878e0', label: 'ほしぞらあお' },
  { id: 'purple', color: '#ad7ae8', label: 'すみれむらさき' },
  { id: 'pink', color: '#ff94be', label: 'さくらピンク' },
  { id: 'peach', color: '#ffc9a6', label: 'ももクリーム' },
  { id: 'brown', color: '#b57242', label: 'どんぐりちゃいろ' },
  { id: 'charcoal', color: '#453e59', label: 'よるいろグレー' },
  { id: 'white', color: '#ffffff', label: 'しろ（けしごむ）', isEraser: true },
];

type PaintAttr = 'fill' | 'stroke';

interface RegionRecord {
  el: SVGGeometryElement;
  attr: PaintAttr;
  originalValue: string | null;
}

interface HistoryEntry {
  el: SVGGeometryElement;
  attr: PaintAttr;
  prevValue: string | null;
  nextValue: string;
}

export interface ColoringModeCallbacks {
  onPaint: (colorIndex: number, coloredCount: number) => void;
  onHistoryChange: (canUndo: boolean, hasEdits: boolean, coloredCount: number) => void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const SHAPE_SELECTOR = 'path, circle, ellipse, rect, polygon';

export class ColoringController {
  private svgLayer: SVGSVGElement;
  private callbacks: ColoringModeCallbacks;

  private active = false;
  private selectedSwatchIndex = 0;
  private regions = new Map<SVGGeometryElement, RegionRecord>();
  private history: HistoryEntry[] = [];
  private fxLayer: SVGGElement | null = null;
  private boundPointerDown: (e: PointerEvent) => void;

  constructor(svgLayer: SVGSVGElement, callbacks: ColoringModeCallbacks) {
    this.svgLayer = svgLayer;
    this.callbacks = callbacks;
    this.boundPointerDown = (e: PointerEvent) => this.handlePointerDown(e);
    this.svgLayer.addEventListener('pointerdown', this.boundPointerDown);
  }

  isActive(): boolean {
    return this.active;
  }

  getSelectedColor(): string {
    return STORYBOOK_PALETTE[this.selectedSwatchIndex]?.color ?? STORYBOOK_PALETTE[0].color;
  }

  getSelectedIndex(): number {
    return this.selectedSwatchIndex;
  }

  setSelectedIndex(index: number): void {
    if (index < 0 || index >= STORYBOOK_PALETTE.length) return;
    this.selectedSwatchIndex = index;
  }

  canUndo(): boolean {
    return this.history.length > 0;
  }

  hasCustomColors(): boolean {
    for (const rec of this.regions.values()) {
      const current = rec.el.getAttribute(rec.attr);
      if (current !== rec.originalValue) {
        return true;
      }
    }
    return false;
  }

  getColoredRegionCount(): number {
    let count = 0;
    for (const rec of this.regions.values()) {
      if (rec.el.getAttribute(rec.attr) !== rec.originalValue) {
        count++;
      }
    }
    return count;
  }

  /**
   * Call whenever a new puzzle's SVG markup is injected into `#puzzle-svg-layer`.
   * Clears previous state and prepares regions lazily when entering coloring mode.
   */
  resetForNewPuzzle(): void {
    this.active = false;
    this.regions.clear();
    this.history = [];
    this.fxLayer = null;
    this.svgLayer.classList.remove('coloring-active', 'has-custom-coloring');
    this.notifyHistory();
  }

  enter(): void {
    if (this.active) return;
    if (this.regions.size === 0) {
      this.prepareSvgRegions();
    }
    this.active = true;
    this.svgLayer.classList.add('coloring-active');
    this.notifyHistory();
  }

  exit(): void {
    if (!this.active) return;
    this.active = false;
    this.svgLayer.classList.remove('coloring-active');
    this.svgLayer.classList.toggle('has-custom-coloring', this.hasCustomColors());
    this.notifyHistory();
  }

  undo(): boolean {
    const last = this.history.pop();
    if (!last) return false;

    if (last.prevValue === null) {
      last.el.removeAttribute(last.attr);
    } else {
      last.el.setAttribute(last.attr, last.prevValue);
    }
    this.pulseRegion(last.el);
    this.svgLayer.classList.toggle('has-custom-coloring', this.hasCustomColors());
    this.notifyHistory();
    return true;
  }

  resetColors(): boolean {
    if (!this.hasCustomColors() && this.history.length === 0) return false;

    for (const rec of this.regions.values()) {
      if (rec.originalValue === null) {
        rec.el.removeAttribute(rec.attr);
      } else {
        rec.el.setAttribute(rec.attr, rec.originalValue);
      }
    }
    this.history = [];
    this.svgLayer.classList.remove('has-custom-coloring');
    this.notifyHistory();
    return true;
  }

  /**
   * Programmatically paint the nth fillable region (for automated verification).
   */
  paintRegionByIndex(regionIndex: number, color?: string): boolean {
    if (this.regions.size === 0) {
      this.prepareSvgRegions();
    }
    const list = Array.from(this.regions.values());
    const rec = list[regionIndex];
    if (!rec) return false;

    const targetColor = color ?? this.getSelectedColor();
    this.applyColorToRegion(rec, targetColor, 300, 300);
    return true;
  }

  getFillableRegionCount(): number {
    if (this.regions.size === 0) {
      this.prepareSvgRegions();
    }
    return this.regions.size;
  }

  private prepareSvgRegions(): void {
    this.regions.clear();
    this.history = [];

    // Remove any previous FX layer before scanning
    this.svgLayer.querySelectorAll('.coloring-fx-layer').forEach((n) => n.remove());

    const elements = Array.from(this.svgLayer.querySelectorAll<SVGGeometryElement>(SHAPE_SELECTOR));
    for (const el of elements) {
      // Skip elements inside <defs>, <clipPath>, or <mask>
      if (el.closest('defs, clipPath, mask')) continue;

      const classification = this.classifyShape(el);
      if (classification === null) {
        el.classList.add('coloring-non-interactive');
        continue;
      }

      const originalValue = el.getAttribute(classification);
      this.regions.set(el, {
        el,
        attr: classification,
        originalValue,
      });
      el.classList.add('colorable-region');
      el.dataset.colorableAttr = classification;
    }

    // Create dedicated non-interactive overlay group for watercolor tap ripples
    const fx = document.createElementNS(SVG_NS, 'g');
    fx.setAttribute('class', 'coloring-fx-layer');
    fx.setAttribute('pointer-events', 'none');
    this.svgLayer.appendChild(fx);
    this.fxLayer = fx;
  }

  private classifyShape(el: SVGGeometryElement): PaintAttr | null {
    const tag = el.tagName.toLowerCase();
    const fillAttr = (el.getAttribute('fill') ?? '').trim().toLowerCase();
    const strokeAttr = (el.getAttribute('stroke') ?? '').trim().toLowerCase();
    const strokeWidth = parseFloat(el.getAttribute('stroke-width') ?? '0') || 0;

    // Ignore tiny specular eye glints (e.g., white highlight dots with r <= 4.5)
    if (tag === 'circle') {
      const r = parseFloat(el.getAttribute('r') ?? '0') || 0;
      if (r > 0 && r <= 4.8) {
        return null;
      }
    }

    // Stroke-only paths/shapes (fill="none"):
    // Thick strokes (>= 8px, like tails, collars, branches, bamboo stems) are stroke-colorable.
    // Thin detail lines (whiskers, smiles, outlines) stay non-interactive so taps pass through!
    if (fillAttr === 'none') {
      if (strokeAttr && strokeAttr !== 'none' && strokeWidth >= 8) {
        return 'stroke';
      }
      return null;
    }

    // Path without explicit fill: check if it's an open line stroke (no Z/z and has stroke)
    if (tag === 'path' && !fillAttr) {
      const d = el.getAttribute('d') ?? '';
      const isClosed = /[zZ]\s*$/.test(d.trim());
      if (!isClosed && strokeAttr && strokeAttr !== 'none') {
        return strokeWidth >= 8 ? 'stroke' : null;
      }
    }

    // Fillable closed region
    return 'fill';
  }

  private handlePointerDown(e: PointerEvent): void {
    if (!this.active) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const target = e.target as Element | null;
    if (!target) return;

    const geom = target.closest<SVGGeometryElement>('.colorable-region');
    if (!geom) return;

    const rec = this.regions.get(geom);
    if (!rec) return;

    e.preventDefault();
    e.stopPropagation();

    const pt = this.clientToSvgPoint(e.clientX, e.clientY);
    const chosen = this.getSelectedColor();
    this.applyColorToRegion(rec, chosen, pt.x, pt.y);
  }

  private applyColorToRegion(
    rec: RegionRecord,
    color: string,
    svgX: number,
    svgY: number,
  ): void {
    const prevValue = rec.el.getAttribute(rec.attr);
    if (prevValue === color) {
      // Still give gentle tactile feedback even if tapping with the same color
      this.spawnWatercolorRipple(svgX, svgY, color);
      this.pulseRegion(rec.el);
      this.callbacks.onPaint(this.selectedSwatchIndex, this.getColoredRegionCount());
      return;
    }

    this.history.push({
      el: rec.el,
      attr: rec.attr,
      prevValue,
      nextValue: color,
    });
    if (this.history.length > 80) {
      this.history.shift();
    }

    rec.el.setAttribute(rec.attr, color);
    this.pulseRegion(rec.el);
    this.spawnWatercolorRipple(svgX, svgY, color);

    const hasEdits = this.hasCustomColors();
    this.svgLayer.classList.toggle('has-custom-coloring', hasEdits);

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(10);
      } catch {
        // Ignore on unsupported browsers
      }
    }

    this.callbacks.onPaint(this.selectedSwatchIndex, this.getColoredRegionCount());
    this.notifyHistory();
  }

  private pulseRegion(el: SVGGeometryElement): void {
    el.classList.remove('color-pop');
    // Force reflow so rapid re-taps replay the gentle glow pulse
    void el.getBoundingClientRect();
    el.classList.add('color-pop');
    window.setTimeout(() => {
      el.classList.remove('color-pop');
    }, 340);
  }

  private spawnWatercolorRipple(x: number, y: number, color: string): void {
    if (!this.fxLayer) return;

    const strokeColor = color.toLowerCase() === '#ffffff' ? '#d4b88c' : color;

    const ring = document.createElementNS(SVG_NS, 'circle');
    ring.setAttribute('cx', x.toFixed(1));
    ring.setAttribute('cy', y.toFixed(1));
    ring.setAttribute('r', '10');
    ring.setAttribute('fill', color);
    ring.setAttribute('fill-opacity', '0.32');
    ring.setAttribute('stroke', strokeColor);
    ring.setAttribute('stroke-width', '3.5');
    ring.setAttribute('class', 'coloring-ripple');
    this.fxLayer.appendChild(ring);

    // 4 tiny watercolor droplets radiating gently from the tap
    const droplets: SVGCircleElement[] = [];
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI * 2 * i) / 4 + Math.random() * 0.6;
      const dist = 18 + Math.random() * 14;
      const drop = document.createElementNS(SVG_NS, 'circle');
      drop.setAttribute('cx', (x + Math.cos(angle) * dist).toFixed(1));
      drop.setAttribute('cy', (y + Math.sin(angle) * dist).toFixed(1));
      drop.setAttribute('r', (3 + Math.random() * 2.2).toFixed(1));
      drop.setAttribute('fill', strokeColor);
      drop.setAttribute('class', 'coloring-droplet');
      this.fxLayer.appendChild(drop);
      droplets.push(drop);
    }

    window.setTimeout(() => {
      ring.remove();
      for (const d of droplets) d.remove();
    }, 460);
  }

  private clientToSvgPoint(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.svgLayer.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return { x: 300, y: 300 };
    }
    const x = ((clientX - rect.left) / rect.width) * 600;
    const y = ((clientY - rect.top) / rect.height) * 600;
    return {
      x: Math.max(0, Math.min(600, x)),
      y: Math.max(0, Math.min(600, y)),
    };
  }

  private notifyHistory(): void {
    this.callbacks.onHistoryChange(
      this.canUndo(),
      this.hasCustomColors(),
      this.getColoredRegionCount(),
    );
  }
}
