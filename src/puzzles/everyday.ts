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
  smoothPath,
  type Pt,
} from './helpers';

// ============================================================================
// 1. あかいやねのおうち (Cozy Red-Roof House — Easy, ~30 dots, 6 strokes)
// ============================================================================
const houseRoof: Pt[] = [
  [112, 278],
  [300, 128],
  [488, 278],
];
const houseWalls: Pt[] = [
  [156, 278],
  [156, 466],
  [444, 466],
  [444, 278],
];
const houseChimney: Pt[] = [
  [376, 188],
  [376, 134],
  [424, 134],
  [424, 224],
];
const houseDoor: Pt[] = [
  [264, 466],
  [264, 362],
  [336, 362],
  [336, 466],
];
const houseWinL: Pt[] = [
  [188, 316],
  [244, 316],
  [244, 372],
  [188, 372],
];
const houseWinR: Pt[] = [
  [356, 316],
  [412, 316],
  [412, 372],
  [356, 372],
];
const houseSmoke: Pt[] = quadPts([404, 114], [434, 82], [472, 92], 3);

const houseDots = combineStrokes([
  { pts: houseRoof, closeLoop: true, labelOffset: 22, partName: 'あかいやね' },
  { pts: houseWalls, closeLoop: false, labelOffset: 21, partName: 'おうちのかべ' },
  { pts: houseChimney, closeLoop: false, labelOffset: 18, partName: 'えんとつ' },
  { pts: houseDoor, closeLoop: false, labelOffset: 17, partName: 'げんかんドア' },
  { pts: houseWinL, closeLoop: true, labelOffset: 16, partName: 'ひだりのまど' },
  { pts: houseWinR, closeLoop: true, labelOffset: 16, partName: 'みぎのまど' },
  { pts: houseSmoke, closeLoop: false, labelOffset: 17, partName: 'ふわふわけむり' },
]);

// ============================================================================
// 2. あめあがりのかさ (Rainy-Day Umbrella — Medium, ~36 dots, 6 strokes)
// ============================================================================
const umbCanopy: Pt[] = [
  [104, 286],
  [136, 188],
  [212, 136],
  [300, 118],
  [388, 136],
  [464, 188],
  [496, 286],
  [432, 266],
  [366, 286],
  [300, 266],
  [234, 286],
  [168, 266],
];
const umbRibL: Pt[] = quadPts([300, 122], [234, 186], [234, 282], 3);
const umbRibR: Pt[] = quadPts([300, 122], [366, 186], [366, 282], 3);
const umbHandle: Pt[] = [
  [300, 270],
  [300, 444],
  [272, 488],
  [228, 474],
];
const umbDropsL: Pt[] = [
  [132, 344],
  [118, 396],
];
const umbDropsR: Pt[] = [
  [468, 344],
  [482, 396],
];
const umbPuddle: Pt[] = [
  [344, 482],
  [412, 466],
  [478, 482],
  [412, 498],
];

const umbrellaDots = combineStrokes([
  { pts: umbCanopy, closeLoop: true, labelOffset: 22, partName: 'かさのやね' },
  { pts: umbRibL, closeLoop: false, labelOffset: 17, partName: 'ひだりのもよう' },
  { pts: umbRibR, closeLoop: false, labelOffset: 17, partName: 'みぎのもよう' },
  { pts: umbHandle, closeLoop: false, labelOffset: 20, partName: 'もちて' },
  { pts: umbDropsL, closeLoop: false, labelOffset: 18, partName: 'ひだりのあめつぶ' },
  { pts: umbDropsR, closeLoop: false, labelOffset: 18, partName: 'みぎのあめつぶ' },
  { pts: umbPuddle, closeLoop: true, labelOffset: 18, partName: 'みずたまり' },
]);

// ============================================================================
// 3. お気に入りのくまちゃん (Teddy Bear — Medium, ~42 dots, 7 strokes)
// ============================================================================
const teddyHead: Pt[] = circlePts(300, 206, 84, 76, 8, -90);
const teddyEarL: Pt[] = [
  [234, 152],
  [196, 118],
  [174, 158],
  [208, 192],
];
const teddyEarR: Pt[] = [
  [366, 152],
  [404, 118],
  [426, 158],
  [392, 192],
];
const teddyBody: Pt[] = [
  [234, 286],
  [196, 366],
  [222, 456],
  [300, 474],
  [378, 456],
  [404, 366],
  [366, 286],
];
const teddyArmL: Pt[] = [
  [224, 312],
  [144, 294],
  [136, 354],
  [204, 368],
];
const teddyArmR: Pt[] = [
  [376, 312],
  [456, 294],
  [464, 354],
  [396, 368],
];
const teddyBelly: Pt[] = circlePts(300, 386, 48, 52, 6, -90);
const teddyRibbon: Pt[] = [
  [264, 284],
  [300, 296],
  [336, 284],
  [336, 314],
  [300, 302],
  [264, 314],
];

const teddyDots = combineStrokes([
  { pts: teddyHead, closeLoop: true, labelOffset: 20, partName: 'まるいかお' },
  { pts: teddyEarL, closeLoop: false, labelOffset: 19, partName: 'ひだりのおみみ' },
  { pts: teddyEarR, closeLoop: false, labelOffset: 19, partName: 'みぎのおみみ' },
  { pts: teddyBody, closeLoop: false, labelOffset: 21, partName: 'からだ' },
  { pts: teddyArmL, closeLoop: false, labelOffset: 19, partName: 'ひだりのて' },
  { pts: teddyArmR, closeLoop: false, labelOffset: 19, partName: 'みぎのて' },
  { pts: teddyBelly, closeLoop: true, labelOffset: 16, partName: 'おなか' },
  { pts: teddyRibbon, closeLoop: true, labelOffset: 16, partName: 'かわいいリボン' },
]);

// ============================================================================
// 4. メリーゴーランドの木馬 (Carousel Horse — Hard, ~50 dots, 7 strokes)
// ============================================================================
const caroCanopy: Pt[] = [
  [124, 152],
  [300, 88],
  [476, 152],
  [432, 178],
  [366, 156],
  [300, 178],
  [234, 156],
  [168, 178],
];
const caroPoleTop: Pt[] = [
  [300, 178],
  [300, 274],
];
const caroPoleBot: Pt[] = [
  [300, 396],
  [300, 478],
];
const caroHorseBody: Pt[] = [
  [194, 286],
  [156, 224],
  [112, 248],
  [136, 294],
  [188, 326],
  [164, 418],
  [212, 424],
  [236, 368],
  [356, 368],
  [396, 434],
  [444, 418],
  [412, 316],
  [356, 278],
  [254, 282],
];
const caroSaddle: Pt[] = [
  [258, 284],
  [342, 284],
  [342, 344],
  [258, 344],
];
const caroTail: Pt[] = [
  [416, 312],
  [478, 326],
  [496, 386],
  [456, 392],
];
const caroBase: Pt[] = [
  [132, 478],
  [468, 478],
  [486, 514],
  [114, 514],
];
const caroMane: Pt[] = [
  [168, 212],
  [212, 232],
  [232, 272],
];

const carouselDots = combineStrokes([
  { pts: caroCanopy, closeLoop: true, labelOffset: 21, partName: 'テントのやね' },
  { pts: caroPoleTop, closeLoop: false, labelOffset: 17, partName: 'うえのポール' },
  { pts: caroHorseBody, closeLoop: true, labelOffset: 20, partName: 'もくばのからだ' },
  { pts: caroMane, closeLoop: false, labelOffset: 17, partName: 'たてがみ' },
  { pts: caroSaddle, closeLoop: true, labelOffset: 16, partName: 'おしゃれなくら' },
  { pts: caroTail, closeLoop: false, labelOffset: 18, partName: 'ふさふさしっぽ' },
  { pts: caroPoleBot, closeLoop: false, labelOffset: 17, partName: 'したのポール' },
  { pts: caroBase, closeLoop: true, labelOffset: 19, partName: 'ステージ' },
]);

// ============================================================================
// 5. ぷかぷかふうせん (Floating Balloon — Easy, 2 simple strokes, ~16 dots)
// ============================================================================
const fBalloonBody: Pt[] = [
  [300, 96],
  [376, 122],
  [416, 198],
  [398, 286],
  [336, 356],
  [300, 384],
  [264, 356],
  [202, 286],
  [184, 198],
  [224, 122],
];
const fBalloonString: Pt[] = [
  [300, 386],
  [324, 424],
  [282, 464],
  [316, 504],
];

const balloonToyDots = combineStrokes([
  { pts: fBalloonBody, closeLoop: true, labelOffset: 22, partName: 'まるいふうせん' },
  { pts: fBalloonString, closeLoop: false, labelOffset: 19, partName: 'くるくるひも' },
]);

// ============================================================================
// 6. きらきらおうかん (Royal Crown — Easy, outline-only, 1 stroke)
// ============================================================================
const crownOutline: Pt[] = [
  [118, 412],
  [98, 212],
  [196, 286],
  [300, 148],
  [404, 286],
  [502, 212],
  [482, 412],
  [392, 424],
  [300, 428],
  [208, 424],
];

const crownDots = combineStrokes([
  { pts: crownOutline, closeLoop: true, labelOffset: 22, partName: 'おうかんのシルエット' },
]);

// ============================================================================
// 7. おたんじょうびプレゼント (Birthday Gift — Medium, ~38 dots, 6 strokes)
// ============================================================================
const giftBox: Pt[] = [
  [148, 266],
  [452, 266],
  [452, 476],
  [148, 476],
];
const giftLid: Pt[] = [
  [124, 206],
  [476, 206],
  [476, 264],
  [124, 264],
];
const giftRibbonV: Pt[] = [
  [272, 206],
  [328, 206],
  [328, 476],
  [272, 476],
];
const giftRibbonH: Pt[] = [
  [148, 344],
  [452, 344],
  [452, 396],
  [148, 396],
];
const giftBowL: Pt[] = [
  [292, 202],
  [216, 126],
  [164, 152],
  [208, 202],
];
const giftBowR: Pt[] = [
  [308, 202],
  [384, 126],
  [436, 152],
  [392, 202],
];
const giftStarL: Pt[] = [
  [112, 134],
  [136, 156],
  [112, 178],
];
const giftStarR: Pt[] = [
  [488, 134],
  [464, 156],
  [488, 178],
];

const giftDots = combineStrokes([
  { pts: giftBox, closeLoop: true, labelOffset: 22, partName: 'プレゼントのはこ' },
  { pts: giftLid, closeLoop: true, labelOffset: 20, partName: 'おおきなフタ' },
  { pts: giftRibbonV, closeLoop: true, labelOffset: 16, partName: 'たてのリボン' },
  { pts: giftRibbonH, closeLoop: true, labelOffset: 16, partName: 'よこのリボン' },
  { pts: giftBowL, closeLoop: true, labelOffset: 19, partName: 'ひだりのちょうちょ' },
  { pts: giftBowR, closeLoop: true, labelOffset: 19, partName: 'みぎのちょうちょ' },
  { pts: giftStarL, closeLoop: false, labelOffset: 17, partName: 'キラキラひだり' },
  { pts: giftStarR, closeLoop: false, labelOffset: 17, partName: 'キラキラみぎ' },
]);

// ============================================================================
// 8. めざましどけい (Alarm Clock — Medium, ~40 dots, 7 strokes)
// ============================================================================
const clockBody: Pt[] = circlePts(300, 326, 136, 136, 12, -90);
const clockInner: Pt[] = circlePts(300, 326, 98, 98, 8, -90);
const clockBellL: Pt[] = [
  [156, 224],
  [124, 168],
  [184, 124],
  [234, 168],
];
const clockBellR: Pt[] = [
  [366, 168],
  [416, 124],
  [476, 168],
  [444, 224],
];
const clockTop: Pt[] = [
  [272, 184],
  [272, 146],
  [328, 146],
  [328, 184],
];
const clockHands: Pt[] = [
  [300, 256],
  [300, 326],
  [356, 326],
];
const clockLegL: Pt[] = [
  [212, 444],
  [176, 492],
];
const clockLegR: Pt[] = [
  [388, 444],
  [424, 492],
];

const clockDots = combineStrokes([
  { pts: clockBody, closeLoop: true, labelOffset: 22, partName: 'まるいとけい' },
  { pts: clockInner, closeLoop: true, labelOffset: 16, partName: 'もじばん' },
  { pts: clockBellL, closeLoop: true, labelOffset: 19, partName: 'ひだりのベル' },
  { pts: clockBellR, closeLoop: true, labelOffset: 19, partName: 'みぎのベル' },
  { pts: clockTop, closeLoop: false, labelOffset: 18, partName: 'とめるボタン' },
  { pts: clockHands, closeLoop: false, labelOffset: 16, partName: 'とけいのはり' },
  { pts: clockLegL, closeLoop: false, labelOffset: 18, partName: 'ひだりのあし' },
  { pts: clockLegR, closeLoop: false, labelOffset: 18, partName: 'みぎのあし' },
]);

// ============================================================================
// 9. おんがくのピアノ (Music Piano — Hard, ~50 dots, 8 strokes)
// ============================================================================
const pianoTop: Pt[] = [
  [104, 304],
  [104, 178],
  [204, 134],
  [344, 148],
  [444, 212],
  [496, 266],
  [496, 304],
];
const pianoKeys: Pt[] = [
  [104, 304],
  [496, 304],
  [496, 376],
  [104, 376],
];
const pianoLegL: Pt[] = [
  [136, 376],
  [136, 488],
  [176, 488],
  [176, 376],
];
const pianoLegR: Pt[] = [
  [424, 376],
  [424, 488],
  [464, 488],
  [464, 376],
];
const pianoPedal: Pt[] = [
  [256, 376],
  [256, 466],
  [344, 466],
  [344, 376],
];
const pianoBlack1: Pt[] = [
  [156, 304],
  [156, 348],
  [212, 348],
  [212, 304],
];
const pianoBlack2: Pt[] = [
  [272, 304],
  [272, 348],
  [328, 348],
  [328, 304],
];
const pianoBlack3: Pt[] = [
  [388, 304],
  [388, 348],
  [444, 348],
  [444, 304],
];
const pianoNote1: Pt[] = [
  [224, 114],
  [224, 72],
  [272, 66],
  [272, 108],
];
const pianoNote2: Pt[] = [
  [384, 148],
  [384, 104],
  [424, 112],
];

const pianoDots = combineStrokes([
  { pts: pianoTop, count: 13, smooth: true, closeLoop: true, labelOffset: 22, partName: 'ピアノのボディ' },
  { pts: pianoKeys, closeLoop: true, labelOffset: 20, partName: 'しろいけんばん' },
  { pts: pianoBlack1, closeLoop: false, labelOffset: 16, partName: 'ひだりのくろけん' },
  { pts: pianoBlack2, closeLoop: false, labelOffset: 16, partName: 'まんなかのくろけん' },
  { pts: pianoBlack3, closeLoop: false, labelOffset: 16, partName: 'みぎのくろけん' },
  { pts: pianoLegL, closeLoop: false, labelOffset: 18, partName: 'ひだりのあし' },
  { pts: pianoLegR, closeLoop: false, labelOffset: 18, partName: 'みぎのあし' },
  { pts: pianoPedal, closeLoop: false, labelOffset: 17, partName: 'ペダル' },
  { pts: pianoNote1, closeLoop: false, labelOffset: 17, partName: 'たのしいおんぷ' },
  { pts: pianoNote2, closeLoop: false, labelOffset: 17, partName: 'もうひとつおんぷ' },
]);

// ============================================================================
// 10. サーカステント (Circus Tent — Hard, ~49 dots, 10 strokes)
// ============================================================================
const tentRoof: Pt[] = [
  [92, 286],
  [184, 212],
  [300, 126],
  [416, 212],
  [508, 286],
  [444, 304],
  [372, 286],
  [300, 304],
  [228, 286],
  [156, 304],
];
const tentWalls: Pt[] = [
  [124, 296],
  [124, 476],
  [476, 476],
  [476, 296],
];
const tentDoor: Pt[] = [
  [234, 476],
  [254, 386],
  [300, 336],
  [346, 386],
  [366, 476],
];
const tentStripeL: Pt[] = [
  [300, 132],
  [228, 286],
  [228, 476],
];
const tentStripeR: Pt[] = [
  [300, 132],
  [372, 286],
  [372, 476],
];
const tentFlag: Pt[] = [
  [300, 126],
  [300, 74],
  [364, 92],
  [300, 112],
];
const tentPennantL: Pt[] = [
  [92, 168],
  [164, 152],
  [234, 134],
];
const tentPennantR: Pt[] = [
  [366, 134],
  [436, 152],
  [508, 168],
];
const tentCurtainL: Pt[] = [
  [164, 344],
  [196, 344],
  [196, 396],
  [164, 396],
];
const tentCurtainR: Pt[] = [
  [404, 344],
  [436, 344],
  [436, 396],
  [404, 396],
];

const circusTentDots = combineStrokes([
  { pts: tentRoof, count: 14, closeLoop: true, labelOffset: 22, partName: 'しましまのやね' },
  { pts: tentWalls, count: 6, closeLoop: false, labelOffset: 21, partName: 'テントのかべ' },
  { pts: tentDoor, closeLoop: false, labelOffset: 17, partName: 'いりぐちカーテン' },
  { pts: tentStripeL, closeLoop: false, labelOffset: 16, partName: 'ひだりのライン' },
  { pts: tentStripeR, closeLoop: false, labelOffset: 16, partName: 'みぎのライン' },
  { pts: tentFlag, closeLoop: false, labelOffset: 18, partName: 'てっぺんのはた' },
  { pts: tentPennantL, closeLoop: false, labelOffset: 18, partName: 'ひだりのフラッグ' },
  { pts: tentPennantR, closeLoop: false, labelOffset: 18, partName: 'みぎのフラッグ' },
  { pts: tentCurtainL, closeLoop: true, labelOffset: 16, partName: 'ひだりのかざり' },
  { pts: tentCurtainR, closeLoop: true, labelOffset: 16, partName: 'みぎのかざり' },
]);

export const EVERYDAY_PUZZLES: PuzzleDef[] = [
  {
    id: 'house',
    title: 'あかいやねのおうち',
    subtitle: 'あたたかい あかりの ともる おうち',
    category: 'everyday',
    difficulty: difficultyFromCount(houseDots.length),
    inkColor: '#b83c3c',
    accentColor: '#f5c242',
    spineColor: '#b84242',
    closeLoop: true,
    dots: houseDots,
    svgContent: `
      ${bgCircle('#e6f4ff', 0.72)}
      <ellipse cx="300" cy="472" rx="220" ry="26" fill="#9cd47d" opacity="0.58"/>
      <path d="${smoothPath(houseSmoke, false)}" fill="none" stroke="#ffffff" stroke-width="18" stroke-linecap="round"/>
      <path d="${smoothPath(houseSmoke, false)}" fill="none" stroke="#b0c2d6" stroke-width="4" stroke-linecap="round" stroke-dasharray="8 8"/>
      <path d="${polyPath(houseChimney, true)}" fill="#c97254" stroke="#6e3222" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(houseWalls, true)}" fill="#fff5e0" stroke="#7d5836" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(houseRoof, true)}" fill="#e34d4d" stroke="#7d1f26" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(houseDoor, true)}" fill="#a86d3e" stroke="#5c361a" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="322" cy="418" r="5.5" fill="#ffd44d"/>
      <path d="${polyPath(houseWinL, true)}" fill="#ffe894" stroke="#7d5836" stroke-width="4.5" stroke-linejoin="round"/>
      <line x1="216" y1="316" x2="216" y2="372" stroke="#7d5836" stroke-width="3.5"/>
      <line x1="188" y1="344" x2="244" y2="344" stroke="#7d5836" stroke-width="3.5"/>
      <path d="${polyPath(houseWinR, true)}" fill="#ffe894" stroke="#7d5836" stroke-width="4.5" stroke-linejoin="round"/>
      <line x1="384" y1="316" x2="384" y2="372" stroke="#7d5836" stroke-width="3.5"/>
      <line x1="356" y1="344" x2="412" y2="344" stroke="#7d5836" stroke-width="3.5"/>
    `,
  },
  {
    id: 'umbrella',
    title: 'あめあがりのかさ',
    subtitle: 'しずくが キラキラ おどる カラフルかさ',
    category: 'everyday',
    difficulty: difficultyFromCount(umbrellaDots.length),
    inkColor: '#3a6eb8',
    accentColor: '#ff8fb1',
    spineColor: '#3a6eb8',
    closeLoop: true,
    dots: umbrellaDots,
    svgContent: `
      ${bgCircle('#e6f5ff', 0.74)}
      <path d="${smoothPath(umbPuddle, true)}" fill="#8ad8ff" stroke="#3a86b8" stroke-width="4.5" opacity="0.78"/>
      <path d="${smoothPath(umbHandle, false)}" fill="none" stroke="#8c542b" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(umbCanopy, true)}" fill="#ff8fb1" stroke="#852b4f" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 300 122 Q 234 186 234 282 Q 300 264 366 282 Q 366 186 300 122 Z" fill="#ffe078"/>
      <path d="${smoothPath(umbRibL, false)}" fill="none" stroke="#852b4f" stroke-width="4.5" stroke-linecap="round"/>
      <path d="${smoothPath(umbRibR, false)}" fill="none" stroke="#852b4f" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="300" cy="112" r="8" fill="#8c542b"/>
      <path d="M 132 344 Q 124 368 132 376 Q 140 368 132 344 Z" fill="#62c4f5"/>
      <path d="M 118 396 Q 110 420 118 428 Q 126 420 118 396 Z" fill="#62c4f5"/>
      <path d="M 468 344 Q 460 368 468 376 Q 476 368 468 344 Z" fill="#62c4f5"/>
      <path d="M 482 396 Q 474 420 482 428 Q 490 420 482 396 Z" fill="#62c4f5"/>
    `,
  },
  {
    id: 'teddy',
    title: 'お気に入りのくまちゃん',
    subtitle: 'あかいリボンが にあう ぬいぐるみ',
    category: 'everyday',
    difficulty: difficultyFromCount(teddyDots.length),
    inkColor: '#8c542b',
    accentColor: '#e3566f',
    spineColor: '#8c542b',
    closeLoop: true,
    dots: teddyDots,
    svgContent: `
      ${bgCircle('#fff0e0', 0.74)}
      ${decoStar(132, 168, 11, '#ffd454')}
      ${decoStar(468, 168, 11, '#ffd454')}
      <path d="${smoothPath(teddyEarL, true)}" fill="#c48652" stroke="#663c1b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(teddyEarR, true)}" fill="#c48652" stroke="#663c1b" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="206" cy="154" r="14" fill="#f2c49b"/>
      <circle cx="394" cy="154" r="14" fill="#f2c49b"/>
      <path d="${smoothPath(teddyArmL, true)}" fill="#c48652" stroke="#663c1b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(teddyArmR, true)}" fill="#c48652" stroke="#663c1b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(teddyBody, true)}" fill="#c48652" stroke="#663c1b" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(teddyBelly, true)}" fill="#f7dec2" stroke="#9e6d42" stroke-width="4"/>
      <path d="${smoothPath(teddyHead, true)}" fill="#cf925d" stroke="#663c1b" stroke-width="5.5"/>
      <ellipse cx="300" cy="232" rx="32" ry="24" fill="#f7dec2"/>
      ${cuteEye(266, 198, 9)}
      ${cuteEye(334, 198, 9)}
      ${blush(244, 220, 12, 6.5)}
      ${blush(356, 220, 12, 6.5)}
      <ellipse cx="300" cy="222" rx="10" ry="7" fill="#522c14"/>
      <path d="M 288 238 Q 300 248 312 238" fill="none" stroke="#522c14" stroke-width="4" stroke-linecap="round"/>
      <path d="${polyPath(teddyRibbon, true)}" fill="#eb4d68" stroke="#851c31" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="300" cy="298" r="9" fill="#ff7890" stroke="#851c31" stroke-width="3.5"/>
    `,
  },
  {
    id: 'carousel',
    title: 'メリーゴーランドの木馬',
    subtitle: 'おんがくに あわせて くるくる まわるよ',
    category: 'everyday',
    difficulty: difficultyFromCount(carouselDots.length),
    inkColor: '#8c449e',
    accentColor: '#f5c242',
    spineColor: '#8c449e',
    closeLoop: true,
    dots: carouselDots,
    svgContent: `
      ${bgCircle('#f6eaff', 0.74)}
      ${decoStar(116, 184, 10, '#ffd454')}
      ${decoStar(484, 184, 10, '#ffd454')}
      <path d="${polyPath(caroPoleTop, false)}" stroke="#f2b838" stroke-width="14" stroke-linecap="round"/>
      <path d="${polyPath(caroPoleBot, false)}" stroke="#f2b838" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(caroTail, true)}" fill="#ffd466" stroke="#9e6d14" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(caroMane, false)}" fill="none" stroke="#ffd466" stroke-width="16" stroke-linecap="round"/>
      <path d="${smoothPath(caroHorseBody, true)}" fill="#fffaf2" stroke="#66447a" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(caroSaddle, true)}" fill="#f06e9c" stroke="#8a284e" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="300" cy="314" r="10" fill="#ffd44d"/>
      ${cuteEye(154, 256, 7)}
      ${blush(168, 272, 9, 5)}
      <path d="${polyPath(caroCanopy, true)}" fill="#ff8fb1" stroke="#8a284e" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="300,88 234,156 300,178 366,156" fill="#ffe078" stroke="#8a284e" stroke-width="4" stroke-linejoin="round"/>
      <path d="${polyPath(caroBase, true)}" fill="#8c66c4" stroke="#472c70" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="196" cy="496" r="7" fill="#ffd44d"/>
      <circle cx="300" cy="496" r="7" fill="#ffd44d"/>
      <circle cx="404" cy="496" r="7" fill="#ffd44d"/>
    `,
  },
  {
    id: 'balloon_toy',
    title: 'ぷかぷかふうせん',
    subtitle: 'そらへ とんでいきそうな ふうせん',
    category: 'everyday',
    difficulty: difficultyFromCount(balloonToyDots.length),
    inkColor: '#d4426b',
    accentColor: '#ff94b2',
    spineColor: '#d4426b',
    closeLoop: true,
    dots: balloonToyDots,
    svgContent: `
      <defs>
        <radialGradient id="fBalloonGrad" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#ffb0c8"/>
          <stop offset="65%" stop-color="#ff6690"/>
          <stop offset="100%" stop-color="#d43562"/>
        </radialGradient>
      </defs>
      ${bgCircle('#e6f5ff', 0.78)}
      ${decoStar(132, 152, 11, '#ffd454')}
      ${decoStar(468, 174, 10, '#ffd454')}
      <path d="${smoothPath(fBalloonString, false)}" fill="none" stroke="#8c6b54" stroke-width="5" stroke-linecap="round"/>
      <polygon points="286,386 314,386 300,372" fill="#d43562"/>
      <path d="${smoothPath(fBalloonBody, true)}" fill="url(#fBalloonGrad)" stroke="#851c3b" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="250" cy="176" rx="22" ry="38" transform="rotate(-24 250 176)" fill="#ffffff" opacity="0.45"/>
      ${cuteEye(268, 242, 9)}
      ${cuteEye(332, 242, 9)}
      ${blush(248, 268, 11, 6)}
      ${blush(352, 268, 11, 6)}
      <path d="M 286 270 Q 300 284 314 270" fill="none" stroke="#6e1430" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'crown',
    title: 'きらきらおうかん',
    subtitle: 'おうさま・おひめさまの たからもの',
    category: 'everyday',
    difficulty: difficultyFromCount(crownDots.length),
    inkColor: '#c48612',
    accentColor: '#ffe052',
    spineColor: '#c48612',
    closeLoop: true,
    dots: crownDots,
    svgContent: `
      <defs>
        <linearGradient id="crownGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff078"/>
          <stop offset="100%" stop-color="#f2a824"/>
        </linearGradient>
      </defs>
      ${bgCircle('#f6eaff', 0.76)}
      ${decoStar(132, 146, 13, '#ffd454')}
      ${decoStar(468, 146, 13, '#ffd454')}
      <path d="${polyPath(crownOutline, true)}" fill="url(#crownGrad)" stroke="#8a540b" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="98" cy="212" r="14" fill="#ffe866" stroke="#8a540b" stroke-width="4"/>
      <circle cx="300" cy="148" r="16" fill="#ffe866" stroke="#8a540b" stroke-width="4"/>
      <circle cx="502" cy="212" r="14" fill="#ffe866" stroke="#8a540b" stroke-width="4"/>
      <circle cx="300" cy="346" r="22" fill="#ff5478" stroke="#851c36" stroke-width="4"/>
      <circle cx="204" cy="356" r="15" fill="#5cb8ff" stroke="#1e5485" stroke-width="3.5"/>
      <circle cx="396" cy="356" r="15" fill="#5cb8ff" stroke="#1e5485" stroke-width="3.5"/>
    `,
  },
  {
    id: 'gift',
    title: 'おたんじょうびプレゼント',
    subtitle: 'なにが はいってるかな ワクワク',
    category: 'everyday',
    difficulty: difficultyFromCount(giftDots.length),
    inkColor: '#c93862',
    accentColor: '#ffd452',
    spineColor: '#c93862',
    closeLoop: true,
    dots: giftDots,
    svgContent: `
      ${bgCircle('#fff2e6', 0.76)}
      ${decoStar(112, 156, 14, '#ffd454')}
      ${decoStar(488, 156, 14, '#ffd454')}
      <path d="${smoothPath(giftBowL, true)}" fill="#ff5c7a" stroke="#8a1c36" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(giftBowR, true)}" fill="#ff5c7a" stroke="#8a1c36" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(giftBox, true)}" fill="#ffe894" stroke="#9e6416" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(giftRibbonH, true)}" fill="#ff5c7a" stroke="#8a1c36" stroke-width="4"/>
      <path d="${polyPath(giftLid, true)}" fill="#fff2b8" stroke="#9e6416" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(giftRibbonV, true)}" fill="#ff5c7a" stroke="#8a1c36" stroke-width="4.5"/>
      <circle cx="300" cy="204" r="16" fill="#ff859d" stroke="#8a1c36" stroke-width="4"/>
    `,
  },
  {
    id: 'clock',
    title: 'めざましどけい',
    subtitle: 'チクタク あさだよ おきてー',
    category: 'everyday',
    difficulty: difficultyFromCount(clockDots.length),
    inkColor: '#2c789e',
    accentColor: '#ff7a66',
    spineColor: '#2c789e',
    closeLoop: true,
    dots: clockDots,
    svgContent: `
      ${bgCircle('#e6f7ff', 0.76)}
      <path d="${polyPath(clockLegL, false)}" stroke="#5c6678" stroke-width="14" stroke-linecap="round"/>
      <path d="${polyPath(clockLegR, false)}" stroke="#5c6678" stroke-width="14" stroke-linecap="round"/>
      <path d="${polyPath(clockTop, false)}" fill="#ffd452" stroke="#8a540b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(clockBellL, true)}" fill="#ffd452" stroke="#8a540b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(clockBellR, true)}" fill="#ffd452" stroke="#8a540b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(clockBody, true)}" fill="#ff7066" stroke="#852222" stroke-width="5.5"/>
      <path d="${smoothPath(clockInner, true)}" fill="#fffdf8" stroke="#852222" stroke-width="4.5"/>
      <circle cx="300" cy="242" r="5" fill="#475569"/>
      <circle cx="384" cy="326" r="5" fill="#475569"/>
      <circle cx="300" cy="410" r="5" fill="#475569"/>
      <circle cx="216" cy="326" r="5" fill="#475569"/>
      <path d="${polyPath(clockHands, false)}" fill="none" stroke="#262c3b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="300" cy="326" r="9" fill="#eb4d5c"/>
    `,
  },
  {
    id: 'piano',
    title: 'おんがくのピアノ',
    subtitle: 'ドレミファソラシド たのしく ひこう',
    category: 'everyday',
    difficulty: difficultyFromCount(pianoDots.length),
    inkColor: '#3a3554',
    accentColor: '#f5b841',
    spineColor: '#3a3554',
    closeLoop: true,
    dots: pianoDots,
    svgContent: `
      ${bgCircle('#f2ebff', 0.76)}
      <path d="${polyPath(pianoNote1, false)}" fill="none" stroke="#eb5b85" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="216" cy="116" r="10" fill="#eb5b85"/>
      <circle cx="264" cy="110" r="10" fill="#eb5b85"/>
      <path d="${polyPath(pianoNote2, false)}" fill="none" stroke="#5cb8ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="376" cy="150" r="10" fill="#5cb8ff"/>
      <path d="${polyPath(pianoPedal, true)}" fill="#4c4666" stroke="#242038" stroke-width="4.5" stroke-linejoin="round"/>
      <circle cx="282" cy="454" r="7" fill="#ffd452"/>
      <circle cx="318" cy="454" r="7" fill="#ffd452"/>
      <path d="${polyPath(pianoLegL, true)}" fill="#3a3554" stroke="#1e1b2e" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(pianoLegR, true)}" fill="#3a3554" stroke="#1e1b2e" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pianoTop, true)}" fill="#464066" stroke="#1e1b2e" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(pianoKeys, true)}" fill="#ffffff" stroke="#1e1b2e" stroke-width="5" stroke-linejoin="round"/>
      <line x1="184" y1="304" x2="184" y2="376" stroke="#9ca3af" stroke-width="3"/>
      <line x1="242" y1="304" x2="242" y2="376" stroke="#9ca3af" stroke-width="3"/>
      <line x1="300" y1="304" x2="300" y2="376" stroke="#9ca3af" stroke-width="3"/>
      <line x1="358" y1="304" x2="358" y2="376" stroke="#9ca3af" stroke-width="3"/>
      <line x1="416" y1="304" x2="416" y2="376" stroke="#9ca3af" stroke-width="3"/>
      <path d="${polyPath(pianoBlack1, true)}" fill="#262338"/>
      <path d="${polyPath(pianoBlack2, true)}" fill="#262338"/>
      <path d="${polyPath(pianoBlack3, true)}" fill="#262338"/>
    `,
  },
  {
    id: 'circus_tent',
    title: 'サーカステント',
    subtitle: 'ワクワク ショーが はじまるよ',
    category: 'everyday',
    difficulty: difficultyFromCount(circusTentDots.length),
    inkColor: '#c93242',
    accentColor: '#ffd452',
    spineColor: '#c93242',
    closeLoop: true,
    dots: circusTentDots,
    svgContent: `
      ${bgCircle('#fff3db', 0.76)}
      <path d="${polyPath(tentPennantL, false)}" fill="none" stroke="#5c6e85" stroke-width="4" stroke-linecap="round"/>
      <path d="${polyPath(tentPennantR, false)}" fill="none" stroke="#5c6e85" stroke-width="4" stroke-linecap="round"/>
      <polygon points="118,162 144,156 134,184" fill="#ff6b85"/>
      <polygon points="178,148 204,142 194,170" fill="#5cb8ff"/>
      <polygon points="396,142 422,148 406,170" fill="#5cb8ff"/>
      <polygon points="456,156 482,162 466,184" fill="#ffd452"/>
      <path d="${polyPath(tentFlag, true)}" fill="#ffd452" stroke="#9e620b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(tentWalls, true)}" fill="#fffaf0" stroke="#7a222c" stroke-width="5.5" stroke-linejoin="round"/>
      <rect x="228" y="296" width="144" height="180" fill="#ff6b6b"/>
      <path d="${polyPath(tentCurtainL, true)}" fill="#ffd452" stroke="#9e620b" stroke-width="4"/>
      <path d="${polyPath(tentCurtainR, true)}" fill="#ffd452" stroke="#9e620b" stroke-width="4"/>
      <path d="${smoothPath(tentDoor, true)}" fill="#3d2c54" stroke="#241936" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(tentRoof, true)}" fill="#eb4444" stroke="#7a1b22" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="300,126 228,286 300,304 372,286" fill="#fff6d6" stroke="#7a1b22" stroke-width="4" stroke-linejoin="round"/>
      <path d="${polyPath(tentStripeL, false)}" fill="none" stroke="#7a1b22" stroke-width="4"/>
      <path d="${polyPath(tentStripeR, false)}" fill="none" stroke="#7a1b22" stroke-width="4"/>
    `,
  },
];
