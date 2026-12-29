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
  radialPts,
  smoothPath,
  type Pt,
} from './helpers';

// ============================================================================
// 1. おすわりネコ (Sitting Cat — Easy, ~30 dots, 6 strokes)
// ============================================================================
const catHead: Pt[] = [
  [212, 186],
  [184, 112],
  [254, 154],
  [300, 148],
  [346, 154],
  [416, 112],
  [388, 186],
  [412, 248],
  [372, 298],
  [300, 310],
  [228, 298],
  [188, 248],
];
const catBody: Pt[] = [
  [236, 304],
  [196, 378],
  [208, 458],
  [268, 466],
  [332, 466],
  [392, 458],
  [404, 378],
  [364, 304],
];
const catTail: Pt[] = [
  [398, 434],
  [468, 424],
  [496, 366],
  [464, 320],
];
const catCollar: Pt[] = quadPts([242, 312], [300, 336], [358, 312], 3);
const catWhiskerL: Pt[] = [
  [208, 250],
  [146, 244],
];
const catWhiskerR: Pt[] = [
  [392, 250],
  [454, 244],
];

const catDots = combineStrokes([
  { pts: catHead, closeLoop: true, labelOffset: 22, partName: 'かおとみみ' },
  { pts: catBody, closeLoop: false, labelOffset: 21, partName: 'からだとあんよ' },
  { pts: catTail, closeLoop: false, labelOffset: 20, partName: 'くるんとしっぽ' },
  { pts: catCollar, closeLoop: false, labelOffset: 18, partName: 'くびわ' },
  { pts: catWhiskerL, closeLoop: false, labelOffset: 18, partName: 'ひだりのおひげ' },
  { pts: catWhiskerR, closeLoop: false, labelOffset: 18, partName: 'みぎのおひげ' },
]);

// ============================================================================
// 2. もりのフクロウ (Forest Owl — Easy, ~32 dots, 6 strokes)
// ============================================================================
const owlBody: Pt[] = [
  [218, 134],
  [262, 168],
  [338, 168],
  [382, 134],
  [404, 206],
  [426, 294],
  [406, 396],
  [346, 444],
  [254, 444],
  [194, 396],
  [174, 294],
  [196, 206],
];
const owlBelly: Pt[] = [
  [234, 326],
  [252, 410],
  [300, 428],
  [348, 410],
  [366, 326],
];
const owlWingL: Pt[] = [
  [184, 266],
  [136, 326],
  [162, 392],
  [198, 366],
];
const owlWingR: Pt[] = [
  [416, 266],
  [464, 326],
  [438, 392],
  [402, 366],
];
const owlEyeL: Pt[] = circlePts(254, 244, 34, 34, 4, -45);
const owlEyeR: Pt[] = circlePts(346, 244, 34, 34, 4, -45);
const owlBranch: Pt[] = [
  [112, 466],
  [300, 456],
  [488, 466],
];

const owlDots = combineStrokes([
  { pts: owlBody, closeLoop: true, labelOffset: 22, partName: 'からだ' },
  { pts: owlWingL, closeLoop: false, labelOffset: 20, partName: 'ひだりのつばさ' },
  { pts: owlWingR, closeLoop: false, labelOffset: 20, partName: 'みぎのつばさ' },
  { pts: owlEyeL, closeLoop: true, labelOffset: 17, partName: 'ひだりのおめめ' },
  { pts: owlEyeR, closeLoop: true, labelOffset: 17, partName: 'みぎのおめめ' },
  { pts: owlBelly, closeLoop: false, labelOffset: 17, partName: 'おなかのもよう' },
  { pts: owlBranch, closeLoop: false, labelOffset: 19, partName: 'とまりぎ' },
]);

// ============================================================================
// 3. みずあびゾウさん (Baby Elephant — Medium, ~40 dots, 6 strokes)
// ============================================================================
const eleBody: Pt[] = [
  [208, 178],
  [292, 166],
  [386, 198],
  [448, 264],
  [462, 356],
  [444, 454],
  [384, 454],
  [372, 384],
  [292, 386],
  [280, 454],
  [220, 454],
  [204, 366],
  [158, 376],
  [112, 358],
  [104, 314],
  [136, 304],
  [154, 330],
  [172, 286],
  [172, 224],
];
const eleEar: Pt[] = [
  [272, 214],
  [344, 214],
  [364, 284],
  [334, 344],
  [268, 326],
];
const eleTusk: Pt[] = [
  [174, 326],
  [146, 354],
  [192, 354],
];
const eleTail: Pt[] = [
  [460, 340],
  [504, 364],
  [514, 408],
];
const eleWaterL: Pt[] = quadPts([108, 280], [92, 218], [134, 186], 3);
const eleWaterR: Pt[] = quadPts([124, 282], [142, 214], [182, 176], 3);

const elephantDots = combineStrokes([
  { pts: eleBody, closeLoop: true, labelOffset: 22, partName: 'からだとお鼻' },
  { pts: eleEar, closeLoop: true, labelOffset: 18, partName: 'おおきなおみみ' },
  { pts: eleTusk, closeLoop: false, labelOffset: 17, partName: 'きば' },
  { pts: eleTail, closeLoop: false, labelOffset: 18, partName: 'しっぽ' },
  { pts: eleWaterL, closeLoop: false, labelOffset: 18, partName: 'みずしぶき' },
  { pts: eleWaterR, closeLoop: false, labelOffset: 18, partName: 'キラキラしぶき' },
]);

// ============================================================================
// 4. たいようライオン (Sunshine Lion — Hard, ~50 dots, 6 strokes)
// ============================================================================
const lionMane: Pt[] = radialPts(300, 246, 20, (i) => (i % 2 === 0 ? 156 : 126));
const lionFace: Pt[] = circlePts(300, 248, 86, 82, 8, -90);
const lionBody: Pt[] = [
  [234, 386],
  [212, 468],
  [264, 488],
  [336, 488],
  [388, 468],
  [366, 386],
];
const lionTail: Pt[] = [
  [384, 444],
  [456, 434],
  [496, 376],
  [514, 336],
];
const lionSnout: Pt[] = [
  [272, 266],
  [300, 254],
  [328, 266],
  [300, 294],
];
const lionWhiskersL: Pt[] = [
  [248, 268],
  [216, 274],
];
const lionWhiskersR: Pt[] = [
  [352, 268],
  [384, 274],
];

const lionDots = combineStrokes([
  { pts: lionMane, closeLoop: true, labelOffset: 22, partName: 'ふさふさたてがみ' },
  { pts: lionFace, closeLoop: true, labelOffset: 18, partName: 'かお' },
  { pts: lionBody, closeLoop: false, labelOffset: 20, partName: 'からだとあんよ' },
  { pts: lionTail, closeLoop: false, labelOffset: 19, partName: 'しっぽ' },
  { pts: lionSnout, closeLoop: true, labelOffset: 16, partName: 'おはなとくち' },
  { pts: lionWhiskersL, closeLoop: false, labelOffset: 16, partName: 'ひだりのおひげ' },
  { pts: lionWhiskersR, closeLoop: false, labelOffset: 16, partName: 'みぎのおひげ' },
]);

// ============================================================================
// 5. ぴょんぴょんウサギ (Hopping Bunny — Easy, outline-only, 1 stroke)
// ============================================================================
const rabbitOutline: Pt[] = [
  [248, 224],
  [216, 126],
  [244, 86],
  [280, 124],
  [292, 206],
  [316, 206],
  [336, 124],
  [372, 88],
  [396, 130],
  [356, 226],
  [394, 274],
  [386, 336],
  [416, 392],
  [456, 404],
  [448, 444],
  [398, 464],
  [234, 464],
  [184, 424],
  [192, 356],
  [222, 304],
  [208, 256],
];

const rabbitDots = combineStrokes([
  { pts: rabbitOutline, closeLoop: true, labelOffset: 22, partName: 'ウサギのシルエット' },
]);

// ============================================================================
// 6. ぴよぴよヒヨコ (Little Chick — Easy, outline-only, 1 stroke)
// ============================================================================
const chickOutline: Pt[] = [
  [286, 146],
  [308, 108],
  [334, 144],
  [388, 174],
  [416, 232],
  [456, 254],
  [416, 282],
  [408, 344],
  [382, 408],
  [332, 448],
  [254, 448],
  [196, 412],
  [148, 366],
  [178, 326],
  [188, 256],
  [224, 182],
];

const chickDots = combineStrokes([
  { pts: chickOutline, closeLoop: true, labelOffset: 22, partName: 'ヒヨコのからだ' },
]);

// ============================================================================
// 7. もぐもぐパンダ (Bamboo Panda — Medium, ~38 dots, 6 strokes)
// ============================================================================
const pandaHead: Pt[] = circlePts(300, 214, 96, 84, 8, -90);
const pandaEarL: Pt[] = [
  [224, 152],
  [184, 118],
  [174, 166],
  [204, 198],
];
const pandaEarR: Pt[] = [
  [376, 152],
  [416, 118],
  [426, 166],
  [396, 198],
];
const pandaBody: Pt[] = [
  [226, 298],
  [182, 376],
  [204, 464],
  [272, 476],
  [328, 476],
  [396, 464],
  [418, 376],
  [374, 298],
];
const pandaBelly: Pt[] = circlePts(300, 396, 52, 48, 6, -90);
const pandaEyePatchL: Pt[] = circlePts(256, 214, 26, 22, 4, -45);
const pandaEyePatchR: Pt[] = circlePts(344, 214, 26, 22, 4, -45);
const pandaBamboo: Pt[] = [
  [468, 472],
  [468, 342],
  [468, 212],
  [468, 126],
];

const pandaDots = combineStrokes([
  { pts: pandaHead, closeLoop: true, labelOffset: 21, partName: 'まるいかお' },
  { pts: pandaEarL, closeLoop: false, labelOffset: 19, partName: 'ひだりのおみみ' },
  { pts: pandaEarR, closeLoop: false, labelOffset: 19, partName: 'みぎのおみみ' },
  { pts: pandaBody, closeLoop: false, labelOffset: 21, partName: 'からだ' },
  { pts: pandaBelly, closeLoop: true, labelOffset: 16, partName: 'しろいおなか' },
  { pts: pandaEyePatchL, closeLoop: true, labelOffset: 16, partName: 'ひだりのもよう' },
  { pts: pandaEyePatchR, closeLoop: true, labelOffset: 16, partName: 'みぎのもよう' },
  { pts: pandaBamboo, closeLoop: false, labelOffset: 19, partName: 'だいすきなササ' },
]);

// ============================================================================
// 8. のっぽのキリン (Tall Giraffe — Medium, ~40 dots, 6 strokes)
// ============================================================================
const giraffeBody: Pt[] = [
  [192, 134],
  [244, 134],
  [262, 174],
  [284, 316],
  [392, 316],
  [436, 356],
  [426, 484],
  [386, 484],
  [378, 396],
  [284, 396],
  [276, 484],
  [236, 484],
  [234, 344],
  [208, 198],
  [146, 194],
  [144, 156],
];
const giraffeHorns: Pt[] = [
  [204, 132],
  [198, 92],
  [236, 92],
  [230, 132],
];
const giraffeTail: Pt[] = [
  [434, 346],
  [482, 372],
  [496, 424],
];
const giraffeSpot1: Pt[] = circlePts(256, 264, 18, 18, 4, -45);
const giraffeSpot2: Pt[] = circlePts(326, 354, 22, 20, 4, -45);
const giraffeSpot3: Pt[] = circlePts(386, 354, 18, 18, 4, -45);
const giraffeLeaf: Pt[] = [
  [112, 162],
  [84, 138],
  [112, 114],
  [144, 138],
];

const giraffeDots = combineStrokes([
  { pts: giraffeBody, closeLoop: true, labelOffset: 22, partName: 'ながいくびとからだ' },
  { pts: giraffeHorns, closeLoop: false, labelOffset: 18, partName: 'かわいいツノ' },
  { pts: giraffeTail, closeLoop: false, labelOffset: 18, partName: 'しっぽ' },
  { pts: giraffeSpot1, closeLoop: true, labelOffset: 16, partName: 'くびのもよう' },
  { pts: giraffeSpot2, closeLoop: true, labelOffset: 16, partName: 'せなかのもよう' },
  { pts: giraffeSpot3, closeLoop: true, labelOffset: 16, partName: 'おしりのもよう' },
  { pts: giraffeLeaf, closeLoop: true, labelOffset: 18, partName: 'おいしいはっぱ' },
]);

// ============================================================================
// 9. よちよちペンギン (Skating Penguin — Hard, ~50 dots, 8 strokes)
// ============================================================================
const pengBody: Pt[] = [
  [300, 112],
  [372, 134],
  [396, 212],
  [416, 316],
  [402, 412],
  [346, 456],
  [254, 456],
  [198, 412],
  [184, 316],
  [204, 212],
  [228, 134],
];
const pengBelly: Pt[] = [
  [300, 168],
  [352, 212],
  [364, 316],
  [344, 412],
  [300, 434],
  [256, 412],
  [236, 316],
  [248, 212],
];
const pengWingL: Pt[] = [
  [194, 256],
  [124, 294],
  [118, 354],
  [184, 344],
];
const pengWingR: Pt[] = [
  [406, 256],
  [476, 294],
  [482, 354],
  [416, 344],
];
const pengScarf: Pt[] = [
  [218, 242],
  [300, 258],
  [382, 242],
  [374, 276],
  [300, 290],
  [226, 276],
];
const pengBeak: Pt[] = [
  [280, 206],
  [320, 206],
  [300, 234],
];
const pengFootL: Pt[] = [
  [226, 456],
  [194, 488],
  [264, 488],
];
const pengFootR: Pt[] = [
  [336, 488],
  [406, 488],
  [374, 456],
];
const pengIce: Pt[] = [
  [104, 508],
  [212, 496],
  [300, 504],
  [388, 496],
  [496, 508],
];

const penguinDots = combineStrokes([
  { pts: pengBody, closeLoop: true, labelOffset: 22, partName: 'ペンギンのからだ' },
  { pts: pengBelly, closeLoop: true, labelOffset: 17, partName: 'しろいおなか' },
  { pts: pengWingL, closeLoop: false, labelOffset: 20, partName: 'ひだりのパタパタ' },
  { pts: pengWingR, closeLoop: false, labelOffset: 20, partName: 'みぎのパタパタ' },
  { pts: pengScarf, closeLoop: true, labelOffset: 16, partName: 'あかいマフラー' },
  { pts: pengBeak, closeLoop: true, labelOffset: 16, partName: 'くちばし' },
  { pts: pengFootL, closeLoop: true, labelOffset: 17, partName: 'ひだりのあんよ' },
  { pts: pengFootR, closeLoop: true, labelOffset: 17, partName: 'みぎのあんよ' },
  { pts: pengIce, closeLoop: false, labelOffset: 19, partName: 'こおりのうえ' },
]);

// ============================================================================
// 10. やさしいキョウリュウ (Friendly Dinosaur — Hard, ~52 dots, 7 strokes)
// ============================================================================
const dinoBody: Pt[] = [
  [124, 198],
  [164, 152],
  [224, 168],
  [242, 232],
  [268, 286],
  [364, 276],
  [434, 316],
  [514, 366],
  [468, 404],
  [412, 396],
  [404, 476],
  [352, 476],
  [344, 412],
  [272, 412],
  [264, 476],
  [212, 476],
  [208, 366],
  [184, 248],
  [124, 236],
];
const dinoPlate1: Pt[] = [
  [214, 162],
  [238, 126],
  [248, 174],
];
const dinoPlate2: Pt[] = [
  [254, 244],
  [288, 212],
  [308, 266],
];
const dinoPlate3: Pt[] = [
  [324, 266],
  [362, 224],
  [386, 276],
];
const dinoPlate4: Pt[] = [
  [404, 286],
  [444, 262],
  [454, 316],
];
const dinoBelly: Pt[] = quadPts([212, 366], [308, 386], [404, 376], 4);
const dinoSpot1: Pt[] = circlePts(304, 336, 22, 18, 4, -45);
const dinoSpot2: Pt[] = circlePts(376, 336, 18, 16, 4, -45);
const dinoPlant: Pt[] = [
  [98, 476],
  [98, 396],
  [136, 366],
  [98, 336],
  [68, 366],
];

const dinoDots = combineStrokes([
  { pts: dinoBody, closeLoop: true, labelOffset: 22, partName: 'キョウリュウのからだ' },
  { pts: dinoPlate1, closeLoop: false, labelOffset: 17, partName: 'あたまのトゲ' },
  { pts: dinoPlate2, closeLoop: false, labelOffset: 17, partName: 'くびのトゲ' },
  { pts: dinoPlate3, closeLoop: false, labelOffset: 17, partName: 'せなかのトゲ' },
  { pts: dinoPlate4, closeLoop: false, labelOffset: 17, partName: 'しっぽのトゲ' },
  { pts: dinoBelly, closeLoop: false, labelOffset: 17, partName: 'おなかのライン' },
  { pts: dinoSpot1, closeLoop: true, labelOffset: 16, partName: 'おおきなもよう' },
  { pts: dinoSpot2, closeLoop: true, labelOffset: 16, partName: 'ちいさなもよう' },
  { pts: dinoPlant, closeLoop: false, labelOffset: 18, partName: 'シダのはっぱ' },
]);

export const ANIMAL_PUZZLES: PuzzleDef[] = [
  {
    id: 'cat',
    title: 'おすわりネコ',
    subtitle: 'すずの くびわを つけた なかよしネコ',
    category: 'animals',
    difficulty: difficultyFromCount(catDots.length),
    inkColor: '#c46c2b',
    accentColor: '#f5a952',
    spineColor: '#c46c2b',
    closeLoop: true,
    dots: catDots,
    svgContent: `
      <defs>
        <linearGradient id="catFur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffd494"/>
          <stop offset="100%" stop-color="#f2a24c"/>
        </linearGradient>
      </defs>
      ${bgCircle('#fff0da', 0.72)}
      <path d="${smoothPath(catTail, false)}" fill="none" stroke="#e8943c" stroke-width="24" stroke-linecap="round"/>
      <path d="${smoothPath(catTail, false)}" fill="none" stroke="#7d4016" stroke-width="5.5" stroke-linecap="round"/>
      <path d="${smoothPath(catBody, true)}" fill="url(#catFur)" stroke="#7d4016" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="300" cy="404" rx="54" ry="54" fill="#fff5e0"/>
      <path d="${smoothPath(catHead, true)}" fill="url(#catFur)" stroke="#7d4016" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="204,174 196,132 238,158" fill="#ffb0be"/>
      <polygon points="396,174 404,132 362,158" fill="#ffb0be"/>
      <path d="M 288 152 L 288 178 M 300 148 L 300 182 M 312 152 L 312 178" stroke="#c46c2b" stroke-width="5" stroke-linecap="round"/>
      ${cuteEye(258, 224, 10)}
      ${cuteEye(342, 224, 10)}
      ${blush(236, 250, 12, 7)}
      ${blush(364, 250, 12, 7)}
      <polygon points="292,248 308,248 300,258" fill="#eb6c83"/>
      <path d="M 284 266 Q 292 276 300 264 Q 308 276 316 266" fill="none" stroke="#7d4016" stroke-width="4" stroke-linecap="round"/>
      <path d="${polyPath(catWhiskerL, false)}" stroke="#7d4016" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M 208 264 L 152 274" stroke="#7d4016" stroke-width="3.5" stroke-linecap="round"/>
      <path d="${polyPath(catWhiskerR, false)}" stroke="#7d4016" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M 392 264 L 448 274" stroke="#7d4016" stroke-width="3.5" stroke-linecap="round"/>
      <path d="${smoothPath(catCollar, false)}" fill="none" stroke="#e0485a" stroke-width="11" stroke-linecap="round"/>
      <circle cx="300" cy="336" r="12" fill="#ffd44d" stroke="#99640b" stroke-width="3.5"/>
      <circle cx="300" cy="339" r="3.5" fill="#99640b"/>
      <ellipse cx="252" cy="462" rx="22" ry="13" fill="#fff5e0" stroke="#7d4016" stroke-width="4"/>
      <ellipse cx="348" cy="462" rx="22" ry="13" fill="#fff5e0" stroke="#7d4016" stroke-width="4"/>
    `,
  },
  {
    id: 'owl',
    title: 'もりのフクロウ',
    subtitle: 'つきあかりの もりで ほーほー',
    category: 'animals',
    difficulty: difficultyFromCount(owlDots.length),
    inkColor: '#7a4f2b',
    accentColor: '#589c62',
    spineColor: '#597a49',
    closeLoop: true,
    dots: owlDots,
    svgContent: `
      <defs>
        <linearGradient id="owlGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c48a54"/>
          <stop offset="100%" stop-color="#8c582e"/>
        </linearGradient>
      </defs>
      ${bgCircle('#e6f2df', 0.7)}
      ${decoStar(132, 148, 12, '#ffd454')}
      ${decoStar(468, 152, 10, '#ffd454')}
      <path d="${polyPath(owlBranch, false)}" fill="none" stroke="#6e482b" stroke-width="16" stroke-linecap="round"/>
      <ellipse cx="446" cy="446" rx="18" ry="9" transform="rotate(-24 446 446)" fill="#6cb86c"/>
      <path d="${smoothPath(owlWingL, true)}" fill="#7d4b24" stroke="#4f2d14" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(owlWingR, true)}" fill="#7d4b24" stroke="#4f2d14" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(owlBody, true)}" fill="url(#owlGrad)" stroke="#4f2d14" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(owlBelly, true)}" fill="#f7e8cc" stroke="#996c43" stroke-width="3.5"/>
      <path d="M 262 356 Q 274 368 286 356 M 314 356 Q 326 368 338 356 M 288 386 Q 300 398 312 386" fill="none" stroke="#a87648" stroke-width="4" stroke-linecap="round"/>
      <path d="${smoothPath(owlEyeL, true)}" fill="#fffaf0" stroke="#4f2d14" stroke-width="4.5"/>
      <path d="${smoothPath(owlEyeR, true)}" fill="#fffaf0" stroke="#4f2d14" stroke-width="4.5"/>
      ${cuteEye(254, 244, 14)}
      ${cuteEye(346, 244, 14)}
      <polygon points="286,268 314,268 300,296" fill="#f5a623" stroke="#8a5205" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M 264 446 L 254 466 M 274 446 L 274 468 M 326 446 L 326 468 M 336 446 L 346 466" stroke="#e69b24" stroke-width="6" stroke-linecap="round"/>
    `,
  },
  {
    id: 'elephant',
    title: 'みずあびゾウさん',
    subtitle: 'ながいおはなで ぷしゅーっと みずあそび',
    category: 'animals',
    difficulty: difficultyFromCount(elephantDots.length),
    inkColor: '#4876a8',
    accentColor: '#75c4f0',
    spineColor: '#4c79a6',
    closeLoop: true,
    dots: elephantDots,
    svgContent: `
      <defs>
        <linearGradient id="eleGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#a8d1f0"/>
          <stop offset="100%" stop-color="#76a9d6"/>
        </linearGradient>
      </defs>
      ${bgCircle('#e3f4ff', 0.72)}
      <path d="${smoothPath(eleWaterL, false)}" fill="none" stroke="#5ec4f2" stroke-width="7" stroke-linecap="round"/>
      <path d="${smoothPath(eleWaterR, false)}" fill="none" stroke="#5ec4f2" stroke-width="7" stroke-linecap="round"/>
      <circle cx="138" cy="176" r="6" fill="#7cd8ff"/>
      <circle cx="192" cy="170" r="6" fill="#7cd8ff"/>
      <path d="${smoothPath(eleTail, false)}" fill="none" stroke="#365c85" stroke-width="6" stroke-linecap="round"/>
      <circle cx="514" cy="410" r="9" fill="#5e90bd"/>
      <path d="${smoothPath(eleBody, true)}" fill="url(#eleGrad)" stroke="#32557d" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(eleTusk, true)}" fill="#fffaf0" stroke="#7d6f5a" stroke-width="4" stroke-linejoin="round"/>
      <path d="${smoothPath(eleEar, true)}" fill="#8dbde3" stroke="#32557d" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="316" cy="276" rx="28" ry="38" fill="#f7c8d4" opacity="0.72"/>
      ${cuteEye(220, 260, 9.5)}
      ${blush(236, 282, 12, 7)}
      <path d="M 226 448 Q 238 438 250 448 M 252 448 Q 264 438 274 448" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>
      <path d="M 390 448 Q 402 438 414 448 M 416 448 Q 428 438 438 448" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'lion',
    title: 'たいようライオン',
    subtitle: 'ふさふさ たてがみの やさしいおうさま',
    category: 'animals',
    difficulty: difficultyFromCount(lionDots.length),
    inkColor: '#b85b18',
    accentColor: '#f5b83d',
    spineColor: '#b85b18',
    closeLoop: true,
    dots: lionDots,
    svgContent: `
      <defs>
        <radialGradient id="maneGrad" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="#f28c2e"/>
          <stop offset="100%" stop-color="#c45814"/>
        </radialGradient>
      </defs>
      ${bgCircle('#fff3d6', 0.72)}
      ${decoStar(112, 152, 12, '#ffd454')}
      ${decoStar(488, 152, 12, '#ffd454')}
      <path d="${smoothPath(lionTail, false)}" fill="none" stroke="#7d3b0e" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="516" cy="328" rx="16" ry="22" transform="rotate(24 516 328)" fill="#c45814" stroke="#7d3b0e" stroke-width="4"/>
      <path d="${smoothPath(lionBody, true)}" fill="#f7c454" stroke="#7d3b0e" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="300" cy="434" rx="46" ry="42" fill="#fff0c4"/>
      <path d="${smoothPath(lionMane, true)}" fill="url(#maneGrad)" stroke="#7d3b0e" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="232" cy="176" r="24" fill="#f7c454" stroke="#7d3b0e" stroke-width="4.5"/>
      <circle cx="368" cy="176" r="24" fill="#f7c454" stroke="#7d3b0e" stroke-width="4.5"/>
      <circle cx="232" cy="176" r="12" fill="#f29b7e"/>
      <circle cx="368" cy="176" r="12" fill="#f29b7e"/>
      <path d="${smoothPath(lionFace, true)}" fill="#fcd168" stroke="#7d3b0e" stroke-width="5"/>
      ${cuteEye(264, 232, 10)}
      ${cuteEye(336, 232, 10)}
      ${blush(244, 258, 13, 7)}
      ${blush(356, 258, 13, 7)}
      <path d="${smoothPath(lionSnout, true)}" fill="#fff2cc" stroke="#7d3b0e" stroke-width="3.5"/>
      <polygon points="288,256 312,256 300,270" fill="#7d3b0e"/>
      <path d="M 284 282 Q 292 292 300 280 Q 308 292 316 282" fill="none" stroke="#7d3b0e" stroke-width="4" stroke-linecap="round"/>
      <path d="${polyPath(lionWhiskersL, false)}" stroke="#7d3b0e" stroke-width="3.5" stroke-linecap="round"/>
      <path d="${polyPath(lionWhiskersR, false)}" stroke="#7d3b0e" stroke-width="3.5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'rabbit',
    title: 'ぴょんぴょんウサギ',
    subtitle: 'ながい おみみの ふわふわ ウサギさん',
    category: 'animals',
    difficulty: difficultyFromCount(rabbitDots.length),
    inkColor: '#c75b7a',
    accentColor: '#ff9eb8',
    spineColor: '#c75b7a',
    closeLoop: true,
    dots: rabbitDots,
    svgContent: `
      ${bgCircle('#ffeef4', 0.76)}
      ${decoStar(132, 158, 11, '#ffd454')}
      ${decoStar(468, 168, 10, '#ffd454')}
      <ellipse cx="300" cy="472" rx="180" ry="24" fill="#b4e396" opacity="0.58"/>
      <path d="${smoothPath(rabbitOutline, true)}" fill="#fffaf5" stroke="#8a4b60" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="252" cy="148" rx="14" ry="44" transform="rotate(-12 252 148)" fill="#ffb8cc"/>
      <ellipse cx="358" cy="148" rx="14" ry="44" transform="rotate(14 358 148)" fill="#ffb8cc"/>
      <circle cx="436" cy="424" r="24" fill="#ffffff" stroke="#8a4b60" stroke-width="4.5"/>
      <ellipse cx="294" cy="396" rx="52" ry="46" fill="#fff0f4"/>
      ${cuteEye(264, 268, 9.5)}
      ${cuteEye(336, 268, 9.5)}
      ${blush(242, 294, 13, 7)}
      ${blush(358, 294, 13, 7)}
      <polygon points="292,292 308,292 300,302" fill="#f07596"/>
      <path d="M 288 308 Q 294 318 300 306 Q 306 318 312 308" fill="none" stroke="#8a4b60" stroke-width="3.8" stroke-linecap="round"/>
      <ellipse cx="256" cy="458" rx="26" ry="14" fill="#ffe0ea" stroke="#8a4b60" stroke-width="4"/>
      <ellipse cx="348" cy="458" rx="26" ry="14" fill="#ffe0ea" stroke="#8a4b60" stroke-width="4"/>
    `,
  },
  {
    id: 'chick',
    title: 'ぴよぴよヒヨコ',
    subtitle: 'きいろい ふわふわ げんきな ヒヨコ',
    category: 'animals',
    difficulty: difficultyFromCount(chickDots.length),
    inkColor: '#c98412',
    accentColor: '#ffe052',
    spineColor: '#c98412',
    closeLoop: true,
    dots: chickDots,
    svgContent: `
      <defs>
        <radialGradient id="chickGrad" cx="42%" cy="38%" r="62%">
          <stop offset="0%" stop-color="#fff48f"/>
          <stop offset="100%" stop-color="#f7c831"/>
        </radialGradient>
      </defs>
      ${bgCircle('#e8f7ff', 0.76)}
      ${decoStar(132, 168, 11, '#ffd454')}
      ${decoStar(468, 152, 10, '#ff9ec2')}
      <path d="M 264 448 L 254 492 M 254 492 L 234 498 M 254 492 L 274 498" stroke="#e37f24" stroke-width="7" stroke-linecap="round"/>
      <path d="M 332 448 L 342 492 M 342 492 L 322 498 M 342 492 L 362 498" stroke="#e37f24" stroke-width="7" stroke-linecap="round"/>
      <path d="${smoothPath(chickOutline, true)}" fill="url(#chickGrad)" stroke="#9e620b" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="412,240 456,254 412,276" fill="#ff8f2e" stroke="#9e4d0b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M 234 316 Q 278 286 318 326 Q 282 378 224 356 Z" fill="#ffe866" stroke="#c98412" stroke-width="4"/>
      ${cuteEye(354, 224, 10.5)}
      ${blush(336, 256, 13, 7.5)}
    `,
  },
  {
    id: 'panda',
    title: 'もぐもぐパンダ',
    subtitle: 'ささのは だいすき パンダさん',
    category: 'animals',
    difficulty: difficultyFromCount(pandaDots.length),
    inkColor: '#3a3a4a',
    accentColor: '#5ea856',
    spineColor: '#3a4a42',
    closeLoop: true,
    dots: pandaDots,
    svgContent: `
      ${bgCircle('#e6f7df', 0.74)}
      <path d="${polyPath(pandaBamboo, false)}" stroke="#5aa84c" stroke-width="16" stroke-linecap="round"/>
      <line x1="458" y1="224" x2="478" y2="224" stroke="#366e2c" stroke-width="4"/>
      <line x1="458" y1="342" x2="478" y2="342" stroke="#366e2c" stroke-width="4"/>
      <ellipse cx="496" cy="186" rx="22" ry="10" transform="rotate(-28 496 186)" fill="#6ec25e"/>
      <ellipse cx="442" cy="166" rx="20" ry="9" transform="rotate(24 442 166)" fill="#6ec25e"/>
      <path d="${smoothPath(pandaEarL, true)}" fill="#2e2d3b" stroke="#1b1a24" stroke-width="5"/>
      <path d="${smoothPath(pandaEarR, true)}" fill="#2e2d3b" stroke="#1b1a24" stroke-width="5"/>
      <path d="${smoothPath(pandaBody, true)}" fill="#2e2d3b" stroke="#1b1a24" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(pandaBelly, true)}" fill="#ffffff" stroke="#2e2d3b" stroke-width="4"/>
      <ellipse cx="236" cy="466" rx="30" ry="18" fill="#2e2d3b" stroke="#1b1a24" stroke-width="4"/>
      <ellipse cx="364" cy="466" rx="30" ry="18" fill="#2e2d3b" stroke="#1b1a24" stroke-width="4"/>
      <circle cx="236" cy="466" r="9" fill="#ffb8c8"/>
      <circle cx="364" cy="466" r="9" fill="#ffb8c8"/>
      <path d="${smoothPath(pandaHead, true)}" fill="#ffffff" stroke="#2e2d3b" stroke-width="5.5"/>
      <path d="${smoothPath(pandaEyePatchL, true)}" fill="#2e2d3b"/>
      <path d="${smoothPath(pandaEyePatchR, true)}" fill="#2e2d3b"/>
      <circle cx="258" cy="212" r="7" fill="#ffffff"/>
      <circle cx="342" cy="212" r="7" fill="#ffffff"/>
      <circle cx="259" cy="212" r="3.5" fill="#1b1a24"/>
      <circle cx="341" cy="212" r="3.5" fill="#1b1a24"/>
      ${blush(236, 246, 12, 7)}
      ${blush(364, 246, 12, 7)}
      <ellipse cx="300" cy="242" rx="11" ry="7.5" fill="#2e2d3b"/>
      <path d="M 286 258 Q 293 268 300 256 Q 307 268 314 258" fill="none" stroke="#2e2d3b" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'giraffe',
    title: 'のっぽのキリン',
    subtitle: 'くびが ながーい やさしい キリン',
    category: 'animals',
    difficulty: difficultyFromCount(giraffeDots.length),
    inkColor: '#b56c18',
    accentColor: '#ffd452',
    spineColor: '#b56c18',
    closeLoop: true,
    dots: giraffeDots,
    svgContent: `
      ${bgCircle('#fff5dc', 0.74)}
      <path d="${smoothPath(giraffeLeaf, true)}" fill="#6ec25e" stroke="#2e6b29" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(giraffeTail, false)}" fill="none" stroke="#8c5012" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="496" cy="430" rx="10" ry="14" fill="#9c5616"/>
      <path d="M 204 132 L 198 92 M 230 132 L 236 92" stroke="#8c5012" stroke-width="7" stroke-linecap="round"/>
      <circle cx="198" cy="92" r="9" fill="#9c5616"/>
      <circle cx="236" cy="92" r="9" fill="#9c5616"/>
      <path d="${smoothPath(giraffeBody, true)}" fill="#ffd45c" stroke="#8c5012" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(giraffeSpot1, true)}" fill="#c46e24"/>
      <path d="${smoothPath(giraffeSpot2, true)}" fill="#c46e24"/>
      <path d="${smoothPath(giraffeSpot3, true)}" fill="#c46e24"/>
      <circle cx="254" cy="348" r="14" fill="#c46e24"/>
      <circle cx="242" cy="216" r="12" fill="#c46e24"/>
      ${cuteEye(196, 162, 8.5)}
      ${blush(182, 182, 10, 5.5)}
      <rect x="236" y="472" width="40" height="14" rx="4" fill="#7d4410"/>
      <rect x="386" y="472" width="40" height="14" rx="4" fill="#7d4410"/>
    `,
  },
  {
    id: 'penguin',
    title: 'よちよちペンギン',
    subtitle: 'マフラー まいちゃった げんきな ペンギン',
    category: 'animals',
    difficulty: difficultyFromCount(penguinDots.length),
    inkColor: '#2c4a75',
    accentColor: '#e85252',
    spineColor: '#2c4a75',
    closeLoop: true,
    dots: penguinDots,
    svgContent: `
      ${bgCircle('#e0f4ff', 0.78)}
      ${decoStar(132, 152, 11, '#8fd8ff')}
      ${decoStar(468, 166, 11, '#8fd8ff')}
      <path d="${smoothPath(pengIce, false)} L 496 530 L 104 530 Z" fill="#ffffff" stroke="#7ab8de" stroke-width="4"/>
      <path d="${smoothPath(pengFootL, true)}" fill="#ff9d2e" stroke="#9e520b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(pengFootR, true)}" fill="#ff9d2e" stroke="#9e520b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(pengWingL, true)}" fill="#354e75" stroke="#1d2d47" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pengWingR, true)}" fill="#354e75" stroke="#1d2d47" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pengBody, true)}" fill="#354e75" stroke="#1d2d47" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(pengBelly, true)}" fill="#ffffff" stroke="#1d2d47" stroke-width="4"/>
      <path d="${smoothPath(pengScarf, true)}" fill="#eb4d5c" stroke="#851c27" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M 336 276 L 364 338 L 332 344 L 314 282 Z" fill="#eb4d5c" stroke="#851c27" stroke-width="4" stroke-linejoin="round"/>
      <path d="${polyPath(pengBeak, true)}" fill="#ff9d2e" stroke="#9e520b" stroke-width="4" stroke-linejoin="round"/>
      ${cuteEye(264, 188, 9.5)}
      ${cuteEye(336, 188, 9.5)}
      ${blush(244, 212, 11, 6)}
      ${blush(356, 212, 11, 6)}
    `,
  },
  {
    id: 'dinosaur',
    title: 'やさしいキョウリュウ',
    subtitle: 'せなかの トゲがかっこいい おともだち',
    category: 'animals',
    difficulty: difficultyFromCount(dinoDots.length),
    inkColor: '#2e7d52',
    accentColor: '#f5b841',
    spineColor: '#2e7d52',
    closeLoop: true,
    dots: dinoDots,
    svgContent: `
      <defs>
        <linearGradient id="dinoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#8be09e"/>
          <stop offset="100%" stop-color="#48a86b"/>
        </linearGradient>
      </defs>
      ${bgCircle('#eafae6', 0.74)}
      <path d="${smoothPath(dinoPlant, false)}" fill="none" stroke="#48994c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(dinoPlate1, true)}" fill="#ffb84d" stroke="#9c5a12" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(dinoPlate2, true)}" fill="#ffb84d" stroke="#9c5a12" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(dinoPlate3, true)}" fill="#ffb84d" stroke="#9c5a12" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(dinoPlate4, true)}" fill="#ffb84d" stroke="#9c5a12" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(dinoBody, true)}" fill="url(#dinoGrad)" stroke="#1e5c39" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(dinoBelly, false)} L 404 406 Q 308 424 212 396 Z" fill="#dcf7c8"/>
      <path d="${smoothPath(dinoSpot1, true)}" fill="#2e8554" opacity="0.55"/>
      <path d="${smoothPath(dinoSpot2, true)}" fill="#2e8554" opacity="0.55"/>
      ${cuteEye(172, 192, 9)}
      ${blush(186, 214, 11, 6)}
      <path d="M 132 222 Q 152 234 172 224" fill="none" stroke="#1e5c39" stroke-width="4" stroke-linecap="round"/>
    `,
  },
];
