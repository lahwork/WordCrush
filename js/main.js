// WordCrush – main.js (thin shim, actual boot is in ui.js)
// Keep this only for backward-compatibility references.
// All map/overlay/video logic lives in ui.js.
(function () {
  'use strict';
  // ui.js handles everything. This file intentionally minimal.
  // Expose helpers used by game.js callbacks:
  window.WordCrushMain = {
    onGameEnd: function (stars, score, level) {
      if (window.WordCrushApp) {
        window.WordCrushApp.showGameEnd(stars, score, level);
      }
    }
  };
})();
