import { useState, useEffect, useCallback, useRef } from 'react';
import { loadProgress, getEnergy } from './data/levels.js';
import LoadingScreen   from './components/LoadingScreen.jsx';
import CandyScene      from './components/CandyScene.jsx';
import MapView         from './components/MapView.jsx';
import GameView        from './components/GameView.jsx';
import FillLettersView from './components/FillLettersView.jsx';

export default function App() {
  const [view, setView]     = useState('loading'); // loading | map | game
  const [levels, setLevels] = useState(() => loadProgress());
  const [energy, setEnergy] = useState(() => getEnergy());
  const [activeLevel, setActiveLevel] = useState(null);
  const [winData, setWinData]         = useState(null); // {stars, score, level}

  const refreshLevels = useCallback(() => setLevels(loadProgress()), []);

  function handleLoadingDone() { setView('map'); }

  function handlePlayLevel(lv) {
    setActiveLevel(lv);
    setWinData(null);
    setView('game');
  }

  function handleGameEnd(stars, score, level) {
    setWinData({ stars, score, level });
    refreshLevels();
  }

  function handleReturnToMap() {
    setView('map');
    refreshLevels();
  }

  return (
    <>
      {/* Rainbow edge accents */}
      <div className="candy-strip-top"   aria-hidden="true" />
      <div className="candy-strip-bottom" aria-hidden="true" />

      {/* 3D Scene (always visible behind content) */}
      <div className="scene-stage" aria-hidden="true">
        <div className="scene-bg" />
        <CandyScene />
      </div>

      {/* Views */}
      {view === 'loading' && (
        <LoadingScreen onDone={handleLoadingDone} />
      )}

      {view === 'map' && (
        <MapView
          key="map"
          levels={levels}
          energy={energy}
          onPlay={handlePlayLevel}
        />
      )}

      {view === 'game' && activeLevel && (
        activeLevel.gameType === 'fill_letters' ? (
          <FillLettersView
            key={`game-fill-${activeLevel.id}`}
            level={activeLevel}
            energy={energy}
            onEnergyChange={setEnergy}
            onEnd={handleGameEnd}
            onReturnMap={handleReturnToMap}
            winData={winData}
            levels={levels}
            onPlayNext={lv => handlePlayLevel(lv)}
          />
        ) : (
          <GameView
            key={`game-${activeLevel.id}`}
            level={activeLevel}
            energy={energy}
            onEnergyChange={setEnergy}
            onEnd={handleGameEnd}
            onReturnMap={handleReturnToMap}
            winData={winData}
            levels={levels}
            onPlayNext={lv => handlePlayLevel(lv)}
          />
        )
      )}
    </>
  );
}
