// WordCrush – Game Engine (v3 – uses real letter + candy assets)
(function () {
  'use strict';

  // ── Letter image map ─────────────────────────────────────────────
  // Each letter uses its own transparent PNG from assets/Letters/
  const LETTER_IMG = {};
  const LETTER_COLORS = {
    A:'#e53935', B:'#ef6c00', C:'#7b1fa2', D:'#0288d1', E:'#f57f17',
    F:'#388e3c', G:'#c62828', H:'#ec407a', I:'#2e7d32', J:'#e64a19',
    K:'#d32f2f', L:'#1565c0', M:'#4e342e', N:'#558b2f', O:'#b71c1c',
    P:'#e91e63', Q:'#ad1457', R:'#bf360c', S:'#0288d1', T:'#37474f',
    U:'#2e7d32', V:'#e65100', W:'#c62828', X:'#b71c1c', Y:'#f9a825',
    Z:'#0097a7'
  };

  // Pre-load all letter images
  function preloadLetters(cb) {
    let loaded = 0;
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    letters.forEach(l => {
      const img = new Image();
      img.onload  = () => { loaded++; if (loaded === letters.length) cb(); };
      img.onerror = () => { loaded++; if (loaded === letters.length) cb(); };
      img.src = `assets/Letters/Letter ${l}.png`;
      LETTER_IMG[l] = img;
    });
  }

  // ── Special tile images ──────────────────────────────────────────
  const SPECIAL_IMG = {};
  function preloadSpecials(cb) {
    const map = {
      bomb:    'assets/Other/Candy Bomb.png',
      rainbow: 'assets/Other/Multicolor Candy.png',
      sentence:'assets/Other/Star Candy.png',
      freeze:  'assets/Other/Blue Candy.png',
    };
    let loaded = 0;
    const keys = Object.keys(map);
    keys.forEach(k => {
      const img = new Image();
      img.onload  = () => { loaded++; if (loaded === keys.length) cb(); };
      img.onerror = () => { loaded++; if (loaded === keys.length) cb(); };
      img.src = map[k];
      SPECIAL_IMG[k] = img;
    });
  }

  // ── Special types ────────────────────────────────────────────────
  const SP = { NORMAL:'normal', BOMB:'bomb', RAINBOW:'rainbow', SENTENCE:'sentence', FREEZE:'freeze' };

  // ── Tile bg themes (one per letter group – keeps grid colorful) ──
  // Light pastel halos behind the letter image
  const TILE_BG = [
    '#ff6b9d20','#ff9a3c20','#ffec5c20','#6de67a20','#5bc4fa20',
    '#c084fc20','#fb718520','#34d39920','#f59e0b20','#4ade8020',
    '#60a5fa20','#e879f920','#f87171 20','#38bdf820','#a78bfa20',
  ];
  const TILE_GLOW = [
    '#ff6b9d','#ff9a3c','#ffec5c','#6de67a','#5bc4fa',
    '#c084fc','#fb7185','#34d399','#f59e0b','#4ade80',
    '#60a5fa','#e879f9','#f87171','#38bdf8','#a78bfa',
  ];

  // ── State ────────────────────────────────────────────────────────
  let canvas, ctx, animId;
  let S = {};
  let particles = [], floats = [], hintWords = [], hintTimer = 0;
  let lastTs = 0, cellSize = 72;
  let assetsReady = false;

  const WW = () => window.WordCrushWords;
  const LV = () => window.WordCrushLevels;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

  // ── Tile factory ─────────────────────────────────────────────────
  function mkTile(letter, special = SP.NORMAL) {
    const idx = letter.charCodeAt(0) - 65;
    return {
      letter, special,
      color: LETTER_COLORS[letter] || '#888',
      bgColor: TILE_BG[idx % TILE_BG.length],
      glowColor: TILE_GLOW[idx % TILE_GLOW.length],
      y: 0,
      scale: 1,
      shakeT: 0,
      glowT: 0,
      hintT: 0,
      selected: false,
    };
  }

  // ── Board generation ─────────────────────────────────────────────
  function genBoard() {
    const {rows, cols} = S;
    const minLen = S.level.minWordLength || 4;
    const maxLen = S.level.maxWordLength || 5;

    let grid = null, bestW = 0;
    for (let a = 0; a < 80; a++) {
      const g = Array.from({length:rows}, () =>
        Array.from({length:cols}, () => mkTile(WW().getRandomLetter()))
      );
      // Seed 3-5 therapeutic words guaranteed
      seedWords(g, rows, cols, minLen, maxLen);
      const wc = WW().findAllWords(g, rows, cols, minLen).length;
      if (wc > bestW) { grid = g; bestW = wc; }
      if (wc >= 3) break;
    }

    // Set fall-in start positions (tiles drop from above)
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        grid[r][c].y = -(rows - r) * cellSize - Math.random() * cellSize * 2;

    S.grid = grid;
  }

  function seedWords(g, rows, cols, minLen, maxLen) {
    // Get therapeutic seed words of appropriate length
    const pool = [];
    for (let l = minLen; l <= Math.min(maxLen, cols); l++) {
      const words = WW().getSeedWord ? null : null; // use pool below
      const levelWords = WW().THERAPY_WORDS_4 || [];
      levelWords.forEach(w => { if (w.length >= minLen && w.length <= maxLen) pool.push(w); });
    }
    // Also add 5-letter words if allowed
    if (maxLen >= 5 && WW().THERAPY_WORDS_5) {
      WW().THERAPY_WORDS_5.forEach(w => { if (w.length >= minLen && w.length <= maxLen) pool.push(w); });
    }

    const shuffled = pool.sort(() => Math.random() - 0.5);
    let placed = 0;

    for (const word of shuffled) {
      if (placed >= 4) break;
      const dir = Math.random() > 0.5 ? 'H' : 'V';
      if (dir === 'H' && word.length <= cols) {
        const r = Math.floor(Math.random() * rows);
        const c = Math.floor(Math.random() * (cols - word.length + 1));
        for (let i = 0; i < word.length; i++) {
          g[r][c+i].letter = word[i];
          const idx = word[i].charCodeAt(0)-65;
          g[r][c+i].color = LETTER_COLORS[word[i]] || '#888';
          g[r][c+i].bgColor = TILE_BG[idx % TILE_BG.length];
          g[r][c+i].glowColor = TILE_GLOW[idx % TILE_GLOW.length];
        }
        placed++;
      } else if (dir === 'V' && word.length <= rows) {
        const r = Math.floor(Math.random() * (rows - word.length + 1));
        const c = Math.floor(Math.random() * cols);
        for (let i = 0; i < word.length; i++) {
          g[r+i][c].letter = word[i];
          const idx = word[i].charCodeAt(0)-65;
          g[r+i][c].color = LETTER_COLORS[word[i]] || '#888';
          g[r+i][c].bgColor = TILE_BG[idx % TILE_BG.length];
          g[r+i][c].glowColor = TILE_GLOW[idx % TILE_GLOW.length];
        }
        placed++;
      }
    }
  }

  function refill() {
    const {rows, cols, grid} = S;
    const minLen = S.level.minWordLength || 4;

    for (let c = 0; c < cols; c++) {
      let emptyR = rows - 1;
      for (let r = rows-1; r >= 0; r--) {
        if (grid[r][c] && !grid[r][c].removing) {
          if (emptyR !== r) {
            grid[emptyR][c] = grid[r][c];
            grid[r][c] = null;
          }
          emptyR--;
        } else {
          grid[r][c] = null;
        }
      }
      for (let r = emptyR; r >= 0; r--) {
        const t = mkTile(WW().getRandomLetter());
        t.y = (r - emptyR - 1) * cellSize - cellSize;
        grid[r][c] = t;
      }
    }
    ensureWords(minLen);
  }

  function ensureWords(minLen = 4) {
    const words = WW().findAllWords(S.grid, S.rows, S.cols, minLen);
    if (words.length < 2) {
      seedWords(S.grid, S.rows, S.cols, minLen, S.level.maxWordLength || 5);
      triggerHint(false); // auto-show hint briefly
    }
  }

  // ── Input ────────────────────────────────────────────────────────
  function setupInput() {
    const ea = (e, fn, opts) => canvas.addEventListener(e, fn, opts);
    ea('mousedown',  e => startDrag(ptMouse(e)));
    ea('mousemove',  e => moveDrag(ptMouse(e)));
    ea('mouseup',    ()  => endDrag());
    ea('mouseleave', ()  => cancelDrag());
    ea('touchstart', e => { e.preventDefault(); startDrag(ptTouch(e)); }, {passive:false});
    ea('touchmove',  e => { e.preventDefault(); moveDrag(ptTouch(e));  }, {passive:false});
    ea('touchend',   e => { e.preventDefault(); endDrag(); },             {passive:false});
  }

  function ptMouse(e) {
    const r = canvas.getBoundingClientRect();
    return {x: e.clientX-r.left, y: e.clientY-r.top};
  }
  function ptTouch(e) {
    const r = canvas.getBoundingClientRect();
    return {x: e.touches[0].clientX-r.left, y: e.touches[0].clientY-r.top};
  }
  function cellAt(pt) {
    const c = Math.floor(pt.x / cellSize);
    const r = Math.floor(pt.y / cellSize);
    if (c<0||c>=S.cols||r<0||r>=S.rows) return null;
    return {r, c};
  }

  function startDrag(pt) {
    if (S.gameOver || S.animating) return;
    const cell = cellAt(pt);
    if (!cell || !S.grid[cell.r][cell.c]) return;
    S.dragging = true;
    S.path = [cell];
    S.pathDir = null;
    S.grid[cell.r][cell.c].selected = true;
    S.grid[cell.r][cell.c].scale = 1.2;
    updateWordBar();
    snd('tap');
  }

  function moveDrag(pt) {
    if (!S.dragging) return;
    const cell = cellAt(pt);
    if (!cell || !S.grid[cell.r] || !S.grid[cell.r][cell.c]) return;
    const last = S.path[S.path.length-1];
    const prev = S.path.length > 1 ? S.path[S.path.length-2] : null;

    // Backtrack
    if (prev && prev.r===cell.r && prev.c===cell.c) {
      const rem = S.path.pop();
      const t = S.grid[rem.r] && S.grid[rem.r][rem.c];
      if (t) { t.selected=false; t.scale=1; }
      updateWordBar(); return;
    }
    if (S.path.some(p => p.r===cell.r && p.c===cell.c)) return;

    const dr = cell.r - last.r, dc = cell.c - last.c;
    if (Math.abs(dr) + Math.abs(dc) !== 1) return;

    if (!S.pathDir) {
      S.pathDir = dr === 0 ? 'H' : 'V';
    } else {
      if (S.pathDir==='H' && dr!==0) return;
      if (S.pathDir==='V' && dc!==0) return;
    }

    S.path.push(cell);
    S.grid[cell.r][cell.c].selected = true;
    S.grid[cell.r][cell.c].scale = 1.2;
    updateWordBar();
    snd('tap');
  }

  function endDrag()    { if (!S.dragging) return; S.dragging=false; submitWord(); }
  function cancelDrag() { if (!S.dragging) return; S.dragging=false; clearPath(); updateWordBar(); }

  function clearPath() {
    S.path.forEach(p => {
      const t = S.grid[p.r] && S.grid[p.r][p.c];
      if (t) { t.selected=false; t.scale=1; t.glowT=0; }
    });
    S.path = []; S.pathDir = null;
  }

  // ── Word bar ─────────────────────────────────────────────────────
  function updateWordBar() {
    const bar    = document.getElementById('wordTilesDisplay');
    const status = document.getElementById('wordStatus');
    if (!bar || !status) return;

    const letters = S.path.map(p => S.grid[p.r]&&S.grid[p.r][p.c] ? S.grid[p.r][p.c].letter : '');
    const word    = letters.join('');
    const valid   = word.length >= 2 && WW().isValidWord(word);

    bar.innerHTML = '';
    letters.forEach((l, i) => {
      if (!l) return;
      const tile = S.grid[S.path[i].r][S.path[i].c];
      const el   = document.createElement('div');
      el.className = 'word-tile-mini' + (valid ? ' valid' : '');

      // Use actual letter image
      if (LETTER_IMG[l] && LETTER_IMG[l].complete) {
        const img = document.createElement('img');
        img.src = LETTER_IMG[l].src;
        img.style.cssText = 'width:80%;height:80%;object-fit:contain;';
        el.appendChild(img);
      } else {
        el.textContent = l;
        el.style.color = '#fff';
        el.style.fontFamily = "'Fredoka One',sans-serif";
      }

      el.style.background = `radial-gradient(circle, ${tile.glowColor}44, ${tile.color}33)`;
      el.style.borderColor = valid ? '#7fff00' : `${tile.glowColor}66`;
      bar.appendChild(el);
    });

    if (!word) {
      status.textContent = 'Swipe letters in a straight line';
      status.className   = 'word-status empty';
    } else if (valid) {
      const pts = calcScore(word);
      status.innerHTML   = `✓  ${word}  +${pts} pts`;
      status.className   = 'word-status valid';
      S.path.forEach(p => { const t=S.grid[p.r]&&S.grid[p.r][p.c]; if(t) t.glowT=1.5; });
    } else {
      status.textContent = word.length >= 2 ? `"${word}" – not a word` : 'Keep going…';
      status.className   = 'word-status invalid';
    }
  }

  // ── Submit word ──────────────────────────────────────────────────
  function submitWord() {
    const letters = S.path.map(p => S.grid[p.r]&&S.grid[p.r][p.c] ? S.grid[p.r][p.c].letter : '');
    const word    = letters.join('');

    if (!WW().isValidWord(word)) {
      S.path.forEach(p => { const t=S.grid[p.r]&&S.grid[p.r][p.c]; if(t) { t.shakeT=1; t.scale=1; } });
      clearPath(); updateWordBar(); snd('bad');
      S.failedAttempts++;
      if (S.failedAttempts >= 8 && !S.hintSuggested) {
        S.hintSuggested = true; suggestHint();
      }
      return;
    }

    // Valid!
    S.failedAttempts = 0; S.hintSuggested = false;
    S.moves--; S.combo++; S.wordsFound++;
    const pts   = calcScore(word);
    const combo = Math.min(S.combo, 5);
    const total = Math.floor(pts * combo * S.level.bonusMultiplier);
    S.score += total;

    const mc = S.path[Math.floor(S.path.length / 2)];
    addFloat(word, mc.c*cellSize+cellSize/2, mc.r*cellSize+cellSize/2,
      combo>1 ? '#ffd700' : '#ffffff', 24+Math.min(word.length*2,14));
    addFloat(`+${total}${combo>1?' ×'+combo+'!':''}`,
      mc.c*cellSize+cellSize/2, mc.r*cellSize+cellSize/2+26,
      combo>2 ? '#ff8c00' : '#ffe060', 16);

    // Detect specials
    let hasBomb=false, hasSentence=false, hasFreeze=false;
    S.path.forEach(({r,c}) => {
      const t = S.grid[r][c]; if(!t) return;
      if (t.special===SP.BOMB)     hasBomb=true;
      if (t.special===SP.SENTENCE) hasSentence=true;
      if (t.special===SP.FREEZE)   hasFreeze=true;
    });

    const pathCopy = S.path.slice();
    S.path.forEach(({r,c}) => burstTile(r, c));
    clearPath(); updateWordBar();
    snd('word', word.length);
    updateHUD();

    S.animating = true;
    setTimeout(() => {
      if (hasBomb)     doBomb(pathCopy);
      if (hasSentence) doSentence(word);
      if (hasFreeze)   doFreeze();
      if (word.length >= 5) maybeSpawnSpecial();
      refill();
      S.animating = false;
      setTimeout(() => { S.combo = 0; checkEnd(); }, 700);
    }, 380);
  }

  function calcScore(w) { return w.length * w.length * 10; }

  function burstTile(r, c) {
    const t = S.grid[r] && S.grid[r][c]; if (!t) return;
    const cx = c*cellSize+cellSize/2, cy = r*cellSize+cellSize/2;
    // Colorful candy burst
    for (let i=0; i<16; i++) {
      const a = i/16*Math.PI*2, sp = 2.5+Math.random()*5;
      particles.push({
        x:cx, y:cy, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-1,
        col: t.glowColor || '#ff6b9d',
        r: 3+Math.random()*7, life:1, dec:0.022+Math.random()*0.018, grav:0.1
      });
    }
    // Sparkle whites
    for (let i=0; i<5; i++) particles.push({
      x:cx+(Math.random()-.5)*cellSize*.8, y:cy+(Math.random()-.5)*cellSize*.8,
      vx:(Math.random()-.5)*2, vy:-2-Math.random()*3,
      col:'#fff', r:2+Math.random()*3, life:1, dec:0.04, grav:0.03
    });
    S.grid[r][c] = null;
  }

  function doBomb(cells) {
    cells.forEach(({r,c}) => {
      for (let cc=0;cc<S.cols;cc++) { if(S.grid[r][cc]) burstTile(r,cc); }
      for (let rr=0;rr<S.rows;rr++) { if(S.grid[rr]&&S.grid[rr][c]) burstTile(rr,c); }
    });
    addFloat('BOMB!', canvas.width/2, canvas.height/2, '#ff4500', 38);
    snd('bomb');
  }
  function doSentence(word) {
    const ls = new Set(word.split(''));
    for (let r=0; r<S.rows; r++) for (let c=0; c<S.cols; c++)
      if (S.grid[r][c] && ls.has(S.grid[r][c].letter)) burstTile(r,c);
    addFloat('STAR BLAST!', canvas.width/2, canvas.height/2-40, '#ffd700', 34);
    snd('sentence');
  }
  function doFreeze() {
    S.moves = Math.min(S.moves+5, S.level.moves+5);
    addFloat('+5 MOVES!', canvas.width/2, canvas.height/3, '#00bfff', 30);
    updateHUD(); snd('freeze');
  }
  function maybeSpawnSpecial() {
    const specs = S.level.specialTiles || [];
    if (!specs.length) return;
    const type = specs[Math.floor(Math.random()*specs.length)];
    setTimeout(() => {
      for (let tries=0; tries<20; tries++) {
        const r=Math.floor(Math.random()*S.rows), c=Math.floor(Math.random()*S.cols);
        if (S.grid[r]&&S.grid[r][c]&&S.grid[r][c].special===SP.NORMAL) {
          S.grid[r][c].special = SP[type]||SP.NORMAL;
          S.grid[r][c].glowT   = 2.5;
          addFloat('Special tile!', c*cellSize+cellSize/2, r*cellSize+cellSize/2, '#ffd700', 18);
          break;
        }
      }
    }, 700);
  }

  // ── Hint ─────────────────────────────────────────────────────────
  function triggerHint(spendEnergy = true) {
    if (spendEnergy) {
      if (S.energy <= 0) {
        addFloat('No energy! Complete a level to earn more', canvas.width/2, canvas.height/2, '#ff6b9d', 18);
        return;
      }
      S.energy--;
      try { localStorage.setItem('wc_energy', S.energy); } catch(e){}
      updateHUD();
    }
    const minLen = S.level.minWordLength || 4;
    const words  = WW().findAllWords(S.grid, S.rows, S.cols, minLen);
    if (!words.length) {
      addFloat('No words – reshuffling!', canvas.width/2, 40, '#ffd740', 18);
      seedWords(S.grid, S.rows, S.cols, minLen, S.level.maxWordLength||5);
      return;
    }
    hintWords = words.slice(0, Math.min(4, words.length));
    hintTimer = 3.5;
    hintWords.forEach(hw =>
      hw.cells.forEach(({r,c}) => { if(S.grid[r]&&S.grid[r][c]) S.grid[r][c].hintT=3.5; })
    );
    snd('hint');
  }

  function suggestHint() {
    const toast = document.getElementById('hintToast');
    if (!toast) return;
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(-4px)';
    clearTimeout(S._tt);
    S._tt = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(8px)';
    }, 4500);
  }

  // ── End game ─────────────────────────────────────────────────────
  function checkEnd() {
    if (S.gameOver) return;
    if (S.moves <= 0) {
      S.gameOver = true;
      const stars = LV().calcStars(S.level, S.score);
      S.won = stars > 0;
      LV().saveProgress(S.level.id, stars);
      LV().saveHighScore(S.level.id, S.score);
      if (S.won) {
        S.energy = Math.min(S.energy+2, 10);
        try { localStorage.setItem('wc_energy', S.energy); } catch(e){}
      }
      setTimeout(() => {
        const handler = window.WordCrushApp || window.WordCrushMain;
        if (handler) {
          if (handler.showGameEnd) handler.showGameEnd(stars, S.score, S.level);
          else if (handler.onGameEnd) handler.onGameEnd(stars, S.score, S.level);
        }
        if (window.WordCrushApp) window.WordCrushApp.updateEnergyUI(S.energy);
      }, 800);
    }
  }

  // ── HUD ──────────────────────────────────────────────────────────
  function updateHUD() {
    const sc  = document.getElementById('currentScore');
    const mv  = document.getElementById('movesLeft');
    const pr  = document.getElementById('scoreProgress');
    const en  = document.getElementById('energyCount');
    const cb  = document.getElementById('comboDisplay');
    const wf  = document.getElementById('wordsFoundCount');

    if (sc) sc.textContent = S.score.toLocaleString();
    if (mv) { mv.textContent = S.moves; mv.style.color = S.moves<=5 ? '#ff4757' : ''; }
    if (pr && S.level) {
      const pct = clamp(S.score/S.level.targetScore*100, 0, 100);
      pr.style.width = pct + '%';
      const t = LV().getStarThresholds(S.level);
      [1,2,3].forEach(i => {
        const el = document.getElementById('pstar'+i);
        if (el) el.className = 'pstar' + (S.score>=t[i]?' lit':'');
      });
    }
    if (en) en.textContent = S.energy;
    if (cb) { cb.textContent = S.combo>1 ? `x${S.combo} COMBO!`:''; cb.className='combo-display'+(S.combo>1?' active':''); }
    if (wf) wf.textContent = `${S.wordsFound} word${S.wordsFound!==1?'s':''} found`;
  }

  // ── Render loop ──────────────────────────────────────────────────
  function loop(ts) {
    animId = requestAnimationFrame(loop);
    const dt = Math.min((ts-lastTs)/1000, 0.05); lastTs = ts;
    update(dt);
    draw();
  }

  function update(dt) {
    hintTimer = Math.max(0, hintTimer-dt);
    if (hintTimer === 0) hintWords = [];

    for (let r=0; r<S.rows; r++) for (let c=0; c<S.cols; c++) {
      const t = S.grid[r] && S.grid[r][c]; if (!t) continue;
      const ty = r * cellSize;
      t.y += (ty - t.y) * 0.24;
      if (Math.abs(t.y-ty) < 0.5) t.y = ty;
      if (t.scale > 1)  t.scale  = Math.max(1, t.scale -(t.scale-1)*0.18);
      if (t.shakeT > 0) t.shakeT = Math.max(0, t.shakeT-dt*3);
      if (t.glowT  > 0 && !t.selected) t.glowT = Math.max(0, t.glowT-dt*1.2);
      if (t.hintT  > 0) t.hintT  = Math.max(0, t.hintT-dt);
    }
    particles = particles.filter(p => {
      p.x+=p.vx; p.y+=p.vy; p.vy+=p.grav; p.vx*=0.97; p.life-=p.dec; return p.life>0;
    });
    floats = floats.filter(f => { f.y+=f.vy; f.life-=dt; f.alpha=Math.max(0,f.life); return f.life>0; });
  }

  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGridBg();
    drawHintHighlights();
    for (let r=0; r<S.rows; r++)
      for (let c=0; c<S.cols; c++) {
        const t = S.grid[r] && S.grid[r][c];
        if (t) drawTile(t, c, r);
      }
    drawPath();
    drawParticles();
    drawFloats();
  }

  function drawGridBg() {
    for (let r=0; r<S.rows; r++) for (let c=0; c<S.cols; c++) {
      ctx.globalAlpha = 0.06;
      ctx.fillStyle = (r+c)%2===0 ? '#fff' : '#000';
      rrect(ctx, c*cellSize+2, r*cellSize+2, cellSize-4, cellSize-4, 12);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawHintHighlights() {
    if (!hintWords.length) return;
    const cols = ['rgba(255,215,64,','rgba(0,255,128,','rgba(0,191,255,','rgba(255,105,180,'];
    hintWords.forEach((hw, i) => {
      ctx.save();
      const a = (0.75 * hintTimer/3.5).toFixed(2);
      ctx.globalAlpha = parseFloat(a);
      ctx.fillStyle   = cols[i%cols.length]+'0.22)';
      ctx.strokeStyle = cols[i%cols.length]+'0.9)';
      ctx.lineWidth = 4;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur  = 14;
      hw.cells.forEach(({r,c}) => {
        rrect(ctx, c*cellSize+3, r*cellSize+3, cellSize-6, cellSize-6, 14);
        ctx.fill();
        rrect(ctx, c*cellSize+3, r*cellSize+3, cellSize-6, cellSize-6, 14);
        ctx.stroke();
      });
      ctx.restore();
    });
  }

  function drawTile(t, col, row) {
    const sz = cellSize - 8, pad = 4;
    let x = col*cellSize + pad;
    let y = t.y + pad;
    if (t.shakeT > 0) x += Math.sin(lastTs*0.07) * t.shakeT * 7;

    ctx.save();
    ctx.translate(x + sz/2, y + sz/2);
    ctx.scale(t.scale, t.scale);

    // Shadow / glow
    if (t.selected || t.glowT > 0 || t.hintT > 0) {
      ctx.shadowBlur  = 20;
      ctx.shadowColor = t.selected ? '#fff' : t.hintT>0 ? '#ffd700' : t.glowColor;
    }

    // Tile background bubble
    const bg = ctx.createRadialGradient(-sz*.1, -sz*.15, sz*.05, 0, 0, sz*.7);
    bg.addColorStop(0, 'rgba(255,255,255,0.22)');
    bg.addColorStop(0.5, t.bgColor || 'rgba(255,255,255,0.08)');
    bg.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = bg;
    rrect(ctx, -sz/2, -sz/2, sz, sz, sz*0.22);
    ctx.fill();

    // Shine streak
    ctx.shadowBlur = 0;
    const sg = ctx.createLinearGradient(-sz/2, -sz/2, -sz/2, -sz/2+sz*.42);
    sg.addColorStop(0, 'rgba(255,255,255,0.35)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.roundRect?.(-sz/2+sz*.1, -sz/2+sz*.06, sz*.8, sz*.36, sz*.15) ||
      ctx.arc(0, -sz*.2, sz*.35, 0, Math.PI*2);
    ctx.fill();

    // ── Letter image (the key change!) ──
    const img = LETTER_IMG[t.letter];
    if (img && img.complete && img.naturalWidth > 0) {
      const iSz = sz * 0.86;
      ctx.drawImage(img, -iSz/2, -iSz/2, iSz, iSz);
    } else {
      // Fallback: text
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 3;
      ctx.font = `bold ${Math.floor(sz*0.52)}px 'Fredoka One',Impact,sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeText(t.letter, 0, 1);
      ctx.fillText(t.letter, 0, 0);
    }

    // Special tile icon overlay
    if (t.special !== SP.NORMAL) {
      const specImg = SPECIAL_IMG[t.special];
      const iSz = sz * 0.38;
      if (specImg && specImg.complete && specImg.naturalWidth > 0) {
        ctx.drawImage(specImg, sz/2-iSz-2, -sz/2+2, iSz, iSz);
      }
    }

    // Selection ring
    if (t.selected) {
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = 3.5;
      rrect(ctx, -sz/2+1, -sz/2+1, sz-2, sz-2, sz*0.22);
      ctx.stroke();
    }

    // Hint ring
    if (t.hintT > 0) {
      ctx.strokeStyle = `rgba(255,215,64,${Math.min(1, t.hintT)})`;
      ctx.lineWidth = 3.5;
      rrect(ctx, -sz/2+1, -sz/2+1, sz-2, sz-2, sz*0.22);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawPath() {
    if (S.path.length < 2) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth   = cellSize * 0.16;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = '#fff'; ctx.shadowBlur = 16;
    ctx.beginPath();
    S.path.forEach((p, i) => {
      const x = p.c*cellSize+cellSize/2, y = p.r*cellSize+cellSize/2;
      i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
    });
    ctx.stroke();
    S.path.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.c*cellSize+cellSize/2, p.r*cellSize+cellSize/2, cellSize*.1, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.shadowBlur=8;
      ctx.fill();
    });
    ctx.restore();
  }

  function drawParticles() {
    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle   = p.col;
      ctx.shadowColor = p.col; ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r*p.life, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawFloats() {
    floats.forEach(f => {
      ctx.save();
      ctx.globalAlpha = f.alpha;
      ctx.font = `bold ${f.sz}px 'Fredoka One','Comic Sans MS',Impact,sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 2;
      ctx.fillStyle = f.col;
      ctx.fillText(f.txt, f.x, f.y);
      ctx.restore();
    });
  }

  // ── Util ─────────────────────────────────────────────────────────
  function addFloat(txt, x, y, col, sz) {
    floats.push({txt, x, y, vy:-2.2, col, sz, life:1.4, alpha:1});
  }

  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) { c.roundRect(x,y,w,h,r); }
    else {
      c.moveTo(x+r,y);
      c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r);
      c.arcTo(x,y+h,x,y,r);     c.arcTo(x,y,x+w,y,r);
      c.closePath();
    }
  }

  // ── Audio ─────────────────────────────────────────────────────────
  let ac;
  function snd(type, param) {
    if (!ac) try { ac = new (window.AudioContext||window.webkitAudioContext)(); } catch(e) {}
    if (!ac) return;
    try {
      const o=ac.createOscillator(), g=ac.createGain();
      o.connect(g); g.connect(ac.destination);
      const t=ac.currentTime;
      switch(type) {
        case 'tap':
          o.frequency.setValueAtTime(1100,t);
          o.frequency.exponentialRampToValueAtTime(1500,t+.04);
          g.gain.setValueAtTime(.07,t); g.gain.exponentialRampToValueAtTime(.001,t+.07);
          o.start(t); o.stop(t+.07); break;
        case 'word': {
          const ns=[523,659,784,1047,1319,1568];
          const n=ns[clamp((param||2)-2,0,5)];
          o.type='sine';
          o.frequency.setValueAtTime(n,t); o.frequency.exponentialRampToValueAtTime(n*1.6,t+.18);
          g.gain.setValueAtTime(.2,t); g.gain.exponentialRampToValueAtTime(.001,t+.32);
          o.start(t); o.stop(t+.32); break;
        }
        case 'bad':
          o.type='sawtooth';
          o.frequency.setValueAtTime(250,t); o.frequency.exponentialRampToValueAtTime(120,t+.18);
          g.gain.setValueAtTime(.12,t); g.gain.exponentialRampToValueAtTime(.001,t+.2);
          o.start(t); o.stop(t+.2); break;
        case 'bomb':
          o.type='sawtooth';
          o.frequency.setValueAtTime(200,t); o.frequency.exponentialRampToValueAtTime(40,t+.35);
          g.gain.setValueAtTime(.25,t); g.gain.exponentialRampToValueAtTime(.001,t+.4);
          o.start(t); o.stop(t+.4); break;
        case 'hint':
          o.type='sine';
          o.frequency.linearRampToValueAtTime(660,t);
          o.frequency.linearRampToValueAtTime(880,t+.1);
          o.frequency.linearRampToValueAtTime(1100,t+.2);
          g.gain.setValueAtTime(.16,t); g.gain.exponentialRampToValueAtTime(.001,t+.3);
          o.start(t); o.stop(t+.3); break;
        case 'sentence':
          o.type='triangle';
          o.frequency.setValueAtTime(523,t); o.frequency.exponentialRampToValueAtTime(2093,t+.4);
          g.gain.setValueAtTime(.18,t); g.gain.exponentialRampToValueAtTime(.001,t+.45);
          o.start(t); o.stop(t+.45); break;
        case 'freeze':
          o.type='sine';
          o.frequency.setValueAtTime(1047,t); o.frequency.exponentialRampToValueAtTime(2093,t+.3);
          g.gain.setValueAtTime(.16,t); g.gain.exponentialRampToValueAtTime(.001,t+.35);
          o.start(t); o.stop(t+.35); break;
      }
    } catch(e) {}
  }

  // ── Public init ───────────────────────────────────────────────────
  function init(levelId) {
    if (animId) cancelAnimationFrame(animId);
    canvas = document.getElementById('gameCanvas');
    if (!canvas) return;

    const lv = LV().getLevel(levelId);
    if (!lv) return;

    let energy = 5;
    try { energy = clamp(parseInt(localStorage.getItem('wc_energy')||'5'), 0, 10); } catch(e){}

    S = {
      level: lv, rows: lv.gridRows, cols: lv.gridCols,
      score: 0, moves: lv.moves, combo: 0, wordsFound: 0,
      dragging: false, path: [], pathDir: null,
      animating: false, gameOver: false, won: false,
      failedAttempts: 0, hintSuggested: false, energy,
      grid: []
    };
    particles=[]; floats=[]; hintWords=[]; hintTimer=0;

    // Size canvas to fit available space
    const wrap = document.getElementById('canvasWrapper') || canvas.parentElement;
    const avw  = (wrap ? wrap.clientWidth  : window.innerWidth)  - 16;
    const avh  = (wrap ? wrap.clientHeight : window.innerHeight) - 16;
    const cellW = Math.floor(avw / S.cols);
    const cellH = Math.floor(avh / S.rows);
    cellSize = clamp(Math.min(cellW, cellH), 48, 96);
    canvas.width  = S.cols * cellSize;
    canvas.height = S.rows * cellSize;
    ctx = canvas.getContext('2d');

    // Update HUD
    const hudName = document.getElementById('hudLevelName');
    const targetEl = document.getElementById('levelTarget');
    if (hudName) hudName.textContent = `Level ${lv.id} – ${lv.name}`;
    if (targetEl) targetEl.textContent = lv.targetScore.toLocaleString();

    // Remove old listeners by cloning canvas
    const nc = canvas.cloneNode(true);
    canvas.parentNode.replaceChild(nc, canvas);
    canvas = nc;
    ctx = canvas.getContext('2d');

    function startGame() {
      genBoard();
      setupInput();
      lastTs = performance.now();
      animId = requestAnimationFrame(loop);
      updateWordBar();
      updateHUD();
    }

    // Wait for assets if not yet loaded
    if (!assetsReady) {
      let pending = 2;
      const done = () => { if (--pending === 0) { assetsReady=true; startGame(); } };
      preloadLetters(done);
      preloadSpecials(done);
    } else {
      startGame();
    }
  }

  // Kick off asset preload immediately on script load
  (() => {
    let pending = 2;
    const done = () => { if (--pending===0) assetsReady=true; };
    preloadLetters(done);
    preloadSpecials(done);
  })();

  window.WordCrushGame = {
    init,
    hint:     () => triggerHint(true),
    getEnergy:() => S.energy,
    getState: () => S,
    reset:    () => init(S.level && S.level.id || 1),
  };

})();
