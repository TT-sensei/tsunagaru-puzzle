import type { PuzzleDef } from '../types';
import {
  bgCircle,
  blush,
  circlePts,
  combineStrokes,
  cuteEye,
  decoStar,
  difficultyFromCount,
  polyPath,
  quadPts,
  smoothPath,
  type Pt,
} from './helpers';

// ============================================================================
// 1. あまいイチゴ (Sweet Strawberry — Easy, ~26 dots, 5 strokes)
// ============================================================================
const berryBody: Pt[] = [
  [300, 182],
  [394, 198],
  [446, 272],
  [424, 372],
  [358, 456],
  [300, 492],
  [242, 456],
  [176, 372],
  [154, 272],
  [206, 198],
];
const berryCalyx: Pt[] = [
  [184, 204],
  [244, 168],
  [272, 212],
  [300, 162],
  [328, 212],
  [356, 168],
  [416, 204],
];
const berryStem: Pt[] = [
  [300, 162],
  [308, 112],
  [346, 98],
];
const berryShine: Pt[] = quadPts([210, 266], [202, 318], [224, 366], 3);
const berrySeeds: Pt[] = [
  [264, 294],
  [336, 294],
  [300, 366],
];

const strawberryDots = combineStrokes([
  { pts: berryBody, closeLoop: true, labelOffset: 22, partName: 'まっかなイチゴ' },
  { pts: berryCalyx, closeLoop: false, labelOffset: 20, partName: 'みどりのヘタ' },
  { pts: berryStem, closeLoop: false, labelOffset: 18, partName: 'くき' },
  { pts: berryShine, closeLoop: false, labelOffset: 17, partName: 'つやつやハイライト' },
  { pts: berrySeeds, closeLoop: false, labelOffset: 17, partName: 'つぶつぶたね' },
]);

// ============================================================================
// 2. いちごショートケーキ (Strawberry Shortcake — Easy, ~30 dots, 6 strokes)
// ============================================================================
const cakeBody: Pt[] = [
  [152, 268],
  [448, 268],
  [448, 424],
  [152, 424],
];
const cakeCreamTop: Pt[] = [
  [144, 268],
  [196, 240],
  [252, 268],
  [300, 240],
  [348, 268],
  [404, 240],
  [456, 268],
];
const cakeLayer1: Pt[] = [
  [156, 326],
  [300, 326],
  [444, 326],
];
const cakeLayer2: Pt[] = [
  [156, 376],
  [300, 376],
  [444, 376],
];
const cakeBerry: Pt[] = [
  [300, 142],
  [344, 178],
  [332, 234],
  [268, 234],
  [256, 178],
];
const cakePlate: Pt[] = [
  [92, 428],
  [164, 466],
  [300, 474],
  [436, 466],
  [508, 428],
];

const shortcakeDots = combineStrokes([
  { pts: cakeBody, closeLoop: true, labelOffset: 22, partName: 'スポンジケーキ' },
  { pts: cakeCreamTop, closeLoop: false, labelOffset: 20, partName: 'ふわふわクリーム' },
  { pts: cakeBerry, closeLoop: true, labelOffset: 19, partName: 'うえのイチゴ' },
  { pts: cakeLayer1, closeLoop: false, labelOffset: 17, partName: 'クリームのそう' },
  { pts: cakeLayer2, closeLoop: false, labelOffset: 17, partName: 'イチゴのそう' },
  { pts: cakePlate, closeLoop: false, labelOffset: 20, partName: 'おさら' },
]);

// ============================================================================
// 3. トリプルアイス (Triple Ice Cream — Medium, ~38 dots, 6 strokes)
// ============================================================================
const iceCone: Pt[] = [
  [212, 336],
  [388, 336],
  [344, 434],
  [300, 514],
  [256, 434],
];
const iceWaffle1: Pt[] = [
  [234, 376],
  [366, 376],
];
const iceWaffle2: Pt[] = [
  [260, 426],
  [340, 426],
];
const iceScoopBot: Pt[] = [
  [196, 328],
  [184, 272],
  [232, 238],
  [368, 238],
  [416, 272],
  [404, 328],
];
const iceScoopTop: Pt[] = [
  [222, 234],
  [214, 174],
  [262, 134],
  [338, 134],
  [386, 174],
  [378, 234],
];
const iceCherry: Pt[] = circlePts(300, 108, 26, 24, 5, -90);
const iceStem: Pt[] = quadPts([308, 86], [338, 62], [364, 72], 3);

const icecreamDots = combineStrokes([
  { pts: iceCone, closeLoop: true, labelOffset: 22, partName: 'ワッフルコーン' },
  { pts: iceWaffle1, closeLoop: false, labelOffset: 17, partName: 'コーンのもよう' },
  { pts: iceWaffle2, closeLoop: false, labelOffset: 17, partName: 'コーンのしたもよう' },
  { pts: iceScoopBot, closeLoop: false, labelOffset: 20, partName: 'したのアイス' },
  { pts: iceScoopTop, closeLoop: false, labelOffset: 20, partName: 'うえのアイス' },
  { pts: iceCherry, closeLoop: true, labelOffset: 18, partName: 'チェリー' },
  { pts: iceStem, closeLoop: false, labelOffset: 17, partName: 'チェリーのくき' },
]);

// ============================================================================
// 4. おでかけおべんとう (Picnic Bento Box — Hard, ~48 dots, 7 strokes)
// ============================================================================
const bentoBox: Pt[] = [
  [124, 168],
  [476, 168],
  [498, 224],
  [498, 396],
  [476, 452],
  [124, 452],
  [102, 396],
  [102, 224],
];
const bentoDivider: Pt[] = [
  [308, 174],
  [308, 310],
  [308, 446],
];
const bentoOnigiri: Pt[] = [
  [206, 212],
  [272, 304],
  [254, 344],
  [158, 344],
  [140, 304],
];
const bentoNori: Pt[] = [
  [176, 304],
  [236, 304],
  [236, 344],
  [176, 344],
];
const bentoTamago: Pt[] = [
  [344, 212],
  [456, 212],
  [456, 286],
  [344, 286],
];
const bentoTomato: Pt[] = circlePts(380, 376, 36, 36, 6, -90);
const bentoOctopus: Pt[] = [
  [434, 336],
  [472, 336],
  [478, 398],
  [452, 422],
  [426, 398],
];
const bentoChopsticks: Pt[] = [
  [146, 114],
  [454, 114],
];

const bentoDots = combineStrokes([
  { pts: bentoBox, closeLoop: true, labelOffset: 22, partName: 'おべんとうばこ' },
  { pts: bentoDivider, closeLoop: false, labelOffset: 17, partName: 'しきり' },
  { pts: bentoOnigiri, closeLoop: true, labelOffset: 18, partName: 'おにぎり' },
  { pts: bentoNori, closeLoop: true, labelOffset: 16, partName: 'のり' },
  { pts: bentoTamago, closeLoop: true, labelOffset: 18, partName: 'たまごやき' },
  { pts: bentoTomato, closeLoop: true, labelOffset: 17, partName: 'プチトマト' },
  { pts: bentoOctopus, closeLoop: true, labelOffset: 17, partName: 'タコさんウインナー' },
  { pts: bentoChopsticks, closeLoop: false, labelOffset: 18, partName: 'おはし' },
]);

// ============================================================================
// 5. まっかなリンゴ (Red Apple — Easy, 2 simple strokes, ~16 dots)
// ============================================================================
const appleBody: Pt[] = [
  [300, 194],
  [364, 174],
  [434, 214],
  [456, 294],
  [434, 386],
  [376, 456],
  [300, 444],
  [224, 456],
  [166, 386],
  [144, 294],
  [166, 214],
  [236, 174],
];
const appleLeaf: Pt[] = [
  [300, 184],
  [336, 124],
  [404, 128],
  [364, 174],
];

const appleDots = combineStrokes([
  { pts: appleBody, closeLoop: true, labelOffset: 22, partName: 'まっかなリンゴ' },
  { pts: appleLeaf, closeLoop: true, labelOffset: 19, partName: 'みどりのはっぱ' },
]);

// ============================================================================
// 6. ぷるぷるプリン (Custard Pudding — Easy, outline-only, 1 stroke)
// ============================================================================
const puddingOutline: Pt[] = [
  [224, 184],
  [300, 172],
  [376, 184],
  [408, 256],
  [434, 344],
  [448, 412],
  [504, 424],
  [468, 464],
  [300, 478],
  [132, 464],
  [96, 424],
  [152, 412],
  [166, 344],
  [192, 256],
];

const puddingDots = combineStrokes([
  { pts: puddingOutline, closeLoop: true, labelOffset: 22, partName: 'プリンのシルエット' },
]);

// ============================================================================
// 7. チョコリングドーナツ (Chocolate Donut — Medium, ~36 dots, 6 strokes)
// ============================================================================
const donutOuter: Pt[] = circlePts(300, 300, 168, 158, 12, -90);
const donutHole: Pt[] = circlePts(300, 300, 62, 58, 6, -90);
const donutGlaze: Pt[] = [
  [142, 312],
  [184, 344],
  [226, 316],
  [264, 366],
  [300, 336],
  [342, 368],
  [382, 326],
  [424, 348],
  [458, 308],
];
const donutSprinkle1: Pt[] = [
  [212, 212],
  [244, 186],
];
const donutSprinkle2: Pt[] = [
  [348, 186],
  [386, 212],
];
const donutSprinkle3: Pt[] = [
  [284, 168],
  [316, 168],
];
const donutBiteStar: Pt[] = [
  [464, 152],
  [488, 178],
  [464, 204],
];

const donutDots = combineStrokes([
  { pts: donutOuter, closeLoop: true, labelOffset: 22, partName: 'ふわふわドーナツ' },
  { pts: donutHole, closeLoop: true, labelOffset: 17, partName: 'まんなかのあな' },
  { pts: donutGlaze, closeLoop: false, labelOffset: 17, partName: 'とろーりチョコ' },
  { pts: donutSprinkle1, closeLoop: false, labelOffset: 16, partName: 'ひだりのトッピング' },
  { pts: donutSprinkle2, closeLoop: false, labelOffset: 16, partName: 'みぎのトッピング' },
  { pts: donutSprinkle3, closeLoop: false, labelOffset: 16, partName: 'うえのトッピング' },
  { pts: donutBiteStar, closeLoop: false, labelOffset: 18, partName: 'きらきらマーク' },
]);

// ============================================================================
// 8. なつのスイカ (Summer Watermelon — Medium, ~38 dots, 6 strokes)
// ============================================================================
const melonOuter: Pt[] = [
  [104, 256],
  [496, 256],
  [478, 346],
  [424, 418],
  [344, 456],
  [256, 456],
  [176, 418],
  [122, 346],
];
const melonInner: Pt[] = [
  [142, 286],
  [164, 356],
  [224, 408],
  [300, 424],
  [376, 408],
  [436, 356],
  [458, 286],
];
const melonTopLine: Pt[] = [
  [142, 286],
  [300, 286],
  [458, 286],
];
const melonSeed1: Pt[] = [
  [212, 326],
  [244, 366],
  [276, 326],
];
const melonSeed2: Pt[] = [
  [324, 326],
  [356, 366],
  [388, 326],
];
const melonSmile: Pt[] = quadPts([264, 212], [300, 184], [336, 212], 3);
const melonDropL: Pt[] = [
  [124, 184],
  [156, 152],
  [184, 184],
];
const melonDropR: Pt[] = [
  [416, 184],
  [444, 152],
  [476, 184],
];

const watermelonDots = combineStrokes([
  { pts: melonOuter, closeLoop: true, labelOffset: 22, partName: 'スイカのかわ' },
  { pts: melonInner, closeLoop: false, labelOffset: 17, partName: 'あかいスイカ' },
  { pts: melonTopLine, closeLoop: false, labelOffset: 17, partName: 'うえのライン' },
  { pts: melonSeed1, closeLoop: false, labelOffset: 16, partName: 'ひだりのたね' },
  { pts: melonSeed2, closeLoop: false, labelOffset: 16, partName: 'みぎのたね' },
  { pts: melonSmile, closeLoop: false, labelOffset: 18, partName: 'なつのおひさま' },
  { pts: melonDropL, closeLoop: false, labelOffset: 18, partName: 'ひだりのしずく' },
  { pts: melonDropR, closeLoop: false, labelOffset: 18, partName: 'みぎのしずく' },
]);

// ============================================================================
// 9. フルーツパフェ (Fruit Parfait — Hard, ~50 dots, 8 strokes)
// ============================================================================
const parfaitGlass: Pt[] = [
  [184, 248],
  [416, 248],
  [388, 356],
  [324, 412],
  [276, 412],
  [212, 356],
];
const parfaitStem: Pt[] = [
  [284, 416],
  [284, 468],
  [216, 496],
  [384, 496],
  [316, 468],
  [316, 416],
];
const parfaitCream: Pt[] = [
  [176, 244],
  [188, 198],
  [244, 178],
  [300, 156],
  [356, 178],
  [412, 198],
  [424, 244],
];
const parfaitScoopL: Pt[] = circlePts(248, 212, 36, 32, 5, -90);
const parfaitScoopR: Pt[] = circlePts(352, 212, 36, 32, 5, -90);
const parfaitBerry: Pt[] = [
  [300, 88],
  [336, 124],
  [324, 162],
  [276, 162],
  [264, 124],
];
const parfaitWafer: Pt[] = [
  [376, 178],
  [434, 102],
  [468, 126],
  [408, 198],
];
const parfaitSpoon: Pt[] = [
  [224, 178],
  [162, 106],
  [136, 128],
  [196, 198],
];
const parfaitLayer1: Pt[] = [
  [208, 304],
  [300, 316],
  [392, 304],
];
const parfaitLayer2: Pt[] = [
  [234, 356],
  [300, 368],
  [366, 356],
];

const parfaitDots = combineStrokes([
  { pts: parfaitGlass, closeLoop: true, labelOffset: 22, partName: 'パフェのグラス' },
  { pts: parfaitStem, closeLoop: false, labelOffset: 20, partName: 'グラスのあし' },
  { pts: parfaitCream, closeLoop: false, labelOffset: 20, partName: 'ふわふわクリーム' },
  { pts: parfaitScoopL, closeLoop: true, labelOffset: 16, partName: 'ひだりのアイス' },
  { pts: parfaitScoopR, closeLoop: true, labelOffset: 16, partName: 'みぎのアイス' },
  { pts: parfaitBerry, closeLoop: true, labelOffset: 18, partName: 'てっぺんのイチゴ' },
  { pts: parfaitWafer, closeLoop: false, labelOffset: 18, partName: 'サクサクウエハース' },
  { pts: parfaitSpoon, closeLoop: false, labelOffset: 18, partName: 'ながいスプーン' },
  { pts: parfaitLayer1, closeLoop: false, labelOffset: 16, partName: 'フルーツのそう' },
  { pts: parfaitLayer2, closeLoop: false, labelOffset: 16, partName: 'ゼリーのそう' },
]);

// ============================================================================
// 10. あったかラーメン (Steaming Ramen — Hard, ~50 dots, 8 strokes)
// ============================================================================
const ramenBowl: Pt[] = [
  [112, 268],
  [488, 268],
  [468, 366],
  [404, 434],
  [196, 434],
  [132, 366],
];
const ramenFoot: Pt[] = [
  [218, 436],
  [212, 476],
  [388, 476],
  [382, 436],
];
const ramenRim: Pt[] = [
  [136, 316],
  [300, 326],
  [464, 316],
];
const ramenNaruto: Pt[] = circlePts(224, 242, 38, 34, 6, -90);
const ramenEgg: Pt[] = circlePts(368, 242, 40, 34, 6, -90);
const ramenNori1: Pt[] = [
  [148, 266],
  [132, 168],
  [194, 168],
  [202, 248],
];
const ramenNori2: Pt[] = [
  [404, 248],
  [412, 168],
  [468, 168],
  [452, 266],
];
const ramenChopsticks: Pt[] = [
  [234, 134],
  [496, 108],
  [496, 136],
  [234, 152],
];
const ramenSteamL: Pt[] = quadPts([236, 118], [216, 84], [244, 58], 3);
const ramenSteamR: Pt[] = quadPts([336, 118], [316, 84], [344, 58], 3);

const ramenDots = combineStrokes([
  { pts: ramenBowl, count: 12, smooth: true, closeLoop: true, labelOffset: 22, partName: 'どんぶり' },
  { pts: ramenFoot, closeLoop: false, labelOffset: 19, partName: 'どんぶりのあし' },
  { pts: ramenRim, closeLoop: false, labelOffset: 17, partName: 'どんぶりのもよう' },
  { pts: ramenNaruto, closeLoop: true, labelOffset: 17, partName: 'くるくるナルト' },
  { pts: ramenEgg, closeLoop: true, labelOffset: 17, partName: 'にたまご' },
  { pts: ramenNori1, closeLoop: false, labelOffset: 18, partName: 'ひだりのノリ' },
  { pts: ramenNori2, closeLoop: false, labelOffset: 18, partName: 'みぎのノリ' },
  { pts: ramenChopsticks, closeLoop: false, labelOffset: 18, partName: 'おはし' },
  { pts: ramenSteamL, closeLoop: false, labelOffset: 17, partName: 'ほかほかゆげ' },
  { pts: ramenSteamR, closeLoop: false, labelOffset: 17, partName: 'ゆげもういっぽん' },
]);

export const FOOD_PUZZLES: PuzzleDef[] = [
  {
    id: 'strawberry',
    title: 'あまいイチゴ',
    subtitle: 'つやつや まっかな はるのイチゴ',
    category: 'food',
    difficulty: difficultyFromCount(strawberryDots.length),
    inkColor: '#c92e4b',
    accentColor: '#56a85c',
    spineColor: '#c93852',
    closeLoop: true,
    dots: strawberryDots,
    svgContent: `
      <defs>
        <radialGradient id="berryGrad" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stop-color="#ff7890"/>
          <stop offset="55%" stop-color="#e83553"/>
          <stop offset="100%" stop-color="#b51b37"/>
        </radialGradient>
      </defs>
      ${bgCircle('#ffe8ee', 0.72)}
      ${decoStar(124, 168, 11, '#ffd454')}
      ${decoStar(478, 174, 10, '#ffd454')}
      <path d="${smoothPath(berryBody, true)}" fill="url(#berryGrad)" stroke="#7a1226" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(berryStem, false)}" fill="none" stroke="#3c7d3c" stroke-width="11" stroke-linecap="round"/>
      <path d="${polyPath(berryCalyx, true)}" fill="#65bd63" stroke="#2c6330" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(berryShine, false)}" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.55"/>
      <ellipse cx="264" cy="294" rx="5.5" ry="9" fill="#ffe680"/>
      <ellipse cx="336" cy="294" rx="5.5" ry="9" fill="#ffe680"/>
      <ellipse cx="300" cy="366" rx="5.5" ry="9" fill="#ffe680"/>
      <ellipse cx="238" cy="366" rx="5" ry="8" fill="#ffe680"/>
      <ellipse cx="362" cy="366" rx="5" ry="8" fill="#ffe680"/>
      <ellipse cx="300" cy="432" rx="5" ry="8" fill="#ffe680"/>
      ${blush(244, 326, 12, 6)}
      ${blush(356, 326, 12, 6)}
    `,
  },
  {
    id: 'shortcake',
    title: 'いちごショートケーキ',
    subtitle: 'ふわふわ クリームの おいわいケーキ',
    category: 'food',
    difficulty: difficultyFromCount(shortcakeDots.length),
    inkColor: '#c94967',
    accentColor: '#f5b841',
    spineColor: '#c94967',
    closeLoop: true,
    dots: shortcakeDots,
    svgContent: `
      ${bgCircle('#fff0f5', 0.75)}
      ${decoStar(116, 184, 11, '#ffd454')}
      ${decoStar(484, 178, 12, '#ffd454')}
      <path d="${smoothPath(cakePlate, true)}" fill="#e3f0fa" stroke="#5c7d99" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(cakeBody, true)}" fill="#ffe8a8" stroke="#8c5a2b" stroke-width="5.5" stroke-linejoin="round"/>
      <rect x="155" y="324" width="290" height="52" fill="#fffaf2"/>
      <path d="${polyPath(cakeLayer1, false)}" stroke="#e3b684" stroke-width="4"/>
      <path d="${polyPath(cakeLayer2, false)}" stroke="#e3b684" stroke-width="4"/>
      <ellipse cx="212" cy="350" rx="22" ry="13" fill="#f0465e"/>
      <ellipse cx="300" cy="350" rx="22" ry="13" fill="#f0465e"/>
      <ellipse cx="388" cy="350" rx="22" ry="13" fill="#f0465e"/>
      <path d="${smoothPath(cakeCreamTop, false)} L 448 292 Q 396 312 348 292 Q 300 312 252 292 Q 204 312 152 292 Z" fill="#fffdf8" stroke="#c99ca6" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(cakeBerry, true)}" fill="#eb3853" stroke="#85172a" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 278 232 L 300 220 L 322 232" fill="#5fb55e" stroke="#2c6330" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="288" cy="186" r="4" fill="#ffe680"/>
      <circle cx="312" cy="196" r="4" fill="#ffe680"/>
    `,
  },
  {
    id: 'icecream',
    title: 'トリプルアイス',
    subtitle: 'あまくて つめたい なつのおやつ',
    category: 'food',
    difficulty: difficultyFromCount(icecreamDots.length),
    inkColor: '#c2547c',
    accentColor: '#f2b857',
    spineColor: '#bd597d',
    closeLoop: true,
    dots: icecreamDots,
    svgContent: `
      ${bgCircle('#fff5e4', 0.74)}
      ${decoStar(132, 166, 11, '#ffd454')}
      ${decoStar(472, 198, 10, '#ff9ec2')}
      <path d="${polyPath(iceCone, true)}" fill="#f2b866" stroke="#8c541b" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(iceWaffle1, false)}" stroke="#b8762c" stroke-width="4" stroke-linecap="round"/>
      <path d="${polyPath(iceWaffle2, false)}" stroke="#b8762c" stroke-width="4" stroke-linecap="round"/>
      <line x1="256" y1="338" x2="322" y2="462" stroke="#b8762c" stroke-width="3.5"/>
      <line x1="344" y1="338" x2="278" y2="462" stroke="#b8762c" stroke-width="3.5"/>
      <path d="${smoothPath(iceScoopBot, true)}" fill="#98e6c1" stroke="#2e7a5d" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(iceScoopTop, true)}" fill="#ff9ec2" stroke="#9e335c" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="268" cy="176" r="5" fill="#fff5b8"/>
      <circle cx="332" cy="186" r="5" fill="#7cd8ff"/>
      <circle cx="298" cy="204" r="5" fill="#ffffff"/>
      <path d="${smoothPath(iceStem, false)}" fill="none" stroke="#427d3c" stroke-width="5.5" stroke-linecap="round"/>
      <path d="${smoothPath(iceCherry, true)}" fill="#e83249" stroke="#7d1323" stroke-width="5"/>
      <circle cx="290" cy="100" r="6" fill="#ffffff" opacity="0.65"/>
    `,
  },
  {
    id: 'bento',
    title: 'おでかけおべんとう',
    subtitle: 'おにぎり たまごやき タコさんウインナー',
    category: 'food',
    difficulty: difficultyFromCount(bentoDots.length),
    inkColor: '#a84432',
    accentColor: '#5da856',
    spineColor: '#a84432',
    closeLoop: true,
    dots: bentoDots,
    svgContent: `
      ${bgCircle('#fff3db', 0.72)}
      <path d="${polyPath(bentoChopsticks, false)}" stroke="#a86832" stroke-width="9" stroke-linecap="round"/>
      <path d="M 146 130 L 454 130" stroke="#c98649" stroke-width="9" stroke-linecap="round"/>
      <path d="${smoothPath(bentoBox, true)}" fill="#e85b48" stroke="#7a2218" stroke-width="6" stroke-linejoin="round"/>
      <rect x="122" y="186" width="356" height="248" rx="22" fill="#fffaf0" stroke="#7a2218" stroke-width="4"/>
      <path d="${polyPath(bentoDivider, false)}" stroke="#5ca856" stroke-width="10" stroke-linecap="round"/>
      <path d="${smoothPath(bentoOnigiri, true)}" fill="#ffffff" stroke="#4d4454" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(bentoNori, true)}" fill="#2c332e" stroke="#1a1f1c" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="192" cy="264" r="4" fill="#2c332e"/>
      <circle cx="220" cy="264" r="4" fill="#2c332e"/>
      ${blush(180, 278, 8, 4.5)}
      ${blush(232, 278, 8, 4.5)}
      <path d="${polyPath(bentoTamago, true)}" fill="#ffd95c" stroke="#b37812" stroke-width="5" stroke-linejoin="round"/>
      <line x1="382" y1="214" x2="382" y2="284" stroke="#d99a26" stroke-width="4"/>
      <line x1="418" y1="214" x2="418" y2="284" stroke="#d99a26" stroke-width="4"/>
      <path d="${smoothPath(bentoTomato, true)}" fill="#eb3b44" stroke="#85171e" stroke-width="5"/>
      <circle cx="368" cy="364" r="7" fill="#ffffff" opacity="0.6"/>
      <path d="${smoothPath(bentoOctopus, true)}" fill="#e3564b" stroke="#7d221c" stroke-width="5" stroke-linejoin="round"/>
      ${cuteEye(446, 362, 4.5)}
      ${cuteEye(460, 362, 4.5)}
      <ellipse cx="206" cy="398" rx="48" ry="22" fill="#70bd66" stroke="#366e30" stroke-width="4"/>
    `,
  },
  {
    id: 'apple',
    title: 'まっかなリンゴ',
    subtitle: 'シャキッと おいしい あかい リンゴ',
    category: 'food',
    difficulty: difficultyFromCount(appleDots.length),
    inkColor: '#c92e3b',
    accentColor: '#5ea856',
    spineColor: '#c92e3b',
    closeLoop: true,
    dots: appleDots,
    svgContent: `
      <defs>
        <radialGradient id="appleGrad" cx="38%" cy="34%" r="65%">
          <stop offset="0%" stop-color="#ff7a7a"/>
          <stop offset="60%" stop-color="#e83542"/>
          <stop offset="100%" stop-color="#b51b28"/>
        </radialGradient>
      </defs>
      ${bgCircle('#fff0ec', 0.76)}
      ${decoStar(132, 166, 11, '#ffd454')}
      ${decoStar(468, 174, 10, '#ffd454')}
      <path d="M 300 194 Q 296 146 274 126" fill="none" stroke="#6e4222" stroke-width="11" stroke-linecap="round"/>
      <path d="${smoothPath(appleLeaf, true)}" fill="#6ec25e" stroke="#2d6b2b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(appleBody, true)}" fill="url(#appleGrad)" stroke="#7a141e" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 196 254 Q 186 306 206 352" fill="none" stroke="#ffffff" stroke-width="11" stroke-linecap="round" opacity="0.52"/>
      ${cuteEye(262, 316, 9)}
      ${cuteEye(338, 316, 9)}
      ${blush(240, 342, 12, 6.5)}
      ${blush(360, 342, 12, 6.5)}
      <path d="M 284 344 Q 300 360 316 344" fill="none" stroke="#5c121a" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'pudding',
    title: 'ぷるぷるプリン',
    subtitle: 'あまい カラメル たっぷり プリン',
    category: 'food',
    difficulty: difficultyFromCount(puddingDots.length),
    inkColor: '#b87616',
    accentColor: '#7d441e',
    spineColor: '#b87616',
    closeLoop: true,
    dots: puddingDots,
    svgContent: `
      ${bgCircle('#fff6e0', 0.76)}
      ${decoStar(132, 168, 11, '#ffd454')}
      ${decoStar(468, 168, 10, '#ff9ec2')}
      <path d="${smoothPath(puddingOutline, true)}" fill="#ffe678" stroke="#8a5412" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 224 184 Q 300 172 376 184 L 404 248 Q 368 272 342 246 Q 306 286 266 246 Q 232 274 196 248 Z" fill="#8c481c" stroke="#54280e" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M 96 424 Q 300 444 504 424 Q 468 464 300 478 Q 132 464 96 424 Z" fill="#e6f2fc" stroke="#5c7d99" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="300" cy="158" r="20" fill="#eb384e" stroke="#7d1424" stroke-width="4.5"/>
      <circle cx="292" cy="150" r="5" fill="#ffffff" opacity="0.65"/>
      ${cuteEye(264, 336, 9)}
      ${cuteEye(336, 336, 9)}
      ${blush(242, 360, 12, 6.5)}
      ${blush(358, 360, 12, 6.5)}
      <path d="M 286 364 Q 300 378 314 364" fill="none" stroke="#6e3e12" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'donut',
    title: 'チョコリングドーナツ',
    subtitle: 'カラフル スプレーの あまい ドーナツ',
    category: 'food',
    difficulty: difficultyFromCount(donutDots.length),
    inkColor: '#7d4424',
    accentColor: '#ff8fb1',
    spineColor: '#7d4424',
    closeLoop: true,
    dots: donutDots,
    svgContent: `
      ${bgCircle('#fff0f5', 0.76)}
      ${decoStar(464, 178, 16, '#ffd454')}
      ${decoStar(132, 166, 11, '#ff9ec2')}
      <path d="${smoothPath(donutOuter, true)}" fill="#f5c678" stroke="#8c541b" stroke-width="5.5"/>
      <path d="M 142 312 A 164 154 0 1 1 458 308 Q 424 348 382 326 Q 342 368 300 336 Q 264 366 226 316 Q 184 344 142 312 Z" fill="#7a4224" stroke="#4a2412" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(donutHole, true)}" fill="#fff0f5" stroke="#8c541b" stroke-width="5"/>
      <path d="${polyPath(donutSprinkle1, false)}" stroke="#ff7aa8" stroke-width="10" stroke-linecap="round"/>
      <path d="${polyPath(donutSprinkle2, false)}" stroke="#7cd8ff" stroke-width="10" stroke-linecap="round"/>
      <path d="${polyPath(donutSprinkle3, false)}" stroke="#ffe45e" stroke-width="10" stroke-linecap="round"/>
      <line x1="184" y1="264" x2="208" y2="278" stroke="#98e6a8" stroke-width="9" stroke-linecap="round"/>
      <line x1="392" y1="264" x2="416" y2="278" stroke="#ffe45e" stroke-width="9" stroke-linecap="round"/>
    `,
  },
  {
    id: 'watermelon',
    title: 'なつのスイカ',
    subtitle: 'しゃりっと つめたい おおきな スイカ',
    category: 'food',
    difficulty: difficultyFromCount(watermelonDots.length),
    inkColor: '#2e8544',
    accentColor: '#f04658',
    spineColor: '#2e8544',
    closeLoop: true,
    dots: watermelonDots,
    svgContent: `
      ${bgCircle('#e8faff', 0.76)}
      <circle cx="300" cy="198" r="24" fill="#ffe05c" stroke="#d99416" stroke-width="4"/>
      <path d="${smoothPath(melonOuter, true)}" fill="#48a852" stroke="#1e5c26" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(melonInner, false)} Z" fill="#ff5468" stroke="#fff6e0" stroke-width="12" stroke-linejoin="round"/>
      <path d="${polyPath(melonTopLine, false)}" stroke="#b82436" stroke-width="4"/>
      <ellipse cx="212" cy="326" rx="7" ry="11" fill="#2c2436"/>
      <ellipse cx="244" cy="366" rx="7" ry="11" fill="#2c2436"/>
      <ellipse cx="276" cy="326" rx="7" ry="11" fill="#2c2436"/>
      <ellipse cx="324" cy="326" rx="7" ry="11" fill="#2c2436"/>
      <ellipse cx="356" cy="366" rx="7" ry="11" fill="#2c2436"/>
      <ellipse cx="388" cy="326" rx="7" ry="11" fill="#2c2436"/>
      <circle cx="156" cy="166" r="8" fill="#75d4ff"/>
      <circle cx="444" cy="166" r="8" fill="#75d4ff"/>
    `,
  },
  {
    id: 'parfait',
    title: 'フルーツパフェ',
    subtitle: 'イチゴと アイスが いっぱいの パフェ',
    category: 'food',
    difficulty: difficultyFromCount(parfaitDots.length),
    inkColor: '#c94472',
    accentColor: '#ffd452',
    spineColor: '#c94472',
    closeLoop: true,
    dots: parfaitDots,
    svgContent: `
      ${bgCircle('#fff0f7', 0.76)}
      ${decoStar(118, 198, 11, '#ffd454')}
      ${decoStar(484, 212, 11, '#ffd454')}
      <path d="${polyPath(parfaitSpoon, true)}" fill="#dce6f2" stroke="#5c6e85" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(parfaitWafer, true)}" fill="#f2b866" stroke="#8c541b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(parfaitScoopL, true)}" fill="#ff9ec2" stroke="#9e335c" stroke-width="4.5"/>
      <path d="${smoothPath(parfaitScoopR, true)}" fill="#98e6c1" stroke="#2e7a5d" stroke-width="4.5"/>
      <path d="${smoothPath(parfaitCream, true)}" fill="#fffdf8" stroke="#c99ca6" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(parfaitBerry, true)}" fill="#eb3853" stroke="#85172a" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(parfaitStem, true)}" fill="#e3f2fc" stroke="#5c7d99" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(parfaitGlass, true)}" fill="#ffe8c2" stroke="#5c7d99" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 208 304 Q 300 316 392 304 L 366 356 Q 300 368 234 356 Z" fill="#ff8fb1"/>
      <path d="M 234 356 Q 300 368 366 356 L 324 412 L 276 412 Z" fill="#ffd466"/>
      <path d="${smoothPath(parfaitLayer1, false)}" fill="none" stroke="#ffffff" stroke-width="4"/>
      <path d="${smoothPath(parfaitLayer2, false)}" fill="none" stroke="#ffffff" stroke-width="4"/>
    `,
  },
  {
    id: 'ramen',
    title: 'あったかラーメン',
    subtitle: 'ほかほか ゆげが たつ おいしい ラーメン',
    category: 'food',
    difficulty: difficultyFromCount(ramenDots.length),
    inkColor: '#c9382e',
    accentColor: '#ffd452',
    spineColor: '#c9382e',
    closeLoop: true,
    dots: ramenDots,
    svgContent: `
      ${bgCircle('#fff5e0', 0.76)}
      <path d="${smoothPath(ramenSteamL, false)}" fill="none" stroke="#b8c9db" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(ramenSteamR, false)}" fill="none" stroke="#b8c9db" stroke-width="8" stroke-linecap="round"/>
      <path d="${polyPath(ramenNori1, true)}" fill="#2c3832" stroke="#18211d" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(ramenNori2, true)}" fill="#2c3832" stroke="#18211d" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(ramenNaruto, true)}" fill="#ffffff" stroke="#c96b85" stroke-width="4.5"/>
      <path d="M 214 242 A 10 10 0 1 1 234 242 A 18 18 0 1 1 206 242" fill="none" stroke="#ff7aa8" stroke-width="5" stroke-linecap="round"/>
      <path d="${smoothPath(ramenEgg, true)}" fill="#fffaf0" stroke="#8c6438" stroke-width="4.5"/>
      <circle cx="368" cy="242" r="18" fill="#ffb838"/>
      <path d="${polyPath(ramenChopsticks, false)}" fill="none" stroke="#a86832" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(ramenFoot, true)}" fill="#c9322c" stroke="#751714" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(ramenBowl, true)}" fill="#eb4438" stroke="#751714" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(ramenRim, false)}" fill="none" stroke="#ffd452" stroke-width="10" stroke-linecap="round" stroke-dasharray="16 12"/>
    `,
  },
];
