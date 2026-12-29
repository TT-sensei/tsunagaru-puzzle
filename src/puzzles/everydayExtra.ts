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
// 11. あたたかマグカップ (Cozy Mug — Easy, 3 strokes, ~21 dots)
// ============================================================================
const cupBody: Pt[] = [
  [164, 214],
  [404, 214],
  [392, 386],
  [356, 452],
  [212, 452],
  [176, 386],
];
const cupHandle: Pt[] = [
  [402, 248],
  [468, 256],
  [478, 326],
  [448, 378],
  [394, 374],
];
const cupSteam1: Pt[] = quadPts([238, 184], [218, 144], [248, 108], 3);
const cupSteam2: Pt[] = quadPts([328, 184], [308, 144], [338, 108], 3);
const cupSaucer: Pt[] = [
  [124, 464],
  [300, 488],
  [456, 464],
];

const cupDots = combineStrokes([
  { pts: cupBody, closeLoop: true, labelOffset: 22, partName: 'マグカップ' },
  { pts: cupHandle, closeLoop: false, labelOffset: 20, partName: 'もちて' },
  { pts: cupSteam1, closeLoop: false, labelOffset: 17, partName: 'ほかほかゆげ' },
  { pts: cupSteam2, closeLoop: false, labelOffset: 17, partName: 'あたたかいゆげ' },
  { pts: cupSaucer, closeLoop: false, labelOffset: 19, partName: 'おさら' },
]);

// ============================================================================
// 12. くるくるかざぐるま (Pinwheel — Medium, 7 strokes, ~38 dots)
// ============================================================================
const pinBlade1: Pt[] = [
  [300, 244],
  [234, 152],
  [300, 104],
  [352, 168],
];
const pinBlade2: Pt[] = [
  [300, 244],
  [392, 178],
  [444, 244],
  [378, 296],
];
const pinBlade3: Pt[] = [
  [300, 244],
  [366, 336],
  [300, 384],
  [248, 320],
];
const pinBlade4: Pt[] = [
  [300, 244],
  [208, 310],
  [156, 244],
  [222, 192],
];
const pinCenter: Pt[] = circlePts(300, 244, 24, 24, 6, -90);
const pinStick: Pt[] = [
  [300, 386],
  [300, 504],
];
const pinWind1: Pt[] = quadPts([96, 176], [134, 154], [166, 176], 3);
const pinWind2: Pt[] = quadPts([434, 336], [472, 314], [504, 336], 3);
const pinBow: Pt[] = [
  [264, 424],
  [300, 444],
  [336, 424],
  [336, 464],
  [300, 444],
  [264, 464],
];

const windmillDots = combineStrokes([
  { pts: pinBlade1, closeLoop: true, labelOffset: 21, partName: 'うえのはね' },
  { pts: pinBlade2, closeLoop: true, labelOffset: 21, partName: 'みぎのはね' },
  { pts: pinBlade3, closeLoop: true, labelOffset: 21, partName: 'したのはね' },
  { pts: pinBlade4, closeLoop: true, labelOffset: 21, partName: 'ひだりのはね' },
  { pts: pinCenter, closeLoop: true, labelOffset: 16, partName: 'まんなかボタン' },
  { pts: pinStick, closeLoop: false, labelOffset: 18, partName: 'もちてのぼう' },
  { pts: pinBow, closeLoop: false, labelOffset: 17, partName: 'リボン' },
  { pts: pinWind1, closeLoop: false, labelOffset: 17, partName: 'そよかぜ' },
  { pts: pinWind2, closeLoop: false, labelOffset: 17, partName: 'くるくるかぜ' },
]);

// ============================================================================
// 13. わくわくランドセル (School Backpack — Medium, 8 strokes, ~40 dots)
// ============================================================================
const bagBody: Pt[] = [
  [174, 166],
  [426, 166],
  [444, 444],
  [404, 484],
  [196, 484],
  [156, 444],
];
const bagFlap: Pt[] = [
  [176, 176],
  [424, 176],
  [416, 378],
  [300, 412],
  [184, 378],
];
const bagHandle: Pt[] = [
  [244, 166],
  [264, 114],
  [336, 114],
  [356, 166],
];
const bagStrapL: Pt[] = [
  [170, 214],
  [114, 264],
  [114, 404],
  [160, 434],
];
const bagStrapR: Pt[] = [
  [430, 214],
  [486, 264],
  [486, 404],
  [440, 434],
];
const bagClasp: Pt[] = [
  [276, 396],
  [324, 396],
  [324, 444],
  [276, 444],
];
const bagStitch: Pt[] = [
  [212, 232],
  [300, 276],
  [388, 232],
];
const bagCharm: Pt[] = [
  [462, 336],
  [496, 366],
  [462, 396],
  [428, 366],
];

const backpackDots = combineStrokes([
  { pts: bagBody, closeLoop: true, labelOffset: 22, partName: 'ランドセルのほんたい' },
  { pts: bagFlap, closeLoop: true, labelOffset: 18, partName: 'おおきなふた' },
  { pts: bagHandle, closeLoop: false, labelOffset: 19, partName: 'もちて' },
  { pts: bagStrapL, closeLoop: false, labelOffset: 19, partName: 'ひだりのベルト' },
  { pts: bagStrapR, closeLoop: false, labelOffset: 19, partName: 'みぎのベルト' },
  { pts: bagClasp, closeLoop: true, labelOffset: 16, partName: 'かなぐ' },
  { pts: bagStitch, closeLoop: false, labelOffset: 17, partName: 'おしゃれステッチ' },
  { pts: bagCharm, closeLoop: true, labelOffset: 16, partName: 'きらきらチャーム' },
]);

// ============================================================================
// 14. なかよしロボット (Friendly Toy Robot — Hard, 9 strokes, ~48 dots)
// ============================================================================
const robHead: Pt[] = [
  [216, 156],
  [384, 156],
  [384, 264],
  [216, 264],
];
const robAntenna: Pt[] = [
  [300, 154],
  [300, 102],
];
const robVisor: Pt[] = [
  [236, 184],
  [364, 184],
  [364, 224],
  [236, 224],
];
const robBody: Pt[] = [
  [194, 280],
  [406, 280],
  [406, 412],
  [194, 412],
];
const robPanel: Pt[] = [
  [234, 308],
  [366, 308],
  [366, 382],
  [234, 382],
];
const robArmL: Pt[] = [
  [192, 298],
  [124, 336],
  [124, 396],
  [164, 396],
  [164, 352],
  [192, 336],
];
const robArmR: Pt[] = [
  [408, 298],
  [476, 336],
  [476, 396],
  [436, 396],
  [436, 352],
  [408, 336],
];
const robLegL: Pt[] = [
  [226, 414],
  [280, 414],
  [280, 492],
  [208, 492],
  [208, 464],
  [226, 464],
];
const robLegR: Pt[] = [
  [320, 414],
  [374, 414],
  [374, 464],
  [392, 464],
  [392, 492],
  [320, 492],
];
const robEarL: Pt[] = [
  [214, 188],
  [184, 188],
  [184, 232],
  [214, 232],
];
const robEarR: Pt[] = [
  [386, 188],
  [416, 188],
  [416, 232],
  [386, 232],
];

const robotDots = combineStrokes([
  { pts: robHead, closeLoop: true, labelOffset: 21, partName: 'ロボットのあたま' },
  { pts: robAntenna, closeLoop: false, labelOffset: 17, partName: 'アンテナ' },
  { pts: robVisor, closeLoop: true, labelOffset: 16, partName: 'ぴかぴかおめめ' },
  { pts: robBody, closeLoop: true, labelOffset: 21, partName: 'からだ' },
  { pts: robPanel, closeLoop: true, labelOffset: 16, partName: 'むねのメーター' },
  { pts: robArmL, closeLoop: true, labelOffset: 18, partName: 'ひだりのうで' },
  { pts: robArmR, closeLoop: true, labelOffset: 18, partName: 'みぎのうで' },
  { pts: robLegL, closeLoop: true, labelOffset: 18, partName: 'ひだりのあし' },
  { pts: robLegR, closeLoop: true, labelOffset: 18, partName: 'みぎのあし' },
  { pts: robEarL, closeLoop: false, labelOffset: 16, partName: 'ひだりのみみ' },
  { pts: robEarR, closeLoop: false, labelOffset: 16, partName: 'みぎのみみ' },
]);

// ============================================================================
// 15. ゆめのケーキやさん (Storybook Bakery Shop — Hard, 10 strokes, ~50 dots)
// ============================================================================
const shopRoof: Pt[] = [
  [112, 234],
  [300, 124],
  [488, 234],
];
const shopWalls: Pt[] = [
  [136, 236],
  [464, 236],
  [464, 484],
  [136, 484],
];
const shopAwning: Pt[] = [
  [116, 236],
  [484, 236],
  [496, 294],
  [444, 308],
  [392, 294],
  [340, 308],
  [288, 294],
  [236, 308],
  [184, 294],
  [132, 308],
  [104, 294],
];
const shopDoor: Pt[] = [
  [174, 482],
  [174, 366],
  [216, 336],
  [258, 366],
  [258, 482],
];
const shopWindow: Pt[] = [
  [298, 344],
  [434, 344],
  [434, 444],
  [298, 444],
];
const shopCake: Pt[] = [
  [332, 434],
  [332, 392],
  [400, 392],
  [400, 434],
];
const shopChimney: Pt[] = [
  [392, 178],
  [392, 126],
  [436, 126],
  [436, 204],
];
const shopSign: Pt[] = [
  [234, 186],
  [366, 186],
  [366, 224],
  [234, 224],
];
const shopSmoke: Pt[] = quadPts([416, 112], [438, 88], [468, 96], 3);
const shopPath: Pt[] = [
  [184, 486],
  [248, 486],
  [264, 514],
  [168, 514],
];

const dollhouseDots = combineStrokes([
  { pts: shopRoof, closeLoop: true, labelOffset: 22, partName: 'さんかくやね' },
  { pts: shopWalls, closeLoop: true, labelOffset: 20, partName: 'おみせのかべ' },
  { pts: shopAwning, closeLoop: true, labelOffset: 18, partName: 'しましまひさし' },
  { pts: shopDoor, closeLoop: false, labelOffset: 18, partName: 'いりぐちドア' },
  { pts: shopWindow, closeLoop: true, labelOffset: 17, partName: 'ショーウィンドウ' },
  { pts: shopCake, closeLoop: true, labelOffset: 16, partName: 'おいしそうなケーキ' },
  { pts: shopChimney, closeLoop: false, labelOffset: 17, partName: 'えんとつ' },
  { pts: shopSign, closeLoop: true, labelOffset: 16, partName: 'おみせのかんばん' },
  { pts: shopSmoke, closeLoop: false, labelOffset: 16, partName: 'あまいけむり' },
  { pts: shopPath, closeLoop: true, labelOffset: 17, partName: 'おみせのまえ' },
]);

export const EVERYDAY_PUZZLES_EXTRA: PuzzleDef[] = [
  {
    id: 'cup',
    title: 'あたたかマグカップ',
    subtitle: 'ほっと ひといき おきにいりの カップ',
    category: 'everyday',
    difficulty: difficultyFromCount(cupDots.length),
    inkColor: '#c9566e',
    accentColor: '#ff96b0',
    spineColor: '#c9566e',
    closeLoop: true,
    dots: cupDots,
    svgContent: `
      ${bgCircle('#fff2f5', 0.78)}
      <path d="${smoothPath(cupSteam1, false)}" fill="none" stroke="#c4d4e6" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(cupSteam2, false)}" fill="none" stroke="#c4d4e6" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(cupSaucer, false)}" fill="none" stroke="#8598ad" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(cupHandle, false)}" fill="none" stroke="#ff8aa6" stroke-width="22" stroke-linecap="round"/>
      <path d="${smoothPath(cupHandle, false)}" fill="none" stroke="#8a2c44" stroke-width="5" stroke-linecap="round"/>
      <path d="${smoothPath(cupBody, true)}" fill="#ffb0c4" stroke="#8a2c44" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="284" cy="214" rx="120" ry="18" fill="#8c5432" stroke="#8a2c44" stroke-width="4.5"/>
      <path d="M 284 316 C 284 294 252 294 252 318 C 252 342 284 364 284 364 C 284 364 316 342 316 318 C 316 294 284 294 284 316 Z" fill="#fffaf0" stroke="#c94466" stroke-width="4"/>
    `,
  },
  {
    id: 'windmill',
    title: 'くるくるかざぐるま',
    subtitle: 'かぜを うけて まわる カラフル かざぐるま',
    category: 'everyday',
    difficulty: difficultyFromCount(windmillDots.length),
    inkColor: '#3678b8',
    accentColor: '#ff7085',
    spineColor: '#3678b8',
    closeLoop: true,
    dots: windmillDots,
    svgContent: `
      ${bgCircle('#e6f5ff', 0.78)}
      <path d="${smoothPath(pinWind1, false)}" fill="none" stroke="#7ec8f5" stroke-width="6" stroke-linecap="round"/>
      <path d="${smoothPath(pinWind2, false)}" fill="none" stroke="#7ec8f5" stroke-width="6" stroke-linecap="round"/>
      <path d="${polyPath(pinStick, false)}" stroke="#b8844c" stroke-width="14" stroke-linecap="round"/>
      <path d="${polyPath(pinBow, true)}" fill="#ff7085" stroke="#8a2236" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="300" cy="444" r="10" fill="#ffd452" stroke="#8a560b" stroke-width="3.5"/>
      <path d="${smoothPath(pinBlade1, true)}" fill="#ff7085" stroke="#8a2236" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pinBlade2, true)}" fill="#ffd452" stroke="#8a560b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pinBlade3, true)}" fill="#64c97a" stroke="#1f6e34" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pinBlade4, true)}" fill="#5cb8ff" stroke="#1e548a" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pinCenter, true)}" fill="#ffffff" stroke="#454e66" stroke-width="4.5"/>
      <circle cx="300" cy="244" r="10" fill="#ffd452"/>
    `,
  },
  {
    id: 'backpack',
    title: 'わくわくランドセル',
    subtitle: 'あたらしい まいにち げんきに でかけよう',
    category: 'everyday',
    difficulty: difficultyFromCount(backpackDots.length),
    inkColor: '#c93244',
    accentColor: '#ffd452',
    spineColor: '#c93244',
    closeLoop: true,
    dots: backpackDots,
    svgContent: `
      ${bgCircle('#fff0f2', 0.76)}
      ${decoStar(118, 152, 11, '#ffd454')}
      ${decoStar(482, 152, 11, '#ffd454')}
      <path d="${smoothPath(bagHandle, false)}" fill="none" stroke="#c93244" stroke-width="16" stroke-linecap="round"/>
      <path d="${smoothPath(bagStrapL, false)}" fill="none" stroke="#c93244" stroke-width="20" stroke-linecap="round"/>
      <path d="${smoothPath(bagStrapR, false)}" fill="none" stroke="#c93244" stroke-width="20" stroke-linecap="round"/>
      <path d="${smoothPath(bagBody, true)}" fill="#d9384a" stroke="#751822" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(bagFlap, true)}" fill="#f04a5c" stroke="#751822" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(bagStitch, false)}" fill="none" stroke="#ffbfd0" stroke-width="4.5" stroke-dasharray="10 8" stroke-linecap="round"/>
      <path d="${polyPath(bagClasp, true)}" fill="#ffd452" stroke="#8a560b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(bagCharm, true)}" fill="#ffe066" stroke="#8a560b" stroke-width="4" stroke-linejoin="round"/>
    `,
  },
  {
    id: 'robot',
    title: 'なかよしロボット',
    subtitle: 'ピコピコ ひかる おもちゃの ロボット',
    category: 'everyday',
    difficulty: difficultyFromCount(robotDots.length),
    inkColor: '#3a6eb8',
    accentColor: '#ffd452',
    spineColor: '#3a6eb8',
    closeLoop: true,
    dots: robotDots,
    svgContent: `
      ${bgCircle('#e6f2ff', 0.78)}
      <path d="${polyPath(robAntenna, false)}" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
      <circle cx="300" cy="96" r="14" fill="#ff5c6c" stroke="#851c27" stroke-width="4"/>
      <path d="${polyPath(robEarL, true)}" fill="#ffd452" stroke="#8a560b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(robEarR, true)}" fill="#ffd452" stroke="#8a560b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(robArmL, true)}" fill="#8fa8c4" stroke="#364a66" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(robArmR, true)}" fill="#8fa8c4" stroke="#364a66" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(robLegL, true)}" fill="#6c8cb5" stroke="#2c3e59" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(robLegR, true)}" fill="#6c8cb5" stroke="#2c3e59" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(robBody, true)}" fill="#5cb0f2" stroke="#1e4a7a" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(robPanel, true)}" fill="#fffaf0" stroke="#1e4a7a" stroke-width="4.5" stroke-linejoin="round"/>
      <circle cx="268" cy="346" r="14" fill="#ff6b7a"/>
      <circle cx="308" cy="346" r="14" fill="#ffd452"/>
      <circle cx="344" cy="346" r="11" fill="#64c97a"/>
      <path d="${polyPath(robHead, true)}" fill="#78c4ff" stroke="#1e4a7a" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(robVisor, true)}" fill="#26334d" stroke="#141c2e" stroke-width="4.5" stroke-linejoin="round"/>
      ${cuteEye(268, 204, 11)}
      ${cuteEye(332, 204, 11)}
      <path d="M 276 244 L 324 244" stroke="#1e4a7a" stroke-width="5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'dollhouse',
    title: 'ゆめのケーキやさん',
    subtitle: 'あまい かおりが する すてきな おみせ',
    category: 'everyday',
    difficulty: difficultyFromCount(dollhouseDots.length),
    inkColor: '#c94c78',
    accentColor: '#ffd466',
    spineColor: '#c94c78',
    closeLoop: true,
    dots: dollhouseDots,
    svgContent: `
      ${bgCircle('#fff0f5', 0.78)}
      <path d="${smoothPath(shopSmoke, false)}" fill="none" stroke="#d4ddeb" stroke-width="10" stroke-linecap="round"/>
      <path d="${polyPath(shopChimney, true)}" fill="#e38268" stroke="#7d3624" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(shopWalls, true)}" fill="#fff8e6" stroke="#8a4c5e" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(shopPath, true)}" fill="#e8cfa8" stroke="#8a6844" stroke-width="4" stroke-linejoin="round"/>
      <path d="${smoothPath(shopDoor, true)}" fill="#ff9eb8" stroke="#8a2c48" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="240" cy="424" r="6" fill="#ffd452"/>
      <path d="${polyPath(shopWindow, true)}" fill="#d4f2ff" stroke="#456e8a" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(shopCake, true)}" fill="#fffdf8" stroke="#b87a8c" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="366" cy="384" r="10" fill="#eb3853"/>
      <path d="${polyPath(shopRoof, true)}" fill="#ff7a98" stroke="#8a2444" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(shopSign, true)}" fill="#ffe894" stroke="#9e6416" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(shopAwning, true)}" fill="#ff5c7a" stroke="#8a1c36" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="184" y="238" width="52" height="58" fill="#ffffff" opacity="0.88"/>
      <rect x="288" y="238" width="52" height="58" fill="#ffffff" opacity="0.88"/>
      <rect x="392" y="238" width="52" height="58" fill="#ffffff" opacity="0.88"/>
    `,
  },
];
