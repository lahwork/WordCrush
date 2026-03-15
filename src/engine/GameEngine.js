// src/engine/GameEngine.js
// Canvas-based game engine as a plain class – driven by React refs
import { getRandomLetter, isValidWord, findAllWords, getSeedWords } from '../data/words.js';
import { calcStars, saveProgress, saveHighScore, saveEnergy, getStarThresholds } from '../data/levels.js';

const SP = { NORMAL:'normal', BOMB:'bomb', RAINBOW:'rainbow', SENTENCE:'sentence', FREEZE:'freeze' };

// Tile glow colours per letter
const GLOW = ['#ff6b9d','#ff9a3c','#ffe060','#6de67a','#5bc4fa','#c084fc','#fb7185',
               '#34d399','#f59e0b','#4ade80','#60a5fa','#e879f9','#f87171','#38bdf8',
               '#a78bfa','#fbbf24','#f472b6','#86efac','#67e8f9','#fca5a5','#d8b4fe',
               '#fed7aa','#a5f3fc','#bbf7d0','#fde68a','#e9d5ff'];

export default class GameEngine {
  constructor(canvas, level, letterImages, specialImages, callbacks) {
    this.canvas  = canvas;
    this.ctx     = canvas.getContext('2d');
    this.level   = level;
    this.letterImages  = letterImages;  // { A: HTMLImageElement, … }
    this.specialImages = specialImages; // { bomb, rainbow, sentence, freeze }
    this.cb      = callbacks;           // { onWordBar, onHUD, onEnd }

    this.particles = []; this.floats = []; this.hintWords = []; this.hintTimer = 0;
    this.animId = null; this.lastTs = 0;
    this.cellSize = 72;

    this.S = {
      level, rows: level.gridRows, cols: level.gridCols,
      score: 0, moves: level.moves, combo: 0, wordsFound: 0,
      dragging: false, path: [], pathDir: null,
      animating: false, gameOver: false,
      failedAttempts: 0, hintSuggested: false,
      grid: []
    };
    this._sizeCanvas();
    this._genBoard();
    this._setupInput();
    this.lastTs = performance.now();
    this.animId = requestAnimationFrame(ts => this._loop(ts));
    this._notifyHUD();
    this._notifyWordBar([]);
    this._updateSubtleHints();
  }

  _updateSubtleHints() {
    for(let r=0; r<this.S.rows; r++) {
      for(let c=0; c<this.S.cols; c++) {
        const t = this.S.grid[r]?.[c];
        if (t) t.isWordHint = false;
      }
    }
    const minL = this.level.minWordLength || 3;
    const wordsOnBoard = findAllWords(this.S.grid, this.S.rows, this.S.cols, minL);
    // Shuffle words so different words get full sync priority across intersections randomly
    wordsOnBoard.sort(()=>Math.random()-0.5).forEach((w, i) => {
      const phase = (i / wordsOnBoard.length) * Math.PI * 2;
      w.cells.forEach(cell => {
        const t = this.S.grid[cell.r]?.[cell.c];
        if (t && !t.isWordHint) {
          t.isWordHint = true;
          t.seedPhase = phase;
        }
      });
    });
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
    this.animId = null;
    // Remove canvas listeners by replacing (done externally via React key)
  }

  // ─── Sizing ───────────────────────────────────────────────────────
  _sizeCanvas() {
    const wrap = this.canvas.parentElement.parentElement; // The flex container!
    const baseW = (wrap ? wrap.clientWidth  : window.innerWidth);
    const baseH = (wrap ? wrap.clientHeight : window.innerHeight);
    const isMobile = baseW < 600;

    this.padding = isMobile ? 15 : 20; 
    const wPct = isMobile ? 0.98 : 0.95;
    const hPct = isMobile ? 0.95 : 0.95;

    const avw  = (baseW * wPct) - this.padding*2;
    const avh  = (baseH * hPct) - this.padding*2;
    
    const cellW = Math.floor(avw / this.S.cols);
    const cellH = Math.floor(avh / Math.max(this.S.rows, 5)); // prevent huge heights on short grids

    // Adjusted max scaling to allow bigger iPad tiles without overflow
    this.cellSize = Math.max(25, Math.min(cellW, cellH, 180));

    this.canvas.width  = (this.S.cols * this.cellSize) + this.padding*2;
    this.canvas.height = (this.S.rows * this.cellSize) + this.padding*2;
  }

  // ─── Board gen ────────────────────────────────────────────────────
  _mkTile(letter, special = SP.NORMAL) {
    const idx = letter.charCodeAt(0) - 65;
    return { letter, special, idx, glowColor: GLOW[idx % GLOW.length], y:0, scale:1, shakeT:0, glowT:0, hintT:0, selected:false };
  }

  _genBoard() {
    const { rows, cols } = this.S;
    let best = null, bestW = 0;
    const minL = this.level.minWordLength || 3;
    const maxL = this.level.maxWordLength || 6;
    for (let a = 0; a < 80; a++) {
      const g = Array.from({length:rows}, () => Array.from({length:cols}, () => this._mkTile(getRandomLetter())));
      this._seedWords(g, rows, cols, minL, maxL);
      const wc = findAllWords(g, rows, cols, minL).length;
      if (wc > bestW) { best = g; bestW = wc; }
      if (wc >= 10) break; // Require at least 10 valid words immediately
    }
    for (let r=0; r<rows; r++) for (let c=0; c<cols; c++)
      best[r][c].y = -(rows-r)*this.cellSize - Math.random()*this.cellSize*2;
    this.S.grid = best;
  }

  _seedWords(g, rows, cols, minL, maxL) {
    const words = getSeedWords(minL, maxL);
    let placed = 0;
    for (const word of words) {
      if (placed >= 12) break; // Plant up to 12 words intentionally
      if (Math.random() > 0.5 && word.length <= cols) {
        const r = Math.floor(Math.random()*rows);
        const c = Math.floor(Math.random()*(cols-word.length+1));
        // Only plant horizontally if there's mostly empty space
        let empty=true; for(let i=0;i<word.length;i++) if(g[r][c+i].letter !== word[i] && Math.random()>0.3) empty=false;
        for (let i=0;i<word.length;i++) { 
          if(empty||Math.random()>0.2) {
             const oldY = g[r][c+i] ? g[r][c+i].y : 0;
             g[r][c+i] = this._mkTile(word[i]); 
             g[r][c+i].y = oldY;
          }
        }
        placed++;
      } else if (word.length <= rows) {
        const r = Math.floor(Math.random()*(rows-word.length+1));
        const c = Math.floor(Math.random()*cols);
        let empty=true; for(let i=0;i<word.length;i++) if(g[r+i][c].letter !== word[i] && Math.random()>0.3) empty=false;
        for (let i=0;i<word.length;i++) { 
          if(empty||Math.random()>0.2) {
             const oldY = g[r+i][c] ? g[r+i][c].y : 0;
             g[r+i][c] = this._mkTile(word[i]); 
             g[r+i][c].y = oldY;
          }
        }
        placed++;
      }
    }
  }

  _refill() {
    const { rows, cols, grid } = this.S;
    for (let c=0; c<cols; c++) {
      let emptyR = rows-1;
      for (let r=rows-1; r>=0; r--) {
        if (grid[r][c] && !grid[r][c].removing) {
          if (emptyR !== r) { grid[emptyR][c]=grid[r][c]; grid[r][c]=null; }
          emptyR--;
        } else { grid[r][c]=null; }
      }
      for (let r=emptyR; r>=0; r--) {
        const t = this._mkTile(getRandomLetter());
        t.y = (r-emptyR-1)*this.cellSize - this.cellSize;
        grid[r][c] = t;
      }
    }
  }

  _ensurePlayableBoard() {
    const minL = this.level.minWordLength || 3;
    let words = findAllWords(this.S.grid, this.S.rows, this.S.cols, minL);
    let attempts = 0;
    // Forcefully inject words onto the grid until there are at least 4 available.
    while (words.length < 4 && attempts < 15) {
      this._seedWords(this.S.grid, this.S.rows, this.S.cols, minL, this.level.maxWordLength || 6);
      words = findAllWords(this.S.grid, this.S.rows, this.S.cols, minL);
      attempts++;
    }
    // Deep fallback if the grid is entirely locked out
    if (words.length === 0) {
      this._genBoard();
    }
  }

  // ─── Input ────────────────────────────────────────────────────────
  _setupInput() {
    const c = this.canvas;
    this._onMD = e => this._startDrag(this._ptMouse(e));
    this._onMM = e => this._moveDrag(this._ptMouse(e));
    this._onMU = () => this._endDrag();
    this._onML = () => this._cancelDrag();
    this._onTS = e => { e.preventDefault(); this._startDrag(this._ptTouch(e)); };
    this._onTM = e => { e.preventDefault(); this._moveDrag(this._ptTouch(e)); };
    this._onTE = e => { e.preventDefault(); this._endDrag(); };
    c.addEventListener('mousedown',  this._onMD);
    c.addEventListener('mousemove',  this._onMM);
    c.addEventListener('mouseup',    this._onMU);
    c.addEventListener('mouseleave', this._onML);
    c.addEventListener('touchstart', this._onTS, {passive:false});
    c.addEventListener('touchmove',  this._onTM, {passive:false});
    c.addEventListener('touchend',   this._onTE, {passive:false});
  }

  _ptMouse(e) { const r=this.canvas.getBoundingClientRect(); return {x:e.clientX-r.left-(this.padding||0), y:e.clientY-r.top-(this.padding||0)}; }
  _ptTouch(e) { const r=this.canvas.getBoundingClientRect(); return {x:e.touches[0].clientX-r.left-(this.padding||0), y:e.touches[0].clientY-r.top-(this.padding||0)}; }
  _cellAt(pt) {
    const c=Math.floor(pt.x/this.cellSize), r=Math.floor(pt.y/this.cellSize);
    if (c<0||c>=this.S.cols||r<0||r>=this.S.rows) return null;
    return {r,c};
  }

  _startDrag(pt) {
    if (this.S.gameOver||this.S.animating) return;
    const cell=this._cellAt(pt); if(!cell||!this.S.grid[cell.r][cell.c]) return;
    this.S.dragging=true; this.S.path=[cell]; this.S.pathDir=null;
    this.S.grid[cell.r][cell.c].selected=true;
    this.S.grid[cell.r][cell.c].scale=1.2;
    this._notifyWordBar(this.S.path);
    this._snd('tap');
  }

  _moveDrag(pt) {
    if (!this.S.dragging) return;
    const cell=this._cellAt(pt); if(!cell||!this.S.grid[cell.r]?.[cell.c]) return;
    const last=this.S.path[this.S.path.length-1];
    const prev=this.S.path.length>1 ? this.S.path[this.S.path.length-2] : null;
    if (prev&&prev.r===cell.r&&prev.c===cell.c) {
      const rem=this.S.path.pop(); const t=this.S.grid[rem.r]?.[rem.c];
      if(t){t.selected=false;t.scale=1;} this._notifyWordBar(this.S.path); return;
    }
    if (this.S.path.some(p=>p.r===cell.r&&p.c===cell.c)) return;
    const dr=cell.r-last.r, dc=cell.c-last.c;
    if (Math.abs(dr)+Math.abs(dc)!==1) return;
    if (!this.S.pathDir) this.S.pathDir = dr===0?'H':'V';
    else { if(this.S.pathDir==='H'&&dr!==0) return; if(this.S.pathDir==='V'&&dc!==0) return; }
    this.S.path.push(cell);
    this.S.grid[cell.r][cell.c].selected=true;
    this.S.grid[cell.r][cell.c].scale=1.2;
    this._notifyWordBar(this.S.path);
    this._snd('tap');
  }

  _endDrag()    { if(!this.S.dragging) return; this.S.dragging=false; this._submitWord(); }
  _cancelDrag() { if(!this.S.dragging) return; this.S.dragging=false; this._clearPath(); this._notifyWordBar([]); }

  _clearPath() {
    this.S.path.forEach(p=>{const t=this.S.grid[p.r]?.[p.c]; if(t){t.selected=false;t.scale=1;t.glowT=0;}});
    this.S.path=[]; this.S.pathDir=null;
  }

  // ─── Word logic ───────────────────────────────────────────────────
  _getWord(path) { return path.map(p=>this.S.grid[p.r]?.[p.c]?.letter||'').join(''); }

  _submitWord() {
    const word = this._getWord(this.S.path);

    // Ignore single taps entirely so they don't trigger penalties
    if (word.length < 2) {
      this._clearPath(); this._notifyWordBar([]);
      return; 
    }

    if (!isValidWord(word)) {
      this.S.path.forEach(p=>{const t=this.S.grid[p.r]?.[p.c]; if(t){t.shakeT=1;t.scale=1;}});
      this._clearPath(); this._notifyWordBar([]); this._snd('bad');
      // ── combo BREAKS on wrong guess ──
      this.S.combo = 0;
      this.cb.onCombo?.(0);
      this.S.failedAttempts++;
      
      // Reduce energy on wrong guess as requested
      this.cb.onWrongGuess?.();

      if (this.S.failedAttempts >= 3) {
        this.S.failedAttempts = 0;
        this.cb.onFailLimit?.();
      }
      return;
    }
    
    // Correct word! Reset failed attempts
    this.S.failedAttempts=0; this.S.hintSuggested=false;
    this.S.moves--; 
    this.S.combo++; 
    this.S.wordsFound++;
    const combo = this.S.combo;
    const multiplier = Math.min(combo, 5);
    const pts = word.length * word.length * 10;
    const total = Math.floor(pts * multiplier * this.level.bonusMultiplier);
    this.S.score += total;

    // Canvas float: word
    const mc = this.S.path[Math.floor(this.S.path.length/2)];
    const fx = mc.c*this.cellSize+this.cellSize/2;
    const fy = mc.r*this.cellSize+this.cellSize/2;
    this._addFloat(word, fx, fy, combo>1?'#ffd700':'#222', 22+Math.min(word.length*2,14));
    this._addFloat(`+${total}`, fx, fy+26, combo>2?'#ff8c00':'#555', 15);

    // Notify React for combo overlay
    if (combo >= 2) this.cb.onCombo?.(combo);

    // 5x DIAMOND RAIN — Upgrade random tiles!
    if (combo === 5) {
      this._doDiamondRain();
    }

    // 6x MEGA BOMB — clear everything!
    if (combo === 6) {
      this._doMegaBomb();
      return; // megabomb resets state internally
    }

    let hasBomb=false, hasSentence=false, hasFreeze=false;
    this.S.path.forEach(({r,c})=>{
      const t=this.S.grid[r][c]; if(!t) return;
      if(t.special===SP.BOMB) hasBomb=true;
      if(t.special===SP.SENTENCE) hasSentence=true;
      if(t.special===SP.FREEZE) hasFreeze=true;
    });
    const pathCopy=this.S.path.slice();
    this.S.path.forEach(({r,c})=>this._burstTile(r,c));
    this._clearPath(); this._notifyWordBar([]); this._snd('word',word.length);
    this._notifyHUD();

    this.S.animating=true;
    setTimeout(()=>{
      if(hasBomb)    this._doBomb(pathCopy);
      if(hasSentence)this._doSentence(word);
      if(hasFreeze)  this._doFreeze();
      if(word.length>=5) this._maybeSpawnSpecial();
      this._refill();
      this._ensurePlayableBoard();
      this._updateSubtleHints();
      this.S.animating=false;
      this._checkEnd();
    }, 380);
  }

  // ── 5x DIAMOND RAIN ──────────────────────────────────────────────
  _doDiamondRain() {
    this._snd('megabomb'); // Play heavy impact sound
    this._addFloat('DIAMOND RAIN!', this.canvas.width/2, this.canvas.height/2-20, '#06b6d4', 44);
    const specs = [SP.BOMB, SP.RAINBOW, SP.SENTENCE, SP.FREEZE];
    
    // Upgrade 5 random normal tiles to special tiles over time
    for (let count=0; count<5; count++) {
      setTimeout(()=>{
        for (let tries=0; tries<20; tries++) {
          const r = Math.floor(Math.random()*this.S.rows);
          const c = Math.floor(Math.random()*this.S.cols);
          const t = this.S.grid[r]?.[c];
          if (t && t.special === SP.NORMAL && !t.removing) {
            t.special = specs[Math.floor(Math.random()*specs.length)];
            t.glowT = 4;
            // Dazzling burst
            const cx=c*this.cellSize+this.cellSize/2, cy=r*this.cellSize+this.cellSize/2;
            for(let i=0;i<12;i++){
              this.particles.push({x:cx,y:cy,vx:(Math.random()-.5)*10,vy:(Math.random()-.5)*10,
                col:'#06b6d4',r:4+Math.random()*6,life:1,dec:0.02,grav:0.04});
            }
            break;
          }
        }
      }, count*150);
    }
  }

  // ── 5× MEGA BOMB ─────────────────────────────────────────────────
  _doMegaBomb() {
    this.S.animating = true;
    this._snd('megabomb');

    // Collect all tiles, sort spiral from centre outward
    const cr = (this.S.rows-1)/2, cc = (this.S.cols-1)/2;
    const tiles = [];
    for (let r=0;r<this.S.rows;r++)
      for (let c=0;c<this.S.cols;c++)
        if (this.S.grid[r]?.[c]) tiles.push({r,c,d:Math.sqrt((r-cr)**2+(c-cc)**2)});
    tiles.sort((a,b)=>a.d-b.d);

    // Staggered burst (30ms per tile) — wave radiating outward
    tiles.forEach(({r,c},i) => {
      setTimeout(()=>{
        this._burstTileMega(r,c);
      }, i*28);
    });

    // Bonus score
    const bonus = 500 * this.level.bonusMultiplier;
    this.S.score += Math.floor(bonus);
    this._addFloat('MEGA BOMB!', this.canvas.width/2, this.canvas.height/2-20, '#ff4500', 44);
    this._addFloat(`+${Math.floor(bonus)} BONUS!`, this.canvas.width/2, this.canvas.height/2+30, '#ffd700', 28);

    // After all tiles burst, generate fresh board
    const burstDur = tiles.length * 28 + 200;
    setTimeout(()=>{
      this._genBoard();
      this._updateSubtleHints();
      this.S.combo = 0;
      this.S.animating = false;
      this._notifyHUD();
      this._checkEnd();
    }, burstDur);
  }

  _burstTileMega(r,c) {
    const t = this.S.grid[r]?.[c]; if(!t) return;
    const cx=c*this.cellSize+this.cellSize/2, cy=r*this.cellSize+this.cellSize/2;
    const RAINBOW=['#ff3f52','#ff8c1a','#ffd700','#22e86e','#1aa6ff','#9b2eff','#ff6ec7'];
    // Big colourful burst
    for(let i=0;i<28;i++){
      const a=i/28*Math.PI*2, sp=3+Math.random()*7;
      this.particles.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1.5,
        col:RAINBOW[i%RAINBOW.length],r:4+Math.random()*9,life:1,dec:0.016+Math.random()*0.012,grav:0.12});
    }
    // Sparkles
    for(let i=0;i<8;i++)
      this.particles.push({x:cx+(Math.random()-.5)*this.cellSize*.9,y:cy+(Math.random()-.5)*this.cellSize*.9,
        vx:(Math.random()-.5)*3,vy:-3-Math.random()*4,col:'#fff',
        r:2+Math.random()*4,life:1,dec:0.03,grav:0.04});
    this.S.grid[r][c]=null;
  }

  _burstTile(r,c) {
    const t=this.S.grid[r]?.[c]; if(!t) return;
    const cx=c*this.cellSize+this.cellSize/2, cy=r*this.cellSize+this.cellSize/2;
    for(let i=0;i<18;i++){const a=i/18*Math.PI*2,sp=2.5+Math.random()*5;this.particles.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1,col:t.glowColor,r:3+Math.random()*7,life:1,dec:0.022+Math.random()*0.015,grav:0.1});}
    for(let i=0;i<6;i++)this.particles.push({x:cx+(Math.random()-.5)*this.cellSize*.8,y:cy+(Math.random()-.5)*this.cellSize*.8,vx:(Math.random()-.5)*2,vy:-2-Math.random()*3,col:'#fff',r:2+Math.random()*3,life:1,dec:0.04,grav:0.03});
    this.S.grid[r][c]=null;
  }
  _doBomb(cells){cells.forEach(({r,c})=>{for(let cc=0;cc<this.S.cols;cc++){if(this.S.grid[r][cc])this._burstTile(r,cc);}for(let rr=0;rr<this.S.rows;rr++){if(this.S.grid[rr]?.[c])this._burstTile(rr,c);}});this._addFloat('BOMB!',this.canvas.width/2,this.canvas.height/2,'#ff4500',40);this._snd('bomb');}
  _doSentence(word){const ls=new Set(word);for(let r=0;r<this.S.rows;r++)for(let c=0;c<this.S.cols;c++){if(this.S.grid[r]?.[c]&&ls.has(this.S.grid[r][c].letter))this._burstTile(r,c);}this._addFloat('STAR BLAST!',this.canvas.width/2,this.canvas.height/2-40,'#ffd700',36);this._snd('sentence');}
  _doFreeze(){this.S.moves=Math.min(this.S.moves+5,this.level.moves+5);this._addFloat('+5 MOVES!',this.canvas.width/2,this.canvas.height/3,'#00bfff',30);this._notifyHUD();this._snd('freeze');}
  _maybeSpawnSpecial(){const specs=this.level.specialTiles||[];if(!specs.length)return;const type=specs[Math.floor(Math.random()*specs.length)];setTimeout(()=>{for(let t=0;t<20;t++){const r=Math.floor(Math.random()*this.S.rows),c=Math.floor(Math.random()*this.S.cols);if(this.S.grid[r]?.[c]?.special===SP.NORMAL){this.S.grid[r][c].special=SP[type]||SP.NORMAL;this.S.grid[r][c].glowT=3;this._addFloat('Special!',c*this.cellSize+this.cellSize/2,r*this.cellSize+this.cellSize/2,'#ffd700',18);break;}}},700);}

  // ─── Hint ──────────────────────────────────────────────────────────
  triggerHint(energy, onEnergyUpdate) {
    const minL = this.level.minWordLength||4;
    // We also accept 3-letter words for hints if we've lowered the bar, but let's stick to minL
    const words = findAllWords(this.S.grid, this.S.rows, this.S.cols, minL);
    if (!words.length) { 
      this._addFloat('Reshuffling…',this.canvas.width/2,40,'#ffd740',18); 
      this._genBoard(); // Completely refresh instead of changing letters
      this._updateSubtleHints();
      return energy; 
    }
    this.hintWords=words.slice(0,4);
    this.hintTimer=3.5;
    this.hintWords.forEach(hw=>hw.cells.forEach(({r,c})=>{if(this.S.grid[r]?.[c])this.S.grid[r][c].hintT=3.5;}));
    this._snd('hint');
    const newEnergy=Math.max(0,energy-1);
    onEnergyUpdate(newEnergy);
    return newEnergy;
  }

  // ─── End ───────────────────────────────────────────────────────────
  _checkEnd() {
    if (this.S.gameOver || this.S.wordsFound < this.level.targetWords) return;
    this.S.gameOver = true;
    const stars = calcStars(this.level, this.S.wordsFound);
    saveProgress(this.level.id, stars);
    saveHighScore(this.level.id, this.S.score);
    setTimeout(() => this.cb.onEnd?.(stars, this.S.score), 800);
  }

  // ─── Notify callbacks ──────────────────────────────────────────────
  _notifyHUD() {
    this.cb.onHUD?.({
      score: this.S.score, moves: this.S.moves, wordsFound: this.S.wordsFound,
      combo: this.S.combo, thresholds: getStarThresholds(this.level),
    });
  }
  _notifyWordBar(path) {
    const letters=path.map(({r,c})=>({letter:this.S.grid[r]?.[c]?.letter||'', glowColor:this.S.grid[r]?.[c]?.glowColor||'#fff'}));
    const word=letters.map(l=>l.letter).join('');
    const valid=word.length>=2&&isValidWord(word);
    const pts=valid?Math.floor(word.length*word.length*10*Math.min(this.S.combo||1,5)*this.level.bonusMultiplier):0;
    if (valid) path.forEach(({r,c})=>{const t=this.S.grid[r]?.[c]; if(t) t.glowT=1.5;});
    this.cb.onWordBar?.({letters, word, valid, pts});
  }

  // ─── Render ────────────────────────────────────────────────────────
  _loop(ts) {
    if (!this.animId) return;
    this.animId=requestAnimationFrame(t=>this._loop(t));
    const dt=Math.min((ts-this.lastTs)/1000,0.05); this.lastTs=ts;
    this._update(dt); this._draw();
  }
  _update(dt) {
    this.hintTimer=Math.max(0,this.hintTimer-dt);
    if(!this.hintTimer) this.hintWords=[];
    for(let r=0;r<this.S.rows;r++) for(let c=0;c<this.S.cols;c++){
      const t=this.S.grid[r]?.[c]; if(!t) continue;
      const ty=r*this.cellSize;
      t.y+=(ty-t.y)*.24; if(Math.abs(t.y-ty)<.5) t.y=ty;
      if(t.scale>1) t.scale=Math.max(1,t.scale-(t.scale-1)*.18);
      if(t.shakeT>0) t.shakeT=Math.max(0,t.shakeT-dt*3);
      if(t.glowT>0&&!t.selected) t.glowT=Math.max(0,t.glowT-dt*1.2);
      if(t.hintT>0) t.hintT=Math.max(0,t.hintT-dt);
    }
    this.particles=this.particles.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=p.grav;p.vx*=.97;p.life-=p.dec;return p.life>0;});
    this.floats=this.floats.filter(f=>{f.y+=f.vy;f.life-=dt;f.alpha=Math.max(0,f.life);return f.life>0;});
  }
  _draw() {
    const ctx=this.ctx; if(!ctx) return;
    ctx.clearRect(0,0,this.canvas.width,this.canvas.height);
    ctx.save();
    ctx.translate(this.padding||0, this.padding||0);
    this._drawGridBg();
    this._drawHints();
    for(let r=0;r<this.S.rows;r++) for(let c=0;c<this.S.cols;c++){const t=this.S.grid[r]?.[c]; if(t) this._drawTile(t,c,r);}
    this._drawPath();
    this._drawParticles();
    this._drawFloats();
    ctx.restore();
  }
  _drawGridBg(){
    for(let r=0;r<this.S.rows;r++) for(let c=0;c<this.S.cols;c++){
      this.ctx.globalAlpha=.05; this.ctx.fillStyle=(r+c)%2===0?'#fff':'#000';
      this._rrect(this.ctx,c*this.cellSize+2,r*this.cellSize+2,this.cellSize-4,this.cellSize-4,12);
      this.ctx.fill();
    }
    this.ctx.globalAlpha=1;
  }
  _drawHints(){
    if(!this.hintWords.length) return;
    const cols=['rgba(255,215,64,','rgba(0,255,128,','rgba(0,191,255,','rgba(255,105,180,'];
    this.hintWords.forEach((hw,i)=>{
      this.ctx.save(); this.ctx.globalAlpha=.75*(this.hintTimer/3.5);
      this.ctx.fillStyle=cols[i%cols.length]+'0.22)';
      this.ctx.strokeStyle=cols[i%cols.length]+'0.9)';
      this.ctx.lineWidth=4; 
      // NO shadowBlur — 100x faster
      hw.cells.forEach(({r,c})=>{
        this._rrect(this.ctx,c*this.cellSize+3,r*this.cellSize+3,this.cellSize-6,this.cellSize-6,14);
        this.ctx.fill(); this._rrect(this.ctx,c*this.cellSize+3,r*this.cellSize+3,this.cellSize-6,this.cellSize-6,14);
        this.ctx.stroke();
      }); this.ctx.restore();
    });
  }
  _drawTile(t, col, row) {
    const sz=this.cellSize-4, pad=2; // Increased size to fill cell more
    let x=col*this.cellSize+pad, y=t.y+pad;
    if(t.shakeT>0) x+=Math.sin(this.lastTs*.06)*t.shakeT*7;
    
    // VISUAL PSYCHOLOGY TWEAK: Distinct breathing + highlight over words
    let hintScale = 1;
    let hintBright = false;
    if (t.isWordHint) {
      // Made the word hint pop significantly larger for apraxia patients
      hintScale = 1.1 + Math.sin(this.lastTs * 0.004 + (t.seedPhase || 0)) * 0.1;
      hintBright = true;
    }
    
    this.ctx.save();
    this.ctx.translate(x+sz/2, y+sz/2);
    this.ctx.scale(t.scale * hintScale, t.scale * hintScale);
    
    // Instead of shadowBlur (which murders GPU on mobile), draw a soft solid ring
    if(t.selected||t.glowT>0||t.hintT>0||hintBright){
      if(t.selected) this.ctx.fillStyle='rgba(255,255,255,0.6)';
      else if(t.hintT>0) this.ctx.fillStyle='rgba(255,215,0,0.6)';
      else if(t.glowT>0) this.ctx.fillStyle=t.glowColor+'90';
      else if(hintBright) {
        // Obvious pulsing white/yellow highlight behind valid words
        const pulse = 0.3 + Math.sin(this.lastTs * 0.0035 + (t.seedPhase || 0)) * 0.3;
        this.ctx.fillStyle = `rgba(255, 230, 100, ${pulse})`;
      }
      
      this._rrect(this.ctx,-sz/2-4,-sz/2-4,sz+8,sz+8,sz*.25);
      this.ctx.fill();
    }
    // Background pill
    const bg=this.ctx.createRadialGradient(-sz*.1,-sz*.15,sz*.05,0,0,sz*.7);
    if (hintBright && !t.selected) {
       const pb = 0.4 + Math.sin(this.lastTs * 0.0035 + (t.seedPhase || 0)) * 0.3;
       bg.addColorStop(0,`rgba(255,255,255,${pb + 0.2})`); 
       bg.addColorStop(.5,t.glowColor+'77'); 
       bg.addColorStop(1,'rgba(0,0,0,0.1)'); 
    } else {
       bg.addColorStop(0,'rgba(255,255,255,0.2)'); bg.addColorStop(.5,t.glowColor+'28'); bg.addColorStop(1,'rgba(0,0,0,0.3)');
    }
    this.ctx.fillStyle=bg;
    this._rrect(this.ctx,-sz/2,-sz/2,sz,sz,sz*.22); this.ctx.fill();
    // Shine
    const sg=this.ctx.createLinearGradient(-sz/2,-sz/2,-sz/2,-sz/2+sz*.42);
    sg.addColorStop(0,'rgba(255,255,255,0.32)'); sg.addColorStop(1,'rgba(255,255,255,0)');
    this.ctx.fillStyle=sg;
    try { this.ctx.beginPath(); this.ctx.roundRect(-sz/2+sz*.1,-sz/2+sz*.06,sz*.8,sz*.38,sz*.15); this.ctx.fill(); } catch(e){}
    // Letter image
    const img=this.letterImages[t.letter];
    if(img&&img.complete&&img.naturalWidth>0){
      const iSz=sz*.88; this.ctx.drawImage(img,-iSz/2,-iSz/2,iSz,iSz);
    } else {
      this.ctx.fillStyle='#fff'; this.ctx.strokeStyle='rgba(0,0,0,0.5)'; this.ctx.lineWidth=4;
      this.ctx.font=`bold ${Math.floor(sz*.65)}px 'Fredoka One',Impact,sans-serif`; // Increased font from .5 to .65
      this.ctx.textAlign='center'; this.ctx.textBaseline='middle';
      this.ctx.strokeText(t.letter,0,1); this.ctx.fillText(t.letter,0,0);
    }
    // Special icon
    if(t.special!==SP.NORMAL){
      const si=this.specialImages[t.special];
      const iSz=sz*.36;
      if(si&&si.complete&&si.naturalWidth>0) this.ctx.drawImage(si,sz/2-iSz-2,-sz/2+2,iSz,iSz);
    }
    // Selection ring
    if(t.selected){this.ctx.strokeStyle='rgba(255,255,255,.95)';this.ctx.lineWidth=3.5;this._rrect(this.ctx,-sz/2+1,-sz/2+1,sz-2,sz-2,sz*.22);this.ctx.stroke();}
    if(t.hintT>0){this.ctx.strokeStyle=`rgba(255,215,64,${Math.min(1,t.hintT)})`;this.ctx.lineWidth=3.5;this._rrect(this.ctx,-sz/2+1,-sz/2+1,sz-2,sz-2,sz*.22);this.ctx.stroke();}
    this.ctx.restore();
  }
  _drawPath(){
    if(this.S.path.length<2) return;
    this.ctx.save();
    this.ctx.strokeStyle='rgba(255,255,255,.9)';this.ctx.lineWidth=this.cellSize*.17;
    this.ctx.lineCap='round';this.ctx.lineJoin='round'; // NO shadowBlur!
    this.ctx.beginPath();
    this.S.path.forEach((p,i)=>{const x=p.c*this.cellSize+this.cellSize/2,y=p.r*this.cellSize+this.cellSize/2;i===0?this.ctx.moveTo(x,y):this.ctx.lineTo(x,y);});
    this.ctx.stroke();
    this.S.path.forEach(p=>{this.ctx.beginPath();this.ctx.arc(p.c*this.cellSize+this.cellSize/2,p.r*this.cellSize+this.cellSize/2,this.cellSize*.1,0,Math.PI*2);this.ctx.fillStyle='rgba(255,255,255,.92)';this.ctx.fill();});
    this.ctx.restore();
  }
  _drawParticles(){
    this.particles.forEach(p=>{
      this.ctx.globalAlpha=p.life; this.ctx.fillStyle=p.col; 
      this.ctx.beginPath(); this.ctx.arc(p.x,p.y,p.r*p.life,0,Math.PI*2); this.ctx.fill(); 
    });
    this.ctx.globalAlpha=1;
  }
  _drawFloats(){
    this.floats.forEach(f=>{
      this.ctx.globalAlpha=f.alpha; this.ctx.font=`bold ${f.sz}px 'Fredoka One',Impact,sans-serif`;
      this.ctx.textAlign='center'; this.ctx.textBaseline='middle';
      // Fast fake drop shadow
      this.ctx.fillStyle='rgba(0,0,0,.3)'; this.ctx.fillText(f.txt,f.x,f.y+2);
      this.ctx.fillStyle=f.col; this.ctx.fillText(f.txt,f.x,f.y);
    });
    this.ctx.globalAlpha=1;
  }

  _addFloat(txt,x,y,col,sz){this.floats.push({txt,x,y,vy:-2.2,col,sz,life:1.4,alpha:1});}

  _rrect(c,x,y,w,h,r){
    c.beginPath();
    if(c.roundRect){c.roundRect(x,y,w,h,r);}
    else{c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
  }

  // ─── Audio ─────────────────────────────────────────────────────────
  _snd(type,p){
    if(!this._ac) try{this._ac=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}
    if(!this._ac) return;
    try{
      const o=this._ac.createOscillator(),g=this._ac.createGain();
      o.connect(g);g.connect(this._ac.destination);
      const t=this._ac.currentTime;
      switch(type){
        case'tap':o.frequency.setValueAtTime(1100,t);o.frequency.exponentialRampToValueAtTime(1500,t+.04);g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);o.start(t);o.stop(t+.07);break;
        case'word':{const ns=[523,659,784,1047,1319,1568],n=ns[Math.max(0,Math.min((p||2)-2,5))];o.type='sine';o.frequency.setValueAtTime(n,t);o.frequency.exponentialRampToValueAtTime(n*1.6,t+.18);g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);o.start(t);o.stop(t+.32);break;}
        case'bad':o.type='sawtooth';o.frequency.setValueAtTime(250,t);o.frequency.exponentialRampToValueAtTime(120,t+.18);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.start(t);o.stop(t+.2);break;
        case'bomb':o.type='sawtooth';o.frequency.setValueAtTime(200,t);o.frequency.exponentialRampToValueAtTime(40,t+.35);g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.4);o.start(t);o.stop(t+.4);break;
        case'hint':o.type='sine';o.frequency.setValueAtTime(660,t);o.frequency.linearRampToValueAtTime(1100,t+.22);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.start(t);o.stop(t+.3);break;
        case'sentence':o.type='triangle';o.frequency.setValueAtTime(523,t);o.frequency.exponentialRampToValueAtTime(2093,t+.4);g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.start(t);o.stop(t+.45);break;
        case'freeze':o.type='sine';o.frequency.setValueAtTime(1047,t);o.frequency.exponentialRampToValueAtTime(2093,t+.3);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.start(t);o.stop(t+.35);break;
        case'megabomb':{
          // Epic ascending glissando + crash
          o.type='sawtooth';
          o.frequency.setValueAtTime(80,t);
          o.frequency.exponentialRampToValueAtTime(2000,t+.5);
          o.frequency.exponentialRampToValueAtTime(40,t+.9);
          g.gain.setValueAtTime(.35,t);
          g.gain.exponentialRampToValueAtTime(.001,t+1.0);
          o.start(t);o.stop(t+1.0);
          // Secondary sine swell
          const o2=this._ac.createOscillator(),g2=this._ac.createGain();
          o2.connect(g2);g2.connect(this._ac.destination);
          o2.type='sine';
          o2.frequency.setValueAtTime(440,t+.1);
          o2.frequency.exponentialRampToValueAtTime(1760,t+.5);
          g2.gain.setValueAtTime(.0,t);
          g2.gain.linearRampToValueAtTime(.22,t+.15);
          g2.gain.exponentialRampToValueAtTime(.001,t+.85);
          o2.start(t+.1);o2.stop(t+.85);
          break;
        }
      }
    }catch(e){}
  }
}

