import type { PuzzleDef } from '../types';
import {
  bgCircle,
  blush,
  circlePts,
  combineStrokes,
  cuteEye,
  difficultyFromCount,
  polyPath,
  quadPts,
  smoothPath,
  type Pt,
} from './helpers';

// ============================================================================
// 11. ゆらゆらクラゲ (Floating Jellyfish — Easy, 3 strokes, ~22 dots)
// ============================================================================
const jellyDome: Pt[] = [
  [164, 296],
  [174, 206],
  [234, 148],
  [300, 136],
  [366, 148],
  [426, 206],
  [436, 296],
  [376, 316],
  [300, 296],
  [224, 316],
];
const jellyTent1: Pt[] = quadPts([212, 326], [184, 412], [224, 488], 4);
const jellyTent2: Pt[] = quadPts([300, 316], [326, 404], [292, 496], 4);
const jellyTent3: Pt[] = quadPts([388, 326], [416, 412], [376, 488], 4);

const jellyfishDots = combineStrokes([
  { pts: jellyDome, closeLoop: true, labelOffset: 22, partName: 'ふわふわかさ' },
  { pts: jellyTent1, closeLoop: false, labelOffset: 19, partName: 'ひだりのあし' },
  { pts: jellyTent2, closeLoop: false, labelOffset: 19, partName: 'まんなかのあし' },
  { pts: jellyTent3, closeLoop: false, labelOffset: 19, partName: 'みぎのあし' },
]);

// ============================================================================
// 12. のんびりカタツムリ (Gentle Snail — Easy, 2 strokes, ~22 dots)
// ============================================================================
const snailBody: Pt[] = [
  [104, 424],
  [156, 376],
  [212, 366],
  [364, 366],
  [426, 316],
  [468, 324],
  [484, 378],
  [448, 434],
  [164, 434],
];
const snailShell: Pt[] = circlePts(276, 286, 108, 102, 10, -90);
const snailAnt1: Pt[] = [
  [448, 316],
  [468, 256],
];
const snailAnt2: Pt[] = [
  [474, 328],
  [508, 278],
];

const snailDots = combineStrokes([
  { pts: snailBody, closeLoop: true, labelOffset: 22, partName: 'カタツムリのからだ' },
  { pts: snailShell, closeLoop: true, labelOffset: 21, partName: 'うずまきのから' },
  { pts: snailAnt1, closeLoop: false, labelOffset: 17, partName: 'ひだりのつの' },
  { pts: snailAnt2, closeLoop: false, labelOffset: 17, partName: 'みぎのつの' },
]);

// ============================================================================
// 13. ぶんぶんミツバチ (Busy Bumblebee — Medium, 7 strokes, ~39 dots)
// ============================================================================
const beeBody: Pt[] = circlePts(308, 336, 128, 86, 10, -90);
const beeWingL: Pt[] = [
  [272, 254],
  [216, 168],
  [274, 134],
  [314, 196],
];
const beeWingR: Pt[] = [
  [324, 254],
  [354, 152],
  [424, 156],
  [408, 244],
];
const beeStripe1: Pt[] = [
  [284, 256],
  [276, 336],
  [284, 416],
];
const beeStripe2: Pt[] = [
  [346, 258],
  [340, 336],
  [346, 414],
];
const beeAntL: Pt[] = quadPts([212, 276], [176, 224], [148, 236], 3);
const beeAntR: Pt[] = quadPts([236, 260], [208, 204], [184, 212], 3);
const beeSting: Pt[] = [
  [434, 320],
  [486, 336],
  [434, 352],
];
const beeFlower: Pt[] = circlePts(144, 464, 38, 38, 6, -90);

const beeDots = combineStrokes([
  { pts: beeBody, closeLoop: true, labelOffset: 22, partName: 'ミツバチのからだ' },
  { pts: beeWingL, closeLoop: true, labelOffset: 19, partName: 'ひだりのはね' },
  { pts: beeWingR, closeLoop: true, labelOffset: 19, partName: 'みぎのはね' },
  { pts: beeStripe1, closeLoop: false, labelOffset: 16, partName: 'しましま1' },
  { pts: beeStripe2, closeLoop: false, labelOffset: 16, partName: 'しましま2' },
  { pts: beeAntL, closeLoop: false, labelOffset: 17, partName: 'ひだりのしょっかく' },
  { pts: beeAntR, closeLoop: false, labelOffset: 17, partName: 'みぎのしょっかく' },
  { pts: beeSting, closeLoop: false, labelOffset: 17, partName: 'ちいさなしっぽ' },
  { pts: beeFlower, closeLoop: true, labelOffset: 17, partName: 'あまいおはな' },
]);

// ============================================================================
// 14. くるんとタツノオトシゴ (Seahorse — Hard, 9 strokes, ~48 dots)
// ============================================================================
const shBody: Pt[] = [
  [208, 178],
  [144, 198],
  [144, 226],
  [216, 234],
  [244, 274],
  [212, 344],
  [224, 412],
  [276, 456],
  [336, 468],
  [364, 424],
  [326, 396],
  [292, 412],
  [316, 356],
  [344, 286],
  [324, 212],
  [284, 152],
];
const shCrown: Pt[] = [
  [256, 152],
  [274, 108],
  [308, 144],
  [344, 126],
  [332, 176],
];
const shFin: Pt[] = [
  [340, 266],
  [412, 248],
  [424, 304],
  [396, 344],
  [334, 326],
];
const shBelly: Pt[] = [
  [234, 294],
  [274, 304],
  [226, 344],
  [276, 356],
  [236, 396],
];
const shBubble1: Pt[] = circlePts(148, 128, 22, 22, 4, -45);
const shBubble2: Pt[] = circlePts(112, 174, 16, 16, 4, -45);
const shWeedL: Pt[] = quadPts([124, 504], [104, 424], [142, 356], 4);
const shWeedR: Pt[] = quadPts([456, 504], [486, 416], [444, 336], 4);
const shCoral: Pt[] = [
  [396, 504],
  [412, 444],
  [448, 464],
  [478, 424],
];

const seahorseDots = combineStrokes([
  { pts: shBody, closeLoop: true, labelOffset: 22, partName: 'タツノオトシゴのからだ' },
  { pts: shCrown, closeLoop: false, labelOffset: 18, partName: 'あたまのかんむり' },
  { pts: shFin, closeLoop: true, labelOffset: 19, partName: 'せなかのひれ' },
  { pts: shBelly, closeLoop: false, labelOffset: 16, partName: 'おなかのもよう' },
  { pts: shBubble1, closeLoop: true, labelOffset: 16, partName: 'ぷくぷくあわ' },
  { pts: shBubble2, closeLoop: true, labelOffset: 16, partName: 'ちいさなあわ' },
  { pts: shWeedL, closeLoop: false, labelOffset: 18, partName: 'ひだりのかいそう' },
  { pts: shWeedR, closeLoop: false, labelOffset: 18, partName: 'みぎのかいそう' },
  { pts: shCoral, closeLoop: false, labelOffset: 18, partName: 'さんご' },
]);

// ============================================================================
// 15. かっこいいクワガタ (Stag Beetle — Hard, 10 strokes, ~49 dots)
// ============================================================================
const stagShell: Pt[] = [
  [216, 294],
  [384, 294],
  [404, 386],
  [364, 476],
  [300, 496],
  [236, 476],
  [196, 386],
];
const stagThorax: Pt[] = [
  [226, 292],
  [212, 226],
  [388, 226],
  [374, 292],
];
const stagHead: Pt[] = [
  [238, 224],
  [248, 174],
  [352, 174],
  [362, 224],
];
const stagJawL: Pt[] = [
  [260, 174],
  [208, 126],
  [224, 84],
  [284, 104],
  [264, 134],
  [288, 172],
];
const stagJawR: Pt[] = [
  [340, 174],
  [392, 126],
  [376, 84],
  [316, 104],
  [336, 134],
  [312, 172],
];
const stagSplit: Pt[] = [
  [300, 296],
  [300, 494],
];
const stagLegL1: Pt[] = [
  [214, 256],
  [148, 226],
  [114, 184],
];
const stagLegR1: Pt[] = [
  [386, 256],
  [452, 226],
  [486, 184],
];
const stagLegL2: Pt[] = [
  [200, 344],
  [124, 356],
  [96, 396],
];
const stagLegR2: Pt[] = [
  [400, 344],
  [476, 356],
  [504, 396],
];
const stagLegL3: Pt[] = [
  [216, 434],
  [148, 464],
  [124, 504],
];
const stagLegR3: Pt[] = [
  [384, 434],
  [452, 464],
  [476, 504],
];

const stagBeetleDots = combineStrokes([
  { pts: stagShell, closeLoop: true, labelOffset: 22, partName: 'つやつやはね' },
  { pts: stagThorax, closeLoop: false, labelOffset: 18, partName: 'むね' },
  { pts: stagHead, closeLoop: false, labelOffset: 17, partName: 'あたま' },
  { pts: stagJawL, closeLoop: true, labelOffset: 18, partName: 'ひだりのハサミ' },
  { pts: stagJawR, closeLoop: true, labelOffset: 18, partName: 'みぎのハサミ' },
  { pts: stagSplit, closeLoop: false, labelOffset: 16, partName: 'はねのせん' },
  { pts: stagLegL1, closeLoop: false, labelOffset: 17, partName: 'ひだりまえあし' },
  { pts: stagLegR1, closeLoop: false, labelOffset: 17, partName: 'みぎまえあし' },
  { pts: stagLegL2, closeLoop: false, labelOffset: 17, partName: 'ひだりなかあし' },
  { pts: stagLegR2, closeLoop: false, labelOffset: 17, partName: 'みぎなかあし' },
  { pts: stagLegL3, closeLoop: false, labelOffset: 17, partName: 'ひだりうしろあし' },
  { pts: stagLegR3, closeLoop: false, labelOffset: 17, partName: 'みぎうしろあし' },
]);

export const SEA_BUG_PUZZLES_EXTRA: PuzzleDef[] = [
  {
    id: 'jellyfish',
    title: 'ゆらゆらクラゲ',
    subtitle: 'うみの なかを ふわふわ およぐ クラゲ',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(jellyfishDots.length),
    inkColor: '#7a52c9',
    accentColor: '#ff9ec8',
    spineColor: '#7a52c9',
    closeLoop: true,
    dots: jellyfishDots,
    svgContent: `
      <defs>
        <radialGradient id="jellyGrad" cx="42%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#ffd4ec"/>
          <stop offset="100%" stop-color="#b88cf5"/>
        </radialGradient>
      </defs>
      ${bgCircle('#dff4ff', 0.78)}
      <circle cx="132" cy="184" r="12" fill="#ffffff" stroke="#5cbbe3" stroke-width="3.5"/>
      <circle cx="474" cy="168" r="10" fill="#ffffff" stroke="#5cbbe3" stroke-width="3"/>
      <path d="${smoothPath(jellyTent1, false)}" fill="none" stroke="#c99cf5" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(jellyTent2, false)}" fill="none" stroke="#ff9ec8" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(jellyTent3, false)}" fill="none" stroke="#c99cf5" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(jellyDome, true)}" fill="url(#jellyGrad)" stroke="#5c369e" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="244" cy="188" rx="22" ry="12" transform="rotate(-24 244 188)" fill="#ffffff" opacity="0.6"/>
      ${cuteEye(262, 240, 9.5)}
      ${cuteEye(338, 240, 9.5)}
      ${blush(238, 266, 12, 7)}
      ${blush(362, 266, 12, 7)}
      <path d="M 284 268 Q 300 282 316 268" fill="none" stroke="#5c369e" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'snail',
    title: 'のんびりカタツムリ',
    subtitle: 'あめの ひも げんきに おさんぽ カタツムリ',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(snailDots.length),
    inkColor: '#3e8c54',
    accentColor: '#f5b852',
    spineColor: '#3e8c54',
    closeLoop: true,
    dots: snailDots,
    svgContent: `
      ${bgCircle('#e6f7e6', 0.78)}
      <ellipse cx="300" cy="456" rx="200" ry="26" fill="#8ce07c" opacity="0.62"/>
      <path d="${polyPath(snailAnt1, false)}" stroke="#6e9e4c" stroke-width="8" stroke-linecap="round"/>
      <path d="${polyPath(snailAnt2, false)}" stroke="#6e9e4c" stroke-width="8" stroke-linecap="round"/>
      <circle cx="468" cy="252" r="14" fill="#ffffff" stroke="#366e2c" stroke-width="4"/>
      <circle cx="508" cy="274" r="14" fill="#ffffff" stroke="#366e2c" stroke-width="4"/>
      <circle cx="468" cy="252" r="6" fill="#261d30"/>
      <circle cx="508" cy="274" r="6" fill="#261d30"/>
      <path d="${smoothPath(snailBody, true)}" fill="#c4eb8c" stroke="#366e2c" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(snailShell, true)}" fill="#f2a65a" stroke="#854414" stroke-width="5.5"/>
      <path d="M 276 286 m -54 0 a 54 54 0 1 1 108 0 a 36 36 0 1 1 -72 0 a 18 18 0 1 1 36 0" fill="none" stroke="#854414" stroke-width="6" stroke-linecap="round"/>
      ${blush(442, 386, 12, 7)}
      <path d="M 442 404 Q 460 416 474 402" fill="none" stroke="#366e2c" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'bee',
    title: 'ぶんぶんミツバチ',
    subtitle: 'おはなの みつを あつめる 働きもの',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(beeDots.length),
    inkColor: '#c98412',
    accentColor: '#ffe04d',
    spineColor: '#c98412',
    closeLoop: true,
    dots: beeDots,
    svgContent: `
      ${bgCircle('#fff7dc', 0.78)}
      <path d="${smoothPath(beeFlower, true)}" fill="#ff9ec2" stroke="#9e335c" stroke-width="4.5"/>
      <circle cx="144" cy="464" r="14" fill="#ffe052"/>
      <path d="${smoothPath(beeAntL, false)}" fill="none" stroke="#362b24" stroke-width="6" stroke-linecap="round"/>
      <path d="${smoothPath(beeAntR, false)}" fill="none" stroke="#362b24" stroke-width="6" stroke-linecap="round"/>
      <circle cx="148" cy="236" r="8" fill="#362b24"/>
      <circle cx="184" cy="212" r="8" fill="#362b24"/>
      <path d="${smoothPath(beeWingL, true)}" fill="#d9f4ff" stroke="#5c9ec9" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(beeWingR, true)}" fill="#d9f4ff" stroke="#5c9ec9" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(beeSting, true)}" fill="#362b24" stroke="#1e1714" stroke-width="4" stroke-linejoin="round"/>
      <path d="${smoothPath(beeBody, true)}" fill="#ffe04d" stroke="#59400e" stroke-width="5.5"/>
      <path d="${smoothPath(beeStripe1, false)}" fill="none" stroke="#362b24" stroke-width="24" stroke-linecap="round"/>
      <path d="${smoothPath(beeStripe2, false)}" fill="none" stroke="#362b24" stroke-width="24" stroke-linecap="round"/>
      ${cuteEye(226, 326, 9.5)}
      ${blush(236, 356, 12, 7)}
      <path d="M 198 358 Q 214 372 232 360" fill="none" stroke="#59400e" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'seahorse',
    title: 'くるんとタツノオトシゴ',
    subtitle: 'さんごの うみで ゆらゆら タツノオトシゴ',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(seahorseDots.length),
    inkColor: '#e36b38',
    accentColor: '#ffba52',
    spineColor: '#e36b38',
    closeLoop: true,
    dots: seahorseDots,
    svgContent: `
      <defs>
        <linearGradient id="seahorseGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffc46b"/>
          <stop offset="100%" stop-color="#f27a44"/>
        </linearGradient>
      </defs>
      ${bgCircle('#d9f4ff', 0.8)}
      <path d="${smoothPath(shWeedL, false)}" fill="none" stroke="#48b878" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(shWeedR, false)}" fill="none" stroke="#48b878" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(shCoral, false)}" fill="none" stroke="#ff8599" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(shBubble1, true)}" fill="#ffffff" stroke="#5cbbe3" stroke-width="4"/>
      <path d="${smoothPath(shBubble2, true)}" fill="#ffffff" stroke="#5cbbe3" stroke-width="3.5"/>
      <path d="${smoothPath(shCrown, true)}" fill="#ffd852" stroke="#9e5214" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(shFin, true)}" fill="#ffe078" stroke="#9e5214" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(shBody, true)}" fill="url(#seahorseGrad)" stroke="#9e4219" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(shBelly, false)}" fill="none" stroke="#fff2cc" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      ${cuteEye(242, 198, 9.5)}
      ${blush(254, 222, 11, 6)}
    `,
  },
  {
    id: 'stag_beetle',
    title: 'かっこいいクワガタ',
    subtitle: 'おおきな ハサミが じまんの もりの ヒーロー',
    category: 'sea_bugs',
    difficulty: difficultyFromCount(stagBeetleDots.length),
    inkColor: '#363247',
    accentColor: '#75b858',
    spineColor: '#363247',
    closeLoop: true,
    dots: stagBeetleDots,
    svgContent: `
      <defs>
        <linearGradient id="stagGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#595270"/>
          <stop offset="100%" stop-color="#282436"/>
        </linearGradient>
      </defs>
      ${bgCircle('#e6f5dc', 0.76)}
      <path d="${polyPath(stagLegL1, false)}" fill="none" stroke="#242030" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(stagLegR1, false)}" fill="none" stroke="#242030" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(stagLegL2, false)}" fill="none" stroke="#242030" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(stagLegR2, false)}" fill="none" stroke="#242030" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(stagLegL3, false)}" fill="none" stroke="#242030" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(stagLegR3, false)}" fill="none" stroke="#242030" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(stagJawL, true)}" fill="#3e3852" stroke="#181521" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(stagJawR, true)}" fill="#3e3852" stroke="#181521" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(stagHead, true)}" fill="#4a4361" stroke="#181521" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(stagThorax, true)}" fill="#423c57" stroke="#181521" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(stagShell, true)}" fill="url(#stagGrad)" stroke="#181521" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(stagSplit, false)}" stroke="#181521" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="256" cy="366" rx="16" ry="44" fill="#ffffff" opacity="0.22"/>
      <circle cx="264" cy="202" r="7" fill="#ffffff"/>
      <circle cx="336" cy="202" r="7" fill="#ffffff"/>
      <circle cx="264" cy="202" r="3.5" fill="#181521"/>
      <circle cx="336" cy="202" r="3.5" fill="#181521"/>
    `,
  },
];
