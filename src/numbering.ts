import type { ModePreference, NumberingMode } from './types';

const HIRAGANA = [
  'あ', 'い', 'う', 'え', 'お',
  'か', 'き', 'く', 'け', 'こ',
  'さ', 'し', 'す', 'せ', 'そ',
  'た', 'ち', 'つ', 'て', 'と',
  'な', 'に', 'ぬ', 'ね', 'の',
  'は', 'ひ', 'ふ', 'へ', 'ほ',
  'ま', 'み', 'む', 'め', 'も',
  'や', 'ゆ', 'よ',
  'ら', 'り', 'る', 'れ', 'ろ',
  'わ', 'を', 'ん',
];

const ALL_MODES: NumberingMode[] = ['numbers', 'abc', 'hiragana'];

export function getDotLabel(index: number, mode: NumberingMode): string {
  if (mode === 'numbers') {
    return String(index + 1);
  }
  if (mode === 'abc') {
    const cycle = Math.floor(index / 26);
    const letter = String.fromCharCode(65 + (index % 26));
    return cycle === 0 ? letter : `${letter}${cycle + 1}`;
  }
  const cycle = Math.floor(index / HIRAGANA.length);
  const kana = HIRAGANA[index % HIRAGANA.length];
  return cycle === 0 ? kana : `${kana}${cycle + 1}`;
}

export function getModeShortLabel(mode: ModePreference): string {
  switch (mode) {
    case 'numbers':
      return '123';
    case 'abc':
      return 'ABC';
    case 'hiragana':
      return 'あいう';
    case 'random':
      return 'ランダム';
  }
}

export function getModeFullLabel(mode: NumberingMode): string {
  switch (mode) {
    case 'numbers':
      return '数字';
    case 'abc':
      return 'ABC';
    case 'hiragana':
      return 'あいう';
  }
}

export function getModeRangeText(mode: NumberingMode, totalDots: number): string {
  const first = getDotLabel(0, mode);
  const last = getDotLabel(Math.max(0, totalDots - 1), mode);
  return `${getModeFullLabel(mode)}（${first}〜${last}）`;
}

export function pickRandomMode(exclude?: NumberingMode): NumberingMode {
  const candidates = exclude ? ALL_MODES.filter((m) => m !== exclude) : ALL_MODES;
  return candidates[Math.floor(Math.random() * candidates.length)];
}
