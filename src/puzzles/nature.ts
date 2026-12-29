import type { PuzzleDef } from '../types';
import {
  arcPts,
  bgCircle,
  blush,
  circlePts,
  combineStrokes,
  decoStar,
  difficultyFromCount,
  polyPath,
  quadPts,
  radialPts,
  smoothPath,
  type Pt,
} from './helpers';

// ============================================================================
// 1. はるのチューリップ (Spring Tulip — Easy, ~26 dots, 5 strokes)
// ============================================================================
const tulipPetal: Pt[] = [
  [212, 134],
  [264, 184],
  [300, 118],
  [336, 184],
  [388, 134],
  [398, 242],
  [354, 304],
  [246, 304],
  [202, 242],
];
const tulipStem: Pt[] = [
  [300, 308],
  [300, 404],
  [300, 492],
];
const tulipLeafL: Pt[] = [
  [298, 458],
  [208, 412],
  [164, 338],
  [234, 368],
];
const tulipLeafR: Pt[] = [
  [302, 458],
  [392, 412],
  [436, 338],
  [366, 368],
];
const tulipGround: Pt[] = quadPts([132, 496], [300, 472], [468, 496], 3);

const tulipDots = combineStrokes([
  { pts: tulipPetal, closeLoop: true, labelOffset: 22, partName: 'おはな' },
  { pts: tulipStem, closeLoop: false, labelOffset: 19, partName: 'くき' },
  { pts: tulipLeafL, closeLoop: true, labelOffset: 20, partName: 'ひだりのはっぱ' },
  { pts: tulipLeafR, closeLoop: true, labelOffset: 20, partName: 'みぎのはっぱ' },
  { pts: tulipGround, closeLoop: false, labelOffset: 19, partName: 'はるののはら' },
]);

// ============================================================================
// 2. ゆめみる三日月 (Dreaming Crescent Moon — Easy, ~28 dots, 5 strokes)
// ============================================================================
const moonBody: Pt[] = [
  [362, 136],
  [272, 146],
  [192, 212],
  [168, 306],
  [208, 402],
  [298, 448],
  [396, 434],
  [324, 386],
  [284, 306],
  [304, 218],
];
const moonCap: Pt[] = [
  [246, 154],
  [318, 92],
  [398, 108],
  [356, 144],
];
const moonCloud: Pt[] = [
  [118, 466],
  [154, 418],
  [236, 422],
  [300, 402],
  [374, 422],
  [448, 418],
  [482, 466],
];
const moonStar: Pt[] = [
  [424, 224],
  [444, 266],
  [404, 266],
];
const moonSleepEye: Pt[] = quadPts([220, 294], [244, 314], [268, 294], 3);

const crescentDots = combineStrokes([
  { pts: moonBody, closeLoop: true, labelOffset: 22, partName: 'みかづき' },
  { pts: moonCap, closeLoop: true, labelOffset: 19, partName: 'おやすみぼうし' },
  { pts: moonSleepEye, closeLoop: false, labelOffset: 18, partName: 'すやすやのめ' },
  { pts: moonStar, closeLoop: true, labelOffset: 18, partName: 'ゆれるほし' },
  { pts: moonCloud, closeLoop: true, labelOffset: 20, partName: 'ふわふわくも' },
]);

// ============================================================================
// 3. げんきなヒマワリ (Sunny Sunflower — Medium, ~42 dots, 6 strokes)
// ============================================================================
const sunPetals: Pt[] = radialPts(300, 244, 18, (i) => (i % 2 === 0 ? 150 : 104));
const sunCenter: Pt[] = circlePts(300, 244, 72, 72, 8, -90);
const sunStem: Pt[] = [
  [300, 392],
  [300, 456],
  [300, 514],
];
const sunLeafL: Pt[] = [
  [298, 456],
  [212, 444],
  [184, 394],
  [244, 402],
];
const sunLeafR: Pt[] = [
  [302, 464],
  [388, 452],
  [416, 402],
  [356, 410],
];
const sunSmile: Pt[] = quadPts([266, 256], [300, 286], [334, 256], 3);

const sunflowerDots = combineStrokes([
  { pts: sunPetals, closeLoop: true, labelOffset: 22, partName: 'きいろいはなびら' },
  { pts: sunCenter, closeLoop: true, labelOffset: 17, partName: 'まんなかのたね' },
  { pts: sunSmile, closeLoop: false, labelOffset: 16, partName: 'にっこりえがお' },
  { pts: sunStem, closeLoop: false, labelOffset: 19, partName: 'まっすぐなくき' },
  { pts: sunLeafL, closeLoop: true, labelOffset: 19, partName: 'ひだりのはっぱ' },
  { pts: sunLeafR, closeLoop: true, labelOffset: 19, partName: 'みぎのはっぱ' },
]);

// ============================================================================
// 4. にじのくにのおしろ (Rainbow Castle — Hard, ~50 dots, 7 strokes)
// ============================================================================
const castleMain: Pt[] = [
  [216, 466],
  [216, 286],
  [384, 286],
  [384, 466],
];
const castleSpire: Pt[] = [
  [254, 286],
  [254, 212],
  [300, 126],
  [346, 212],
  [346, 286],
];
const castleTowerL: Pt[] = [
  [124, 466],
  [124, 272],
  [168, 194],
  [212, 272],
  [212, 466],
];
const castleTowerR: Pt[] = [
  [388, 466],
  [388, 272],
  [432, 194],
  [476, 272],
  [476, 466],
];
const castleGate: Pt[] = [
  [264, 466],
  [264, 396],
  [300, 366],
  [336, 396],
  [336, 466],
];
const castleRainbow: Pt[] = arcPts(300, 336, 232, 218, -162, -18, 7);
const castleFlags: Pt[] = [
  [300, 126],
  [300, 86],
  [342, 102],
  [300, 116],
];
const castleWinL: Pt[] = [
  [152, 326],
  [184, 326],
  [184, 366],
  [152, 366],
];
const castleWinR: Pt[] = [
  [416, 326],
  [448, 326],
  [448, 366],
  [416, 366],
];

const castleDots = combineStrokes([
  { pts: castleMain, closeLoop: true, labelOffset: 20, partName: 'おしろのまんなか' },
  { pts: castleSpire, closeLoop: false, labelOffset: 20, partName: 'たかいとんがりやね' },
  { pts: castleTowerL, closeLoop: true, labelOffset: 21, partName: 'ひだりのとう' },
  { pts: castleTowerR, closeLoop: true, labelOffset: 21, partName: 'みぎのとう' },
  { pts: castleGate, closeLoop: false, labelOffset: 17, partName: 'おしろのもん' },
  { pts: castleFlags, closeLoop: false, labelOffset: 18, partName: 'てっぺんのはた' },
  { pts: castleRainbow, closeLoop: false, labelOffset: 20, partName: 'おおきなにじ' },
  { pts: castleWinL, closeLoop: true, labelOffset: 16, partName: 'ひだりのまど' },
  { pts: castleWinR, closeLoop: true, labelOffset: 16, partName: 'みぎのまど' },
]);

// ============================================================================
// 5. ふわふわくもさん (Fluffy Cloud — Easy, outline-only, 1 stroke)
// ============================================================================
const cloudOutline: Pt[] = [
  [148, 396],
  [98, 356],
  [104, 294],
  [162, 254],
  [192, 186],
  [264, 152],
  [342, 168],
  [398, 212],
  [468, 232],
  [504, 298],
  [482, 366],
  [424, 396],
  [336, 404],
  [234, 404],
];

const cloudDots = combineStrokes([
  { pts: cloudOutline, closeLoop: true, labelOffset: 22, partName: 'ふわふわくも' },
]);

// ============================================================================
// 6. もりのキノコ (Forest Mushroom — Easy, 2 simple strokes, ~18 dots)
// ============================================================================
const mushCap: Pt[] = [
  [118, 304],
  [146, 214],
  [216, 148],
  [300, 128],
  [384, 148],
  [454, 214],
  [482, 304],
  [392, 318],
  [300, 322],
  [208, 318],
];
const mushStem: Pt[] = [
  [234, 324],
  [218, 434],
  [254, 474],
  [346, 474],
  [382, 434],
  [366, 324],
];

const mushroomDots = combineStrokes([
  { pts: mushCap, closeLoop: true, labelOffset: 22, partName: 'あかいカサ' },
  { pts: mushStem, closeLoop: false, labelOffset: 20, partName: 'しろいじく' },
]);

// ============================================================================
// 7. あめあがりのにじ (After-Rain Rainbow — Medium, ~38 dots, 6 strokes)
// ============================================================================
const rainArchOut: Pt[] = arcPts(300, 386, 218, 218, -172, -8, 9);
const rainArchMid: Pt[] = arcPts(300, 386, 174, 174, -172, -8, 7);
const rainArchIn: Pt[] = arcPts(300, 386, 130, 130, -172, -8, 5);
const rainCloudL: Pt[] = [
  [78, 424],
  [92, 376],
  [144, 362],
  [196, 378],
  [212, 424],
  [144, 444],
];
const rainCloudR: Pt[] = [
  [388, 424],
  [404, 378],
  [456, 362],
  [508, 376],
  [522, 424],
  [456, 444],
];
const rainSun: Pt[] = circlePts(478, 146, 36, 36, 6, -90);

const rainbowDots = combineStrokes([
  { pts: rainArchOut, closeLoop: false, labelOffset: 21, partName: 'おおきなにじ' },
  { pts: rainArchMid, closeLoop: false, labelOffset: 17, partName: 'まんなかのにじ' },
  { pts: rainArchIn, closeLoop: false, labelOffset: 17, partName: 'うちがわのにじ' },
  { pts: rainCloudL, closeLoop: true, labelOffset: 19, partName: 'ひだりのくも' },
  { pts: rainCloudR, closeLoop: true, labelOffset: 19, partName: 'みぎのくも' },
  { pts: rainSun, closeLoop: true, labelOffset: 18, partName: 'きらきらおひさま' },
]);

// ============================================================================
// 8. わっかのどせい (Ringed Saturn — Medium, ~40 dots, 6 strokes)
// ============================================================================
const saturnBody: Pt[] = circlePts(300, 300, 118, 118, 12, -90);
const saturnRingFront: Pt[] = [
  [104, 356],
  [172, 366],
  [276, 344],
  [384, 304],
  [468, 256],
  [504, 212],
];
const saturnRingBack: Pt[] = [
  [104, 356],
  [124, 304],
  [178, 266],
];
const saturnRingBackR: Pt[] = [
  [412, 206],
  [478, 194],
  [504, 212],
];
const saturnBand1: Pt[] = quadPts([198, 248], [300, 224], [398, 248], 4);
const saturnBand2: Pt[] = quadPts([202, 356], [300, 382], [398, 356], 4);
const saturnStarL: Pt[] = [
  [124, 152],
  [148, 178],
  [124, 204],
  [100, 178],
];
const saturnStarR: Pt[] = [
  [456, 396],
  [480, 422],
  [456, 448],
  [432, 422],
];

const saturnDots = combineStrokes([
  { pts: saturnBody, closeLoop: true, labelOffset: 21, partName: 'どせいのほし' },
  { pts: saturnRingFront, closeLoop: false, labelOffset: 20, partName: 'まえのわっか' },
  { pts: saturnRingBack, closeLoop: false, labelOffset: 19, partName: 'ひだりのわっか' },
  { pts: saturnRingBackR, closeLoop: false, labelOffset: 19, partName: 'みぎのわっか' },
  { pts: saturnBand1, closeLoop: false, labelOffset: 16, partName: 'うえのしまもよう' },
  { pts: saturnBand2, closeLoop: false, labelOffset: 16, partName: 'したのしまもよう' },
  { pts: saturnStarL, closeLoop: true, labelOffset: 17, partName: 'きらきらぼし' },
  { pts: saturnStarR, closeLoop: true, labelOffset: 17, partName: 'もうひとつのおほしさま' },
]);

// ============================================================================
// 9. まんかいサクラのき (Cherry Blossom Tree — Hard, ~50 dots, 7 strokes)
// ============================================================================
const sakuraCanopy: Pt[] = [
  [154, 316],
  [104, 266],
  [124, 194],
  [192, 152],
  [254, 108],
  [346, 108],
  [408, 152],
  [476, 194],
  [496, 266],
  [446, 316],
  [376, 336],
  [224, 336],
];
const sakuraTrunk: Pt[] = [
  [256, 338],
  [264, 412],
  [224, 488],
  [376, 488],
  [336, 412],
  [344, 338],
];
const sakuraPuff1: Pt[] = circlePts(218, 232, 44, 38, 6, -90);
const sakuraPuff2: Pt[] = circlePts(382, 232, 44, 38, 6, -90);
const sakuraPuff3: Pt[] = circlePts(300, 184, 48, 40, 6, -90);
const sakuraHill: Pt[] = [
  [92, 492],
  [184, 466],
  [300, 488],
  [416, 466],
  [508, 492],
];
const sakuraPetalsL: Pt[] = [
  [124, 376],
  [156, 416],
  [118, 446],
];
const sakuraPetalsR: Pt[] = [
  [468, 366],
  [434, 404],
  [472, 444],
];

const sakuraTreeDots = combineStrokes([
  { pts: sakuraCanopy, closeLoop: true, labelOffset: 22, partName: 'まんかいのサクラ' },
  { pts: sakuraTrunk, closeLoop: false, labelOffset: 20, partName: 'おおきなみき' },
  { pts: sakuraPuff1, closeLoop: true, labelOffset: 16, partName: 'ひだりのおはな' },
  { pts: sakuraPuff2, closeLoop: true, labelOffset: 16, partName: 'みぎのおはな' },
  { pts: sakuraPuff3, closeLoop: true, labelOffset: 16, partName: 'てっぺんのおはな' },
  { pts: sakuraHill, closeLoop: false, labelOffset: 19, partName: 'はるののはら' },
  { pts: sakuraPetalsL, closeLoop: false, labelOffset: 17, partName: 'ひらひらはなびら' },
  { pts: sakuraPetalsR, closeLoop: false, labelOffset: 17, partName: 'もういちまいはなびら' },
]);

// ============================================================================
// 10. ふゆのゆきだるま (Winter Snowman — Hard, ~50 dots, 8 strokes)
// ============================================================================
const snowBot: Pt[] = circlePts(300, 396, 108, 96, 10, -90);
const snowTop: Pt[] = circlePts(300, 232, 74, 68, 8, -90);
const snowHat: Pt[] = [
  [234, 168],
  [254, 98],
  [346, 98],
  [366, 168],
];
const snowScarf: Pt[] = [
  [226, 286],
  [300, 304],
  [374, 286],
  [368, 318],
  [300, 334],
  [232, 318],
];
const snowArmL: Pt[] = [
  [202, 356],
  [124, 304],
  [98, 274],
  [124, 326],
];
const snowArmR: Pt[] = [
  [398, 356],
  [476, 304],
  [502, 274],
  [476, 326],
];
const snowNose: Pt[] = [
  [300, 224],
  [348, 236],
  [300, 248],
];
const snowButtons: Pt[] = [
  [300, 366],
  [300, 404],
  [300, 442],
];
const snowGround: Pt[] = [
  [92, 498],
  [212, 488],
  [300, 496],
  [388, 488],
  [508, 498],
];

const snowmanDots = combineStrokes([
  { pts: snowBot, closeLoop: true, labelOffset: 22, partName: 'おおきなからだ' },
  { pts: snowTop, closeLoop: true, labelOffset: 20, partName: 'まるいあたま' },
  { pts: snowHat, closeLoop: true, labelOffset: 19, partName: 'バケツぼうし' },
  { pts: snowScarf, closeLoop: true, labelOffset: 16, partName: 'あったかマフラー' },
  { pts: snowArmL, closeLoop: false, labelOffset: 19, partName: 'ひだりのえだて' },
  { pts: snowArmR, closeLoop: false, labelOffset: 19, partName: 'みぎのえだて' },
  { pts: snowNose, closeLoop: true, labelOffset: 16, partName: 'ニンジンのおはな' },
  { pts: snowButtons, closeLoop: false, labelOffset: 16, partName: 'ボタン' },
  { pts: snowGround, closeLoop: false, labelOffset: 19, partName: 'ふわふわゆき' },
]);

export const NATURE_PUZZLES: PuzzleDef[] = [
  {
    id: 'tulip',
    title: 'はるのチューリップ',
    subtitle: 'あたたかい かぜに ゆれる おはな',
    category: 'nature',
    difficulty: difficultyFromCount(tulipDots.length),
    inkColor: '#c9426d',
    accentColor: '#5ea856',
    spineColor: '#c2466e',
    closeLoop: true,
    dots: tulipDots,
    svgContent: `
      <defs>
        <linearGradient id="tulipGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ff8fb1"/>
          <stop offset="100%" stop-color="#e33d6d"/>
        </linearGradient>
      </defs>
      ${bgCircle('#fff2e8', 0.72)}
      ${decoStar(144, 152, 11, '#ffd454')}
      ${decoStar(456, 166, 10, '#ffd454')}
      <path d="${smoothPath(tulipGround, false)} L 468 520 L 132 520 Z" fill="#a8de8a" opacity="0.5"/>
      <path d="${polyPath(tulipStem, false)}" stroke="#4e9e4c" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(tulipLeafL, true)}" fill="#70c46c" stroke="#2f6e30" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(tulipLeafR, true)}" fill="#70c46c" stroke="#2f6e30" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(tulipPetal, true)}" fill="url(#tulipGrad)" stroke="#8a1e42" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 264 184 Q 300 264 336 184" fill="none" stroke="#ffbfd2" stroke-width="5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'crescent',
    title: 'ゆめみる三日月',
    subtitle: 'おほしさまといっしょに おやすみなさい',
    category: 'nature',
    difficulty: difficultyFromCount(crescentDots.length),
    inkColor: '#3a4a8f',
    accentColor: '#ffd454',
    spineColor: '#3a4a8f',
    closeLoop: true,
    dots: crescentDots,
    svgContent: `
      <defs>
        <linearGradient id="moonGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff094"/>
          <stop offset="100%" stop-color="#f5b83d"/>
        </linearGradient>
      </defs>
      ${bgCircle('#dfe6ff', 0.78)}
      ${decoStar(132, 164, 12, '#ffd454')}
      ${decoStar(468, 178, 10, '#ffe894')}
      <line x1="424" y1="126" x2="424" y2="224" stroke="#b3882b" stroke-width="3" stroke-dasharray="5 5"/>
      <path d="${polyPath(moonStar, true)}" fill="#ffdf66" stroke="#b37812" stroke-width="4" stroke-linejoin="round"/>
      ${decoStar(424, 250, 24, '#ffd44d')}
      <path d="${smoothPath(moonBody, true)}" fill="url(#moonGrad)" stroke="#94620d" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(moonCap, true)}" fill="#5f78d6" stroke="#2c3a7a" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="404" cy="108" r="14" fill="#fffaf0" stroke="#2c3a7a" stroke-width="4"/>
      <path d="${smoothPath(moonSleepEye, false)}" fill="none" stroke="#6e470c" stroke-width="4.5" stroke-linecap="round"/>
      ${blush(226, 326, 13, 7)}
      <path d="${smoothPath(moonCloud, true)}" fill="#ffffff" stroke="#7c96bd" stroke-width="5" stroke-linejoin="round"/>
    `,
  },
  {
    id: 'sunflower',
    title: 'げんきなヒマワリ',
    subtitle: 'おひさまに向かって ぐんぐん さくよ',
    category: 'nature',
    difficulty: difficultyFromCount(sunflowerDots.length),
    inkColor: '#c27a12',
    accentColor: '#56a34c',
    spineColor: '#b87616',
    closeLoop: true,
    dots: sunflowerDots,
    svgContent: `
      ${bgCircle('#e6f7ff', 0.72)}
      <path d="${polyPath(sunStem, false)}" stroke="#4a9946" stroke-width="16" stroke-linecap="round"/>
      <path d="${smoothPath(sunLeafL, true)}" fill="#6ec267" stroke="#2d6b2b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(sunLeafR, true)}" fill="#6ec267" stroke="#2d6b2b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(sunPetals, true)}" fill="#ffd542" stroke="#b36e0d" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sunCenter, true)}" fill="#7d4a24" stroke="#4a2810" stroke-width="5.5"/>
      <circle cx="276" cy="232" r="7" fill="#fffaf0"/>
      <circle cx="324" cy="232" r="7" fill="#fffaf0"/>
      <circle cx="276" cy="232" r="3.5" fill="#261a12"/>
      <circle cx="324" cy="232" r="3.5" fill="#261a12"/>
      ${blush(258, 252, 11, 6)}
      ${blush(342, 252, 11, 6)}
      <path d="${smoothPath(sunSmile, false)}" fill="none" stroke="#fffaf0" stroke-width="4.5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'castle_rainbow',
    title: 'にじのくにのおしろ',
    subtitle: 'なないろの にじが かかる ゆめのおしろ',
    category: 'nature',
    difficulty: difficultyFromCount(castleDots.length),
    inkColor: '#6d4fa8',
    accentColor: '#f285b3',
    spineColor: '#6d4fa8',
    closeLoop: true,
    dots: castleDots,
    svgContent: `
      ${bgCircle('#edf4ff', 0.76)}
      <path d="${smoothPath(castleRainbow, false)}" fill="none" stroke="#ff7a8a" stroke-width="22" stroke-linecap="round" opacity="0.72"/>
      <path d="${smoothPath(castleRainbow, false)}" fill="none" stroke="#ffd566" stroke-width="14" stroke-linecap="round" opacity="0.82"/>
      <path d="${smoothPath(castleRainbow, false)}" fill="none" stroke="#78d4ff" stroke-width="6" stroke-linecap="round" opacity="0.88"/>
      <path d="${polyPath(castleMain, true)}" fill="#fff6eb" stroke="#5b437a" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(castleSpire, true)}" fill="#fff6eb" stroke="#5b437a" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="254,212 300,126 346,212" fill="#f075a6" stroke="#7d2c50" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(castleTowerL, true)}" fill="#fff6eb" stroke="#5b437a" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="124,272 168,194 212,272" fill="#7ab8f5" stroke="#325c8f" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(castleTowerR, true)}" fill="#fff6eb" stroke="#5b437a" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="388,272 432,194 476,272" fill="#7ab8f5" stroke="#325c8f" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(castleFlags, true)}" fill="#ffd44d" stroke="#99640b" stroke-width="4" stroke-linejoin="round"/>
      <path d="${polyPath(castleGate, true)}" fill="#9e6d47" stroke="#4f321c" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(castleWinL, true)}" fill="#b8e4ff" stroke="#5b437a" stroke-width="4"/>
      <path d="${polyPath(castleWinR, true)}" fill="#b8e4ff" stroke="#5b437a" stroke-width="4"/>
      <circle cx="300" cy="248" r="16" fill="#ffd44d" stroke="#8a5a12" stroke-width="4"/>
    `,
  },
  {
    id: 'cloud',
    title: 'ふわふわくもさん',
    subtitle: 'おそらを ぷかぷか おさんぽ',
    category: 'nature',
    difficulty: difficultyFromCount(cloudDots.length),
    inkColor: '#4a85b8',
    accentColor: '#ffe066',
    spineColor: '#4a85b8',
    closeLoop: true,
    dots: cloudDots,
    svgContent: `
      ${bgCircle('#cfeaff', 0.8)}
      <circle cx="446" cy="148" r="36" fill="#ffe05c" stroke="#e09e18" stroke-width="4.5"/>
      ${decoStar(132, 166, 11, '#ffd454')}
      <path d="${smoothPath(cloudOutline, true)}" fill="#ffffff" stroke="#5b8db8" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="256" cy="296" r="10" fill="#2c3a52"/>
      <circle cx="253" cy="292" r="3.5" fill="#ffffff"/>
      <circle cx="344" cy="296" r="10" fill="#2c3a52"/>
      <circle cx="341" cy="292" r="3.5" fill="#ffffff"/>
      ${blush(232, 322, 14, 7.5)}
      ${blush(368, 322, 14, 7.5)}
      <path d="M 284 324 Q 300 340 316 324" fill="none" stroke="#3c5678" stroke-width="4.5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'mushroom',
    title: 'もりのキノコ',
    subtitle: 'あかい かさの かわいい キノコ',
    category: 'nature',
    difficulty: difficultyFromCount(mushroomDots.length),
    inkColor: '#c93838',
    accentColor: '#5ea856',
    spineColor: '#c93838',
    closeLoop: true,
    dots: mushroomDots,
    svgContent: `
      ${bgCircle('#e6f5dc', 0.76)}
      <ellipse cx="300" cy="476" rx="190" ry="26" fill="#9cd47d" opacity="0.62"/>
      <path d="${smoothPath(mushStem, true)}" fill="#fff5e0" stroke="#8c6844" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(mushCap, true)}" fill="#eb4242" stroke="#851c1c" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="224" cy="224" r="24" fill="#fffaf0"/>
      <circle cx="346" cy="196" r="28" fill="#fffaf0"/>
      <circle cx="408" cy="264" r="18" fill="#fffaf0"/>
      <circle cx="176" cy="272" r="16" fill="#fffaf0"/>
      <circle cx="272" cy="396" r="7" fill="#3a2c22"/>
      <circle cx="328" cy="396" r="7" fill="#3a2c22"/>
      ${blush(254, 416, 10, 5.5)}
      ${blush(346, 416, 10, 5.5)}
      <path d="M 288 416 Q 300 428 312 416" fill="none" stroke="#3a2c22" stroke-width="3.8" stroke-linecap="round"/>
    `,
  },
  {
    id: 'rainbow',
    title: 'あめあがりのにじ',
    subtitle: 'なないろの はしが かかったよ',
    category: 'nature',
    difficulty: difficultyFromCount(rainbowDots.length),
    inkColor: '#d45a7a',
    accentColor: '#58b4e6',
    spineColor: '#d45a7a',
    closeLoop: false,
    dots: rainbowDots,
    svgContent: `
      ${bgCircle('#dff4ff', 0.78)}
      <path d="${smoothPath(rainSun, true)}" fill="#ffe05c" stroke="#e09e18" stroke-width="4.5"/>
      <path d="${smoothPath(rainArchOut, false)}" fill="none" stroke="#ff6b7a" stroke-width="30" stroke-linecap="round"/>
      <path d="${smoothPath(rainArchMid, false)}" fill="none" stroke="#ffd452" stroke-width="28" stroke-linecap="round"/>
      <path d="${smoothPath(rainArchIn, false)}" fill="none" stroke="#62c4f5" stroke-width="26" stroke-linecap="round"/>
      <path d="${smoothPath(rainCloudL, true)}" fill="#ffffff" stroke="#6c96bd" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(rainCloudR, true)}" fill="#ffffff" stroke="#6c96bd" stroke-width="5" stroke-linejoin="round"/>
    `,
  },
  {
    id: 'saturn',
    title: 'わっかのどせい',
    subtitle: 'うちゅうに うかぶ ふしぎな ほし',
    category: 'nature',
    difficulty: difficultyFromCount(saturnDots.length),
    inkColor: '#4c469e',
    accentColor: '#ffd452',
    spineColor: '#4c469e',
    closeLoop: true,
    dots: saturnDots,
    svgContent: `
      <defs>
        <radialGradient id="saturnGrad" cx="38%" cy="34%" r="68%">
          <stop offset="0%" stop-color="#ffe89e"/>
          <stop offset="65%" stop-color="#f5a852"/>
          <stop offset="100%" stop-color="#c96b38"/>
        </radialGradient>
      </defs>
      ${bgCircle('#dce2ff', 0.78)}
      <path d="${polyPath(saturnStarL, true)}" fill="#ffd44d" stroke="#b37812" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="${polyPath(saturnStarR, true)}" fill="#ffd44d" stroke="#b37812" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="${smoothPath(saturnRingBack, false)}" fill="none" stroke="#e6b852" stroke-width="18" stroke-linecap="round"/>
      <path d="${smoothPath(saturnRingBackR, false)}" fill="none" stroke="#e6b852" stroke-width="18" stroke-linecap="round"/>
      <path d="${smoothPath(saturnBody, true)}" fill="url(#saturnGrad)" stroke="#7a3e1b" stroke-width="5.5"/>
      <path d="${smoothPath(saturnBand1, false)}" fill="none" stroke="#fff0c4" stroke-width="10" stroke-linecap="round" opacity="0.72"/>
      <path d="${smoothPath(saturnBand2, false)}" fill="none" stroke="#d97a3c" stroke-width="10" stroke-linecap="round" opacity="0.65"/>
      <path d="${smoothPath(saturnRingFront, false)}" fill="none" stroke="#ffe078" stroke-width="20" stroke-linecap="round"/>
      <path d="${smoothPath(saturnRingFront, false)}" fill="none" stroke="#9e6416" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'sakura_tree',
    title: 'まんかいサクラのき',
    subtitle: 'はるの かぜに はなびら ひらひら',
    category: 'nature',
    difficulty: difficultyFromCount(sakuraTreeDots.length),
    inkColor: '#c94c78',
    accentColor: '#ffb0cc',
    spineColor: '#c94c78',
    closeLoop: true,
    dots: sakuraTreeDots,
    svgContent: `
      ${bgCircle('#edf7ff', 0.76)}
      <path d="${smoothPath(sakuraHill, false)} L 508 524 L 92 524 Z" fill="#a8de8a" stroke="#5ea856" stroke-width="4"/>
      <path d="${smoothPath(sakuraTrunk, true)}" fill="#8c5a36" stroke="#4f2f18" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sakuraCanopy, true)}" fill="#ffb8d0" stroke="#a83b64" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sakuraPuff1, true)}" fill="#ffd4e4" stroke="#d96b94" stroke-width="3.5"/>
      <path d="${smoothPath(sakuraPuff2, true)}" fill="#ffd4e4" stroke="#d96b94" stroke-width="3.5"/>
      <path d="${smoothPath(sakuraPuff3, true)}" fill="#ffe8f0" stroke="#d96b94" stroke-width="3.5"/>
      <ellipse cx="124" cy="376" rx="10" ry="6" transform="rotate(-24 124 376)" fill="#ff9ec2"/>
      <ellipse cx="156" cy="416" rx="10" ry="6" transform="rotate(18 156 416)" fill="#ff9ec2"/>
      <ellipse cx="118" cy="446" rx="9" ry="5.5" transform="rotate(-14 118 446)" fill="#ffb8d0"/>
      <ellipse cx="468" cy="366" rx="10" ry="6" transform="rotate(24 468 366)" fill="#ff9ec2"/>
      <ellipse cx="434" cy="404" rx="10" ry="6" transform="rotate(-20 434 404)" fill="#ff9ec2"/>
      <ellipse cx="472" cy="444" rx="9" ry="5.5" transform="rotate(14 472 444)" fill="#ffb8d0"/>
    `,
  },
  {
    id: 'snowman',
    title: 'ふゆのゆきだるま',
    subtitle: 'バケツぼうしの にっこり ゆきだるま',
    category: 'nature',
    difficulty: difficultyFromCount(snowmanDots.length),
    inkColor: '#366ea8',
    accentColor: '#eb4d5c',
    spineColor: '#366ea8',
    closeLoop: true,
    dots: snowmanDots,
    svgContent: `
      ${bgCircle('#dceeff', 0.8)}
      <path d="${smoothPath(snowGround, false)} L 508 524 L 92 524 Z" fill="#ffffff" stroke="#85b8de" stroke-width="4"/>
      <path d="${polyPath(snowArmL, false)}" fill="none" stroke="#7d4f2b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(snowArmR, false)}" fill="none" stroke="#7d4f2b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(snowBot, true)}" fill="#ffffff" stroke="#5b88b5" stroke-width="5.5"/>
      <path d="${smoothPath(snowTop, true)}" fill="#ffffff" stroke="#5b88b5" stroke-width="5.5"/>
      <path d="${smoothPath(snowScarf, true)}" fill="#eb4d5c" stroke="#851c27" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M 332 318 L 358 378 L 326 382 L 310 326 Z" fill="#eb4d5c" stroke="#851c27" stroke-width="4" stroke-linejoin="round"/>
      <path d="${polyPath(snowHat, true)}" fill="#4c85d6" stroke="#22447a" stroke-width="5" stroke-linejoin="round"/>
      <line x1="220" y1="168" x2="380" y2="168" stroke="#22447a" stroke-width="9" stroke-linecap="round"/>
      <path d="${polyPath(snowNose, true)}" fill="#ff8a2e" stroke="#9e480b" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="272" cy="212" r="7" fill="#262c3b"/>
      <circle cx="328" cy="212" r="7" fill="#262c3b"/>
      ${blush(254, 240, 11, 6)}
      ${blush(346, 240, 11, 6)}
      <circle cx="300" cy="366" r="9" fill="#3a445c"/>
      <circle cx="300" cy="404" r="9" fill="#3a445c"/>
      <circle cx="300" cy="442" r="9" fill="#3a445c"/>
    `,
  },
];
