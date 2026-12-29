import type { PuzzleDef } from '../types';
import {
  arcPts,
  bgCircle,
  circlePts,
  combineStrokes,
  decoStar,
  difficultyFromCount,
  polyPath,
  quadPts,
  smoothPath,
  type Pt,
} from './helpers';

// ============================================================================
// 11. ぴかぴかUFO (Shiny UFO — Easy, 2 strokes, ~20 dots)
// ============================================================================
const ufoSaucer: Pt[] = [
  [104, 316],
  [184, 272],
  [300, 260],
  [416, 272],
  [496, 316],
  [428, 368],
  [300, 384],
  [172, 368],
];
const ufoDome: Pt[] = arcPts(300, 268, 108, 92, 180, 360, 7);
const ufoBeam: Pt[] = [
  [234, 388],
  [184, 492],
  [416, 492],
  [366, 388],
];

const ufoDots = combineStrokes([
  { pts: ufoSaucer, closeLoop: true, labelOffset: 22, partName: 'UFOのえんばん' },
  { pts: ufoDome, closeLoop: false, labelOffset: 20, partName: 'ガラスのドーム' },
  { pts: ufoBeam, closeLoop: false, labelOffset: 19, partName: 'ぴかぴかビーム' },
]);

// ============================================================================
// 12. くるくるヘリコプター (Helicopter — Medium, 7 strokes, ~39 dots)
// ============================================================================
const heliBody: Pt[] = [
  [124, 326],
  [148, 256],
  [242, 224],
  [346, 236],
  [374, 296],
  [346, 362],
  [216, 372],
  [144, 362],
];
const heliWindow: Pt[] = [
  [156, 306],
  [174, 256],
  [252, 244],
  [252, 312],
];
const heliTail: Pt[] = [
  [366, 282],
  [476, 264],
  [496, 226],
  [512, 278],
  [478, 304],
  [366, 324],
];
const heliRotor: Pt[] = [
  [104, 174],
  [264, 174],
  [424, 174],
];
const heliMast: Pt[] = [
  [264, 174],
  [264, 224],
];
const heliSkid: Pt[] = [
  [146, 416],
  [212, 424],
  [326, 424],
  [386, 412],
];
const heliTailRotor: Pt[] = circlePts(496, 268, 24, 24, 4, -45);

const helicopterDots = combineStrokes([
  { pts: heliBody, closeLoop: true, labelOffset: 22, partName: 'ヘリのからだ' },
  { pts: heliWindow, closeLoop: true, labelOffset: 17, partName: 'まえのまど' },
  { pts: heliTail, closeLoop: false, labelOffset: 20, partName: 'うしろのしっぽ' },
  { pts: heliRotor, closeLoop: false, labelOffset: 19, partName: 'おおきなプロペラ' },
  { pts: heliMast, closeLoop: false, labelOffset: 16, partName: 'プロペラのじく' },
  { pts: heliSkid, closeLoop: false, labelOffset: 19, partName: 'ちゃくりくのあし' },
  { pts: heliTailRotor, closeLoop: true, labelOffset: 16, partName: 'うしろのプロペラ' },
]);

// ============================================================================
// 13. まもるよパトカー (Police Car — Medium, 8 strokes, ~41 dots)
// ============================================================================
const polBody: Pt[] = [
  [98, 384],
  [102, 308],
  [184, 292],
  [234, 212],
  [374, 212],
  [426, 292],
  [502, 308],
  [502, 384],
];
const polSiren: Pt[] = [
  [272, 210],
  [280, 168],
  [324, 168],
  [332, 210],
];
const polWinL: Pt[] = [
  [244, 228],
  [298, 228],
  [298, 286],
  [208, 286],
];
const polWinR: Pt[] = [
  [316, 228],
  [368, 228],
  [404, 286],
  [316, 286],
];
const polWheelL: Pt[] = circlePts(192, 392, 46, 46, 6, -90);
const polWheelR: Pt[] = circlePts(412, 392, 46, 46, 6, -90);
const polStripe: Pt[] = [
  [104, 344],
  [300, 344],
  [496, 344],
];
const polFlash: Pt[] = [
  [248, 152],
  [302, 128],
  [356, 152],
];

const policeCarDots = combineStrokes([
  { pts: polBody, closeLoop: true, labelOffset: 22, partName: 'パトカーのボディ' },
  { pts: polSiren, closeLoop: false, labelOffset: 18, partName: 'あかいサイレン' },
  { pts: polWinL, closeLoop: true, labelOffset: 17, partName: 'うしろのまど' },
  { pts: polWinR, closeLoop: true, labelOffset: 17, partName: 'まえのまど' },
  { pts: polWheelL, closeLoop: true, labelOffset: 18, partName: 'うしろのタイヤ' },
  { pts: polWheelR, closeLoop: true, labelOffset: 18, partName: 'まえのタイヤ' },
  { pts: polStripe, closeLoop: false, labelOffset: 17, partName: 'しろくろライン' },
  { pts: polFlash, closeLoop: false, labelOffset: 18, partName: 'ぴかぴかひかり' },
]);

// ============================================================================
// 14. ちからもちショベルカー (Excavator — Hard, 9 strokes, ~48 dots)
// ============================================================================
const excCab: Pt[] = [
  [124, 356],
  [124, 266],
  [192, 266],
  [212, 186],
  [316, 186],
  [334, 266],
  [334, 356],
];
const excWin: Pt[] = [
  [226, 206],
  [302, 206],
  [314, 278],
  [212, 278],
];
const excBoom1: Pt[] = [
  [332, 276],
  [412, 152],
  [446, 174],
  [356, 306],
];
const excBoom2: Pt[] = [
  [418, 176],
  [478, 286],
  [448, 302],
  [398, 204],
];
const excBucket: Pt[] = [
  [468, 294],
  [522, 336],
  [504, 404],
  [444, 412],
  [428, 356],
];
const excTrack: Pt[] = [
  [124, 376],
  [336, 376],
  [364, 414],
  [336, 452],
  [124, 452],
  [96, 414],
];
const excWheel1: Pt[] = circlePts(148, 414, 24, 24, 4, -45);
const excWheel2: Pt[] = circlePts(230, 414, 24, 24, 4, -45);
const excWheel3: Pt[] = circlePts(312, 414, 24, 24, 4, -45);

const excavatorDots = combineStrokes([
  { pts: excCab, closeLoop: true, labelOffset: 22, partName: 'うんてんせき' },
  { pts: excWin, closeLoop: true, labelOffset: 17, partName: 'まど' },
  { pts: excBoom1, closeLoop: true, labelOffset: 18, partName: 'ながいアーム' },
  { pts: excBoom2, closeLoop: true, labelOffset: 18, partName: 'うでのさき' },
  { pts: excBucket, closeLoop: true, labelOffset: 19, partName: 'おおきなバケット' },
  { pts: excTrack, closeLoop: true, labelOffset: 20, partName: 'キャタピラ' },
  { pts: excWheel1, closeLoop: true, labelOffset: 16, partName: 'ひだりのしゃりん' },
  { pts: excWheel2, closeLoop: true, labelOffset: 16, partName: 'まんなかのしゃりん' },
  { pts: excWheel3, closeLoop: true, labelOffset: 16, partName: 'みぎのしゃりん' },
]);

// ============================================================================
// 15. ぼうけんのほせん (Adventure Galleon Ship — Hard, 9 strokes, ~50 dots)
// ============================================================================
const shipHull: Pt[] = [
  [96, 354],
  [144, 360],
  [196, 366],
  [404, 366],
  [456, 346],
  [504, 326],
  [468, 444],
  [300, 448],
  [144, 444],
];
const shipMast: Pt[] = [
  [300, 362],
  [300, 244],
  [300, 126],
];
const shipMainSail: Pt[] = [
  [216, 178],
  [386, 178],
  [414, 260],
  [386, 336],
  [216, 336],
  [244, 260],
];
const shipTopSail: Pt[] = [
  [242, 128],
  [358, 128],
  [374, 168],
  [226, 168],
];
const shipFlag: Pt[] = [
  [300, 126],
  [376, 98],
  [356, 114],
  [376, 128],
];
const shipPort1: Pt[] = circlePts(208, 404, 20, 20, 4, -45);
const shipPort2: Pt[] = circlePts(300, 404, 20, 20, 4, -45);
const shipPort3: Pt[] = circlePts(392, 404, 20, 20, 4, -45);
const shipWaves: Pt[] = [
  [78, 474],
  [152, 456],
  [226, 478],
  [300, 456],
  [374, 478],
  [448, 456],
  [522, 474],
];
const shipSun: Pt[] = quadPts([112, 162], [142, 126], [178, 152], 3);

const pirateShipDots = combineStrokes([
  { pts: shipHull, closeLoop: true, labelOffset: 22, partName: 'おおきなふね' },
  { pts: shipMast, closeLoop: false, labelOffset: 17, partName: 'マストのはしら' },
  { pts: shipMainSail, closeLoop: true, labelOffset: 19, partName: 'おおきなほ' },
  { pts: shipTopSail, closeLoop: true, labelOffset: 17, partName: 'うえのほ' },
  { pts: shipFlag, closeLoop: true, labelOffset: 17, partName: 'ぼうけんのはた' },
  { pts: shipPort1, closeLoop: true, labelOffset: 16, partName: 'ひだりのまるまど' },
  { pts: shipPort2, closeLoop: true, labelOffset: 16, partName: 'まんなかのまるまど' },
  { pts: shipPort3, closeLoop: true, labelOffset: 16, partName: 'みぎのまるまど' },
  { pts: shipWaves, closeLoop: false, labelOffset: 19, partName: 'うみのなみ' },
  { pts: shipSun, closeLoop: false, labelOffset: 17, partName: 'かもめ' },
]);

export const VEHICLE_PUZZLES_EXTRA: PuzzleDef[] = [
  {
    id: 'ufo',
    title: 'ぴかぴかUFO',
    subtitle: 'ほしぞらを びゅーんと とぶ うちゅうせん',
    category: 'vehicles',
    difficulty: difficultyFromCount(ufoDots.length),
    inkColor: '#5c46a8',
    accentColor: '#75e6d4',
    spineColor: '#5c46a8',
    closeLoop: true,
    dots: ufoDots,
    svgContent: `
      <defs>
        <linearGradient id="ufoGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c4b5fd"/>
          <stop offset="100%" stop-color="#7c5cd6"/>
        </linearGradient>
      </defs>
      ${bgCircle('#e8e4ff', 0.78)}
      ${decoStar(124, 156, 13, '#ffd454')}
      ${decoStar(474, 168, 12, '#ffd454')}
      ${decoStar(456, 444, 10, '#ff9ec2')}
      <path d="${polyPath(ufoBeam, true)}" fill="#fff29e" opacity="0.58"/>
      <path d="${smoothPath(ufoDome, false)} Z" fill="#b8f2ff" stroke="#3c5e85" stroke-width="5"/>
      <ellipse cx="268" cy="216" rx="22" ry="12" transform="rotate(-24 268 216)" fill="#ffffff" opacity="0.65"/>
      <path d="${smoothPath(ufoSaucer, true)}" fill="url(#ufoGrad)" stroke="#3b2675" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="192" cy="322" r="14" fill="#ffe052" stroke="#8a5a0b" stroke-width="3.5"/>
      <circle cx="300" cy="336" r="15" fill="#75f0c8" stroke="#1f755c" stroke-width="3.5"/>
      <circle cx="408" cy="322" r="14" fill="#ff85a8" stroke="#8a2448" stroke-width="3.5"/>
    `,
  },
  {
    id: 'helicopter',
    title: 'くるくるヘリコプター',
    subtitle: 'プロペラ まわして おそらを パトロール',
    category: 'vehicles',
    difficulty: difficultyFromCount(helicopterDots.length),
    inkColor: '#2d7d6e',
    accentColor: '#ffd452',
    spineColor: '#2d7d6e',
    closeLoop: true,
    dots: helicopterDots,
    svgContent: `
      ${bgCircle('#dff5ff', 0.78)}
      <path d="${polyPath(heliSkid, false)}" fill="none" stroke="#475569" stroke-width="11" stroke-linecap="round"/>
      <line x1="212" y1="368" x2="212" y2="424" stroke="#475569" stroke-width="9" stroke-linecap="round"/>
      <line x1="316" y1="364" x2="316" y2="424" stroke="#475569" stroke-width="9" stroke-linecap="round"/>
      <path d="${polyPath(heliMast, false)}" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
      <path d="${polyPath(heliRotor, false)}" stroke="#2e3a4d" stroke-width="12" stroke-linecap="round"/>
      <circle cx="264" cy="174" r="12" fill="#ffd452" stroke="#8a560b" stroke-width="4"/>
      <path d="${polyPath(heliTail, true)}" fill="#44b89d" stroke="#1d5c4e" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(heliTailRotor, true)}" fill="#ffd452" stroke="#8a560b" stroke-width="4"/>
      <path d="${smoothPath(heliBody, true)}" fill="#44b89d" stroke="#1d5c4e" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(heliWindow, true)}" fill="#c9f2ff" stroke="#1d5c4e" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="272" y="294" width="66" height="22" rx="8" fill="#ffd452" stroke="#8a560b" stroke-width="3.5"/>
    `,
  },
  {
    id: 'police_car',
    title: 'まもるよパトカー',
    subtitle: 'サイレン ぴかぴか まちの ヒーロー',
    category: 'vehicles',
    difficulty: difficultyFromCount(policeCarDots.length),
    inkColor: '#2c3a59',
    accentColor: '#eb4444',
    spineColor: '#2c3a59',
    closeLoop: true,
    dots: policeCarDots,
    svgContent: `
      ${bgCircle('#e6f0ff', 0.78)}
      <path d="${polyPath(polFlash, false)}" fill="none" stroke="#ffd452" stroke-width="7" stroke-linecap="round" stroke-dasharray="12 10"/>
      <path d="${polyPath(polSiren, true)}" fill="#eb3b3b" stroke="#7a1616" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(polBody, true)}" fill="#ffffff" stroke="#1e2638" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 100 344 L 500 344 L 500 384 L 100 384 Z" fill="#2c3345"/>
      <path d="${polyPath(polWinL, true)}" fill="#c4ebff" stroke="#1e2638" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(polWinR, true)}" fill="#c4ebff" stroke="#1e2638" stroke-width="4.5" stroke-linejoin="round"/>
      ${decoStar(300, 318, 16, '#ffd452')}
      <path d="${smoothPath(polWheelL, true)}" fill="#262a36" stroke="#14171f" stroke-width="5"/>
      <circle cx="192" cy="392" r="20" fill="#e6ecf5"/>
      <path d="${smoothPath(polWheelR, true)}" fill="#262a36" stroke="#14171f" stroke-width="5"/>
      <circle cx="412" cy="392" r="20" fill="#e6ecf5"/>
    `,
  },
  {
    id: 'excavator',
    title: 'ちからもちショベルカー',
    subtitle: 'ザクザク つちを ほる はたらく くるま',
    category: 'vehicles',
    difficulty: difficultyFromCount(excavatorDots.length),
    inkColor: '#b87a0e',
    accentColor: '#ffd43b',
    spineColor: '#b87a0e',
    closeLoop: true,
    dots: excavatorDots,
    svgContent: `
      ${bgCircle('#fff5d6', 0.76)}
      <ellipse cx="300" cy="466" rx="200" ry="24" fill="#d4b48c" opacity="0.65"/>
      <path d="${polyPath(excBoom1, true)}" fill="#ffca28" stroke="#7d4f0a" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(excBoom2, true)}" fill="#ffb820" stroke="#7d4f0a" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(excBucket, true)}" fill="#5c6878" stroke="#2c3340" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(excCab, true)}" fill="#ffd43b" stroke="#7d4f0a" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(excWin, true)}" fill="#c4ebff" stroke="#365c7d" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(excTrack, true)}" fill="#3e4554" stroke="#1e222b" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(excWheel1, true)}" fill="#ffd43b" stroke="#1e222b" stroke-width="4.5"/>
      <path d="${smoothPath(excWheel2, true)}" fill="#ffd43b" stroke="#1e222b" stroke-width="4.5"/>
      <path d="${smoothPath(excWheel3, true)}" fill="#ffd43b" stroke="#1e222b" stroke-width="4.5"/>
    `,
  },
  {
    id: 'pirate_ship',
    title: 'ぼうけんのほせん',
    subtitle: 'たからじまへ しゅっぱつ！ おおきな ほせん',
    category: 'vehicles',
    difficulty: difficultyFromCount(pirateShipDots.length),
    inkColor: '#7a4424',
    accentColor: '#eb4d5c',
    spineColor: '#7a4424',
    closeLoop: true,
    dots: pirateShipDots,
    svgContent: `
      ${bgCircle('#dff4ff', 0.78)}
      <path d="${smoothPath(shipSun, false)}" fill="none" stroke="#36628a" stroke-width="4.5" stroke-linecap="round"/>
      <path d="${polyPath(shipMast, false)}" stroke="#6e3e1c" stroke-width="12" stroke-linecap="round"/>
      <path d="${polyPath(shipFlag, true)}" fill="#eb4444" stroke="#7a1b1b" stroke-width="4" stroke-linejoin="round"/>
      <path d="${smoothPath(shipTopSail, true)}" fill="#fffaf0" stroke="#8c6d4f" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(shipMainSail, true)}" fill="#fffaf0" stroke="#8c6d4f" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 236 244 L 404 244 L 398 280 L 236 280 Z" fill="#eb4444" opacity="0.88"/>
      <path d="${polyPath(shipHull, true)}" fill="#a65c2e" stroke="#592c12" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(shipPort1, true)}" fill="#ffd452" stroke="#592c12" stroke-width="4"/>
      <path d="${smoothPath(shipPort2, true)}" fill="#ffd452" stroke="#592c12" stroke-width="4"/>
      <path d="${smoothPath(shipPort3, true)}" fill="#ffd452" stroke="#592c12" stroke-width="4"/>
      <path d="${smoothPath(shipWaves, false)} L 522 528 L 78 528 Z" fill="#68c2f5" stroke="#2d7ab8" stroke-width="4.5" stroke-linejoin="round"/>
    `,
  },
];
