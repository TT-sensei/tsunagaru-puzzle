import type { PuzzleDef } from '../types';
import {
  arcPts,
  bgCircle,
  blush,
  circlePts,
  combineStrokes,
  cuteEye,
  decoStar,
  difficultyFromCount,
  polyPath,
  quadPts,
  radialPts,
  smoothPath,
  type Pt,
} from './helpers';

// ============================================================================
// 11. ころころドングリ (Acorn — Easy, 2 strokes, ~19 dots)
// ============================================================================
const acornCap: Pt[] = [
  [164, 244],
  [212, 168],
  [284, 148],
  [300, 108],
  [316, 148],
  [388, 168],
  [436, 244],
  [300, 260],
];
const acornNut: Pt[] = [
  [192, 256],
  [184, 344],
  [228, 424],
  [300, 474],
  [372, 424],
  [416, 344],
  [408, 256],
];
const acornLeaf: Pt[] = [
  [336, 134],
  [412, 112],
  [446, 152],
  [384, 168],
];

const acornDots = combineStrokes([
  { pts: acornCap, closeLoop: true, labelOffset: 22, partName: 'ドングリのぼうし' },
  { pts: acornNut, closeLoop: false, labelOffset: 21, partName: 'ころころのみ' },
  { pts: acornLeaf, closeLoop: true, labelOffset: 18, partName: 'あきのはっぱ' },
]);

// ============================================================================
// 12. にこにこおひさま (Smiling Sun — Easy, 2 strokes, ~24 dots)
// ============================================================================
const sunRays: Pt[] = radialPts(300, 300, 16, (i) => (i % 2 === 0 ? 206 : 148));
const sunFace: Pt[] = circlePts(300, 300, 104, 104, 8, -90);

const sunDots = combineStrokes([
  { pts: sunRays, closeLoop: true, labelOffset: 22, partName: 'きらきらひかり' },
  { pts: sunFace, closeLoop: true, labelOffset: 18, partName: 'にこにこかお' },
]);

// ============================================================================
// 13. なつのアサガオ (Morning Glory — Medium, 7 strokes, ~39 dots)
// ============================================================================
const mgPetal: Pt[] = radialPts(300, 244, 10, (i) => (i % 2 === 0 ? 132 : 108));
const mgStar: Pt[] = radialPts(300, 244, 10, (i) => (i % 2 === 0 ? 58 : 26));
const mgStem: Pt[] = [
  [300, 356],
  [292, 424],
  [308, 496],
];
const mgLeafL: Pt[] = [
  [292, 412],
  [208, 366],
  [144, 404],
  [184, 466],
  [264, 444],
];
const mgLeafR: Pt[] = [
  [308, 424],
  [396, 378],
  [456, 416],
  [416, 474],
  [336, 452],
];
const mgVineL: Pt[] = quadPts([212, 364], [156, 314], [184, 276], 3);
const mgBud: Pt[] = [
  [412, 356],
  [468, 304],
  [484, 344],
];

const morningGloryDots = combineStrokes([
  { pts: mgPetal, closeLoop: true, labelOffset: 22, partName: 'おおきなはなびら' },
  { pts: mgStar, closeLoop: true, labelOffset: 17, partName: 'まんなかのほしもよう' },
  { pts: mgStem, closeLoop: false, labelOffset: 18, partName: 'くき' },
  { pts: mgLeafL, closeLoop: true, labelOffset: 19, partName: 'ひだりのはっぱ' },
  { pts: mgLeafR, closeLoop: true, labelOffset: 19, partName: 'みぎのはっぱ' },
  { pts: mgVineL, closeLoop: false, labelOffset: 17, partName: 'くるくるつる' },
  { pts: mgBud, closeLoop: true, labelOffset: 17, partName: 'ちいさなつぼみ' },
]);

// ============================================================================
// 14. あさやけのふじさん (Mt. Fuji at Sunrise — Hard, 9 strokes, ~48 dots)
// ============================================================================
const fujiMount: Pt[] = [
  [84, 434],
  [174, 336],
  [248, 206],
  [352, 206],
  [426, 336],
  [516, 434],
];
const fujiSnow: Pt[] = [
  [218, 266],
  [262, 286],
  [300, 262],
  [338, 286],
  [382, 266],
];
const fujiSun: Pt[] = arcPts(300, 204, 72, 72, 180, 360, 7);
const fujiCloudL: Pt[] = [
  [92, 244],
  [124, 214],
  [168, 214],
  [192, 244],
  [142, 256],
];
const fujiCloudR: Pt[] = [
  [408, 236],
  [440, 206],
  [484, 206],
  [508, 236],
  [458, 248],
];
const fujiLake: Pt[] = [
  [104, 456],
  [204, 444],
  [300, 464],
  [396, 444],
  [496, 456],
];
const fujiTreeL: Pt[] = [
  [136, 368],
  [174, 424],
  [98, 424],
];
const fujiTreeR: Pt[] = [
  [464, 368],
  [502, 424],
  [426, 424],
];
const fujiRay1: Pt[] = [
  [300, 114],
  [300, 82],
];
const fujiRay2: Pt[] = [
  [226, 134],
  [202, 112],
];
const fujiRay3: Pt[] = [
  [374, 134],
  [398, 112],
];

const mtFujiDots = combineStrokes([
  { pts: fujiMount, closeLoop: true, labelOffset: 22, partName: 'ふじさんのやま' },
  { pts: fujiSnow, closeLoop: false, labelOffset: 17, partName: 'まっしろなゆき' },
  { pts: fujiSun, closeLoop: false, labelOffset: 19, partName: 'あさひのおひさま' },
  { pts: fujiCloudL, closeLoop: true, labelOffset: 17, partName: 'ひだりのくも' },
  { pts: fujiCloudR, closeLoop: true, labelOffset: 17, partName: 'みぎのくも' },
  { pts: fujiLake, closeLoop: false, labelOffset: 18, partName: 'みずうみのなみ' },
  { pts: fujiTreeL, closeLoop: true, labelOffset: 17, partName: 'ひだりのもみのき' },
  { pts: fujiTreeR, closeLoop: true, labelOffset: 17, partName: 'みぎのもみのき' },
  { pts: fujiRay1, closeLoop: false, labelOffset: 16, partName: 'おひさまのひかり' },
  { pts: fujiRay2, closeLoop: false, labelOffset: 16, partName: 'ひだりのひかり' },
  { pts: fujiRay3, closeLoop: false, labelOffset: 16, partName: 'みぎのひかり' },
]);

// ============================================================================
// 15. ながれぼしのよる (Shooting Star Night — Hard, 9 strokes, ~49 dots)
// ============================================================================
const metStar: Pt[] = radialPts(212, 224, 10, (i) => (i % 2 === 0 ? 96 : 44));
const metTailTop: Pt[] = quadPts([288, 178], [392, 148], [504, 158], 5);
const metTailMid: Pt[] = quadPts([304, 218], [412, 198], [512, 218], 5);
const metTailBot: Pt[] = quadPts([288, 266], [392, 252], [486, 286], 5);
const metHillL: Pt[] = [
  [84, 488],
  [164, 412],
  [276, 434],
  [364, 488],
];
const metHillR: Pt[] = [
  [264, 488],
  [384, 396],
  [468, 412],
  [516, 488],
];
const metMini1: Pt[] = radialPts(136, 356, 8, (i) => (i % 2 === 0 ? 28 : 12));
const metMini2: Pt[] = radialPts(444, 344, 8, (i) => (i % 2 === 0 ? 26 : 11));

const meteorNightDots = combineStrokes([
  { pts: metStar, closeLoop: true, labelOffset: 22, partName: 'おおきなながれぼし' },
  { pts: metTailTop, closeLoop: false, labelOffset: 18, partName: 'うえのほしくず' },
  { pts: metTailMid, closeLoop: false, labelOffset: 18, partName: 'まんなかのほしくず' },
  { pts: metTailBot, closeLoop: false, labelOffset: 18, partName: 'したのほしくず' },
  { pts: metHillL, closeLoop: false, labelOffset: 19, partName: 'ひだりのおか' },
  { pts: metHillR, closeLoop: false, labelOffset: 19, partName: 'みぎのおか' },
  { pts: metMini1, closeLoop: true, labelOffset: 16, partName: 'ちいさなほし' },
  { pts: metMini2, closeLoop: true, labelOffset: 16, partName: 'きらきらぼし' },
]);

export const NATURE_PUZZLES_EXTRA: PuzzleDef[] = [
  {
    id: 'acorn',
    title: 'ころころドングリ',
    subtitle: 'あきの もりで みつけた ぼうしつき ドングリ',
    category: 'nature',
    difficulty: difficultyFromCount(acornDots.length),
    inkColor: '#8c4e1c',
    accentColor: '#e3963e',
    spineColor: '#8c4e1c',
    closeLoop: true,
    dots: acornDots,
    svgContent: `
      <defs>
        <linearGradient id="acornGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e39a52"/>
          <stop offset="100%" stop-color="#a85e24"/>
        </linearGradient>
      </defs>
      ${bgCircle('#fff2db', 0.76)}
      <path d="${smoothPath(acornLeaf, true)}" fill="#75c258" stroke="#2e6e24" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(acornNut, true)}" fill="url(#acornGrad)" stroke="#5c2f0e" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(acornCap, true)}" fill="#854a22" stroke="#47240d" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 204 204 L 244 244 M 256 176 L 316 244 M 326 176 L 384 244" stroke="#5c2f0e" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M 396 204 L 356 244 M 344 176 L 284 244 M 274 176 L 216 244" stroke="#5c2f0e" stroke-width="3.5" stroke-linecap="round"/>
      ${cuteEye(264, 336, 9.5)}
      ${cuteEye(336, 336, 9.5)}
      ${blush(242, 362, 12, 7)}
      ${blush(358, 362, 12, 7)}
      <path d="M 284 366 Q 300 380 316 366" fill="none" stroke="#5c2f0e" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'sun',
    title: 'にこにこおひさま',
    subtitle: 'ぽかぽか あたたかい げんきな おひさま',
    category: 'nature',
    difficulty: difficultyFromCount(sunDots.length),
    inkColor: '#d97218',
    accentColor: '#ffd83b',
    spineColor: '#d97218',
    closeLoop: true,
    dots: sunDots,
    svgContent: `
      <defs>
        <radialGradient id="sunFaceGrad" cx="42%" cy="38%" r="65%">
          <stop offset="0%" stop-color="#fff48f"/>
          <stop offset="100%" stop-color="#ffb82e"/>
        </radialGradient>
      </defs>
      ${bgCircle('#dff4ff', 0.78)}
      <path d="${smoothPath(sunRays, true)}" fill="#ff9a2e" stroke="#a64d0c" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sunFace, true)}" fill="url(#sunFaceGrad)" stroke="#a64d0c" stroke-width="5.5"/>
      ${cuteEye(262, 286, 11)}
      ${cuteEye(338, 286, 11)}
      ${blush(236, 318, 16, 9)}
      ${blush(364, 318, 16, 9)}
      <path d="M 272 324 Q 300 352 328 324" fill="none" stroke="#8c3b08" stroke-width="5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'morning_glory',
    title: 'なつのアサガオ',
    subtitle: 'あさに ぱっと さく すずしい おはな',
    category: 'nature',
    difficulty: difficultyFromCount(morningGloryDots.length),
    inkColor: '#5c42b8',
    accentColor: '#9c75f5',
    spineColor: '#5c42b8',
    closeLoop: true,
    dots: morningGloryDots,
    svgContent: `
      <defs>
        <radialGradient id="mgGrad" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#c4a6ff"/>
          <stop offset="100%" stop-color="#6848d6"/>
        </radialGradient>
      </defs>
      ${bgCircle('#eaf5ff', 0.78)}
      <path d="${smoothPath(mgStem, false)}" fill="none" stroke="#489e48" stroke-width="11" stroke-linecap="round"/>
      <path d="${smoothPath(mgVineL, false)}" fill="none" stroke="#58b858" stroke-width="6" stroke-linecap="round"/>
      <path d="${smoothPath(mgLeafL, true)}" fill="#64c25e" stroke="#286e2a" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(mgLeafR, true)}" fill="#64c25e" stroke="#286e2a" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(mgBud, true)}" fill="#9475e8" stroke="#452b8c" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(mgPetal, true)}" fill="url(#mgGrad)" stroke="#3e2685" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(mgStar, true)}" fill="#ffffff" stroke="#8568d6" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="300" cy="244" r="14" fill="#ffe052" stroke="#9e6c0b" stroke-width="3.5"/>
    `,
  },
  {
    id: 'mt_fuji',
    title: 'あさやけのふじさん',
    subtitle: 'まっしろな ゆきぼうしの おおきな おやま',
    category: 'nature',
    difficulty: difficultyFromCount(mtFujiDots.length),
    inkColor: '#2c5ca8',
    accentColor: '#ff705c',
    spineColor: '#2c5ca8',
    closeLoop: true,
    dots: mtFujiDots,
    svgContent: `
      <defs>
        <linearGradient id="fujiGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#689ce8"/>
          <stop offset="100%" stop-color="#3662b5"/>
        </linearGradient>
      </defs>
      ${bgCircle('#ffe8dc', 0.78)}
      <path d="${polyPath(fujiRay1, false)}" stroke="#ff9a38" stroke-width="7" stroke-linecap="round"/>
      <path d="${polyPath(fujiRay2, false)}" stroke="#ff9a38" stroke-width="7" stroke-linecap="round"/>
      <path d="${polyPath(fujiRay3, false)}" stroke="#ff9a38" stroke-width="7" stroke-linecap="round"/>
      <path d="${smoothPath(fujiSun, false)} Z" fill="#ff7052" stroke="#b5331c" stroke-width="5"/>
      <path d="${smoothPath(fujiMount, true)}" fill="url(#fujiGrad)" stroke="#1e3c78" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 248 206 L 352 206 L 382 266 L 338 286 L 300 262 L 262 286 L 218 266 Z" fill="#ffffff" stroke="#5b7ea8" stroke-width="4" stroke-linejoin="round"/>
      <path d="${smoothPath(fujiCloudL, true)}" fill="#ffffff" stroke="#8fa8c4" stroke-width="4"/>
      <path d="${smoothPath(fujiCloudR, true)}" fill="#ffffff" stroke="#8fa8c4" stroke-width="4"/>
      <path d="${polyPath(fujiTreeL, true)}" fill="#489e52" stroke="#1e5c26" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(fujiTreeR, true)}" fill="#489e52" stroke="#1e5c26" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(fujiLake, false)} L 496 520 L 104 520 Z" fill="#7ec8f5" stroke="#2c6ea8" stroke-width="4.5" stroke-linejoin="round"/>
    `,
  },
  {
    id: 'meteor_night',
    title: 'ながれぼしのよる',
    subtitle: 'ねがいごとを かなえる きらきら ながれぼし',
    category: 'nature',
    difficulty: difficultyFromCount(meteorNightDots.length),
    inkColor: '#3a3885',
    accentColor: '#ffd84d',
    spineColor: '#3a3885',
    closeLoop: true,
    dots: meteorNightDots,
    svgContent: `
      ${bgCircle('#2e3366', 0.88)}
      <path d="${smoothPath(metTailTop, false)}" fill="none" stroke="#ffe478" stroke-width="11" stroke-linecap="round"/>
      <path d="${smoothPath(metTailMid, false)}" fill="none" stroke="#ff9ec2" stroke-width="11" stroke-linecap="round"/>
      <path d="${smoothPath(metTailBot, false)}" fill="none" stroke="#78d8ff" stroke-width="11" stroke-linecap="round"/>
      <path d="${polyPath(metStar, true)}" fill="#ffe04d" stroke="#b57a0b" stroke-width="5.5" stroke-linejoin="round"/>
      ${cuteEye(192, 218, 8)}
      ${cuteEye(232, 218, 8)}
      ${blush(178, 238, 10, 5.5)}
      ${blush(246, 238, 10, 5.5)}
      <path d="M 200 240 Q 212 252 224 240" fill="none" stroke="#8c5408" stroke-width="3.8" stroke-linecap="round"/>
      <path d="${polyPath(metMini1, true)}" fill="#fff29e" stroke="#b58414" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="${polyPath(metMini2, true)}" fill="#fff29e" stroke="#b58414" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="${smoothPath(metHillL, false)} Z" fill="#46588c" stroke="#242e52" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(metHillR, false)} Z" fill="#546aa6" stroke="#242e52" stroke-width="5" stroke-linejoin="round"/>
    `,
  },
];
