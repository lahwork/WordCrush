// WordCrush Level System
window.WordCrushLevels = {
  levels: [
    // World 1 - Candy Cane Lane (simple 2-3 letter words)
    {
      id: 1, world: 1, name: "Sweet Start", stars: 0, maxStars: 3,
      theme: "lollipop", candyAsset: "assets/Other/Lolipop Candy.png",
      targetScore: 400, moves: 25, minWordLength: 4, maxWordLength: 4,
      gridRows: 6, gridCols: 6,
      specialTiles: [], bonusMultiplier: 1,
      description: "Swipe 4-letter words!",
      bgColor: "#ff6b9d", accent: "#ff4757"
    },
    {
      id: 2, world: 1, name: "Lollipop Loop", stars: 0, maxStars: 3,
      theme: "lollipop", candyAsset: "assets/Other/Gummybear Candy.png",
      targetScore: 600, moves: 22, minWordLength: 4, maxWordLength: 4,
      gridRows: 6, gridCols: 6, specialTiles: [], bonusMultiplier: 1.1,
      description: "Good job! Keep going!",
      bgColor: "#a55eea", accent: "#8854d0"
    },
    {
      id: 3, world: 1, name: "Jellybean Jump", stars: 0, maxStars: 3,
      theme: "jellybean", candyAsset: "assets/Other/Jellybeans Candy.png",
      targetScore: 900, moves: 20, minWordLength: 4, maxWordLength: 5,
      gridRows: 7, gridCols: 6, specialTiles: [], bonusMultiplier: 1.2,
      description: "Try 5-letter words for big scores!",
      bgColor: "#20bf6b", accent: "#26de81"
    },
    {
      id: 4, world: 1, name: "Gummy Galaxy", stars: 0, maxStars: 3,
      theme: "gummy", candyAsset: "assets/Other/Gummybear Candy.png",
      targetScore: 1200, moves: 20, minWordLength: 4, maxWordLength: 5,
      gridRows: 7, gridCols: 7, specialTiles: ["BOMB"], bonusMultiplier: 1.4,
      description: "Candy bombs clear whole rows!",
      bgColor: "#fd9644", accent: "#fa8231"
    },
    {
      id: 5, world: 1, name: "Caramel Castle", stars: 0, maxStars: 3,
      theme: "caramel", candyAsset: "assets/Other/Star Candy.png",
      targetScore: 1600, moves: 18, minWordLength: 4, maxWordLength: 5,
      gridRows: 7, gridCols: 7, specialTiles: ["BOMB", "RAINBOW"],
      bonusMultiplier: 1.6,
      description: "Rainbow wild tiles appear!",
      bgColor: "#f7b731", accent: "#f6a91c"
    },

    // World 2 - Chocolate Mountain
    {
      id: 6, world: 2, name: "Cocoa Creek", stars: 0, maxStars: 3,
      theme: "chocolate", emoji: "🍫",
      targetScore: 2500, moves: 20, minWordLength: 3, maxWordLength: 5,
      gridRows: 8, gridCols: 7, specialTiles: ["BOMB", "RAINBOW"],
      bonusMultiplier: 2,
      description: "Chocolate letters melt for bonus!",
      bgColor: "#6d4c41", accent: "#4e342e"
    },
    {
      id: 7, world: 2, name: "Fudge Falls", stars: 0, maxStars: 3,
      theme: "fudge", emoji: "🌊",
      targetScore: 3000, moves: 18, minWordLength: 3, maxWordLength: 5,
      gridRows: 8, gridCols: 8, specialTiles: ["BOMB", "RAINBOW", "SENTENCE"],
      bonusMultiplier: 2.2,
      description: "Words cascade like waterfalls!",
      bgColor: "#78350f", accent: "#92400e"
    },
    {
      id: 8, world: 2, name: "Brownie Bliss", stars: 0, maxStars: 3,
      theme: "brownie", emoji: "✨",
      targetScore: 4000, moves: 16, minWordLength: 3, maxWordLength: 6,
      gridRows: 9, gridCols: 8, specialTiles: ["BOMB", "RAINBOW", "SENTENCE"],
      bonusMultiplier: 2.5,
      description: "6-letter words! Amazing!",
      bgColor: "#44403c", accent: "#57534e"
    },
    {
      id: 9, world: 2, name: "Truffle Treat", stars: 0, maxStars: 3,
      theme: "truffle", emoji: "💎",
      targetScore: 5000, moves: 15, minWordLength: 3, maxWordLength: 6,
      gridRows: 9, gridCols: 8, specialTiles: ["BOMB", "RAINBOW","SENTENCE","FREEZE"],
      bonusMultiplier: 3,
      description: "Freeze bomb stops the clock!",
      bgColor: "#1c1917", accent: "#292524"
    },
    {
      id: 10, world: 2, name: "Choco Boss", stars: 0, maxStars: 3,
      theme: "boss", emoji: "👑",
      targetScore: 7000, moves: 14, minWordLength: 4, maxWordLength: 7,
      gridRows: 9, gridCols: 9, specialTiles: ["BOMB","RAINBOW","SENTENCE","FREEZE"],
      bonusMultiplier: 3.5,
      description: "BOSS LEVEL - 7-letter words!",
      bgColor: "#7c2d12", accent: "#9a3412"
    },

    // World 3 - Rainbow Ridge
    {
      id: 11, world: 3, name: "Rainbow Road", stars: 0, maxStars: 3,
      theme: "rainbow", emoji: "🌈",
      targetScore: 8000, moves: 20, minWordLength: 4, maxWordLength: 7,
      gridRows: 9, gridCols: 9, specialTiles: ["BOMB","RAINBOW","SENTENCE","FREEZE"],
      bonusMultiplier: 4,
      description: "All letters in full color!",
      bgColor: "#db2777", accent: "#be185d"
    },
    {
      id: 12, world: 3, name: "Sparkle Summit", stars: 0, maxStars: 3,
      theme: "sparkle", emoji: "💫",
      targetScore: 10000, moves: 18, minWordLength: 4, maxWordLength: 8,
      gridRows: 10, gridCols: 9, specialTiles: ["BOMB","RAINBOW","SENTENCE","FREEZE"],
      bonusMultiplier: 5,
      description: "8-letter power words!",
      bgColor: "#7c3aed", accent: "#6d28d9"
    }
  ],

  getLevel(id) {
    return this.levels.find(l => l.id === id);
  },

  getTotalWorlds() {
    return [...new Set(this.levels.map(l => l.world))].length;
  },

  getWorldLevels(worldId) {
    return this.levels.filter(l => l.world === worldId);
  },

  loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem('wordcrush_progress') || '{}');
      this.levels.forEach(level => {
        if (saved[level.id] !== undefined) {
          level.stars = saved[level.id];
        }
      });
      return saved;
    } catch (e) { return {}; }
  },

  saveProgress(levelId, stars) {
    try {
      const saved = JSON.parse(localStorage.getItem('wordcrush_progress') || '{}');
      if ((saved[levelId] || 0) < stars) {
        saved[levelId] = stars;
        localStorage.setItem('wordcrush_progress', JSON.stringify(saved));
        const level = this.getLevel(levelId);
        if (level) level.stars = stars;
      }
    } catch (e) {}
  },

  isLevelUnlocked(id) {
    if (id === 1) return true;
    const prev = this.getLevel(id - 1);
    return prev && prev.stars > 0;
  },

  getHighScore(levelId) {
    try {
      const scores = JSON.parse(localStorage.getItem('wordcrush_scores') || '{}');
      return scores[levelId] || 0;
    } catch (e) { return 0; }
  },

  saveHighScore(levelId, score) {
    try {
      const scores = JSON.parse(localStorage.getItem('wordcrush_scores') || '{}');
      if (score > (scores[levelId] || 0)) {
        scores[levelId] = score;
        localStorage.setItem('wordcrush_scores', JSON.stringify(scores));
      }
    } catch (e) {}
  },

  getStarThresholds(level) {
    return {
      1: Math.floor(level.targetScore * 0.5),
      2: level.targetScore,
      3: Math.floor(level.targetScore * 1.8)
    };
  },

  calcStars(level, score) {
    const t = this.getStarThresholds(level);
    if (score >= t[3]) return 3;
    if (score >= t[2]) return 2;
    if (score >= t[1]) return 1;
    return 0;
  }
};
