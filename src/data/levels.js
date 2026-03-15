// src/data/levels.js
export const ALL_LEVELS = [
  // World 1 – Candy Cane Lane
  { id:1,  world:1, name:'Sweet Start',    targetWords:5,  minWordLength:3, maxWordLength:4, gridRows:8, gridCols:8, specialTiles:[], bonusMultiplier:1,   description:'Swipe 3-letter candy words!',          candy:'Lolipop Candy.png',      stars:0 },
  { id:2,  world:1, name:'Daily Needs',    gameType:'fill_letters', description:'Fill in the blanks!', candy:'Star Candy.png', sentences:[{text:'I AM H_PPY', missingLetter:'A', options:['A','E','I','O'], fullText:'I am happy'}, {text:'I WANT TO GET DRESSE_', missingLetter:'D', options:['D','T','S','P'], fullText:'I want to get dressed'}], stars:0 },
  { id:3,  world:1, name:'Jellybean Jump', targetWords:7,  minWordLength:3, maxWordLength:5, gridRows:8, gridCols:8, specialTiles:['BOMB'], bonusMultiplier:1.2, description:'Bombs clear whole rows!',         candy:'Jellybeans Candy.png',   stars:0 },
  { id:4,  world:1, name:'Sentence Star',  gameType:'fill_letters', description:'Complete the sentences!', candy:'Gift Candy.png', sentences:[{text:'HOW _RE YOU', missingLetter:'A', options:['A','E','I','O'], fullText:'How are you'}], stars:0 },
  { id:5,  world:1, name:'Caramel Castle', targetWords:10, minWordLength:3, maxWordLength:6, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW'], bonusMultiplier:1.5, description:'Wild tiles change any letter! BOSS LEVEL!', candy:'Star Candy.png', stars:0, isBoss:true },

  // World 2 – Chocolate Mountain
  { id:6,  world:2, name:'Polite Phrases', gameType:'fill_letters', description:'Fill the missing letters!', candy:'Star Candy.png', sentences:[{text:'TH_NK YOU', missingLetter:'A', options:['A','E','I','O'], fullText:'Thank you'}, {text:'S_ME TO YOU', missingLetter:'A', options:['A','E','O','U'], fullText:'Same to you'}, {text:'NICE TO ME_T YOU', missingLetter:'E', options:['A','E','I','O'], fullText:'Nice to meet you'}], stars:0 },
  { id:7,  world:2, name:'Fudge Falls',    targetWords:12, minWordLength:3, maxWordLength:6, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW','SENTENCE'], bonusMultiplier:2, description:'Star blast clears matching letters!', candy:'Multicolor Candy.png', stars:0 },
  { id:8,  world:2, name:'Requests',       gameType:'fill_letters', description:'Asking for things.', candy:'Orange Candy.png', sentences:[{text:'CAN I HAVE TH_T', missingLetter:'A', options:['A','E','I','U'], fullText:'Can I have that'}, {text:'CAN I SEE THA_', missingLetter:'T', options:['P','S','T','R'], fullText:'Can I see that'}], stars:0 },
  { id:9,  world:2, name:'Brownie Bliss',  targetWords:12, minWordLength:3, maxWordLength:6, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW','SENTENCE'], bonusMultiplier:2.2, description:'6-letter words!', candy:'Blue Candy.png', stars:0 },
  { id:10, world:2, name:'Cocoa Boss',     gameType:'fill_letters', description:'BOSS LEVEL! Fill the blanks!', candy:'Candy Bomb.png', sentences:[{text:'PLEASE H_LP THEME', missingLetter:'E', options:['A','E','I','U'], fullText:'Please help theme'}, {text:'WHAT I_ THAT', missingLetter:'S', options:['M','N','P','S'], fullText:'What is that'}], stars:0, isBoss:true },

  // World 3 – Rainbow Ridge
  { id:11, world:3, name:'Rainbow Road',   targetWords:12, minWordLength:4, maxWordLength:7, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW','SENTENCE','FREEZE'], bonusMultiplier:4, description:'4-letter words only now!', candy:'Multicolor Candy.png', stars:0 },
  { id:12, world:3, name:'Morning Routine',gameType:'fill_letters', description:'Waking up!', candy:'Orange Candy.png', sentences:[{text:'G_OD MORNING', missingLetter:'O', options:['A','E','I','O'], fullText:'Good Morning'}, {text:'HOW ARE YO_', missingLetter:'U', options:['A','E','O','U'], fullText:'How are you'}], stars:0 },
  { id:13, world:3, name:'Truffle Treat',  targetWords:15, minWordLength:3, maxWordLength:7, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW','SENTENCE','FREEZE'], bonusMultiplier:2.8, description:'Freeze tile adds 5 extra moves!', candy:'Gift Candy.png', stars:0 },
  { id:14, world:3, name:'More Needs',     gameType:'fill_letters', description:'Everyday needs!', candy:'Gift Candy.png', sentences:[{text:'I AM H_NGRY', missingLetter:'U', options:['A','I','O','U'], fullText:'I am hungry'}, {text:'I WANT TO _AT OUT', missingLetter:'E', options:['A','E','I','O'], fullText:'I want to eat out'}], stars:0 },
  { id:15, world:3, name:'Sparkle Summit', targetWords:15, minWordLength:4, maxWordLength:8, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW','SENTENCE','FREEZE'], bonusMultiplier:5, description:'The ultimate candy challenge! BOSS LEVEL!', candy:'Star Candy.png', stars:0, isBoss:true },

  // World 4 - Gummy Garden
  { id:16, world:4, name:'Family Names',   gameType:'fill_letters', description:'Fill in the names!', candy:'Gummybear Candy.png', sentences:[{text:'MA_EESHA', missingLetter:'L', options:['L','M','R','S'], fullText:'MALEESHA'}, {text:'K_VINDU', missingLetter:'A', options:['A','E','I','O'], fullText:'KAVINDU'}, {text:'SH_LA', missingLetter:'I', options:['A','E','I','U'], fullText:'SHILA'}], stars:0 },
  { id:17, world:4, name:'Gummy Galaxy',   targetWords:15, minWordLength:4, maxWordLength:8, gridRows:8, gridCols:8, specialTiles:['BOMB','RAINBOW','SENTENCE','FREEZE'], bonusMultiplier:5.5, description:'Find the names!', candy:'Gummybear Candy.png', stars:0 },
  { id:18, world:4, name:'Feelings',       gameType:'fill_letters', description:'Express yourself!', candy:'Donut Candy.png', sentences:[{text:'I AM T_RED', missingLetter:'I', options:['A','E','I','O'], fullText:'I am tired'}, {text:'I FEEL G_OD', missingLetter:'O', options:['A','E','O','U'], fullText:'I feel good'}], stars:0 },
  { id:19, world:4, name:'Jelly Jungle',   targetWords:16, minWordLength:4, maxWordLength:8, gridRows:8, gridCols:9, specialTiles:['BOMB','RAINBOW','SENTENCE','FREEZE'], bonusMultiplier:6, description:'Bigger board!', candy:'Orange Candy 2.png', stars:0 },
  { id:20, world:4, name:'Gummy King',     targetWords:18, minWordLength:4, maxWordLength:8, gridRows:9, gridCols:9, specialTiles:['BOMB','RAINBOW','SENTENCE','FREEZE'], bonusMultiplier:8, description:'Defeat the Gummy King! BOSS LEVEL!', candy:'Star Candy.png', stars:0, isBoss:true },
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
  { id:4, name:'Gummy Garden',       bg:'/backgrounds/candy_lane_bg.png',   gradient:'linear-gradient(135deg,#34d399,#059669)'  },
];
