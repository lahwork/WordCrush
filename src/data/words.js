// src/data/words.js – Therapeutic word list for apraxia therapy
import englishDictionary from 'an-array-of-english-words';

export const NAMES = [
  'MALEESHA', 'KAVINDU', 'SHILA', 'SANDUN', 'THAKSHILA', 'ROHITHA', 'GRATION', 'JAYAWEERA',
  'MOTHER', 'FATHER', 'BROTHER', 'SISTER', 'UNCLE', 'AUNT'
];

export const DAYS = [
  'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'
];

export const NUMBERS = [
  'ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN',
  'ELEVEN', 'TWELVE', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'HUNDRED'
];

export const COUNTRIES = [
  'AUSTRALIA', 'CANADA', 'CHINA', 'ENGLAND', 'FRANCE', 'INDIA', 'ITALY', 'JAPAN',
  'MALAYSIA', 'SINGAPORE', 'SRILANKA', 'THAILAND', 'AMERICA'
];

export const ACTION_WORDS = [
  'YES', 'NO', 'HI', 'HELLO', 'GOOD', 'MORNING', 'NIGHT', 'EVENING', 'HELP', 'READ', 'RUN', 'CLIMB',
  'WALK', 'TALK', 'JUMP', 'PLAY', 'SWIM', 'DRAW', 'EAT', 'DRINK', 'SLEEP', 'WAKE', 'SIT', 'STAND',
  'COME', 'STOP', 'WAIT', 'LOOK', 'FIND', 'SHOW', 'TELL', 'GIVE', 'TAKE', 'LOVE', 'WANT', 'NEED', 'OPEN', 'CLOSE',
  'SMILE', 'LAUGH', 'CRY', 'SING', 'DANCE', 'COOK', 'WASH', 'CLEAN', 'DRIVE', 'RIDE', 'PUSH', 'PULL'
];

export const COMMON_NOUNS = [
  'WATER', 'FOOD', 'MILK', 'TEA', 'COFFEE', 'RICE', 'BREAD', 'APPLE', 'BANANA', 'CAKE', 'FISH', 'MEAT',
  'BALL', 'BOOK', 'DOOR', 'HOME', 'HOUSE', 'CHAIR', 'TABLE', 'BED', 'LAMP', 'DESK', 'BATH', 'SHOE',
  'SOCK', 'COAT', 'BELT', 'RING', 'CARD', 'CAR', 'BUS', 'VAN', 'TRAIN', 'PLANE', 'BOAT', 'BICYCLE',
  'SUN', 'MOON', 'STAR', 'SKY', 'RAIN', 'WIND', 'FIRE', 'SNOW', 'TREE', 'LEAF', 'FLOWER', 'GRASS',
  'DOG', 'CAT', 'BIRD', 'HORSE', 'COW', 'SHEEP', 'MONKEY', 'TIGER', 'LION', 'ELEPHANT',
  'HAND', 'FOOT', 'HEAD', 'EYE', 'EAR', 'NOSE', 'MOUTH', 'FACE', 'HAIR', 'ARM', 'LEG', 'BACK'
];

export const THERAPEUTIC_WORDS = new Set([
  ...NAMES, ...DAYS, ...NUMBERS, ...COUNTRIES, ...ACTION_WORDS, ...COMMON_NOUNS
]);

const dictArr = Array.isArray(englishDictionary) ? englishDictionary : (englishDictionary.default || []);
export const FULL_DICTIONARY = new Set(dictArr.map(w => String(w).toUpperCase()));

export function isTherapeuticWord(word) {
  return word && word.length >= 2 && THERAPEUTIC_WORDS.has(word.toUpperCase());
}

export function isValidWord(word) {
  if (!word || word.length < 2) return false;
  const w = word.toUpperCase();
  return THERAPEUTIC_WORDS.has(w) || FULL_DICTIONARY.has(w);
}

export function findAllWords(grid, rows, cols, minLen = 2) {
  const found = [], seen = new Set();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      for (let len = minLen; len <= cols - c; len++) {
        let word = '';
        for (let i = 0; i < len; i++) { const t = grid[r][c+i]; if (!t) break; word += t.letter; }
        if (word.length === len && isTherapeuticWord(word)) {
          const key = `H${r},${c},${len}`;
          if (!seen.has(key)) { seen.add(key); found.push({ word, cells: Array.from({length:len},(_,i)=>({r,c:c+i})), direction:'H' }); }
        }
      }
    }
  }
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      for (let len = minLen; len <= rows - r; len++) {
        let word = '';
        for (let i = 0; i < len; i++) { const t = grid[r+i]&&grid[r+i][c]; if (!t) break; word += t.letter; }
        if (word.length === len && isTherapeuticWord(word)) {
          const key = `V${r},${c},${len}`;
          if (!seen.has(key)) { seen.add(key); found.push({ word, cells: Array.from({length:len},(_,i)=>({r:r+i,c})), direction:'V' }); }
        }
      }
    }
  }
  return found;
}

const LETTER_WEIGHTS = {
  // Adjusted for the new curated words
  A:22, E:20, I:12, O:14, U:8,
  S:12, T:12, R:12, N:12, L:10, C:8, D:8, M:8, H:8, P:6, B:6, G:6,
  F:4, Y:4, V:3, W:4, K:4, X:1, J:2, Q:1, Z:1
};
const LETTER_POOL = Object.entries(LETTER_WEIGHTS).flatMap(([l,w]) => Array(w).fill(l));
export const getRandomLetter = () => LETTER_POOL[Math.floor(Math.random() * LETTER_POOL.length)];

export function getSeedWords(minLen = 3, maxLen = 8) {
  const pool = Array.from(THERAPEUTIC_WORDS).filter(w => w.length >= minLen && w.length <= maxLen);
  return pool.sort(() => Math.random() - 0.5);
}

