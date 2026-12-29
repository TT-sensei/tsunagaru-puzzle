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
// 11. げんきなコイヌ (Playful Puppy — Easy, 2 strokes, ~22 dots)
// ============================================================================
const dogOutline: Pt[] = [
  [248, 152],
  [300, 140],
  [352, 152],
  [404, 174],
  [432, 232],
  [410, 294],
  [374, 292],
  [382, 366],
  [414, 434],
  [362, 468],
  [238, 468],
  [186, 434],
  [218, 366],
  [226, 292],
  [190, 294],
  [168, 232],
  [196, 174],
];
const dogTail: Pt[] = [
  [404, 412],
  [462, 384],
  [486, 336],
];

const dogDots = combineStrokes([
  { pts: dogOutline, closeLoop: true, labelOffset: 22, partName: 'コイヌのかおとからだ' },
  { pts: dogTail, closeLoop: false, labelOffset: 19, partName: 'ふりふりしっぽ' },
]);

// ============================================================================
// 12. けろけろカエル (Cheerful Frog — Easy, 2 strokes, ~21 dots)
// ============================================================================
const frogOutline: Pt[] = [
  [218, 184],
  [244, 148],
  [276, 178],
  [324, 178],
  [356, 148],
  [382, 184],
  [426, 246],
  [430, 322],
  [456, 384],
  [406, 422],
  [342, 408],
  [258, 408],
  [194, 422],
  [144, 384],
  [170, 322],
  [174, 246],
];
const frogPad: Pt[] = [
  [104, 426],
  [208, 466],
  [340, 474],
  [458, 452],
  [498, 418],
];

const frogDots = combineStrokes([
  { pts: frogOutline, closeLoop: true, labelOffset: 22, partName: 'カエルのからだ' },
  { pts: frogPad, closeLoop: false, labelOffset: 20, partName: 'はすのはっぱ' },
]);

// ============================================================================
// 13. しっぽのキツネ (Fluffy Fox — Medium, 7 strokes, ~39 dots)
// ============================================================================
const foxHead: Pt[] = [
  [222, 184],
  [196, 110],
  [266, 152],
  [334, 152],
  [404, 110],
  [378, 184],
  [408, 244],
  [344, 294],
  [300, 312],
  [256, 294],
  [192, 244],
];
const foxBody: Pt[] = [
  [248, 304],
  [216, 386],
  [226, 464],
  [374, 464],
  [384, 386],
  [352, 304],
];
const foxTail: Pt[] = [
  [382, 434],
  [456, 432],
  [508, 368],
  [496, 296],
  [436, 316],
  [404, 376],
];
const foxChest: Pt[] = [
  [268, 316],
  [256, 382],
  [300, 416],
  [344, 382],
  [332, 316],
];
const foxEarL: Pt[] = [
  [218, 174],
  [210, 134],
  [248, 160],
];
const foxEarR: Pt[] = [
  [382, 174],
  [390, 134],
  [352, 160],
];
const foxLeaf: Pt[] = [
  [126, 424],
  [158, 396],
  [188, 424],
  [158, 452],
];

const foxDots = combineStrokes([
  { pts: foxHead, closeLoop: true, labelOffset: 22, partName: 'かおとおみみ' },
  { pts: foxBody, closeLoop: false, labelOffset: 20, partName: 'からだとあんよ' },
  { pts: foxTail, closeLoop: true, labelOffset: 20, partName: 'ふわふわしっぽ' },
  { pts: foxChest, closeLoop: false, labelOffset: 17, partName: 'むねのけ' },
  { pts: foxEarL, closeLoop: false, labelOffset: 16, partName: 'ひだりみみのうちがわ' },
  { pts: foxEarR, closeLoop: false, labelOffset: 16, partName: 'みぎみみのうちがわ' },
  { pts: foxLeaf, closeLoop: true, labelOffset: 18, partName: 'あきのはっぱ' },
]);

// ============================================================================
// 14. ねむたげコアラ (Sleepy Koala — Hard, 9 strokes, ~48 dots)
// ============================================================================
const koalaHead: Pt[] = circlePts(300, 224, 92, 84, 10, -90);
const koalaEarL: Pt[] = arcPts(196, 202, 54, 54, 72, 312, 6);
const koalaEarR: Pt[] = arcPts(404, 202, 54, 54, -132, 108, 6);
const koalaBody: Pt[] = [
  [234, 300],
  [208, 378],
  [226, 444],
  [300, 456],
  [374, 444],
  [392, 378],
  [366, 300],
];
const koalaNose: Pt[] = circlePts(300, 238, 22, 30, 6, -90);
const koalaArmL: Pt[] = [
  [216, 336],
  [164, 358],
  [180, 396],
  [238, 384],
];
const koalaArmR: Pt[] = [
  [384, 336],
  [436, 358],
  [420, 396],
  [362, 384],
];
const koalaBranch: Pt[] = [
  [84, 466],
  [220, 456],
  [380, 456],
  [516, 440],
];
const koalaLeaf: Pt[] = [
  [468, 412],
  [504, 368],
  [526, 404],
  [496, 434],
];

const koalaDots = combineStrokes([
  { pts: koalaHead, closeLoop: true, labelOffset: 22, partName: 'まるいかお' },
  { pts: koalaEarL, closeLoop: false, labelOffset: 20, partName: 'ひだりのふわふわみみ' },
  { pts: koalaEarR, closeLoop: false, labelOffset: 20, partName: 'みぎのふわふわみみ' },
  { pts: koalaBody, closeLoop: false, labelOffset: 20, partName: 'からだ' },
  { pts: koalaNose, closeLoop: true, labelOffset: 16, partName: 'おおきなおはな' },
  { pts: koalaArmL, closeLoop: false, labelOffset: 17, partName: 'ひだりのおてて' },
  { pts: koalaArmR, closeLoop: false, labelOffset: 17, partName: 'みぎのおてて' },
  { pts: koalaBranch, closeLoop: false, labelOffset: 19, partName: 'ユーカリのえだ' },
  { pts: koalaLeaf, closeLoop: true, labelOffset: 17, partName: 'ユーカリのはっぱ' },
]);

// ============================================================================
// 15. どんぐりリスさん (Acorn Squirrel — Hard, 9 strokes, ~50 dots)
// ============================================================================
const sqHead: Pt[] = [
  [212, 166],
  [258, 156],
  [300, 192],
  [304, 248],
  [266, 286],
  [202, 286],
  [164, 244],
  [174, 190],
];
const sqEarL: Pt[] = [
  [192, 174],
  [184, 118],
  [226, 152],
];
const sqEarR: Pt[] = [
  [246, 156],
  [266, 112],
  [288, 164],
];
const sqBody: Pt[] = [
  [204, 288],
  [182, 368],
  [206, 456],
  [318, 456],
  [340, 384],
  [312, 304],
  [272, 286],
];
const sqTail: Pt[] = [
  [334, 412],
  [416, 424],
  [492, 366],
  [512, 268],
  [474, 176],
  [394, 166],
  [346, 224],
  [364, 294],
  [424, 294],
  [414, 356],
  [348, 364],
];
const sqBelly: Pt[] = quadPts([214, 314], [192, 384], [244, 444], 4);
const sqAcornBody: Pt[] = [
  [124, 336],
  [164, 336],
  [166, 378],
  [144, 404],
  [122, 378],
];
const sqAcornCap: Pt[] = [
  [114, 332],
  [144, 306],
  [174, 332],
];
const sqStripe: Pt[] = [
  [288, 326],
  [314, 372],
  [304, 420],
];

const squirrelDots = combineStrokes([
  { pts: sqHead, closeLoop: true, labelOffset: 22, partName: 'かお' },
  { pts: sqEarL, closeLoop: false, labelOffset: 18, partName: 'ひだりのおみみ' },
  { pts: sqEarR, closeLoop: false, labelOffset: 18, partName: 'みぎのおみみ' },
  { pts: sqBody, closeLoop: false, labelOffset: 20, partName: 'からだとあんよ' },
  { pts: sqTail, closeLoop: false, labelOffset: 20, partName: 'くるんと大きなしっぽ' },
  { pts: sqBelly, closeLoop: false, labelOffset: 17, partName: 'おなか' },
  { pts: sqAcornBody, closeLoop: true, labelOffset: 17, partName: 'どんぐりのみ' },
  { pts: sqAcornCap, closeLoop: true, labelOffset: 16, partName: 'どんぐりのぼうし' },
  { pts: sqStripe, closeLoop: false, labelOffset: 16, partName: 'せなかのしましま' },
]);

export const ANIMAL_PUZZLES_EXTRA: PuzzleDef[] = [
  {
    id: 'dog',
    title: 'げんきなコイヌ',
    subtitle: 'しっぽを ふりふり あそぼうよ',
    category: 'animals',
    difficulty: difficultyFromCount(dogDots.length),
    inkColor: '#b56e2c',
    accentColor: '#f5a94c',
    spineColor: '#b56e2c',
    closeLoop: true,
    dots: dogDots,
    svgContent: `
      <defs>
        <linearGradient id="dogGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7d098"/>
          <stop offset="100%" stop-color="#e3a862"/>
        </linearGradient>
      </defs>
      ${bgCircle('#fff4df', 0.76)}
      ${decoStar(124, 152, 11, '#ffd454')}
      ${decoStar(476, 156, 10, '#ff9ec2')}
      <path d="${smoothPath(dogTail, false)}" fill="none" stroke="#a66328" stroke-width="18" stroke-linecap="round"/>
      <path d="${smoothPath(dogOutline, true)}" fill="url(#dogGrad)" stroke="#6e3e14" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="192" cy="236" rx="28" ry="54" transform="rotate(14 192 236)" fill="#b87135" stroke="#6e3e14" stroke-width="4.5"/>
      <ellipse cx="408" cy="236" rx="28" ry="54" transform="rotate(-14 408 236)" fill="#b87135" stroke="#6e3e14" stroke-width="4.5"/>
      <ellipse cx="300" cy="396" rx="54" ry="56" fill="#fff5e0"/>
      <ellipse cx="300" cy="264" rx="44" ry="30" fill="#fff5e0"/>
      ${cuteEye(262, 218, 10)}
      ${cuteEye(338, 218, 10)}
      ${blush(238, 246, 12, 7)}
      ${blush(362, 246, 12, 7)}
      <ellipse cx="300" cy="248" rx="14" ry="10" fill="#472914"/>
      <path d="M 282 266 Q 291 278 300 264 Q 309 278 318 266" fill="none" stroke="#6e3e14" stroke-width="4" stroke-linecap="round"/>
      <path d="M 232 308 Q 300 332 368 308" fill="none" stroke="#e84a5f" stroke-width="14" stroke-linecap="round"/>
      <circle cx="300" cy="326" r="12" fill="#ffd44d" stroke="#8a560b" stroke-width="3.5"/>
      <ellipse cx="252" cy="462" rx="26" ry="15" fill="#fff5e0" stroke="#6e3e14" stroke-width="4"/>
      <ellipse cx="348" cy="462" rx="26" ry="15" fill="#fff5e0" stroke="#6e3e14" stroke-width="4"/>
    `,
  },
  {
    id: 'frog',
    title: 'けろけろカエル',
    subtitle: 'はすの はっぱで けろけろ うたうよ',
    category: 'animals',
    difficulty: difficultyFromCount(frogDots.length),
    inkColor: '#2d8a4e',
    accentColor: '#8ce06c',
    spineColor: '#2d8a4e',
    closeLoop: true,
    dots: frogDots,
    svgContent: `
      <defs>
        <radialGradient id="frogGrad" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#9be876"/>
          <stop offset="100%" stop-color="#4cb85c"/>
        </radialGradient>
      </defs>
      ${bgCircle('#dff7ff', 0.78)}
      <path d="M 104 426 Q 300 492 498 418 Q 396 382 316 408 L 300 434 L 284 408 Q 204 382 104 426 Z" fill="#4ca85a" stroke="#246334" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(frogOutline, true)}" fill="url(#frogGrad)" stroke="#1f5c2e" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="300" cy="342" rx="84" ry="52" fill="#e8fad2"/>
      <circle cx="244" cy="186" r="30" fill="#ffffff" stroke="#1f5c2e" stroke-width="4.5"/>
      <circle cx="356" cy="186" r="30" fill="#ffffff" stroke="#1f5c2e" stroke-width="4.5"/>
      ${cuteEye(244, 186, 12)}
      ${cuteEye(356, 186, 12)}
      ${blush(216, 256, 16, 9)}
      ${blush(384, 256, 16, 9)}
      <path d="M 244 260 Q 300 296 356 260" fill="none" stroke="#1f5c2e" stroke-width="5" stroke-linecap="round"/>
      <circle cx="136" cy="196" r="9" fill="#75d4ff"/>
      <circle cx="464" cy="178" r="11" fill="#75d4ff"/>
    `,
  },
  {
    id: 'fox',
    title: 'しっぽのキツネ',
    subtitle: 'ふわふわ しっぽの もりの キツネさん',
    category: 'animals',
    difficulty: difficultyFromCount(foxDots.length),
    inkColor: '#c95620',
    accentColor: '#ff9642',
    spineColor: '#c95620',
    closeLoop: true,
    dots: foxDots,
    svgContent: `
      <defs>
        <linearGradient id="foxGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ff9947"/>
          <stop offset="100%" stop-color="#d95820"/>
        </linearGradient>
      </defs>
      ${bgCircle('#fff0db', 0.74)}
      <path d="${smoothPath(foxLeaf, true)}" fill="#e86f38" stroke="#853314" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(foxTail, true)}" fill="url(#foxGrad)" stroke="#7a2f10" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 454 308 Q 498 294 508 342 Q 484 358 456 340 Z" fill="#fffaf0"/>
      <path d="${smoothPath(foxBody, true)}" fill="url(#foxGrad)" stroke="#7a2f10" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(foxChest, true)}" fill="#fffaf0" stroke="#c9956b" stroke-width="3.5"/>
      <path d="${smoothPath(foxHead, true)}" fill="url(#foxGrad)" stroke="#7a2f10" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(foxEarL, true)}" fill="#fff0d6" stroke="#7a2f10" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="${polyPath(foxEarR, true)}" fill="#fff0d6" stroke="#7a2f10" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M 198 248 Q 252 246 300 308 Q 248 300 198 248 Z" fill="#fffaf0"/>
      <path d="M 402 248 Q 348 246 300 308 Q 352 300 402 248 Z" fill="#fffaf0"/>
      ${cuteEye(258, 224, 9.5)}
      ${cuteEye(342, 224, 9.5)}
      ${blush(236, 254, 12, 6.5)}
      ${blush(364, 254, 12, 6.5)}
      <circle cx="300" cy="296" r="10" fill="#2e2124"/>
      <ellipse cx="256" cy="462" rx="24" ry="14" fill="#47302a" stroke="#261815" stroke-width="4"/>
      <ellipse cx="344" cy="462" rx="24" ry="14" fill="#47302a" stroke="#261815" stroke-width="4"/>
    `,
  },
  {
    id: 'koala',
    title: 'ねむたげコアラ',
    subtitle: 'ユーカリの きに ぎゅっと しがみつくよ',
    category: 'animals',
    difficulty: difficultyFromCount(koalaDots.length),
    inkColor: '#5c6a7d',
    accentColor: '#6cb86c',
    spineColor: '#5c6a7d',
    closeLoop: true,
    dots: koalaDots,
    svgContent: `
      <defs>
        <radialGradient id="koalaGrad" cx="45%" cy="38%" r="65%">
          <stop offset="0%" stop-color="#c2ccd9"/>
          <stop offset="100%" stop-color="#8b99ab"/>
        </radialGradient>
      </defs>
      ${bgCircle('#e6f7e6', 0.76)}
      <path d="${smoothPath(koalaBranch, false)}" fill="none" stroke="#855834" stroke-width="22" stroke-linecap="round"/>
      <path d="${smoothPath(koalaLeaf, true)}" fill="#64ba64" stroke="#2d6e34" stroke-width="4.5" stroke-linejoin="round"/>
      <ellipse cx="122" cy="436" rx="22" ry="12" transform="rotate(-24 122 436)" fill="#64ba64" stroke="#2d6e34" stroke-width="4"/>
      <circle cx="196" cy="202" r="54" fill="#9aa8ba" stroke="#455061" stroke-width="5"/>
      <circle cx="404" cy="202" r="54" fill="#9aa8ba" stroke="#455061" stroke-width="5"/>
      <circle cx="196" cy="202" r="32" fill="#f7e6ea"/>
      <circle cx="404" cy="202" r="32" fill="#f7e6ea"/>
      <path d="${smoothPath(koalaBody, true)}" fill="url(#koalaGrad)" stroke="#455061" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="300" cy="384" rx="50" ry="52" fill="#f5f7fa"/>
      <path d="${smoothPath(koalaArmL, true)}" fill="#9aa8ba" stroke="#455061" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(koalaArmR, true)}" fill="#9aa8ba" stroke="#455061" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(koalaHead, true)}" fill="url(#koalaGrad)" stroke="#455061" stroke-width="5.5"/>
      <path d="${smoothPath(koalaNose, true)}" fill="#3d434f" stroke="#22262e" stroke-width="4"/>
      ${cuteEye(252, 224, 9.5)}
      ${cuteEye(348, 224, 9.5)}
      ${blush(236, 254, 12, 7)}
      ${blush(364, 254, 12, 7)}
      <path d="M 288 278 Q 300 288 312 278" fill="none" stroke="#3d434f" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'squirrel',
    title: 'どんぐりリスさん',
    subtitle: 'ほっぺ いっぱい どんぐり もってるよ',
    category: 'animals',
    difficulty: difficultyFromCount(squirrelDots.length),
    inkColor: '#a6541e',
    accentColor: '#f5b041',
    spineColor: '#a6541e',
    closeLoop: true,
    dots: squirrelDots,
    svgContent: `
      <defs>
        <linearGradient id="sqGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e3924b"/>
          <stop offset="100%" stop-color="#b55f24"/>
        </linearGradient>
      </defs>
      ${bgCircle('#fff3db', 0.76)}
      ${decoStar(118, 152, 11, '#ffd454')}
      <path d="${smoothPath(sqTail, true)}" fill="#d47835" stroke="#6e3610" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sqEarL, true)}" fill="#c96e2c" stroke="#6e3610" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sqEarR, true)}" fill="#c96e2c" stroke="#6e3610" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sqBody, true)}" fill="url(#sqGrad)" stroke="#6e3610" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sqBelly, false)} L 260 444 L 244 316 Z" fill="#fff2d6"/>
      <path d="${smoothPath(sqStripe, false)}" fill="none" stroke="#6e3610" stroke-width="10" stroke-linecap="round"/>
      <path d="${smoothPath(sqHead, true)}" fill="url(#sqGrad)" stroke="#6e3610" stroke-width="5.5" stroke-linejoin="round"/>
      ${cuteEye(212, 220, 9.5)}
      ${blush(232, 246, 13, 8)}
      <circle cx="170" cy="236" r="8" fill="#4a240c"/>
      <path d="${smoothPath(sqAcornBody, true)}" fill="#c97d38" stroke="#6e3e14" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sqAcornCap, true)}" fill="#7d481e" stroke="#47260d" stroke-width="4.5" stroke-linejoin="round"/>
      <ellipse cx="182" cy="356" rx="18" ry="12" fill="#e3924b" stroke="#6e3610" stroke-width="4"/>
    `,
  },
];
