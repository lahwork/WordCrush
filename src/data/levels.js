// src/data/levels.js
export const ALL_LEVELS = [
  // World 1 – Candy Cane Lane  (min 3-letter words)
  { id:1,  world:1, name:'Sweet Start',    targetWords:5,  minWordLength:3, maxWordLength:4, gridRows:8, gridCols:8, specialTiles:[], bonusMultiplier:1,   description:'Swipe 3-letter candy words!',          candy:'Lolipop Candy.png',      stars:0 },
  { id:2,  world:1, name:'Gummy Garden',   targetWords:6,  minWordLength:3, maxWordLength:5, gridRows:8, gridCols:8, specialTiles:[], bonusMultiplier:1.1, description:'Keep the words coming!',               candy:'Gummybear Candy.png',    stars:0 },
  { id:3,  world:1, name:'Jellybean Jump', targetWords:7,  minWordLength:3, maxWordLength:5, gridRows:8, gridCols:8, specialTiles:['BOMB'], bonusMultiplier:1.2, description:'Bombs clear whole rows!',         candy:'Jellybeans Candy.png',   stars:0 },
  { id:4,  world:1, name:'Donut Dream',    targetWords:8,  minWordLength:3, maxWordLength:5, gridRows:8, gridCols:8, specialTiles:['BOMB'], bonusMultiplier:1.3, description:'Bigger grid, bigger scores!',    candy:'Donut Candy.png',        stars:0 },
  { id:5,  world:1, name:'Caramel Castle', targetWords:10, minWordLength:3, maxWordLength:6, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW'], bonusMultiplier:1.5, description:'Wild tiles change any letter!', candy:'Star Candy.png', stars:0 },

  // World 2 – Chocolate Mountain  (min 3-letter, some 5+)
  { id:6,  world:2, name:'Cocoa Creek',    targetWords:10, minWordLength:3, maxWordLength:6, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW'], bonusMultiplier:1.8, description:'Find 5-letter words for bonus!', candy:'Orange Candy.png', stars:0 },
  { id:7,  world:2, name:'Fudge Falls',    targetWords:12, minWordLength:3, maxWordLength:6, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW','SENTENCE'], bonusMultiplier:2, description:'Star blast clears matching letters!', candy:'Multicolor Candy.png', stars:0 },
  { id:8,  world:2, name:'Brownie Bliss',  targetWords:12, minWordLength:3, maxWordLength:6, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW','SENTENCE'], bonusMultiplier:2.2, description:'6-letter words!', candy:'Blue Candy.png', stars:0 },
  { id:9,  world:2, name:'Truffle Treat',  targetWords:15, minWordLength:3, maxWordLength:7, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW','SENTENCE','FREEZE'], bonusMultiplier:2.8, description:'Freeze tile adds 5 extra moves!', candy:'Gift Candy.png', stars:0 },
  { id:10, world:2, name:'Choco Boss',     targetWords:15, minWordLength:3, maxWordLength:7, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW','SENTENCE','FREEZE'], bonusMultiplier:3.2, description:'BOSS LEVEL! 7-letter words!', candy:'Candy Bomb.png', stars:0, isBoss:true },

  // World 3 – Rainbow Ridge  (4 letter minimum)
  { id:11, world:3, name:'Rainbow Road',   targetWords:12, minWordLength:4, maxWordLength:7, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW','SENTENCE','FREEZE'], bonusMultiplier:4, description:'4-letter words only now!', candy:'Multicolor Candy.png', stars:0 },
  { id:12, world:3, name:'Sparkle Summit', targetWords:15, minWordLength:4, maxWordLength:8, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW','SENTENCE','FREEZE'], bonusMultiplier:5, description:'The ultimate candy challenge!', candy:'Star Candy.png', stars:0, isBoss:true },
];

const SAVE_KEY   = 'wc_progress_v2';
const SCORE_KEY  = 'wc_scores_v2';
const ENERGY_KEY = 'wc_energy_v2';

export function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return ALL_LEVELS.map(lv => ({ ...lv, stars: saved[lv.id] ?? 0 }));
  } catch { return ALL_LEVELS.map(lv => ({...lv})); }
}

export function saveProgress(levelId, stars) {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    if ((saved[levelId] || 0) < stars) {
      saved[levelId] = stars;
      localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
    }
  } catch {}
}

export function getHighScore(levelId) {
  try { return JSON.parse(localStorage.getItem(SCORE_KEY) || '{}')[levelId] || 0; } catch { return 0; }
}
export function saveHighScore(levelId, score) {
  try {
    const s = JSON.parse(localStorage.getItem(SCORE_KEY) || '{}');
    if (score > (s[levelId] || 0)) { s[levelId]=score; localStorage.setItem(SCORE_KEY, JSON.stringify(s)); }
  } catch {}
}

export function getEnergy() {
  try { return Math.max(0, Math.min(10, parseInt(localStorage.getItem(ENERGY_KEY)||'5'))); } catch { return 5; }
}
export function saveEnergy(e) {
  try { localStorage.setItem(ENERGY_KEY, e); } catch {}
}

export function isLevelUnlocked(id, levels) {
  if (id === 1) return true;
  const prev = levels.find(l => l.id === id - 1);
  return prev && prev.stars > 0;
}

export function calcStars(level, wordsFound) {
  if (wordsFound >= level.targetWords) return 3;
  if (wordsFound >= Math.ceil(level.targetWords * 0.6)) return 2;
  if (wordsFound >= Math.ceil(level.targetWords * 0.3)) return 1;
  return 0;
}

export function getStarThresholds(level) {
  return {
    1: Math.ceil(level.targetWords * 0.3),
    2: Math.ceil(level.targetWords * 0.6),
    3: level.targetWords,
  };
}

export const WORLDS = [
  { id:1, name:'Candy Cane Lane',    bg:'/backgrounds/candy_lane_bg.png',   gradient:'linear-gradient(135deg,#ff3fa3,#ff8c1a)' },
  { id:2, name:'Chocolate Mountain', bg:'/backgrounds/chocolate_bg.png',    gradient:'linear-gradient(135deg,#92400e,#d97706)' },
  { id:3, name:'Rainbow Ridge',      bg:'/backgrounds/rainbow_bg.png',      gradient:'linear-gradient(135deg,#7c3aed,#db2777)'  },
];
