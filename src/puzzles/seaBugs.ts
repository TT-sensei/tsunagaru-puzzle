import type { PuzzleDef } from '../types';
import {
  arcPts,
  bezierPts,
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
// 1. ほしぞらのクジラ (Whale — Easy, ~30 dots, 6 strokes)
// ============================================================================
const whaleBody: Pt[] = [
  [124, 344], // snout front
  [136, 272], // forehead
  [208, 224], // crown
  [306, 220], // back top
  [392, 256], // back slope
  [448, 304], // tail peduncle top
  [488, 246], // upper fluke tip
  [526, 266], // upper fluke outer
  [486, 326], // fluke notch
  [528, 376], // lower fluke outer
  [482, 396], // lower fluke tip
  [432, 356], // tail peduncle bottom
  [348, 398], // lower belly right
  [234, 404], // lower belly mid
  [154, 384], // chin
];
const whaleBelly: Pt[] = quadPts([154, 372], [248, 340], [344, 388], 4);
const whaleFin: Pt[] = [
  [272, 360],
  [254, 434],
  [302, 424],
  [314, 368],
];
const whaleSpoutL: Pt[] = quadPts([260, 212], [244, 146], [202, 138], 3);
const whaleSpoutR: Pt[] = quadPts([278, 212], [296, 142], [340, 136], 3);
const whaleSmile: Pt[] = quadPts([132, 348], [168, 362], [204, 340], 3);

const whaleDots = combineStrokes([
  { pts: whaleBody, closeLoop: true, labelOffset: 22, partName: 'からだ' },
  { pts: whaleBelly, closeLoop: false, labelOffset: 18, partName: 'おなかのライン' },
  { pts: whaleFin, closeLoop: true, labelOffset: 18, partName: 'むなびれ' },
  { pts: whaleSmile, closeLoop: false, labelOffset: 18, partName: 'にっこりくち' },
  { pts: whaleSpoutL, closeLoop: false, labelOffset: 18, partName: 'ひだりのしおふき' },
  { pts: whaleSpoutR, closeLoop: false, labelOffset: 18, partName: 'みぎのしおふき' },
]);

// ============================================================================
// 2. てんとうむしのおさんぽ (Ladybug — Easy, ~30 dots, 6 strokes)
// ============================================================================
const ladybugShell: Pt[] = [
  [300, 198],
  [392, 224],
  [432, 304],
  [410, 396],
  [346, 444],
  [254, 444],
  [190, 396],
  [168, 304],
  [208, 224],
];
const ladybugHead: Pt[] = [
  [234, 212],
  [252, 152],
  [300, 134],
  [348, 152],
  [366, 212],
];
const ladybugSplit: Pt[] = [
  [300, 204],
  [300, 322],
  [300, 442],
];
const ladybugAntL: Pt[] = quadPts([266, 146], [234, 108], [198, 114], 3);
const ladybugAntR: Pt[] = quadPts([334, 146], [366, 108], [402, 114], 3);
const ladybugSpotL: Pt[] = circlePts(234, 316, 26, 26, 4, -45);
const ladybugSpotR: Pt[] = circlePts(366, 316, 26, 26, 4, -45);

const ladybugDots = combineStrokes([
  { pts: ladybugShell, closeLoop: true, labelOffset: 22, partName: 'あかいはね' },
  { pts: ladybugHead, closeLoop: false, labelOffset: 20, partName: 'あたま' },
  { pts: ladybugSplit, closeLoop: false, labelOffset: 18, partName: 'まんなかのせん' },
  { pts: ladybugAntL, closeLoop: false, labelOffset: 18, partName: 'ひだりのしょっかく' },
  { pts: ladybugAntR, closeLoop: false, labelOffset: 18, partName: 'みぎのしょっかく' },
  { pts: ladybugSpotL, closeLoop: true, labelOffset: 17, partName: 'ひだりのもよう' },
  { pts: ladybugSpotR, closeLoop: true, labelOffset: 17, partName: 'みぎのもよう' },
]);

// ============================================================================
// 3. にじいろアゲハチョウ (Butterfly — Medium, ~42 dots, 7 strokes)
// ============================================================================
const bflyBody: Pt[] = [
  [300, 186],
  [316, 232],
  [314, 318],
  [300, 424],
  [286, 318],
  [284, 232],
];
const bflyUpperL: Pt[] = [
  [284, 238],
  [218, 152],
  [124, 148],
  [98, 224],
  [148, 294],
  [282, 292],
];
const bflyUpperR: Pt[] = [
  [316, 238],
  [382, 152],
  [476, 148],
  [502, 224],
  [452, 294],
  [318, 292],
];
const bflyLowerL: Pt[] = [
  [282, 304],
  [158, 318],
  [136, 404],
  [196, 456],
  [258, 412],
  [286, 356],
];
const bflyLowerR: Pt[] = [
  [318, 304],
  [442, 318],
  [464, 404],
  [404, 456],
  [342, 412],
  [314, 356],
];
const bflySpotL: Pt[] = circlePts(186, 224, 30, 26, 4, -45);
const bflySpotR: Pt[] = circlePts(414, 224, 30, 26, 4, -45);
const bflyAnts: Pt[] = [
  [244, 126],
  [276, 152],
  [292, 188],
  [308, 188],
  [324, 152],
  [356, 126],
];

const butterflyDots = combineStrokes([
  { pts: bflyBody, closeLoop: true, labelOffset: 19, partName: 'からだ' },
  { pts: bflyUpperL, closeLoop: false, labelOffset: 22, partName: 'ひだりのうえはね' },
  { pts: bflyUpperR, closeLoop: false, labelOffset: 22, partName: 'みぎのうえはね' },
  { pts: bflyLowerL, closeLoop: false, labelOffset: 22, partName: 'ひだりのしたはね' },
  { pts: bflyLowerR, closeLoop: false, labelOffset: 22, partName: 'みぎのしたはね' },
  { pts: bflySpotL, closeLoop: true, labelOffset: 17, partName: 'ひだりのはねもよう' },
  { pts: bflySpotR, closeLoop: true, labelOffset: 17, partName: 'みぎのはねもよう' },
  { pts: bflyAnts, closeLoop: false, labelOffset: 18, partName: 'しょっかく' },
]);

// ============================================================================
// 4. さんごのウミガメ (Sea Turtle — Hard, ~50 dots, 7 strokes)
// ============================================================================
const turtleShell: Pt[] = [
  [292, 188],
  [378, 206],
  [434, 268],
  [444, 344],
  [390, 396],
  [298, 408],
  [208, 394],
  [158, 340],
  [172, 262],
  [222, 206],
];
const turtleHead: Pt[] = [
  [168, 294],
  [104, 274],
  [82, 314],
  [104, 356],
  [162, 346],
];
const turtleFlipperFront: Pt[] = [
  [218, 388],
  [172, 466],
  [228, 492],
  [276, 444],
  [278, 402],
];
const turtleFlipperBack: Pt[] = [
  [386, 392],
  [428, 464],
  [474, 448],
  [456, 392],
  [430, 368],
];
const turtleTopFlipper: Pt[] = [
  [234, 204],
  [196, 134],
  [254, 126],
  [294, 186],
];
const turtleHexCenter: Pt[] = circlePts(300, 298, 56, 48, 6, 0);
const turtleSpokes: Pt[] = [
  [222, 246],
  [244, 298],
  [228, 356],
];
const turtleSpokesR: Pt[] = [
  [378, 246],
  [356, 298],
  [374, 356],
];
const turtleBubbles: Pt[] = [
  [120, 224],
  [144, 178],
  [118, 132],
];

const turtleDots = combineStrokes([
  { pts: turtleShell, closeLoop: true, labelOffset: 22, partName: 'こうら' },
  { pts: turtleHead, closeLoop: false, labelOffset: 20, partName: 'あたま' },
  { pts: turtleFlipperFront, closeLoop: false, labelOffset: 20, partName: 'まえのひれ' },
  { pts: turtleFlipperBack, closeLoop: false, labelOffset: 20, partName: 'うしろのひれ' },
  { pts: turtleTopFlipper, closeLoop: false, labelOffset: 19, partName: 'むこうのひれ' },
  { pts: turtleHexCenter, closeLoop: true, labelOffset: 17, partName: 'こうらのもよう' },
  { pts: turtleSpokes, closeLoop: false, labelOffset: 17, partName: 'ひだりのうろこ' },
  { pts: turtleSpokesR, closeLoop: false, labelOffset: 17, partName: 'みぎのうろこ' },
  { pts: turtleBubbles, closeLoop: false, labelOffset: 18, partName: 'ぷくぷくあわ' },
]);

// ============================================================================
// 5. ひらひらキンギョ (Goldfish — Easy, outline-only, 1 stroke)
// ============================================================================
const goldfishOutline: Pt[] = [
  [104, 304],
  [146, 244],
  [234, 212],
  [272, 152],
  [346, 174],
  [356, 236],
  [416, 266],
  [496, 184],
  [514, 256],
  [468, 304],
  [514, 356],
  [492, 424],
  [412, 344],
  [346, 386],
  [244, 396],
  [156, 366],
];

const goldfishDots = combineStrokes([
  { pts: goldfishOutline, closeLoop: true, labelOffset: 22, partName: 'キンギョのシルエット' },
]);

// ============================================================================
// 6. うみのヒトデ (Smiling Starfish — Easy, outline-only, 1 stroke)
// ============================================================================
const starfishOutline: Pt[] = [
  [300, 102],
  [344, 216],
  [468, 224],
  [376, 306],
  [412, 428],
  [300, 366],
  [188, 428],
  [224, 306],
  [132, 224],
  [256, 216],
];
const starfishBubbles: Pt[] = [
  [478, 148],
  [504, 112],
  [124, 152],
  [96, 118],
];

const starfishDots = combineStrokes([
  { pts: starfishOutline, closeLoop: true, labelOffset: 22, partName: 'ヒトデのからだ' },
  { pts: starfishBubbles, closeLoop: false, labelOffset: 18, partName: 'ぷくぷくあわ' },
]);

// ============================================================================
// 7. くねくねタコさん (Wiggling Octopus — Medium, ~40 dots, 6 strokes)
// ============================================================================
const octoHead: Pt[] = [
  [196, 286],
  [188, 206],
  [234, 136],
  [300, 114],
  [366, 136],
  [412, 206],
  [404, 286],
];
const octoLeg1: Pt[] = [
  [196, 294],
  [124, 336],
  [98, 412],
  [148, 434],
  [212, 366],
];
const octoLeg2: Pt[] = [
  [234, 344],
  [208, 444],
  [256, 488],
  [284, 412],
];
const octoLeg3: Pt[] = [
  [316, 412],
  [344, 488],
  [392, 444],
  [366, 344],
];
const octoLeg4: Pt[] = [
  [388, 366],
  [452, 434],
  [502, 412],
  [476, 336],
  [404, 294],
];
const octoMouth: Pt[] = circlePts(300, 276, 22, 18, 4, -45);
const octoBand: Pt[] = quadPts([202, 174], [300, 154], [398, 174], 4);

const octopusDots = combineStrokes([
  { pts: octoHead, closeLoop: false, labelOffset: 22, partName: 'まるいあたま' },
  { pts: octoLeg1, closeLoop: false, labelOffset: 20, partName: 'ひだりのあし' },
  { pts: octoLeg2, closeLoop: false, labelOffset: 19, partName: 'まんなかひだりのあし' },
  { pts: octoLeg3, closeLoop: false, labelOffset: 19, partName: 'まんなかみぎのあし' },
  { pts: octoLeg4, closeLoop: false, labelOffset: 20, partName: 'みぎのあし' },
  { pts: octoMouth, closeLoop: true, labelOffset: 16, partName: 'ちゅーのおくち' },
  { pts: octoBand, closeLoop: false, labelOffset: 18, partName: 'はちまき' },
]);

// ============================================================================
// 8. ちょきちょきカニさん (Snippy Crab — Medium, ~40 dots, 7 strokes)
// ============================================================================
const crabShell: Pt[] = [
  [300, 224],
  [398, 248],
  [434, 326],
  [396, 404],
  [300, 424],
  [204, 404],
  [166, 326],
  [202, 248],
];
const crabClawL: Pt[] = [
  [184, 256],
  [118, 214],
  [102, 146],
  [148, 174],
  [172, 134],
  [196, 198],
];
const crabClawR: Pt[] = [
  [416, 256],
  [482, 214],
  [498, 146],
  [452, 174],
  [428, 134],
  [404, 198],
];
const crabLegsL: Pt[] = [
  [162, 344],
  [104, 376],
  [174, 396],
  [116, 444],
];
const crabLegsR: Pt[] = [
  [438, 344],
  [496, 376],
  [426, 396],
  [484, 444],
];
const crabEyeL: Pt[] = [
  [254, 224],
  [244, 168],
];
const crabEyeR: Pt[] = [
  [346, 224],
  [356, 168],
];
const crabSmile: Pt[] = quadPts([258, 344], [300, 374], [342, 344], 3);

const crabDots = combineStrokes([
  { pts: crabShell, closeLoop: true, labelOffset: 21, partName: 'まっかなこうら' },
  { pts: crabClawL, closeLoop: false, labelOffset: 20, partName: 'ひだりのハサミ' },
  { pts: crabClawR, closeLoop: false, labelOffset: 20, partName: 'みぎのハサミ' },
  { pts: crabLegsL, closeLoop: false, labelOffset: 19, partName: 'ひだりのあし' },
  { pts: crabLegsR, closeLoop: false, labelOffset: 19, partName: 'みぎのあし' },
  { pts: crabEyeL, closeLoop: false, labelOffset: 17, partName: 'ひだりのおめめ' },
  { pts: crabEyeR, closeLoop: false, labelOffset: 17, partName: 'みぎのおめめ' },
  { pts: crabSmile, closeLoop: false, labelOffset: 16, partName: 'にっこりくち' },
]);

// ============================================================================
// 9. ジャンプするイルカ (Leaping Dolphin — Hard, ~50 dots, 7 strokes)
// ============================================================================
const dolpBody: Pt[] = [
  [104, 286],
  [148, 256],
  [178, 198],
  [254, 152],
  [346, 158],
  [424, 214],
  [462, 304],
  [514, 316],
  [496, 366],
  [446, 356],
  [434, 412],
  [392, 378],
  [392, 304],
  [346, 248],
  [264, 242],
  [196, 282],
  [136, 304],
];
const dolpDorsal: Pt[] = [
  [292, 152],
  [346, 98],
  [358, 162],
];
const dolpFin: Pt[] = [
  [256, 246],
  [234, 316],
  [288, 294],
  [304, 248],
];
const dolpBelly: Pt[] = quadPts([188, 274], [286, 212], [388, 284], 5);
const dolpWave1: Pt[] = [
  [84, 444],
  [156, 418],
  [228, 448],
  [300, 418],
  [372, 448],
  [444, 418],
  [516, 444],
];
const dolpWave2: Pt[] = [
  [124, 492],
  [212, 474],
  [300, 496],
  [388, 474],
  [476, 492],
];
const dolpDrops: Pt[] = [
  [196, 126],
  [234, 98],
  [434, 156],
  [468, 194],
];

const dolphinDots = combineStrokes([
  { pts: dolpBody, count: 20, smooth: true, closeLoop: true, labelOffset: 22, partName: 'イルカのからだ' },
  { pts: dolpDorsal, closeLoop: false, labelOffset: 19, partName: 'せびれ' },
  { pts: dolpFin, closeLoop: false, labelOffset: 18, partName: 'むなびれ' },
  { pts: dolpBelly, closeLoop: false, labelOffset: 16, partName: 'おなかのライン' },
  { pts: dolpWave1, closeLoop: false, labelOffset: 19, partName: 'おおきななみ' },
  { pts: dolpWave2, closeLoop: false, labelOffset: 18, partName: 'キラキラなみ' },
  { pts: dolpDrops, closeLoop: false, labelOffset: 18, partName: 'みずしぶき' },
]);

// ============================================================================
// 10. もりのカブトムシ (Rhinoceros Beetle — Hard, ~49 dots, 10 strokes)
// ============================================================================
const beetleShell: Pt[] = [
  [226, 268],
  [374, 268],
  [404, 344],
  [382, 434],
  [300, 476],
  [218, 434],
  [196, 344],
];
const beetleThorax: Pt[] = [
  [234, 264],
  [244, 196],
  [300, 178],
  [356, 196],
  [366, 264],
];
const beetleHorn: Pt[] = [
  [284, 182],
  [276, 126],
  [236, 94],
  [264, 82],
  [300, 112],
  [336, 82],
  [364, 94],
  [324, 126],
  [316, 182],
];
const beetleSplit: Pt[] = [
  [300, 272],
  [300, 340],
  [300, 408],
  [300, 472],
];
const beetleLegL1: Pt[] = [
  [234, 232],
  [152, 198],
  [118, 152],
];
const beetleLegR1: Pt[] = [
  [366, 232],
  [448, 198],
  [482, 152],
];
const beetleLegL2: Pt[] = [
  [198, 326],
  [124, 316],
  [98, 356],
];
const beetleLegR2: Pt[] = [
  [402, 326],
  [476, 316],
  [502, 356],
];
const beetleLegL3: Pt[] = [
  [214, 412],
  [148, 444],
  [132, 492],
];
const beetleLegR3: Pt[] = [
  [386, 412],
  [452, 444],
  [468, 492],
];

const beetleDots = combineStrokes([
  { pts: beetleShell, count: 12, smooth: true, closeLoop: true, labelOffset: 21, partName: 'かたいはね' },
  { pts: beetleThorax, count: 6, smooth: true, closeLoop: false, labelOffset: 19, partName: 'むねとあたま' },
  { pts: beetleHorn, closeLoop: false, labelOffset: 19, partName: 'かっこいいツノ' },
  { pts: beetleSplit, closeLoop: false, labelOffset: 17, partName: 'まんなかのせん' },
  { pts: beetleLegL1, closeLoop: false, labelOffset: 18, partName: 'ひだりまえあし' },
  { pts: beetleLegR1, closeLoop: false, labelOffset: 18, partName: 'みぎまえあし' },
  { pts: beetleLegL2, closeLoop: false, labelOffset: 18, partName: 'ひだりなかあし' },
  { pts: beetleLegR2, closeLoop: false, labelOffset: 18, partName: 'みぎなかあし' },
  { pts: beetleLegL3, closeLoop: false, labelOffset: 18, partName: 'ひだりうしろあし' },
  { pts: beetleLegR3, closeLoop: false, labelOffset: 18, partName: 'みぎうしろあし' },
]);

export const SEA_BUG_PUZZLES: PuzzleDef[] = [
  {
    id: 'whale',
    title: 'ほしぞらのクジラ',
    subtitle: 'うみと ほしぞらを およぐ やさしいクジラ',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(whaleDots.length),
    inkColor: '#2a5f9e',
    accentColor: '#58b4e6',
    spineColor: '#2c5c8f',
    closeLoop: true,
    dots: whaleDots,
    svgContent: `
      <defs>
        <linearGradient id="whaleBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#dff2ff"/>
          <stop offset="100%" stop-color="#bde0fa"/>
        </linearGradient>
        <linearGradient id="whaleGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#69b8eb"/>
          <stop offset="55%" stop-color="#3a86c9"/>
          <stop offset="100%" stop-color="#275c96"/>
        </linearGradient>
      </defs>
      ${bgCircle('url(#whaleBg)', 0.72)}
      ${decoStar(112, 168, 12, '#ffd454')}
      ${decoStar(470, 154, 14, '#ffd454')}
      ${decoStar(422, 198, 8, '#ffe794')}
      <path d="M 80 444 Q 150 422 220 444 T 360 444 T 520 444" fill="none" stroke="#7ec0eb" stroke-width="6" stroke-linecap="round" opacity="0.65"/>
      <path d="${smoothPath(whaleSpoutL, false)}" fill="none" stroke="#62c4f5" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(whaleSpoutR, false)}" fill="none" stroke="#62c4f5" stroke-width="8" stroke-linecap="round"/>
      <circle cx="192" cy="134" r="7" fill="#8fd8ff"/>
      <circle cx="350" cy="132" r="7" fill="#8fd8ff"/>
      <path d="${smoothPath(whaleBody, true)}" fill="url(#whaleGrad)" stroke="#1e4473" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(whaleBelly, false)} L 348 398 Q 242 408 154 384 Z" fill="#e9f6ff" opacity="0.92"/>
      <path d="${smoothPath(whaleBelly, false)}" fill="none" stroke="#2c5c8f" stroke-width="4" stroke-linecap="round"/>
      <line x1="204" y1="364" x2="196" y2="394" stroke="#9fc9e8" stroke-width="3" stroke-linecap="round"/>
      <line x1="242" y1="360" x2="236" y2="398" stroke="#9fc9e8" stroke-width="3" stroke-linecap="round"/>
      <line x1="280" y1="364" x2="276" y2="398" stroke="#9fc9e8" stroke-width="3" stroke-linecap="round"/>
      <path d="${smoothPath(whaleFin, true)}" fill="#3275b5" stroke="#1e4473" stroke-width="5" stroke-linejoin="round"/>
      ${cuteEye(192, 304, 10)}
      ${blush(212, 326, 13, 7)}
      <path d="${smoothPath(whaleSmile, false)}" fill="none" stroke="#1e4473" stroke-width="4.5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'ladybug',
    title: 'てんとうむしのおさんぽ',
    subtitle: 'みずたまもようの あかいはね',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(ladybugDots.length),
    inkColor: '#b83232',
    accentColor: '#5ea856',
    spineColor: '#b53a3a',
    closeLoop: true,
    dots: ladybugDots,
    svgContent: `
      <defs>
        <radialGradient id="ladyRed" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#ff6b6b"/>
          <stop offset="65%" stop-color="#e33636"/>
          <stop offset="100%" stop-color="#b52020"/>
        </radialGradient>
      </defs>
      ${bgCircle('#e6f7dc', 0.72)}
      <ellipse cx="300" cy="454" rx="180" ry="44" fill="#9cd47d" opacity="0.55"/>
      <path d="M 164 274 L 128 248 M 156 332 L 116 332 M 176 388 L 138 416" stroke="#2c2436" stroke-width="6" stroke-linecap="round"/>
      <path d="M 436 274 L 472 248 M 444 332 L 484 332 M 424 388 L 462 416" stroke="#2c2436" stroke-width="6" stroke-linecap="round"/>
      <path d="${smoothPath(ladybugAntL, false)}" fill="none" stroke="#2c2436" stroke-width="5" stroke-linecap="round"/>
      <path d="${smoothPath(ladybugAntR, false)}" fill="none" stroke="#2c2436" stroke-width="5" stroke-linecap="round"/>
      <circle cx="198" cy="114" r="7" fill="#2c2436"/>
      <circle cx="402" cy="114" r="7" fill="#2c2436"/>
      <path d="${smoothPath(ladybugHead, false)} Z" fill="#32283d" stroke="#201929" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(ladybugShell, true)}" fill="url(#ladyRed)" stroke="#5c1515" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(ladybugSplit, false)}" fill="none" stroke="#2c2436" stroke-width="5.5" stroke-linecap="round"/>
      <path d="${smoothPath(ladybugSpotL, true)}" fill="#2c2436"/>
      <path d="${smoothPath(ladybugSpotR, true)}" fill="#2c2436"/>
      <circle cx="246" cy="388" r="17" fill="#2c2436"/>
      <circle cx="354" cy="388" r="17" fill="#2c2436"/>
      <circle cx="256" cy="248" r="14" fill="#2c2436"/>
      <circle cx="344" cy="248" r="14" fill="#2c2436"/>
      <circle cx="272" cy="176" r="8" fill="#ffffff"/>
      <circle cx="328" cy="176" r="8" fill="#ffffff"/>
      <circle cx="274" cy="176" r="4" fill="#201929"/>
      <circle cx="326" cy="176" r="4" fill="#201929"/>
      ${blush(256, 194, 9, 5)}
      ${blush(344, 194, 9, 5)}
      <path d="M 288 190 Q 300 202 312 190" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'butterfly',
    title: 'にじいろアゲハチョウ',
    subtitle: 'おはなばたけを ひらひら まいあがる',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(butterflyDots.length),
    inkColor: '#7b43a8',
    accentColor: '#f29bc4',
    spineColor: '#7c459e',
    closeLoop: true,
    dots: butterflyDots,
    svgContent: `
      <defs>
        <linearGradient id="bflyWingTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffd56b"/>
          <stop offset="50%" stop-color="#ff8fb1"/>
          <stop offset="100%" stop-color="#a178e8"/>
        </linearGradient>
        <linearGradient id="bflyWingBot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#7cd4f5"/>
          <stop offset="100%" stop-color="#b58cf2"/>
        </linearGradient>
      </defs>
      ${bgCircle('#f5eaff', 0.7)}
      ${decoStar(118, 126, 10, '#ffd454')}
      ${decoStar(486, 134, 11, '#ffd454')}
      ${decoStar(482, 444, 9, '#ff9ec2')}
      <path d="${smoothPath(bflyUpperL, true)}" fill="url(#bflyWingTop)" stroke="#5b2d82" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(bflyUpperR, true)}" fill="url(#bflyWingTop)" stroke="#5b2d82" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(bflyLowerL, true)}" fill="url(#bflyWingBot)" stroke="#5b2d82" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(bflyLowerR, true)}" fill="url(#bflyWingBot)" stroke="#5b2d82" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(bflySpotL, true)}" fill="#fff5b8" stroke="#5b2d82" stroke-width="4"/>
      <path d="${smoothPath(bflySpotR, true)}" fill="#fff5b8" stroke="#5b2d82" stroke-width="4"/>
      <circle cx="186" cy="224" r="12" fill="#ff7aa8"/>
      <circle cx="414" cy="224" r="12" fill="#ff7aa8"/>
      <circle cx="204" cy="382" r="20" fill="#fff5b8" opacity="0.88"/>
      <circle cx="396" cy="382" r="20" fill="#fff5b8" opacity="0.88"/>
      <path d="${smoothPath(bflyAnts.slice(0, 3), false)}" fill="none" stroke="#47285e" stroke-width="4.5" stroke-linecap="round"/>
      <path d="${smoothPath(bflyAnts.slice(3, 6), false)}" fill="none" stroke="#47285e" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="244" cy="126" r="6" fill="#ffd454" stroke="#47285e" stroke-width="3"/>
      <circle cx="356" cy="126" r="6" fill="#ffd454" stroke="#47285e" stroke-width="3"/>
      <path d="${smoothPath(bflyBody, true)}" fill="#52336b" stroke="#321d45" stroke-width="5"/>
      <circle cx="293" cy="204" r="3.5" fill="#ffffff"/>
      <circle cx="307" cy="204" r="3.5" fill="#ffffff"/>
    `,
  },
  {
    id: 'turtle',
    title: 'さんごのウミガメ',
    subtitle: 'あおい うみを ゆったり たびする カメさん',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(turtleDots.length),
    inkColor: '#1f7a68',
    accentColor: '#66ccaa',
    spineColor: '#257363',
    closeLoop: true,
    dots: turtleDots,
    svgContent: `
      <defs>
        <radialGradient id="turtleShellGrad" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#76d69a"/>
          <stop offset="65%" stop-color="#359c6c"/>
          <stop offset="100%" stop-color="#1e6b4c"/>
        </radialGradient>
      </defs>
      ${bgCircle('#daf6f5', 0.72)}
      <path d="${smoothPath(turtleTopFlipper, true)}" fill="#5eb883" stroke="#1b5943" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(turtleFlipperBack, true)}" fill="#5eb883" stroke="#1b5943" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(turtleHead, true)}" fill="#7cd49c" stroke="#1b5943" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(turtleShell, true)}" fill="url(#turtleShellGrad)" stroke="#174d3a" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(turtleHexCenter, true)}" fill="#98e6ad" stroke="#1b5943" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(turtleSpokes, false)}" fill="none" stroke="#1b5943" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(turtleSpokesR, false)}" fill="none" stroke="#1b5943" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="300" y1="250" x2="296" y2="190" stroke="#1b5943" stroke-width="3.5"/>
      <line x1="300" y1="346" x2="298" y2="406" stroke="#1b5943" stroke-width="3.5"/>
      <path d="${smoothPath(turtleFlipperFront, true)}" fill="#7cd49c" stroke="#1b5943" stroke-width="5" stroke-linejoin="round"/>
      ${cuteEye(118, 308, 8.5)}
      ${blush(130, 330, 10, 6)}
      <path d="M 96 336 Q 116 346 134 336" fill="none" stroke="#1b5943" stroke-width="3.8" stroke-linecap="round"/>
      <circle cx="120" cy="224" r="11" fill="#ffffff" stroke="#58b8d9" stroke-width="3.5" opacity="0.85"/>
      <circle cx="144" cy="178" r="14" fill="#ffffff" stroke="#58b8d9" stroke-width="3.5" opacity="0.85"/>
      <circle cx="118" cy="132" r="9" fill="#ffffff" stroke="#58b8d9" stroke-width="3.5" opacity="0.85"/>
    `,
  },
  {
    id: 'goldfish',
    title: 'ひらひらキンギョ',
    subtitle: 'おまつりの きれいな キンギョさん',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(goldfishDots.length),
    inkColor: '#d44235',
    accentColor: '#ff9452',
    spineColor: '#d44235',
    closeLoop: true,
    dots: goldfishDots,
    svgContent: `
      <defs>
        <linearGradient id="goldfishGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ff8552"/>
          <stop offset="60%" stop-color="#f04a3a"/>
          <stop offset="100%" stop-color="#ffaa70"/>
        </linearGradient>
      </defs>
      ${bgCircle('#dff6ff', 0.76)}
      <circle cx="116" cy="216" r="10" fill="#ffffff" stroke="#62bce3" stroke-width="3"/>
      <circle cx="136" cy="174" r="14" fill="#ffffff" stroke="#62bce3" stroke-width="3"/>
      <path d="${smoothPath(goldfishOutline, true)}" fill="url(#goldfishGrad)" stroke="#8c2319" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 248 256 Q 268 304 248 352 M 292 248 Q 312 304 292 360" fill="none" stroke="#ffd2a6" stroke-width="4.5" stroke-linecap="round"/>
      ${cuteEye(184, 286, 11)}
      ${blush(206, 316, 12, 6.5)}
      <path d="M 124 322 Q 144 334 162 322" fill="none" stroke="#8c2319" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'starfish',
    title: 'うみのヒトデ',
    subtitle: 'すなはまで みつけた おほしさま',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(starfishDots.length),
    inkColor: '#d96b38',
    accentColor: '#ffb852',
    spineColor: '#d96b38',
    closeLoop: true,
    dots: starfishDots,
    svgContent: `
      <defs>
        <radialGradient id="starfishGrad" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#ffba6b"/>
          <stop offset="100%" stop-color="#eb6d3d"/>
        </radialGradient>
      </defs>
      ${bgCircle('#dcf5ff', 0.76)}
      <ellipse cx="300" cy="466" rx="188" ry="32" fill="#f7e3b2" opacity="0.72"/>
      <circle cx="478" cy="148" r="12" fill="#ffffff" stroke="#5cbbe3" stroke-width="3.5"/>
      <circle cx="504" cy="112" r="9" fill="#ffffff" stroke="#5cbbe3" stroke-width="3"/>
      <circle cx="124" cy="152" r="11" fill="#ffffff" stroke="#5cbbe3" stroke-width="3.5"/>
      <circle cx="96" cy="118" r="8" fill="#ffffff" stroke="#5cbbe3" stroke-width="3"/>
      <path d="${smoothPath(starfishOutline, true)}" fill="url(#starfishGrad)" stroke="#943919" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="300" cy="162" r="8" fill="#ffe29e"/>
      <circle cx="404" cy="248" r="8" fill="#ffe29e"/>
      <circle cx="366" cy="368" r="8" fill="#ffe29e"/>
      <circle cx="234" cy="368" r="8" fill="#ffe29e"/>
      <circle cx="196" cy="248" r="8" fill="#ffe29e"/>
      ${cuteEye(272, 272, 9.5)}
      ${cuteEye(328, 272, 9.5)}
      ${blush(254, 294, 11, 6)}
      ${blush(346, 294, 11, 6)}
      <path d="M 284 300 Q 300 314 316 300" fill="none" stroke="#7d2e12" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'octopus',
    title: 'くねくねタコさん',
    subtitle: 'あしが ゆらゆら うみの にんきもの',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(octopusDots.length),
    inkColor: '#c93a54',
    accentColor: '#ff8599',
    spineColor: '#c93a54',
    closeLoop: true,
    dots: octopusDots,
    svgContent: `
      <defs>
        <radialGradient id="octoGrad" cx="42%" cy="34%" r="68%">
          <stop offset="0%" stop-color="#ff8a9b"/>
          <stop offset="100%" stop-color="#e33e59"/>
        </radialGradient>
      </defs>
      ${bgCircle('#dff5ff', 0.76)}
      <path d="${smoothPath(octoLeg1, true)}" fill="url(#octoGrad)" stroke="#851c31" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(octoLeg2, true)}" fill="url(#octoGrad)" stroke="#851c31" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(octoLeg3, true)}" fill="url(#octoGrad)" stroke="#851c31" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(octoLeg4, true)}" fill="url(#octoGrad)" stroke="#851c31" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(octoHead, true)}" fill="url(#octoGrad)" stroke="#851c31" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(octoBand, false)}" fill="none" stroke="#fffaf0" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(octoBand, false)}" fill="none" stroke="#3666b5" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 10"/>
      ${cuteEye(254, 232, 10.5)}
      ${cuteEye(346, 232, 10.5)}
      ${blush(234, 258, 12, 6.5)}
      ${blush(366, 258, 12, 6.5)}
      <path d="${smoothPath(octoMouth, true)}" fill="#ffbfd0" stroke="#851c31" stroke-width="4.5"/>
    `,
  },
  {
    id: 'crab',
    title: 'ちょきちょきカニさん',
    subtitle: 'おおきな ハサミで よこあるき',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(crabDots.length),
    inkColor: '#c9382e',
    accentColor: '#ff7d5c',
    spineColor: '#c9382e',
    closeLoop: true,
    dots: crabDots,
    svgContent: `
      ${bgCircle('#e3f6ff', 0.76)}
      <ellipse cx="300" cy="466" rx="200" ry="30" fill="#f7e2b2" opacity="0.72"/>
      <path d="${polyPath(crabLegsL, false)}" fill="none" stroke="#b52d24" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(crabLegsR, false)}" fill="none" stroke="#b52d24" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(crabClawL, true)}" fill="#f04a3a" stroke="#7d1c15" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(crabClawR, true)}" fill="#f04a3a" stroke="#7d1c15" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(crabEyeL, false)}" stroke="#7d1c15" stroke-width="8" stroke-linecap="round"/>
      <path d="${polyPath(crabEyeR, false)}" stroke="#7d1c15" stroke-width="8" stroke-linecap="round"/>
      <circle cx="244" cy="168" r="22" fill="#ffffff" stroke="#7d1c15" stroke-width="4.5"/>
      <circle cx="356" cy="168" r="22" fill="#ffffff" stroke="#7d1c15" stroke-width="4.5"/>
      ${cuteEye(244, 168, 10)}
      ${cuteEye(356, 168, 10)}
      <path d="${smoothPath(crabShell, true)}" fill="#f04a3a" stroke="#7d1c15" stroke-width="5.5" stroke-linejoin="round"/>
      ${blush(232, 326, 14, 8)}
      ${blush(368, 326, 14, 8)}
      <path d="${smoothPath(crabSmile, false)}" fill="none" stroke="#7d1c15" stroke-width="4.5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'dolphin',
    title: 'ジャンプするイルカ',
    subtitle: 'なみを とびこえる げんきな イルカ',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(dolphinDots.length),
    inkColor: '#2473b8',
    accentColor: '#75d4ff',
    spineColor: '#2473b8',
    closeLoop: true,
    dots: dolphinDots,
    svgContent: `
      <defs>
        <linearGradient id="dolpGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#80d0ff"/>
          <stop offset="100%" stop-color="#3582c9"/>
        </linearGradient>
      </defs>
      ${bgCircle('#dff4ff', 0.78)}
      ${decoStar(124, 146, 11, '#ffd454')}
      <circle cx="196" cy="126" r="7" fill="#75d4ff"/>
      <circle cx="234" cy="98" r="9" fill="#75d4ff"/>
      <circle cx="434" cy="156" r="8" fill="#75d4ff"/>
      <circle cx="468" cy="194" r="7" fill="#75d4ff"/>
      <path d="${smoothPath(dolpDorsal, true)}" fill="#3582c9" stroke="#1b4d80" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(dolpBody, true)}" fill="url(#dolpGrad)" stroke="#1b4d80" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(dolpBelly, false)} L 392 304 Q 292 252 196 282 Z" fill="#eaf8ff"/>
      <path d="${smoothPath(dolpFin, true)}" fill="#3582c9" stroke="#1b4d80" stroke-width="5" stroke-linejoin="round"/>
      ${cuteEye(192, 232, 9)}
      ${blush(212, 250, 11, 6)}
      <path d="${smoothPath(dolpWave1, false)}" fill="none" stroke="#42a5db" stroke-width="9" stroke-linecap="round"/>
      <path d="${smoothPath(dolpWave2, false)}" fill="none" stroke="#7ec8ed" stroke-width="6" stroke-linecap="round"/>
    `,
  },
  {
    id: 'beetle',
    title: 'もりのカブトムシ',
    subtitle: 'りっぱな ツノの つよい むしさん',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(beetleDots.length),
    inkColor: '#6b3a1e',
    accentColor: '#5ca84c',
    spineColor: '#6b3a1e',
    closeLoop: true,
    dots: beetleDots,
    svgContent: `
      <defs>
        <linearGradient id="beetleGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#9e5a34"/>
          <stop offset="100%" stop-color="#542812"/>
        </linearGradient>
      </defs>
      ${bgCircle('#e6f5dc', 0.74)}
      <path d="${polyPath(beetleLegL1, false)}" fill="none" stroke="#3d1e0d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(beetleLegR1, false)}" fill="none" stroke="#3d1e0d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(beetleLegL2, false)}" fill="none" stroke="#3d1e0d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(beetleLegR2, false)}" fill="none" stroke="#3d1e0d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(beetleLegL3, false)}" fill="none" stroke="#3d1e0d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(beetleLegR3, false)}" fill="none" stroke="#3d1e0d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(beetleHorn, true)}" fill="#4a2410" stroke="#291207" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(beetleThorax, true)}" fill="#6e381c" stroke="#291207" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(beetleShell, true)}" fill="url(#beetleGrad)" stroke="#291207" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(beetleSplit, false)}" stroke="#291207" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="256" cy="346" rx="16" ry="44" fill="#ffffff" opacity="0.22"/>
      <circle cx="268" cy="216" r="7" fill="#ffffff"/>
      <circle cx="332" cy="216" r="7" fill="#ffffff"/>
      <circle cx="268" cy="216" r="3.5" fill="#1a0d05"/>
      <circle cx="332" cy="216" r="3.5" fill="#1a0d05"/>
    `,
  },
];
