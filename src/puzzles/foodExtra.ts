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
// 11. さんかくおにぎり (Smiling Onigiri — Easy, 2 strokes, ~16 dots)
// ============================================================================
const onigiriBody: Pt[] = [
  [300, 118],
  [386, 206],
  [456, 336],
  [446, 434],
  [364, 464],
  [236, 464],
  [154, 434],
  [144, 336],
  [214, 206],
];
const onigiriNori: Pt[] = [
  [208, 344],
  [392, 344],
  [392, 462],
  [208, 462],
];

const onigiriDots = combineStrokes([
  { pts: onigiriBody, closeLoop: true, labelOffset: 22, partName: 'さんかくごはん' },
  { pts: onigiriNori, closeLoop: true, labelOffset: 19, partName: 'パリパリのり' },
]);

// ============================================================================
// 12. ふわふわパンケーキ (Fluffy Pancakes — Medium, 7 strokes, ~39 dots)
// ============================================================================
const panPlate: Pt[] = [
  [92, 444],
  [152, 488],
  [300, 502],
  [448, 488],
  [508, 444],
];
const panLayer1: Pt[] = [
  [146, 386],
  [454, 386],
  [468, 444],
  [132, 444],
];
const panLayer2: Pt[] = [
  [156, 326],
  [444, 326],
  [456, 384],
  [144, 384],
];
const panLayer3: Pt[] = [
  [166, 266],
  [434, 266],
  [446, 324],
  [154, 324],
];
const panSyrup: Pt[] = [
  [184, 274],
  [218, 336],
  [256, 294],
  [300, 356],
  [344, 294],
  [382, 336],
  [416, 274],
];
const panButter: Pt[] = [
  [254, 214],
  [346, 214],
  [346, 262],
  [254, 262],
];
const panBerry: Pt[] = [
  [300, 142],
  [334, 178],
  [324, 212],
  [276, 212],
  [266, 178],
];

const pancakeDots = combineStrokes([
  { pts: panPlate, closeLoop: false, labelOffset: 21, partName: 'おさら' },
  { pts: panLayer1, closeLoop: true, labelOffset: 20, partName: 'いちばんしたのパンケーキ' },
  { pts: panLayer2, closeLoop: true, labelOffset: 19, partName: 'まんなかのパンケーキ' },
  { pts: panLayer3, closeLoop: true, labelOffset: 19, partName: 'うえのパンケーキ' },
  { pts: panSyrup, closeLoop: false, labelOffset: 17, partName: 'とろーりメープル' },
  { pts: panButter, closeLoop: true, labelOffset: 17, partName: 'バター' },
  { pts: panBerry, closeLoop: true, labelOffset: 18, partName: 'てっぺんのイチゴ' },
]);

// ============================================================================
// 13. まんぷくハンバーガー (Hamburger — Medium, 7 strokes, ~41 dots)
// ============================================================================
const burTopBun: Pt[] = [
  [136, 266],
  [166, 176],
  [244, 134],
  [356, 134],
  [434, 176],
  [464, 266],
];
const burLettuce: Pt[] = [
  [114, 294],
  [168, 272],
  [222, 304],
  [276, 272],
  [330, 304],
  [384, 272],
  [438, 304],
  [486, 286],
];
const burCheese: Pt[] = [
  [134, 316],
  [466, 316],
  [424, 366],
  [300, 336],
  [176, 366],
];
const burPatty: Pt[] = [
  [134, 344],
  [466, 344],
  [478, 396],
  [122, 396],
];
const burBotBun: Pt[] = [
  [144, 404],
  [456, 404],
  [442, 464],
  [158, 464],
];
const burTomatoL: Pt[] = [
  [156, 296],
  [248, 296],
  [248, 316],
  [156, 316],
];
const burTomatoR: Pt[] = [
  [352, 296],
  [444, 296],
  [444, 316],
  [352, 316],
];

const hamburgerDots = combineStrokes([
  { pts: burTopBun, closeLoop: true, labelOffset: 22, partName: 'ふわふわ上のパン' },
  { pts: burLettuce, closeLoop: false, labelOffset: 19, partName: 'しゃきしゃきレタス' },
  { pts: burTomatoL, closeLoop: true, labelOffset: 16, partName: 'ひだりのトマト' },
  { pts: burTomatoR, closeLoop: true, labelOffset: 16, partName: 'みぎのトマト' },
  { pts: burCheese, closeLoop: true, labelOffset: 17, partName: 'とろけるチーズ' },
  { pts: burPatty, closeLoop: true, labelOffset: 19, partName: 'ジューシーハンバーグ' },
  { pts: burBotBun, closeLoop: true, labelOffset: 20, partName: 'したのパン' },
]);

// ============================================================================
// 14. たのしいおすし (Sushi Platter — Hard, 9 strokes, ~48 dots)
// ============================================================================
const sushiBoard: Pt[] = [
  [92, 394],
  [508, 394],
  [508, 444],
  [92, 444],
];
const sushiFootL: Pt[] = [
  [144, 444],
  [188, 444],
  [188, 484],
  [144, 484],
];
const sushiFootR: Pt[] = [
  [412, 444],
  [456, 444],
  [456, 484],
  [412, 484],
];
const sushiMaguroTop: Pt[] = [
  [114, 304],
  [176, 272],
  [254, 278],
  [284, 316],
  [244, 336],
  [136, 336],
];
const sushiMaguroRice: Pt[] = [
  [144, 336],
  [256, 336],
  [252, 386],
  [148, 386],
];
const sushiTamagoTop: Pt[] = [
  [316, 286],
  [474, 286],
  [478, 336],
  [312, 336],
];
const sushiTamagoRice: Pt[] = [
  [334, 336],
  [456, 336],
  [452, 386],
  [338, 386],
];
const sushiRoll: Pt[] = circlePts(300, 186, 62, 62, 8, -90);
const sushiRollCenter: Pt[] = circlePts(300, 186, 24, 24, 4, -45);

const sushiDots = combineStrokes([
  { pts: sushiBoard, closeLoop: true, labelOffset: 22, partName: 'おすしのげた' },
  { pts: sushiFootL, closeLoop: true, labelOffset: 17, partName: 'ひだりのあし' },
  { pts: sushiFootR, closeLoop: true, labelOffset: 17, partName: 'みぎのあし' },
  { pts: sushiMaguroTop, closeLoop: true, labelOffset: 19, partName: 'まぐろのネタ' },
  { pts: sushiMaguroRice, closeLoop: true, labelOffset: 17, partName: 'まぐろのしゃり' },
  { pts: sushiTamagoTop, closeLoop: true, labelOffset: 19, partName: 'あまいたまご' },
  { pts: sushiTamagoRice, closeLoop: true, labelOffset: 17, partName: 'たまごのしゃり' },
  { pts: sushiRoll, closeLoop: true, labelOffset: 20, partName: 'のりまき' },
  { pts: sushiRollCenter, closeLoop: true, labelOffset: 16, partName: 'のりまきのぐざい' },
]);

// ============================================================================
// 15. にこにこカレーライス (Curry & Rice — Hard, 9 strokes, ~49 dots)
// ============================================================================
const curryPlate: Pt[] = circlePts(300, 326, 206, 146, 12, -90);
const curryRice: Pt[] = [
  [136, 326],
  [164, 242],
  [254, 214],
  [308, 256],
  [292, 326],
  [314, 396],
  [244, 434],
  [160, 404],
];
const currySauce: Pt[] = [
  [308, 256],
  [386, 224],
  [458, 276],
  [464, 356],
  [404, 424],
  [314, 396],
];
const curryCarrot: Pt[] = circlePts(368, 296, 22, 22, 4, -45);
const curryPotato: Pt[] = circlePts(412, 356, 24, 20, 4, -45);
const curryBroccoli: Pt[] = circlePts(348, 366, 20, 20, 4, -45);
const currySpoon: Pt[] = [
  [116, 488],
  [326, 488],
  [414, 472],
  [456, 488],
  [414, 504],
  [326, 496],
];
const currySteamL: Pt[] = quadPts([236, 166], [216, 132], [244, 98], 3);
const currySteamR: Pt[] = quadPts([356, 166], [336, 132], [364, 98], 3);

const curryDots = combineStrokes([
  { pts: curryPlate, closeLoop: true, labelOffset: 22, partName: 'おおきなおさら' },
  { pts: curryRice, closeLoop: true, labelOffset: 18, partName: 'ほかほかごはん' },
  { pts: currySauce, closeLoop: true, labelOffset: 18, partName: 'おいしいカレー' },
  { pts: curryCarrot, closeLoop: true, labelOffset: 16, partName: 'にんじん' },
  { pts: curryPotato, closeLoop: true, labelOffset: 16, partName: 'じゃがいも' },
  { pts: curryBroccoli, closeLoop: true, labelOffset: 16, partName: 'ブロッコリー' },
  { pts: currySpoon, closeLoop: true, labelOffset: 18, partName: 'スプーン' },
  { pts: currySteamL, closeLoop: false, labelOffset: 17, partName: 'ゆげ' },
  { pts: currySteamR, closeLoop: false, labelOffset: 17, partName: 'あたたかいゆげ' },
]);

export const FOOD_PUZZLES_EXTRA: PuzzleDef[] = [
  {
    id: 'onigiri',
    title: 'さんかくおにぎり',
    subtitle: 'パリパリ のりの にこにこ おにぎり',
    category: 'food',
    difficulty: difficultyFromCount(onigiriDots.length),
    inkColor: '#364152',
    accentColor: '#eb576b',
    spineColor: '#364152',
    closeLoop: true,
    dots: onigiriDots,
    svgContent: `
      ${bgCircle('#fff3db', 0.78)}
      ${decoStar(132, 174, 11, '#ffd454')}
      ${decoStar(468, 174, 11, '#ffd454')}
      <path d="${smoothPath(onigiriBody, true)}" fill="#fffdf8" stroke="#595066" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(onigiriNori, true)}" fill="#2c3832" stroke="#18211d" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="300" cy="184" r="18" fill="#eb4d5c" stroke="#851c27" stroke-width="4"/>
      ${cuteEye(252, 266, 9.5)}
      ${cuteEye(348, 266, 9.5)}
      ${blush(228, 294, 13, 7.5)}
      ${blush(372, 294, 13, 7.5)}
      <path d="M 284 294 Q 300 310 316 294" fill="none" stroke="#453a4f" stroke-width="4.5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'pancake',
    title: 'ふわふわパンケーキ',
    subtitle: 'メープルと バターの あまい パンケーキ',
    category: 'food',
    difficulty: difficultyFromCount(pancakeDots.length),
    inkColor: '#b5641c',
    accentColor: '#ffd452',
    spineColor: '#b5641c',
    closeLoop: true,
    dots: pancakeDots,
    svgContent: `
      ${bgCircle('#fff2e0', 0.76)}
      ${decoStar(124, 184, 11, '#ffd454')}
      ${decoStar(476, 184, 11, '#ffd454')}
      <path d="${smoothPath(panPlate, false)} Z" fill="#ffffff" stroke="#7a8c9e" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(panLayer1, true)}" fill="#f2b85c" stroke="#8c4e14" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(panLayer2, true)}" fill="#f7c46a" stroke="#8c4e14" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(panLayer3, true)}" fill="#ffd17a" stroke="#8c4e14" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(panSyrup, false)} L 416 268 L 184 268 Z" fill="#c9681c" stroke="#7d3b0b" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="${polyPath(panButter, true)}" fill="#fff28c" stroke="#b88412" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(panBerry, true)}" fill="#eb3853" stroke="#85172a" stroke-width="4.5" stroke-linejoin="round"/>
      <ellipse cx="290" cy="148" rx="14" ry="7" transform="rotate(-24 290 148)" fill="#58b858"/>
      <ellipse cx="310" cy="148" rx="14" ry="7" transform="rotate(24 310 148)" fill="#58b858"/>
    `,
  },
  {
    id: 'hamburger',
    title: 'まんぷくハンバーガー',
    subtitle: 'レタスも チーズも たっぷり はさんだよ',
    category: 'food',
    difficulty: difficultyFromCount(hamburgerDots.length),
    inkColor: '#b85c1c',
    accentColor: '#64ba58',
    spineColor: '#b85c1c',
    closeLoop: true,
    dots: hamburgerDots,
    svgContent: `
      ${bgCircle('#fff5db', 0.76)}
      <path d="${smoothPath(burBotBun, true)}" fill="#f2b25c" stroke="#854a14" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(burPatty, true)}" fill="#7d4022" stroke="#45200e" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(burCheese, true)}" fill="#ffd83b" stroke="#a6720c" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(burTomatoL, true)}" fill="#eb4444" stroke="#851c1c" stroke-width="4"/>
      <path d="${polyPath(burTomatoR, true)}" fill="#eb4444" stroke="#851c1c" stroke-width="4"/>
      <path d="${smoothPath(burLettuce, false)} L 486 308 L 114 308 Z" fill="#68c958" stroke="#286e24" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(burTopBun, true)}" fill="#f7b962" stroke="#854a14" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="228" cy="186" rx="9" ry="5" transform="rotate(-18 228 186)" fill="#fff5d6"/>
      <ellipse cx="300" cy="168" rx="9" ry="5" fill="#fff5d6"/>
      <ellipse cx="372" cy="186" rx="9" ry="5" transform="rotate(18 372 186)" fill="#fff5d6"/>
      <ellipse cx="264" cy="216" rx="9" ry="5" fill="#fff5d6"/>
      <ellipse cx="336" cy="216" rx="9" ry="5" fill="#fff5d6"/>
    `,
  },
  {
    id: 'sushi',
    title: 'たのしいおすし',
    subtitle: 'まぐろに たまご わくわく おすしセット',
    category: 'food',
    difficulty: difficultyFromCount(sushiDots.length),
    inkColor: '#c94438',
    accentColor: '#ffd452',
    spineColor: '#c94438',
    closeLoop: true,
    dots: sushiDots,
    svgContent: `
      ${bgCircle('#fff2e6', 0.76)}
      <path d="${polyPath(sushiFootL, true)}" fill="#c48a52" stroke="#6e441c" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(sushiFootR, true)}" fill="#c48a52" stroke="#6e441c" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(sushiBoard, true)}" fill="#e3ad74" stroke="#6e441c" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sushiMaguroRice, true)}" fill="#fffdf8" stroke="#7d7268" stroke-width="4.5"/>
      <path d="${smoothPath(sushiMaguroTop, true)}" fill="#eb4444" stroke="#851c1c" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 156 296 Q 204 288 252 304" fill="none" stroke="#ff9696" stroke-width="5" stroke-linecap="round"/>
      <path d="${smoothPath(sushiTamagoRice, true)}" fill="#fffdf8" stroke="#7d7268" stroke-width="4.5"/>
      <path d="${smoothPath(sushiTamagoTop, true)}" fill="#ffd84d" stroke="#9e6c0b" stroke-width="5" stroke-linejoin="round"/>
      <rect x="374" y="286" width="42" height="100" rx="4" fill="#2c3832" stroke="#18211d" stroke-width="4"/>
      <path d="${smoothPath(sushiRoll, true)}" fill="#2c3832" stroke="#18211d" stroke-width="5"/>
      <circle cx="300" cy="186" r="46" fill="#fffdf8"/>
      <path d="${smoothPath(sushiRollCenter, true)}" fill="#ff7066" stroke="#9e2c24" stroke-width="4"/>
    `,
  },
  {
    id: 'curry',
    title: 'にこにこカレーライス',
    subtitle: 'にんじん じゃがいも ほくほく カレー',
    category: 'food',
    difficulty: difficultyFromCount(curryDots.length),
    inkColor: '#9e5414',
    accentColor: '#ff9642',
    spineColor: '#9e5414',
    closeLoop: true,
    dots: curryDots,
    svgContent: `
      ${bgCircle('#fff5dc', 0.76)}
      <path d="${smoothPath(currySteamL, false)}" fill="none" stroke="#b8c9db" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(currySteamR, false)}" fill="none" stroke="#b8c9db" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(curryPlate, true)}" fill="#ffffff" stroke="#7a8c9e" stroke-width="5.5"/>
      <path d="${smoothPath(currySauce, true)}" fill="#b8641e" stroke="#6e360c" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(curryRice, true)}" fill="#fffdf8" stroke="#b8ab96" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(curryCarrot, true)}" fill="#ff7a38" stroke="#9e3e12" stroke-width="4"/>
      <path d="${smoothPath(curryPotato, true)}" fill="#ffe89e" stroke="#9e7a2c" stroke-width="4"/>
      <path d="${smoothPath(curryBroccoli, true)}" fill="#52b858" stroke="#246e2a" stroke-width="4"/>
      <path d="${smoothPath(currySpoon, true)}" fill="#dce6f2" stroke="#5c6e85" stroke-width="4.5" stroke-linejoin="round"/>
    `,
  },
];
