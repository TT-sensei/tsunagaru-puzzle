import type { PuzzleDef } from '../types';
import {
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
// 1. あかいドライブカー (Red Car — Easy, ~30 dots, 6 strokes)
// ============================================================================
const carBody: Pt[] = [
  [104, 376],
  [108, 304],
  [184, 286],
  [234, 206],
  [376, 206],
  [432, 286],
  [496, 304],
  [498, 376],
];
const carWinL: Pt[] = [
  [244, 224],
  [298, 224],
  [298, 282],
  [208, 282],
];
const carWinR: Pt[] = [
  [318, 224],
  [368, 224],
  [408, 282],
  [318, 282],
];
const carWheelL: Pt[] = circlePts(196, 384, 46, 46, 6, -90);
const carWheelR: Pt[] = circlePts(408, 384, 46, 46, 6, -90);
const carLamp: Pt[] = [
  [468, 314],
  [492, 326],
  [468, 342],
];

const carDots = combineStrokes([
  { pts: carBody, closeLoop: true, labelOffset: 22, partName: 'くるまのボディ' },
  { pts: carWinL, closeLoop: true, labelOffset: 17, partName: 'うしろのまど' },
  { pts: carWinR, closeLoop: true, labelOffset: 17, partName: 'まえのまど' },
  { pts: carWheelL, closeLoop: true, labelOffset: 18, partName: 'うしろのタイヤ' },
  { pts: carWheelR, closeLoop: true, labelOffset: 18, partName: 'まえのタイヤ' },
  { pts: carLamp, closeLoop: false, labelOffset: 17, partName: 'ヘッドライト' },
]);

// ============================================================================
// 2. ほしぞらロケット (Space Rocket — Easy, ~30 dots, 6 strokes)
// ============================================================================
const rocketBody: Pt[] = [
  [300, 88],
  [358, 178],
  [364, 304],
  [346, 396],
  [254, 396],
  [236, 304],
  [242, 178],
];
const rocketFinL: Pt[] = [
  [236, 314],
  [164, 386],
  [178, 434],
  [250, 392],
];
const rocketFinR: Pt[] = [
  [364, 314],
  [436, 386],
  [422, 434],
  [350, 392],
];
const rocketWindow: Pt[] = circlePts(300, 256, 38, 38, 6, -90);
const rocketStripe: Pt[] = [
  [246, 184],
  [300, 196],
  [354, 184],
];
const rocketFlame: Pt[] = [
  [266, 404],
  [252, 466],
  [300, 514],
  [348, 466],
  [334, 404],
];

const rocketDots = combineStrokes([
  { pts: rocketBody, closeLoop: true, labelOffset: 22, partName: 'ロケットのほんたい' },
  { pts: rocketFinL, closeLoop: false, labelOffset: 20, partName: 'ひだりのつばさ' },
  { pts: rocketFinR, closeLoop: false, labelOffset: 20, partName: 'みぎのつばさ' },
  { pts: rocketWindow, closeLoop: true, labelOffset: 17, partName: 'まるいまど' },
  { pts: rocketStripe, closeLoop: false, labelOffset: 17, partName: 'せんたんのライン' },
  { pts: rocketFlame, closeLoop: false, labelOffset: 19, partName: 'ゴーッとほのお' },
]);

// ============================================================================
// 3. ぽっぽきかんしゃ (Steam Train — Medium, ~44 dots, 7 strokes)
// ============================================================================
const trainBody: Pt[] = [
  [118, 388],
  [118, 266],
  [288, 266],
  [288, 178],
  [448, 178],
  [448, 388],
];
const trainChimney: Pt[] = [
  [152, 264],
  [136, 176],
  [212, 176],
  [196, 264],
];
const trainCabWin: Pt[] = [
  [324, 212],
  [412, 212],
  [412, 286],
  [324, 286],
];
const trainCowcatcher: Pt[] = [
  [118, 336],
  [72, 396],
  [118, 396],
];
const trainWheelF: Pt[] = circlePts(174, 412, 42, 42, 6, -90);
const trainWheelM: Pt[] = circlePts(290, 412, 42, 42, 6, -90);
const trainWheelB: Pt[] = circlePts(406, 404, 50, 50, 6, -90);
const trainSteam: Pt[] = [
  [184, 150],
  [218, 114],
  [282, 118],
  [346, 98],
  [412, 118],
];

const trainDots = combineStrokes([
  { pts: trainBody, closeLoop: true, labelOffset: 22, partName: 'きかんしゃのからだ' },
  { pts: trainChimney, closeLoop: false, labelOffset: 20, partName: 'えんとつ' },
  { pts: trainCabWin, closeLoop: true, labelOffset: 17, partName: 'うんてんせきのまど' },
  { pts: trainCowcatcher, closeLoop: false, labelOffset: 18, partName: 'まえのバンパー' },
  { pts: trainWheelF, closeLoop: true, labelOffset: 17, partName: 'まえのしゃりん' },
  { pts: trainWheelM, closeLoop: true, labelOffset: 17, partName: 'まんなかのしゃりん' },
  { pts: trainWheelB, closeLoop: true, labelOffset: 18, partName: 'おおきなしゃりん' },
  { pts: trainSteam, closeLoop: false, labelOffset: 18, partName: 'もくもくけむり' },
]);

// ============================================================================
// 4. うみべのヨット (Sailboat — Hard, ~48 dots, 7 strokes)
// ============================================================================
const boatHull: Pt[] = [
  [104, 362],
  [496, 362],
  [456, 446],
  [148, 446],
];
const boatMainSail: Pt[] = [
  [308, 108],
  [456, 336],
  [308, 336],
];
const boatJibSail: Pt[] = [
  [284, 142],
  [284, 336],
  [142, 336],
];
const boatFlag: Pt[] = [
  [300, 108],
  [244, 88],
  [244, 128],
];
const boatPort1: Pt[] = circlePts(208, 404, 20, 20, 4, -45);
const boatPort2: Pt[] = circlePts(300, 404, 20, 20, 4, -45);
const boatPort3: Pt[] = circlePts(392, 404, 20, 20, 4, -45);
const boatWaves: Pt[] = [
  [78, 474],
  [152, 456],
  [226, 478],
  [300, 456],
  [374, 478],
  [448, 456],
  [522, 474],
];
const boatSun: Pt[] = quadPts([434, 134], [472, 112], [496, 152], 3);

const sailboatDots = combineStrokes([
  { pts: boatHull, closeLoop: true, labelOffset: 22, partName: 'ふねのからだ' },
  { pts: boatMainSail, closeLoop: true, labelOffset: 21, partName: 'おおきなほ' },
  { pts: boatJibSail, closeLoop: true, labelOffset: 21, partName: 'まえのほ' },
  { pts: boatFlag, closeLoop: true, labelOffset: 18, partName: 'てっぺんのはた' },
  { pts: boatPort1, closeLoop: true, labelOffset: 16, partName: 'ひだりのまるまど' },
  { pts: boatPort2, closeLoop: true, labelOffset: 16, partName: 'まんなかのまるまど' },
  { pts: boatPort3, closeLoop: true, labelOffset: 16, partName: 'みぎのまるまど' },
  { pts: boatWaves, closeLoop: false, labelOffset: 19, partName: 'きらきらなみ' },
  { pts: boatSun, closeLoop: false, labelOffset: 18, partName: 'おひさま' },
]);

// ============================================================================
// 5. ふわふわききゅう (Hot Air Balloon — Easy, 2 simple strokes, ~18 dots)
// ============================================================================
const balloonDome: Pt[] = [
  [300, 96],
  [386, 124],
  [434, 198],
  [424, 286],
  [364, 366],
  [336, 392],
  [264, 392],
  [236, 366],
  [176, 286],
  [166, 198],
  [214, 124],
];
const balloonBasket: Pt[] = [
  [258, 424],
  [342, 424],
  [332, 492],
  [268, 492],
];

const hotAirBalloonDots = combineStrokes([
  { pts: balloonDome, closeLoop: true, labelOffset: 22, partName: 'ききゅうのふうせん' },
  { pts: balloonBasket, closeLoop: true, labelOffset: 19, partName: 'のりごこちカゴ' },
]);

// ============================================================================
// 6. もぐるせんすいかん (Submarine — Easy, outline-only, 1 stroke)
// ============================================================================
const subOutline: Pt[] = [
  [112, 336],
  [148, 286],
  [244, 272],
  [254, 206],
  [292, 206],
  [292, 152],
  [344, 152],
  [344, 206],
  [364, 272],
  [448, 294],
  [496, 266],
  [496, 396],
  [448, 368],
  [366, 398],
  [212, 398],
  [144, 382],
];

const submarineDots = combineStrokes([
  { pts: subOutline, closeLoop: true, labelOffset: 22, partName: 'せんすいかんのからだ' },
]);

// ============================================================================
// 7. そらとぶひこうき (Airplane — Medium, ~38 dots, 6 strokes)
// ============================================================================
const planeBody: Pt[] = [
  [92, 298],
  [156, 266],
  [366, 266],
  [434, 282],
  [498, 282],
  [468, 326],
  [366, 344],
  [156, 344],
];
const planeWingTop: Pt[] = [
  [244, 264],
  [316, 152],
  [366, 152],
  [336, 264],
];
const planeWingBot: Pt[] = [
  [244, 346],
  [316, 456],
  [366, 456],
  [336, 346],
];
const planeTail: Pt[] = [
  [416, 278],
  [468, 198],
  [504, 198],
  [476, 282],
];
const planeWin1: Pt[] = circlePts(224, 304, 18, 18, 4, -45);
const planeWin2: Pt[] = circlePts(292, 304, 18, 18, 4, -45);
const planeWin3: Pt[] = circlePts(360, 304, 18, 18, 4, -45);

const airplaneDots = combineStrokes([
  { pts: planeBody, closeLoop: true, labelOffset: 22, partName: 'ひこうきのからだ' },
  { pts: planeWingTop, closeLoop: false, labelOffset: 20, partName: 'うえのつばさ' },
  { pts: planeWingBot, closeLoop: false, labelOffset: 20, partName: 'したのつばさ' },
  { pts: planeTail, closeLoop: false, labelOffset: 19, partName: 'うしろのつばさ' },
  { pts: planeWin1, closeLoop: true, labelOffset: 16, partName: 'まえのまど' },
  { pts: planeWin2, closeLoop: true, labelOffset: 16, partName: 'まんなかのまど' },
  { pts: planeWin3, closeLoop: true, labelOffset: 16, partName: 'うしろのまど' },
]);

// ============================================================================
// 8. みんなのバス (Friendly Bus — Medium, ~42 dots, 7 strokes)
// ============================================================================
const busBody: Pt[] = [
  [98, 386],
  [98, 224],
  [136, 184],
  [472, 184],
  [502, 224],
  [502, 386],
];
const busWin1: Pt[] = [
  [126, 214],
  [212, 214],
  [212, 294],
  [126, 294],
];
const busWin2: Pt[] = [
  [234, 214],
  [336, 214],
  [336, 294],
  [234, 294],
];
const busWin3: Pt[] = [
  [358, 214],
  [468, 214],
  [468, 294],
  [358, 294],
];
const busWheelL: Pt[] = circlePts(196, 396, 44, 44, 6, -90);
const busWheelR: Pt[] = circlePts(408, 396, 44, 44, 6, -90);
const busSign: Pt[] = [
  [236, 184],
  [248, 148],
  [352, 148],
  [364, 184],
];
const busStripe: Pt[] = [
  [104, 336],
  [300, 336],
  [496, 336],
];

const busDots = combineStrokes([
  { pts: busBody, closeLoop: true, labelOffset: 22, partName: 'バスのボディ' },
  { pts: busSign, closeLoop: false, labelOffset: 19, partName: 'やねのマーク' },
  { pts: busWin1, closeLoop: true, labelOffset: 16, partName: 'まえのまど' },
  { pts: busWin2, closeLoop: true, labelOffset: 16, partName: 'まんなかのまど' },
  { pts: busWin3, closeLoop: true, labelOffset: 16, partName: 'うしろのまど' },
  { pts: busStripe, closeLoop: false, labelOffset: 16, partName: 'ラインもよう' },
  { pts: busWheelL, closeLoop: true, labelOffset: 18, partName: 'まえのタイヤ' },
  { pts: busWheelR, closeLoop: true, labelOffset: 18, partName: 'うしろのタイヤ' },
]);

// ============================================================================
// 9. はしごしょうぼうしゃ (Fire Truck — Hard, ~50 dots, 8 strokes)
// ============================================================================
const fireBody: Pt[] = [
  [96, 386],
  [96, 266],
  [146, 206],
  [254, 206],
  [254, 266],
  [504, 266],
  [504, 386],
];
const fireCabWin: Pt[] = [
  [148, 226],
  [232, 226],
  [232, 294],
  [124, 294],
];
const fireLadder: Pt[] = [
  [264, 246],
  [454, 118],
  [478, 152],
  [288, 278],
];
const fireRungs: Pt[] = [
  [324, 206],
  [348, 238],
  [392, 160],
  [416, 192],
];
const fireSiren: Pt[] = [
  [174, 206],
  [184, 172],
  [218, 172],
  [228, 206],
];
const fireReel: Pt[] = circlePts(368, 326, 32, 32, 6, -90);
const fireWheelL: Pt[] = circlePts(188, 396, 44, 44, 6, -90);
const fireWheelR: Pt[] = circlePts(416, 396, 44, 44, 6, -90);
const fireWater: Pt[] = quadPts([482, 118], [528, 96], [542, 146], 3);

const firetruckDots = combineStrokes([
  { pts: fireBody, count: 12, closeLoop: true, labelOffset: 22, partName: 'しょうぼうしゃのボディ' },
  { pts: fireCabWin, closeLoop: true, labelOffset: 17, partName: 'うんてんせきのまど' },
  { pts: fireSiren, closeLoop: false, labelOffset: 18, partName: 'あかいサイレン' },
  { pts: fireLadder, closeLoop: true, labelOffset: 19, partName: 'ながいはしご' },
  { pts: fireRungs, closeLoop: false, labelOffset: 16, partName: 'はしごのステップ' },
  { pts: fireReel, closeLoop: true, labelOffset: 16, partName: 'ホースリール' },
  { pts: fireWheelL, closeLoop: true, labelOffset: 18, partName: 'まえのタイヤ' },
  { pts: fireWheelR, closeLoop: true, labelOffset: 18, partName: 'うしろのタイヤ' },
  { pts: fireWater, closeLoop: false, labelOffset: 17, partName: 'みずしぶき' },
]);

// ============================================================================
// 10. はやいしんかんせん (Bullet Train — Hard, ~49 dots, 10 strokes)
// ============================================================================
const shinkBody: Pt[] = [
  [78, 356],
  [124, 286],
  [208, 224],
  [304, 212],
  [514, 212],
  [514, 376],
  [92, 376],
];
const shinkCockpit: Pt[] = [
  [172, 266],
  [234, 228],
  [276, 228],
  [264, 266],
];
const shinkStripe: Pt[] = [
  [104, 326],
  [244, 326],
  [384, 326],
  [508, 326],
];
const shinkWin1: Pt[] = [
  [304, 244],
  [356, 244],
  [356, 292],
  [304, 292],
];
const shinkWin2: Pt[] = [
  [378, 244],
  [430, 244],
  [430, 292],
  [378, 292],
];
const shinkWin3: Pt[] = [
  [452, 244],
  [498, 244],
  [498, 292],
  [452, 292],
];
const shinkWheelL: Pt[] = circlePts(224, 392, 24, 24, 4, -45);
const shinkWheelR: Pt[] = circlePts(424, 392, 24, 24, 4, -45);
const shinkTrack: Pt[] = [
  [72, 424],
  [212, 424],
  [368, 424],
  [528, 424],
];
const shinkSpeed: Pt[] = [
  [146, 152],
  [264, 152],
  [384, 152],
];

const shinkansenDots = combineStrokes([
  { pts: shinkBody, count: 14, closeLoop: true, labelOffset: 22, partName: 'しんかんせんのからだ' },
  { pts: shinkCockpit, closeLoop: true, labelOffset: 17, partName: 'うんてんせき' },
  { pts: shinkStripe, closeLoop: false, labelOffset: 16, partName: 'あおいライン' },
  { pts: shinkWin1, closeLoop: true, labelOffset: 16, partName: 'ひとつめのまど' },
  { pts: shinkWin2, closeLoop: true, labelOffset: 16, partName: 'ふたつめのまど' },
  { pts: shinkWin3, closeLoop: true, labelOffset: 16, partName: 'みっつめのまど' },
  { pts: shinkWheelL, closeLoop: true, labelOffset: 16, partName: 'まえのしゃりん' },
  { pts: shinkWheelR, closeLoop: true, labelOffset: 16, partName: 'うしろのしゃりん' },
  { pts: shinkTrack, closeLoop: false, labelOffset: 19, partName: 'まっすぐせんろ' },
  { pts: shinkSpeed, closeLoop: false, labelOffset: 18, partName: 'びゅーんとかぜ' },
]);

export const VEHICLE_PUZZLES: PuzzleDef[] = [
  {
    id: 'car',
    title: 'あかいドライブカー',
    subtitle: 'みんなで どこへ おでかけしよう',
    category: 'vehicles',
    difficulty: difficultyFromCount(carDots.length),
    inkColor: '#c93838',
    accentColor: '#f5c242',
    spineColor: '#bd3a3a',
    closeLoop: true,
    dots: carDots,
    svgContent: `
      <defs>
        <linearGradient id="carRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ff6b6b"/>
          <stop offset="100%" stop-color="#d63232"/>
        </linearGradient>
      </defs>
      ${bgCircle('#e8f4ff', 0.7)}
      <line x1="68" y1="432" x2="532" y2="432" stroke="#8a96a8" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(carBody, true)}" fill="url(#carRed)" stroke="#7a1b1b" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(carWinL, true)}" fill="#d4f1ff" stroke="#3c6687" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(carWinR, true)}" fill="#d4f1ff" stroke="#3c6687" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(carLamp, true)}" fill="#ffe47a" stroke="#b87e12" stroke-width="3.5"/>
      <line x1="274" y1="312" x2="306" y2="312" stroke="#7a1b1b" stroke-width="5" stroke-linecap="round"/>
      <path d="${smoothPath(carWheelL, true)}" fill="#353847" stroke="#1e202b" stroke-width="5"/>
      <circle cx="196" cy="384" r="22" fill="#e6ecf5" stroke="#5c6478" stroke-width="4"/>
      <circle cx="196" cy="384" r="7" fill="#5c6478"/>
      <path d="${smoothPath(carWheelR, true)}" fill="#353847" stroke="#1e202b" stroke-width="5"/>
      <circle cx="408" cy="384" r="22" fill="#e6ecf5" stroke="#5c6478" stroke-width="4"/>
      <circle cx="408" cy="384" r="7" fill="#5c6478"/>
    `,
  },
  {
    id: 'rocket',
    title: 'ほしぞらロケット',
    subtitle: 'ぐんぐん とびだせ うちゅうのたび',
    category: 'vehicles',
    difficulty: difficultyFromCount(rocketDots.length),
    inkColor: '#3658a8',
    accentColor: '#ff7b47',
    spineColor: '#35539e',
    closeLoop: true,
    dots: rocketDots,
    svgContent: `
      <defs>
        <linearGradient id="rocketFlameGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffef78"/>
          <stop offset="55%" stop-color="#ff8c38"/>
          <stop offset="100%" stop-color="#e33d2b"/>
        </linearGradient>
      </defs>
      ${bgCircle('#dce6ff', 0.72)}
      ${decoStar(124, 158, 14, '#ffd454')}
      ${decoStar(474, 184, 12, '#ffd454')}
      ${decoStar(464, 316, 9, '#ffae52')}
      ${decoStar(132, 286, 9, '#7ac6ff')}
      <path d="${smoothPath(rocketFlame, true)}" fill="url(#rocketFlameGrad)" stroke="#b3341b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(rocketFinL, true)}" fill="#e84d4d" stroke="#7d1f26" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(rocketFinR, true)}" fill="#e84d4d" stroke="#7d1f26" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(rocketBody, true)}" fill="#fffaf2" stroke="#2d3c66" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 300 88 Q 340 134 354 184 Q 300 198 246 184 Q 260 134 300 88 Z" fill="#e84d4d" stroke="#7d1f26" stroke-width="4.5"/>
      <path d="${smoothPath(rocketStripe, false)}" fill="none" stroke="#7d1f26" stroke-width="4.5"/>
      <path d="${smoothPath(rocketWindow, true)}" fill="#8ad8ff" stroke="#3658a8" stroke-width="7"/>
      <circle cx="288" cy="244" r="10" fill="#ffffff" opacity="0.72"/>
    `,
  },
  {
    id: 'train',
    title: 'ぽっぽきかんしゃ',
    subtitle: 'しゅっぽっぽ けむりを はいて はしるよ',
    category: 'vehicles',
    difficulty: difficultyFromCount(trainDots.length),
    inkColor: '#2d4e85',
    accentColor: '#e85b48',
    spineColor: '#2d4e85',
    closeLoop: true,
    dots: trainDots,
    svgContent: `
      ${bgCircle('#e3f0ff', 0.7)}
      <line x1="60" y1="458" x2="540" y2="458" stroke="#6c7a8c" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(trainSteam, false)}" fill="none" stroke="#ffffff" stroke-width="26" stroke-linecap="round"/>
      <path d="${smoothPath(trainSteam, false)}" fill="none" stroke="#a6bdd6" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 10"/>
      <path d="${polyPath(trainCowcatcher, true)}" fill="#e85b48" stroke="#7a251b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(trainChimney, true)}" fill="#3d4961" stroke="#202736" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(trainBody, true)}" fill="#3c6eb5" stroke="#1f3a66" stroke-width="5.5" stroke-linejoin="round"/>
      <rect x="274" y="164" width="188" height="18" rx="6" fill="#e85b48" stroke="#7a251b" stroke-width="4"/>
      <path d="${polyPath(trainCabWin, true)}" fill="#fff2b8" stroke="#1f3a66" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="122" y="344" width="322" height="18" fill="#f5c242"/>
      <path d="${smoothPath(trainWheelF, true)}" fill="#e85b48" stroke="#242b3b" stroke-width="7"/>
      <circle cx="174" cy="412" r="14" fill="#fff2b8"/>
      <path d="${smoothPath(trainWheelM, true)}" fill="#e85b48" stroke="#242b3b" stroke-width="7"/>
      <circle cx="290" cy="412" r="14" fill="#fff2b8"/>
      <path d="${smoothPath(trainWheelB, true)}" fill="#e85b48" stroke="#242b3b" stroke-width="7"/>
      <circle cx="406" cy="404" r="18" fill="#fff2b8"/>
      <line x1="174" y1="412" x2="406" y2="404" stroke="#f5c242" stroke-width="8" stroke-linecap="round"/>
    `,
  },
  {
    id: 'sailboat',
    title: 'うみべのヨット',
    subtitle: 'かぜを うけて すいすい すすむよ',
    category: 'vehicles',
    difficulty: difficultyFromCount(sailboatDots.length),
    inkColor: '#25699e',
    accentColor: '#f27949',
    spineColor: '#25699e',
    closeLoop: true,
    dots: sailboatDots,
    svgContent: `
      <defs>
        <linearGradient id="boatSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d8f0ff"/>
          <stop offset="100%" stop-color="#f7fbff"/>
        </linearGradient>
      </defs>
      ${bgCircle('url(#boatSky)', 0.78)}
      <circle cx="472" cy="144" r="32" fill="#ffe066" stroke="#e6a81e" stroke-width="4"/>
      <line x1="296" y1="98" x2="296" y2="362" stroke="#6e4a2b" stroke-width="9" stroke-linecap="round"/>
      <path d="${polyPath(boatFlag, true)}" fill="#ff6b6b" stroke="#9c2525" stroke-width="4" stroke-linejoin="round"/>
      <path d="${polyPath(boatMainSail, true)}" fill="#fffaf0" stroke="#25699e" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(boatJibSail, true)}" fill="#ffdf80" stroke="#b87812" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(boatHull, true)}" fill="#e86842" stroke="#7d2b16" stroke-width="5.5" stroke-linejoin="round"/>
      <line x1="118" y1="382" x2="482" y2="382" stroke="#fffaf0" stroke-width="7"/>
      <path d="${smoothPath(boatPort1, true)}" fill="#b8e6ff" stroke="#25699e" stroke-width="4"/>
      <path d="${smoothPath(boatPort2, true)}" fill="#b8e6ff" stroke="#25699e" stroke-width="4"/>
      <path d="${smoothPath(boatPort3, true)}" fill="#b8e6ff" stroke="#25699e" stroke-width="4"/>
      <path d="${smoothPath(boatWaves, false)}" fill="none" stroke="#42a5db" stroke-width="8" stroke-linecap="round"/>
      <path d="M 118 504 Q 210 486 300 504 T 482 504" fill="none" stroke="#7ec8ed" stroke-width="5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'hot_air_balloon',
    title: 'ふわふわききゅう',
    subtitle: 'おそらを ゆっくり さんぽする ききゅう',
    category: 'vehicles',
    difficulty: difficultyFromCount(hotAirBalloonDots.length),
    inkColor: '#c94970',
    accentColor: '#ffd452',
    spineColor: '#c94970',
    closeLoop: true,
    dots: hotAirBalloonDots,
    svgContent: `
      ${bgCircle('#dff2ff', 0.76)}
      ${decoStar(124, 152, 11, '#ffd454')}
      ${decoStar(476, 166, 10, '#ffd454')}
      <line x1="274" y1="392" x2="274" y2="424" stroke="#8a5a2b" stroke-width="4.5"/>
      <line x1="326" y1="392" x2="326" y2="424" stroke="#8a5a2b" stroke-width="4.5"/>
      <path d="${smoothPath(balloonDome, true)}" fill="#ff7d9e" stroke="#852646" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 300 96 Q 238 224 274 392 L 326 392 Q 362 224 300 96 Z" fill="#ffe066" stroke="#852646" stroke-width="4"/>
      <path d="M 170 236 Q 300 264 430 236" fill="none" stroke="#75c8ff" stroke-width="14"/>
      <path d="${polyPath(balloonBasket, true)}" fill="#cf9254" stroke="#6e441c" stroke-width="5" stroke-linejoin="round"/>
      <line x1="264" y1="458" x2="336" y2="458" stroke="#8a5a2b" stroke-width="4"/>
    `,
  },
  {
    id: 'submarine',
    title: 'もぐるせんすいかん',
    subtitle: 'うみの そこを たんけんしよう',
    category: 'vehicles',
    difficulty: difficultyFromCount(submarineDots.length),
    inkColor: '#c47d12',
    accentColor: '#ffe052',
    spineColor: '#c47d12',
    closeLoop: true,
    dots: submarineDots,
    svgContent: `
      ${bgCircle('#d4f0ff', 0.78)}
      <circle cx="136" cy="212" r="11" fill="#ffffff" stroke="#5cb8e3" stroke-width="3.5"/>
      <circle cx="164" cy="166" r="14" fill="#ffffff" stroke="#5cb8e3" stroke-width="3.5"/>
      <circle cx="468" cy="186" r="10" fill="#ffffff" stroke="#5cb8e3" stroke-width="3"/>
      <path d="${smoothPath(subOutline, true)}" fill="#ffd442" stroke="#8a540b" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="224" cy="336" r="24" fill="#b8ebff" stroke="#36669e" stroke-width="5"/>
      <circle cx="304" cy="336" r="24" fill="#b8ebff" stroke="#36669e" stroke-width="5"/>
      <circle cx="384" cy="336" r="24" fill="#b8ebff" stroke="#36669e" stroke-width="5"/>
      <rect x="254" y="246" width="110" height="16" rx="5" fill="#eb5b44"/>
    `,
  },
  {
    id: 'airplane',
    title: 'そらとぶひこうき',
    subtitle: 'くもの うえを びゅーんと とぶよ',
    category: 'vehicles',
    difficulty: difficultyFromCount(airplaneDots.length),
    inkColor: '#2c6eb5',
    accentColor: '#ff7066',
    spineColor: '#2c6eb5',
    closeLoop: true,
    dots: airplaneDots,
    svgContent: `
      ${bgCircle('#dff2ff', 0.76)}
      <path d="${polyPath(planeWingTop, true)}" fill="#5ca8eb" stroke="#234d80" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(planeWingBot, true)}" fill="#5ca8eb" stroke="#234d80" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(planeTail, true)}" fill="#ff6b66" stroke="#852222" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(planeBody, true)}" fill="#ffffff" stroke="#234d80" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 118 286 Q 146 270 176 286 L 176 306 L 118 306 Z" fill="#8ad8ff" stroke="#234d80" stroke-width="4"/>
      <path d="${smoothPath(planeWin1, true)}" fill="#9ce0ff" stroke="#234d80" stroke-width="4"/>
      <path d="${smoothPath(planeWin2, true)}" fill="#9ce0ff" stroke="#234d80" stroke-width="4"/>
      <path d="${smoothPath(planeWin3, true)}" fill="#9ce0ff" stroke="#234d80" stroke-width="4"/>
    `,
  },
  {
    id: 'bus',
    title: 'みんなのバス',
    subtitle: 'みんなで のろうよ ニコニコバス',
    category: 'vehicles',
    difficulty: difficultyFromCount(busDots.length),
    inkColor: '#d48216',
    accentColor: '#ffe052',
    spineColor: '#d48216',
    closeLoop: true,
    dots: busDots,
    svgContent: `
      ${bgCircle('#e8f7e8', 0.74)}
      <line x1="68" y1="444" x2="532" y2="444" stroke="#8a96a8" stroke-width="8" stroke-linecap="round"/>
      <path d="${polyPath(busSign, true)}" fill="#ff8f42" stroke="#8a4412" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(busBody, true)}" fill="#ffda52" stroke="#8a540b" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(busStripe, false)}" stroke="#ff7a42" stroke-width="16" stroke-linecap="round"/>
      <path d="${polyPath(busWin1, true)}" fill="#d4f2ff" stroke="#3c6687" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(busWin2, true)}" fill="#d4f2ff" stroke="#3c6687" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(busWin3, true)}" fill="#d4f2ff" stroke="#3c6687" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(busWheelL, true)}" fill="#353847" stroke="#1e202b" stroke-width="5"/>
      <circle cx="196" cy="396" r="18" fill="#e6ecf5"/>
      <path d="${smoothPath(busWheelR, true)}" fill="#353847" stroke="#1e202b" stroke-width="5"/>
      <circle cx="408" cy="396" r="18" fill="#e6ecf5"/>
    `,
  },
  {
    id: 'firetruck',
    title: 'はしごしょうぼうしゃ',
    subtitle: 'ウーウー かじを けしに いくよ',
    category: 'vehicles',
    difficulty: difficultyFromCount(firetruckDots.length),
    inkColor: '#c92e2e',
    accentColor: '#ffd44d',
    spineColor: '#c92e2e',
    closeLoop: true,
    dots: firetruckDots,
    svgContent: `
      ${bgCircle('#ffecec', 0.74)}
      <line x1="64" y1="444" x2="536" y2="444" stroke="#8a96a8" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(fireWater, false)}" fill="none" stroke="#62c4f5" stroke-width="8" stroke-linecap="round"/>
      <path d="${polyPath(fireLadder, true)}" fill="#f2f6fc" stroke="#475569" stroke-width="5" stroke-linejoin="round"/>
      <line x1="324" y1="206" x2="348" y2="238" stroke="#475569" stroke-width="5"/>
      <line x1="392" y1="160" x2="416" y2="192" stroke="#475569" stroke-width="5"/>
      <path d="${polyPath(fireSiren, true)}" fill="#ffe042" stroke="#9e620b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(fireBody, true)}" fill="#eb3b3b" stroke="#7a1616" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(fireCabWin, true)}" fill="#d4f1ff" stroke="#3c6687" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(fireReel, true)}" fill="#ffd452" stroke="#8a540b" stroke-width="5"/>
      <circle cx="368" cy="326" r="12" fill="#eb3b3b"/>
      <path d="${smoothPath(fireWheelL, true)}" fill="#353847" stroke="#1e202b" stroke-width="5"/>
      <circle cx="188" cy="396" r="18" fill="#e6ecf5"/>
      <path d="${smoothPath(fireWheelR, true)}" fill="#353847" stroke="#1e202b" stroke-width="5"/>
      <circle cx="416" cy="396" r="18" fill="#e6ecf5"/>
    `,
  },
  {
    id: 'shinkansen',
    title: 'はやいしんかんせん',
    subtitle: 'ピカピカ ながれぼしみたいに はしるよ',
    category: 'vehicles',
    difficulty: difficultyFromCount(shinkansenDots.length),
    inkColor: '#2463a8',
    accentColor: '#5cb8ff',
    spineColor: '#2463a8',
    closeLoop: true,
    dots: shinkansenDots,
    svgContent: `
      ${bgCircle('#e3f2ff', 0.76)}
      <path d="${polyPath(shinkSpeed, false)}" stroke="#7ec8ff" stroke-width="6" stroke-linecap="round" stroke-dasharray="28 18"/>
      <path d="${polyPath(shinkTrack, false)}" stroke="#6c7a8c" stroke-width="10" stroke-linecap="round"/>
      <path d="${smoothPath(shinkWheelL, true)}" fill="#353847" stroke="#1e202b" stroke-width="4"/>
      <path d="${smoothPath(shinkWheelR, true)}" fill="#353847" stroke="#1e202b" stroke-width="4"/>
      <path d="${smoothPath(shinkBody, true)}" fill="#ffffff" stroke="#1e4473" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(shinkStripe, false)}" stroke="#2d7dd2" stroke-width="16" stroke-linecap="round"/>
      <path d="${polyPath(shinkCockpit, true)}" fill="#354e75" stroke="#1e3454" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(shinkWin1, true)}" fill="#b8e6ff" stroke="#1e4473" stroke-width="4"/>
      <path d="${polyPath(shinkWin2, true)}" fill="#b8e6ff" stroke="#1e4473" stroke-width="4"/>
      <path d="${polyPath(shinkWin3, true)}" fill="#b8e6ff" stroke="#1e4473" stroke-width="4"/>
    `,
  },
];
