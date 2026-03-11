// WordCrush – UI Controller
// Handles: loading video, win video, candy background scene, map, overlays
(function () {
  'use strict';

  // ── Candy scene items ──────────────────────────────────────────────
  // Each entry: { src, size range, count }
  // Real user-provided candy assets from assets/Other/
  const CANDY_ASSETS = [
    'assets/Other/Lolipop Candy.png',
    'assets/Other/Gummybear Candy.png',
    'assets/Other/Donut Candy.png',
    'assets/Other/Orange Candy.png',
    'assets/Other/Blue Candy.png',
    'assets/Other/Star Candy.png',
    'assets/Other/Jellybeans Candy.png',
    'assets/Other/Multicolor Candy.png',
    'assets/Other/Orange Candy 2.png',
    'assets/Other/Gift Candy.png',
    'assets/Other/Candy Bomb.png',
    'assets/Other/Lolipop Candy.png',
    'assets/Other/Gummybear Candy.png',
    'assets/Other/Donut Candy.png',
    'assets/Other/Star Candy.png',
    'assets/Other/Blue Candy.png',
    'assets/Other/Jellybeans Candy.png',
    'assets/Other/Multicolor Candy.png',
    'assets/Other/Orange Candy.png',
    'assets/Other/Gift Candy.png',
  ];

  // ── Loading screen ──────────────────────────────────────────────────
  function setupLoadingScreen() {
    const screen = document.getElementById('loadingScreen');
    const video  = document.getElementById('loadingVideo');

    if (!screen) { bootApp(); return; }

    let dismissed = false;

    function hideLoading() {
      if (dismissed) return;
      dismissed = true;
      screen.style.transition = 'opacity 0.55s ease';
      screen.style.opacity = '0';
      setTimeout(() => {
        screen.classList.add('hidden');
        bootApp();
      }, 580);
    }

    // Tap / click anywhere to skip
    screen.addEventListener('click', hideLoading, { once: true });
    screen.addEventListener('touchend', hideLoading, { once: true });

    if (video) {
      // Stop at 5 seconds
      video.addEventListener('timeupdate', () => {
        if (video.currentTime >= 5) hideLoading();
      });
      // Video ended naturally (if shorter than 5s)
      video.addEventListener('ended', hideLoading, { once: true });
      // If video can't load — just skip immediately
      video.addEventListener('error', hideLoading, { once: true });
      video.play().catch(hideLoading);
    }

    // Hard fallback: always dismiss after 6 seconds
    setTimeout(hideLoading, 6000);
  }

  // ── Win video ──────────────────────────────────────────────────────
  function showWinVideo(onDone) {
    const overlay = document.getElementById('winScreen');
    const video   = document.getElementById('winVideo');

    if (!overlay || !video) { onDone(); return; }

    overlay.classList.remove('hidden');
    // Fade in
    requestAnimationFrame(() => {
      overlay.style.opacity = '1';
    });

    let done = false;
    function finish() {
      if (done) return; done = true;
      video.pause();
      overlay.style.transition = 'opacity 0.5s';
      overlay.style.opacity = '0';
      setTimeout(() => {
        overlay.classList.add('hidden');
        onDone();
      }, 520);
    }

    overlay.addEventListener('click', finish, { once: true });
    overlay.addEventListener('touchend', finish, { once: true });
    video.addEventListener('ended', finish, { once: true });
    video.addEventListener('error', finish, { once: true });
    video.currentTime = 0;
    video.play().catch(finish);

    // Safety fallback
    setTimeout(finish, 12000);
  }

  // ── Candy scene builder ─────────────────────────────────────────────
  function buildCandyScene() {
    const scene = document.getElementById('candyScene');
    if (!scene) return;

    // ─ Static scattered decorations (always visible, low opacity) ─
    const staticPositions = [
      { x: 5,  y: 8,  size: 90,  rot: -15, opacity: 0.18, pr: '8deg'  },
      { x: 82, y: 5,  size: 75,  rot: 20,  opacity: 0.15, pr: '-6deg' },
      { x: 15, y: 55, size: 65,  rot: 30,  opacity: 0.12, pr: '10deg' },
      { x: 75, y: 60, size: 80,  rot: -25, opacity: 0.16, pr: '-8deg' },
      { x: 45, y: 3,  size: 55,  rot: 10,  opacity: 0.10, pr: '5deg'  },
      { x: 90, y: 35, size: 60,  rot: -40, opacity: 0.12, pr: '12deg' },
      { x: 3,  y: 82, size: 70,  rot: 45,  opacity: 0.14, pr: '-10deg'},
      { x: 55, y: 85, size: 85,  rot: -10, opacity: 0.16, pr: '7deg'  },
      { x: 28, y: 28, size: 50,  rot: 22,  opacity: 0.09, pr: '-5deg' },
      { x: 68, y: 15, size: 55,  rot: -18, opacity: 0.10, pr: '9deg'  },
      { x: 38, y: 70, size: 65,  rot: 35,  opacity: 0.11, pr: '-7deg' },
      { x: 92, y: 78, size: 72,  rot: -30, opacity: 0.13, pr: '11deg' },
    ];

    staticPositions.forEach((pos, i) => {
      const img = document.createElement('img');
      img.src = CANDY_ASSETS[i % CANDY_ASSETS.length];
      img.className = 'candy-decor';
      img.alt = '';
      img.style.cssText = `
        left:${pos.x}%; top:${pos.y}%;
        width:${pos.size}px; height:${pos.size}px;
        transform: rotate(${pos.rot}deg);
        opacity:${pos.opacity};
        --pr: ${pos.pr};
        animation-delay: ${(i * 0.7).toFixed(1)}s;
        animation-duration: ${(3.5 + i * 0.4).toFixed(1)}s;
      `;
      img.onerror = () => { img.style.display = 'none'; };
      scene.appendChild(img);
    });

    // ─ Floating rising candies (continuously spawned) ─
    let floatIndex = 0;
    function spawnFloat() {
      const el = document.createElement('img');
      el.src = CANDY_ASSETS[floatIndex % CANDY_ASSETS.length];
      el.alt = '';
      floatIndex++;

      const size   = 44 + Math.floor(Math.random() * 52); // 44-96px
      const left   = 2  + Math.random() * 96;              // 2-98%
      const dur    = 10  + Math.random() * 14;              // 10-24s
      const delay  = Math.random() * 2;
      const rot    = (Math.random() - 0.5) * 120;          // -60 to +60deg
      const sway   = (Math.random() - 0.5) * 60 + 'px';

      el.style.cssText = `
        position: absolute;
        left: ${left}%; bottom: -120px;
        width: ${size}px; height: ${size}px;
        object-fit: contain;
        opacity: 0;
        pointer-events: none;
        --rot: ${rot}deg;
        --sway: ${sway};
        animation:
          floatUp ${dur}s ${delay}s linear forwards,
          sway ${(dur * 0.6).toFixed(1)}s ${delay}s ease-in-out infinite alternate;
        will-change: transform, opacity;
      `;
      el.onerror = () => el.remove();
      scene.appendChild(el);

      // Remove after animation
      setTimeout(() => el.remove(), (dur + delay + 1) * 1000);
    }

    // Spawn initial batch
    for (let i = 0; i < 6; i++) {
      setTimeout(spawnFloat, i * 1200);
    }
    // Then keep spawning every 3s
    setInterval(spawnFloat, 3000);
  }

  // ── Map builder ──────────────────────────────────────────────────────
  // Maps candy asset to world theme (by index)
  const WORLD_CANDY = [
    'assets/Other/Orange Candy.png',    // world 1
    'assets/Other/Star Candy.png',      // world 2
    'assets/Other/Lolipop Candy.png',   // world 3
  ];

  // Candy to use on level nodes (cycles through all 11 candies)
  const NODE_CANDIES = [
    'assets/Other/Gummybear Candy.png',
    'assets/Other/Donut Candy.png',
    'assets/Other/Blue Candy.png',
    'assets/Other/Orange Candy.png',
    'assets/Other/Star Candy.png',
    'assets/Other/Lolipop Candy.png',
    'assets/Other/Jellybeans Candy.png',
    'assets/Other/Multicolor Candy.png',
    'assets/Other/Orange Candy 2.png',
    'assets/Other/Gift Candy.png',
    'assets/Other/Candy Bomb.png',
  ];

  function buildMap() {
    const container = document.getElementById('mapContainer');
    if (!container) return;
    container.innerHTML = '';

    const LV = window.WordCrushLevels;
    LV.loadProgress();

    const worlds    = [...new Set(LV.levels.map(l => l.world))];
    const worldNames= ['Candy Cane Lane', 'Chocolate Mountain', 'Rainbow Ridge'];
    const worldGrad = [
      'linear-gradient(135deg,#ff4fa3,#a855f7)',
      'linear-gradient(135deg,#92400e,#d97706)',
      'linear-gradient(135deg,#7c3aed,#db2777)',
    ];
    const positions = ['left', 'center', 'right', 'center', 'left'];

    worlds.forEach((wid, wi) => {
      const section = document.createElement('div');
      section.className = 'world-section';

      // Banner
      section.innerHTML = `
        <div class="world-banner">
          <div class="world-title" style="background:${worldGrad[wi]};-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">
            World ${wid} – ${worldNames[wi] || ''}
          </div>
          <div class="world-subtitle">Complete levels to progress</div>
        </div>`;

      const path = document.createElement('div');
      path.className = 'level-path';

      LV.getWorldLevels(wid).forEach((lv, li) => {
        if (li > 0) {
          const conn = document.createElement('div');
          conn.className = 'path-connector';
          path.appendChild(conn);
        }

        const seg  = document.createElement('div');
        seg.className = `path-segment ${positions[li % positions.length]}`;

        const unlocked  = LV.isLevelUnlocked(lv.id);
        const completed = lv.stars > 0;
        const isBoss    = lv.name.toLowerCase().includes('boss');

        const node = document.createElement('div');
        node.className = 'level-node' +
          (completed ? ' completed' : unlocked ? ' unlocked' : ' locked') +
          (isBoss ? ' boss' : '');
        node.dataset.lid = lv.id;

        // Stars display
        const starsHtml = [1, 2, 3].map(s =>
          `<div class="node-star ${lv.stars >= s ? 'lit' : ''}"></div>`
        ).join('');

        // Candy image background
        const candySrc = NODE_CANDIES[lv.id % NODE_CANDIES.length];

        node.innerHTML = `
          <img class="node-candy-img" src="${candySrc}" alt="" />
          <div class="node-content">
            ${unlocked
              ? `<div class="node-num">${lv.id}</div>
                 <div class="node-stars-row">${starsHtml}</div>`
              : `<div class="node-lock"></div>`
            }
          </div>`;

        if (unlocked) {
          node.addEventListener('click', () => openLevelStart(lv));
        }

        seg.appendChild(node);
        path.appendChild(seg);
      });

      section.appendChild(path);
      container.appendChild(section);
    });

    // Update totals
    const LV2 = window.WordCrushLevels;
    const totalStars = LV2.levels.reduce((s, l) => s + l.stars, 0);
    const tsEl = document.getElementById('totalStars');
    if (tsEl) tsEl.textContent = totalStars;

    const energy = getEnergy();
    updateEnergyUI(energy);
  }

  // ── Level start overlay ──────────────────────────────────────────────
  function openLevelStart(lv) {
    window._pendingLevel = lv;
    const o = document.getElementById('levelStartOverlay');
    if (!o) return;

    document.getElementById('startLevelName').textContent = lv.name;
    document.getElementById('startLevelNum').textContent  = `Level ${lv.id}`;
    document.getElementById('startLevelDesc').textContent = lv.description;
    document.getElementById('startMoves').textContent     = lv.moves;
    document.getElementById('startTarget').textContent    = lv.targetScore.toLocaleString();

    const hi = window.WordCrushLevels.getHighScore(lv.id);
    document.getElementById('startBest').textContent = hi ? hi.toLocaleString() : '—';

    const energy = getEnergy();
    const svEl = document.getElementById('startEnergyVal');
    if (svEl) svEl.textContent = energy;

    // Set candy image on start overlay
    const icon = document.getElementById('startCandyIcon');
    if (icon) {
      const src = NODE_CANDIES[lv.id % NODE_CANDIES.length];
      icon.style.backgroundImage = `url('${src}')`;
      icon.style.backgroundSize = 'contain';
      icon.style.backgroundRepeat = 'no-repeat';
      icon.style.backgroundPosition = 'center';
    }

    o.classList.add('visible');
  }

  function closeLevelStart() {
    document.getElementById('levelStartOverlay')?.classList.remove('visible');
  }

  function startLevel() {
    const lv = window._pendingLevel;
    if (!lv) return;
    closeLevelStart();
    showView('gameView');
    setTimeout(() => {
      window.WordCrushGame.init(lv.id);
    }, 80);
  }

  // ── Game end ─────────────────────────────────────────────────────────
  function showGameEnd(stars, score, level) {
    const won = stars > 0;

    if (won) {
      // Play win video first, then show overlay
      showWinVideo(() => showEndOverlay(stars, score, level, won));
    } else {
      showEndOverlay(stars, score, level, won);
    }
  }

  function showEndOverlay(stars, score, level, won) {
    const o = document.getElementById('gameOverlay');
    if (!o) return;

    document.getElementById('overlayTitle').textContent = won ? 'Great work!' : 'Keep going!';
    document.getElementById('overlayScore').textContent = `Score: ${score.toLocaleString()}`;

    // Stars animation
    const starsEl = document.getElementById('overlayStars');
    if (starsEl) {
      const starDivs = starsEl.querySelectorAll('.result-star');
      starDivs.forEach((s, i) => {
        s.classList.remove('earned');
        if (stars > i) {
          setTimeout(() => s.classList.add('earned'), 300 + i * 350);
        }
      });
    }

    // Energy reward
    const energyMsg = document.getElementById('overlayEnergyMsg');
    if (energyMsg) energyMsg.textContent = won ? '+2 energy earned!' : '';

    // Next button
    const nextBtn = document.getElementById('btnNext');
    if (nextBtn) {
      const nextLv = window.WordCrushLevels.getLevel(level.id + 1);
      nextBtn.style.display = (nextLv && won) ? '' : 'none';
      nextBtn._nextLv = nextLv;
    }

    o.classList.add('visible');
  }

  // ── View switching ───────────────────────────────────────────────────
  function showView(id) {
    document.querySelectorAll('.view').forEach(v => {
      v.classList.toggle('hidden', v.id !== id);
    });
  }

  function returnToMap() {
    showView('mapView');
    buildMap();
  }

  // ── Energy helpers ────────────────────────────────────────────────────
  function getEnergy() {
    try { return Math.max(0, Math.min(10, parseInt(localStorage.getItem('wc_energy') || '5'))); }
    catch { return 5; }
  }

  function updateEnergyUI(e) {
    const mapEl = document.getElementById('mapEnergy');
    const gameEl = document.getElementById('energyCount');
    if (mapEl) mapEl.textContent = e;
    if (gameEl) gameEl.textContent = e;
  }

  // ── HUD buttons ───────────────────────────────────────────────────────
  function setupButtons() {
    // Hint button
    document.getElementById('hintBtn')?.addEventListener('click', () => {
      if (window.WordCrushGame) window.WordCrushGame.hint();
    });

    // Menu /back to map
    document.getElementById('menuBtn')?.addEventListener('click', () => {
      const state = window.WordCrushGame?.getState?.();
      if (state && !state.gameOver) {
        if (!confirm('Leave this level? Your progress will be lost.')) return;
      }
      document.getElementById('gameOverlay')?.classList.remove('visible');
      returnToMap();
    });

    // Game end buttons
    document.getElementById('btnNext')?.addEventListener('click', () => {
      const btn = document.getElementById('btnNext');
      const nextLv = btn?._nextLv;
      document.getElementById('gameOverlay')?.classList.remove('visible');
      if (nextLv) openLevelStart(nextLv);
    });

    document.getElementById('btnRetry')?.addEventListener('click', () => {
      document.getElementById('gameOverlay')?.classList.remove('visible');
      setTimeout(() => window.WordCrushGame?.reset?.(), 80);
    });

    document.getElementById('btnMapFromEnd')?.addEventListener('click', () => {
      document.getElementById('gameOverlay')?.classList.remove('visible');
      returnToMap();
    });

    // Level start
    document.getElementById('btnPlay')?.addEventListener('click', startLevel);
    document.getElementById('btnStartClose')?.addEventListener('click', closeLevelStart);
  }

  // ── Sparkle bg CSS animation injection ───────────────────────────────
  function injectFloatCSS() {
    if (document.getElementById('floatKeyframes')) return;
    const style = document.createElement('style');
    style.id = 'floatKeyframes';
    style.textContent = `
      @keyframes floatUp {
        0%   { transform: translateY(0) rotate(0deg) scale(1);   opacity: 0; }
        8%   { opacity: 0.5; }
        92%  { opacity: 0.45; }
        100% { transform: translateY(-110vh) rotate(var(--rot,30deg)) scale(0.8); opacity: 0; }
      }
      @keyframes sway {
        0%  { margin-left: 0; }
        100%{ margin-left: var(--sway, 20px); }
      }
      @keyframes gentlePulse {
        0%  { opacity: var(--op1, 0.10); transform: scale(1) rotate(0deg); }
        100%{ opacity: var(--op2, 0.18); transform: scale(1.07) rotate(var(--pr, 5deg)); }
      }
      .candy-decor {
        position: absolute;
        object-fit: contain;
        pointer-events: none;
        animation: gentlePulse 4s ease-in-out infinite alternate;
      }
    `;
    document.head.appendChild(style);
  }

  // ── Boot sequence ─────────────────────────────────────────────────────
  function bootApp() {
    window.WordCrushLevels?.loadProgress?.();
    buildCandyScene();
    buildMap();
    setupButtons();
    showView('mapView');
  }

  // ── Expose globally ───────────────────────────────────────────────────
  window.WordCrushApp = {
    showGameEnd,
    returnToMap,
    openLevelStart,
    buildMap,
    updateEnergyUI,
    getEnergy,
  };

  // ── Init on DOM ready ─────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    injectFloatCSS();
    setupLoadingScreen();
    // bootApp() is called by setupLoadingScreen() after video dismissal
  });

})();
