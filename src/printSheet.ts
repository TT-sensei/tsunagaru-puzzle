import { escapeHtml } from './customPuzzles';
import { getDotLabel, getModeRangeText } from './numbering';
import { DIFFICULTY_META } from './puzzles';
import { getStrokes } from './puzzles/helpers';
import type { NumberingMode, PuzzleDef } from './types';

function computeLabelPos(
  dots: PuzzleDef['dots'],
  index: number,
  radius: number,
): { x: number; y: number } {
  const dot = dots[index];
  if (typeof dot.lx === 'number' && typeof dot.ly === 'number') {
    return { x: dot.x + dot.lx, y: dot.y + dot.ly };
  }
  const dx = dot.x - 300;
  const dy = dot.y - 300;
  const len = Math.hypot(dx, dy) || 1;
  return {
    x: dot.x + (dx / len) * radius,
    y: dot.y + (dy / len) * radius,
  };
}

function buildStarPolygonPoints(cx: number, cy: number, outerR: number, innerR: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export function buildPrintWorksheetSvg(
  puzzle: PuzzleDef,
  mode: NumberingMode,
  svgClass = 'print-svg',
): string {
  const count = puzzle.dots.length;
  const strokes = getStrokes(puzzle.dots, puzzle.closeLoop);
  const isMultiStroke = strokes.length > 1;
  const strokeStarts = new Set(strokes.map((s) => s.start));
  // Non-final stroke ends are where the pencil MUST lift and NOT connect to the next number
  const disconnectedEnds = new Set<number>();
  if (isMultiStroke) {
    for (let s = 0; s < strokes.length - 1; s++) {
      disconnectedEnds.add(strokes[s].end);
    }
  }

  const fontSize = count >= 48 ? 13.5 : count >= 34 ? 15 : 16.5;
  const dotRadius = count >= 48 ? 3.8 : 4.4;
  const startRadius = count >= 48 ? 6.2 : 7.0;
  const stopHalf = count >= 48 ? 4.8 : 5.4;
  const strokeW = 4.4;

  const dotsMarkup = puzzle.dots
    .map((dot, idx) => {
      const rawLabel = getDotLabel(idx, mode);
      const pos = computeLabelPos(puzzle.dots, idx, 21);
      const isStart = strokeStarts.has(idx);
      const isRestart = isStart && idx > 0;
      const isStop = disconnectedEnds.has(idx);

      let markerSvg = '';
      let displayLabel = rawLabel;

      if (isStop) {
        // Bold double-square STOP marker so kids immediately see "line ends here — do NOT connect to next!"
        const outerHalf = stopHalf + 3.4;
        markerSvg = `
          <rect x="${(dot.x - outerHalf).toFixed(1)}" y="${(dot.y - outerHalf).toFixed(1)}"
            width="${(outerHalf * 2).toFixed(1)}" height="${(outerHalf * 2).toFixed(1)}" rx="2.4"
            fill="#ffffff" stroke="#111111" stroke-width="1.8" />
          <rect x="${(dot.x - stopHalf).toFixed(1)}" y="${(dot.y - stopHalf).toFixed(1)}"
            width="${(stopHalf * 2).toFixed(1)}" height="${(stopHalf * 2).toFixed(1)}" rx="1.2"
            fill="#111111" />
        `;
        displayLabel = `${rawLabel}■`;
      } else if (isStart) {
        // Star + dashed ring START / RESTART marker
        const ringR = startRadius + 3.8;
        const starPts = buildStarPolygonPoints(dot.x, dot.y, startRadius, startRadius * 0.46);
        markerSvg = `
          <circle cx="${dot.x}" cy="${dot.y}" r="${ringR.toFixed(1)}"
            fill="#ffffff" stroke="#111111" stroke-width="1.6" stroke-dasharray="3.2 2.2" />
          <polygon points="${starPts}" fill="#111111" />
        `;
        if (isRestart || isMultiStroke) {
          displayLabel = `★${rawLabel}`;
        }
      } else {
        markerSvg = `<circle cx="${dot.x}" cy="${dot.y}" r="${dotRadius}" fill="#111111" />`;
      }

      return `
        <g>
          ${markerSvg}
          <text x="${pos.x.toFixed(1)}" y="${pos.y.toFixed(1)}"
            text-anchor="middle" dominant-baseline="central"
            font-size="${fontSize}" font-weight="700"
            fill="#111111" stroke="#ffffff" stroke-width="${strokeW}" paint-order="stroke"
            font-family="'Varela Round', 'Hiragino Maru Gothic ProN', 'Yu Gothic', sans-serif">${displayLabel}</text>
        </g>
      `;
    })
    .join('');

  const startGuide =
    puzzle.dots.length >= 2 && !puzzle.dots[1].newStroke
      ? `<line x1="${puzzle.dots[0].x}" y1="${puzzle.dots[0].y}" x2="${puzzle.dots[1].x}" y2="${puzzle.dots[1].y}" stroke="#777777" stroke-width="1.8" stroke-dasharray="5 5" />`
      : '';

  return `
    <svg viewBox="0 0 600 600" class="${svgClass}" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="14" width="572" height="572" rx="18" fill="#ffffff" stroke="#222222" stroke-width="2" />
      <rect x="22" y="22" width="556" height="556" rx="13" fill="none" stroke="#888888" stroke-width="1" stroke-dasharray="4 4" />
      ${startGuide}
      ${dotsMarkup}
    </svg>
  `;
}

export function renderPrintSheet(
  container: HTMLElement,
  puzzle: PuzzleDef,
  mode: NumberingMode,
): void {
  const rangeText = getModeRangeText(mode, puzzle.dots.length);
  const diffLabel = DIFFICULTY_META[puzzle.difficulty].label;
  const count = puzzle.dots.length;
  const strokes = getStrokes(puzzle.dots, puzzle.closeLoop);
  const isMultiStroke = strokes.length > 1;

  const stopIconSvg = `
    <svg class="print-legend-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" fill="#ffffff" stroke="#111111" stroke-width="2.2" />
      <rect x="7" y="7" width="10" height="10" rx="1.5" fill="#111111" />
    </svg>
  `;
  const startIconSvg = `
    <svg class="print-legend-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#ffffff" stroke="#111111" stroke-width="1.8" stroke-dasharray="3.2 2.2" />
      <polygon points="${buildStarPolygonPoints(12, 12, 6.4, 3.0)}" fill="#111111" />
    </svg>
  `;

  const legendMarkup = isMultiStroke
    ? `
      <div class="print-legend">
        <span class="print-legend-item">${stopIconSvg}<span><strong>■ つき</strong>：ここで おわり（つぎの ばんごうとは つながないよ！）</span></span>
        <span class="print-legend-item">${startIconSvg}<span><strong>★ つき</strong>：べつの ところから さいスタート！（ぜんぶで ${strokes.length} パーツ）</span></span>
      </div>
    `
    : '';

  container.innerHTML = `
    <div class="print-page${isMultiStroke ? ' has-legend' : ''}">
      <div class="print-header">
        <div class="print-title-block">
          <div class="print-brand">つながる！点つなぎパズル（${diffLabel}・${count}てん）</div>
          <h1 class="print-puzzle-title">${escapeHtml(puzzle.title)}</h1>
          <div class="print-meta">モード：${rangeText}　／　じゅんばんに せんを つないでみよう！</div>
        </div>
        <div class="print-name-box">なまえ：______________________</div>
      </div>
      ${legendMarkup}
      <div class="print-frame">
        ${buildPrintWorksheetSvg(puzzle, mode, 'print-svg')}
      </div>
      <div class="print-footer">
        スタートの点（${getDotLabel(0, mode)}）から ${getDotLabel(puzzle.dots.length - 1, mode)} までつなぐと、なにがあらわれるかな？
      </div>
    </div>
  `;
}

export function triggerPuzzlePrint(
  container: HTMLElement,
  puzzle: PuzzleDef,
  mode: NumberingMode,
): void {
  renderPrintSheet(container, puzzle, mode);
  window.print();
}
