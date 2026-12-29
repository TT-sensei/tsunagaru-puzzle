import type { FxColorTheme, FxMarkStyle } from './types';

export type ConcreteMarkShape = 'star' | 'heart' | 'flower' | 'sparkle';

export interface ColorPair {
  front: string;
  back: string;
}

export interface FxMarkOption {
  id: FxMarkStyle;
  icon: string;
  label: string;
}

export interface FxColorOption {
  id: FxColorTheme;
  label: string;
  swatch: string;
}

export const FX_MARK_OPTIONS: readonly FxMarkOption[] = [
  { id: 'star', icon: '★', label: 'ほし' },
  { id: 'heart', icon: '♥', label: 'ハート' },
  { id: 'flower', icon: '✿', label: 'おはな' },
  { id: 'sparkle', icon: '✦', label: 'キラキラ' },
  { id: 'random', icon: '🎲', label: 'おまかせ' },
];

export const FX_COLOR_OPTIONS: readonly FxColorOption[] = [
  {
    id: 'rainbow',
    label: 'にじいろ',
    swatch: 'conic-gradient(#ff6b81, #ffa94d, #ffe066, #55d694, #5cb8ff, #b388ff, #ff6b81)',
  },
  {
    id: 'pastel',
    label: 'パステル',
    swatch: 'linear-gradient(135deg, #ffb8cf 0%, #fff0a8 35%, #a8ebd2 68%, #c7b8ff 100%)',
  },
  {
    id: 'gold',
    label: 'ゴールド',
    swatch: 'linear-gradient(135deg, #fff6c2 0%, #ffd452 50%, #d98c1c 100%)',
  },
  {
    id: 'theme',
    label: 'テーマ色',
    swatch: 'linear-gradient(135deg, #6e63b8 0%, #f5b841 55%, #ff9bb3 100%)',
  },
];

const CONCRETE_MARKS: readonly ConcreteMarkShape[] = ['star', 'heart', 'flower', 'sparkle'];

const RAINBOW_PAIRS: readonly ColorPair[] = [
  { front: '#ff6b81', back: '#d1435a' }, // Strawberry pink-red
  { front: '#ff9f43', back: '#d4741a' }, // Tangerine orange
  { front: '#ffd452', back: '#d49a1a' }, // Sunny gold
  { front: '#55d694', back: '#2fa86b' }, // Emerald mint
  { front: '#4eb8f7', back: '#2788c9' }, // Sky blue
  { front: '#a77dff', back: '#7b52d4' }, // Violet star
  { front: '#ff7eb9', back: '#d4508e' }, // Berry pink
  { front: '#ffe873', back: '#d6b635' }, // Lemon glow
];

const PASTEL_PAIRS: readonly ColorPair[] = [
  { front: '#ffb8ce', back: '#e08ba7' }, // Sakura milk
  { front: '#ffd5b8', back: '#e0aa84' }, // Peach cream
  { front: '#fff0a6', back: '#deca6d' }, // Buttercup
  { front: '#a6ebd2', back: '#73c4a6' }, // Mint soda
  { front: '#a8dcff', back: '#74b2de' }, // Baby sky
  { front: '#d7c2ff', back: '#ac92e0' }, // Lilac mist
  { front: '#ffc8e6', back: '#de96bd' }, // Cotton candy
  { front: '#fff7d6', back: '#e0d29c' }, // Vanilla cream
];

const GOLD_PAIRS: readonly ColorPair[] = [
  { front: '#fff6c4', back: '#e0c975' }, // Starlight cream
  { front: '#ffe46b', back: '#d6ae24' }, // Bright gold
  { front: '#ffd04d', back: '#c99116' }, // Warm gold
  { front: '#f5b838', back: '#b87a12' }, // Honey amber
  { front: '#ffda75', back: '#d19d2e' }, // Sunbeam
  { front: '#ffefc2', back: '#d9bc6e' }, // Champagne glow
];

export function isValidFxMark(v: unknown): v is FxMarkStyle {
  return v === 'star' || v === 'heart' || v === 'flower' || v === 'sparkle' || v === 'random';
}

export function isValidFxColorTheme(v: unknown): v is FxColorTheme {
  return v === 'rainbow' || v === 'pastel' || v === 'gold' || v === 'theme';
}

export function getFxMarkOption(mark: FxMarkStyle): FxMarkOption {
  return FX_MARK_OPTIONS.find((o) => o.id === mark) ?? FX_MARK_OPTIONS[0];
}

export function getFxColorOption(theme: FxColorTheme): FxColorOption {
  return FX_COLOR_OPTIONS.find((o) => o.id === theme) ?? FX_COLOR_OPTIONS[0];
}

export function resolveMarkShape(mark: FxMarkStyle, index: number): ConcreteMarkShape {
  if (mark === 'random') {
    const idx = Math.abs(index) % CONCRETE_MARKS.length;
    return CONCRETE_MARKS[idx];
  }
  return mark;
}

/** Shifts a hex color slightly lighter (amount > 0) or darker (amount < 0). */
function tintHex(hex: string, amount: number): string {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const mix = (c: number) =>
    amount >= 0
      ? Math.round(c + (255 - c) * amount)
      : Math.round(c * (1 + amount));
  const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
  return `#${toHex(mix(r))}${toHex(mix(g))}${toHex(mix(b))}`;
}

export function getFxColorPairs(
  theme: FxColorTheme,
  puzzleAccent?: string,
  puzzleInk?: string,
): ColorPair[] {
  if (theme === 'pastel') {
    return PASTEL_PAIRS.slice();
  }
  if (theme === 'gold') {
    return GOLD_PAIRS.slice();
  }
  if (theme === 'theme') {
    const accent = puzzleAccent && puzzleAccent.startsWith('#') ? puzzleAccent : '#f5b841';
    const ink = puzzleInk && puzzleInk.startsWith('#') ? puzzleInk : '#594894';
    return [
      { front: accent, back: tintHex(accent, -0.26) },
      { front: tintHex(accent, 0.32), back: accent },
      { front: ink, back: tintHex(ink, -0.24) },
      { front: tintHex(ink, 0.36), back: ink },
      { front: '#fff4c2', back: '#dec36a' },
      { front: tintHex(accent, 0.52), back: tintHex(accent, 0.14) },
    ];
  }
  return RAINBOW_PAIRS.slice();
}

export function getFxTrailColors(
  theme: FxColorTheme,
  puzzleAccent?: string,
  puzzleInk?: string,
): { trail: string; fill: string; stroke: string } {
  const pairs = getFxColorPairs(theme, puzzleAccent, puzzleInk);
  if (theme === 'gold') {
    return { trail: '#f2b838', fill: '#ffe066', stroke: '#b87812' };
  }
  if (theme === 'pastel') {
    return { trail: '#d9a4ff', fill: '#ffb8ce', stroke: '#9f6ab8' };
  }
  if (theme === 'theme') {
    const accent = puzzleAccent && puzzleAccent.startsWith('#') ? puzzleAccent : '#f5b841';
    const ink = puzzleInk && puzzleInk.startsWith('#') ? puzzleInk : '#594894';
    return { trail: accent, fill: tintHex(accent, 0.25), stroke: ink };
  }
  // Rainbow
  const pick = pairs[Math.floor(Math.random() * pairs.length)] ?? pairs[0];
  return { trail: pick.front, fill: pick.front, stroke: pick.back };
}

/**
 * Draws a crisp, kid-friendly mark shape centered at (cx, cy) on a 2D canvas.
 */
export function drawMarkShape(
  ctx: CanvasRenderingContext2D,
  shape: ConcreteMarkShape,
  cx: number,
  cy: number,
  radius: number,
  fill: string,
  stroke = '',
  lineWidth = 0,
): void {
  ctx.save();
  ctx.translate(cx, cy);

  if (shape === 'star') {
    const innerR = radius * 0.45;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? radius : innerR;
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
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
  } else if (shape === 'sparkle') {
    const innerR = radius * 0.26;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? radius : innerR;
      const angle = (i * Math.PI) / 4;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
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
  } else if (shape === 'heart') {
    const r = radius * 0.92;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.85);
    ctx.bezierCurveTo(-r * 1.18, r * 0.12, -r * 1.08, -r * 0.88, 0, -r * 0.28);
    ctx.bezierCurveTo(r * 1.08, -r * 0.88, r * 1.18, r * 0.12, 0, r * 0.85);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (lineWidth > 0 && stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  } else {
    // 'flower': 5 plump storybook petals + bright warm center
    const petalDist = radius * 0.5;
    const petalR = radius * 0.44;
    ctx.fillStyle = fill;
    for (let i = 0; i < 5; i++) {
      const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
      const px = Math.cos(angle) * petalDist;
      const py = Math.sin(angle) * petalDist;
      ctx.beginPath();
      ctx.arc(px, py, petalR, 0, Math.PI * 2);
      ctx.fill();
      if (lineWidth > 0 && stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth * 0.8;
        ctx.stroke();
      }
    }
    // Bright flower center
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#fff7d1';
    ctx.fill();
  }

  ctx.restore();
}
