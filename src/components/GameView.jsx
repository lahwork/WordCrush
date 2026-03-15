import { useState, useEffect, useRef, useCallback } from 'react';
import GameEngine from '../engine/GameEngine.js';
import { saveEnergy, getStarThresholds } from '../data/levels.js';
import WinScreen from './WinScreen.jsx';
import { isValidWord } from '../data/words.js';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const SP_MAP = {
  bomb:    '/assets/Other/Candy Bomb.png',
  rainbow: '/assets/Other/Multicolor Candy.png',
  sentence:'/assets/Other/Star Candy.png',
  freeze:  '/assets/Other/Blue Candy.png',
};

const BOTTOM_H = 74;   // bottom action bar
const TOP_H    = 80;   // compact HUD
const WORD_H   = 68;   // word bar

export default function GameView({ level, energy, onEnergyChange, onEnd, onReturnMap, winData, levels, onPlayNext }) {
  const canvasRef  = useRef(null);
  const engineRef  = useRef(null);
  const imgCacheRef= useRef({ letters:{}, specials:{} });

  const [hudData,   setHudData]   = useState({ score:0, moves:0, wordsFound:0, combo:0, thresholds: getStarThresholds(level) });
  const [timePassed,setTimePassed]= useState(0);
  const [showEnergyPrompt, setShowEnergyPrompt] = useState(false);
  const [showRethinkPrompt, setShowRethinkPrompt] = useState(false);
  const [typedWord, setTypedWord] = useState('');
  const [wordBar,   setWordBar]   = useState({ letters:[], word:'', valid:false, pts:0 });
  const [myEnergy,  setMyEnergy]  = useState(energy);
  const [gameEnded, setGameEnded] = useState(false);
  const [endData,   setEndData]   = useState(null);
  const [showWin,   setShowWin]   = useState(false);
  const [toastVis,  setToastVis]  = useState(false);
  const [comboPopup,setComboPopup]= useState(null); // { val: 2|3|4|5, id: Date.now() }
  const [isTablet,  setIsTablet]  = useState(window.innerWidth >= 600);
  const toastTimer = useRef(null);

  useEffect(() => {
    const handleResize = () => setIsTablet(window.innerWidth >= 600);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  function getImages() {
    const cache = imgCacheRef.current;
    LETTERS.forEach(l => {
      if (!cache.letters[l]) {
        const img = new Image(); img.src = `/assets/Letters/Letter ${l}.png`; cache.letters[l] = img;
      }
    });
    Object.entries(SP_MAP).forEach(([k,v]) => {
      if (!cache.specials[k]) { const img = new Image(); img.src = v; cache.specials[k] = img; }
    });
    return cache;
  }

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const images = getImages();
    const id = setTimeout(() => {
      if (engineRef.current) engineRef.current.destroy();
      engineRef.current = new GameEngine(canvas, level, images.letters, images.specials, {
        onHUD:   d => setHudData(d),
        onWordBar: d => setWordBar(d),
        onEnd:   (stars, score) => {
          setGameEnded(true);
          setEndData({ stars, score, level, timePassed: timePassedRef.current });
          onEnd(stars, score, level);
          if (stars > 0) {
            // Award energy
            const newE = Math.min(myEnergy + 5, 15);
            setMyEnergy(newE); onEnergyChange(newE); saveEnergy(newE);
            setShowWin(true);
          }
        },
        onSuggestHint: () => {
          setToastVis(true);
          clearTimeout(toastTimer.current);
          toastTimer.current = setTimeout(() => setToastVis(false), 4500);
        },
        onWrongGuess: () => {
          setMyEnergy(prev => {
            const nextE = Math.max(0, prev - 1);
            onEnergyChange(nextE); saveEnergy(nextE);
            // We NO LONGER auto-trigger setShowEnergyPrompt here, 
            // as it was interfering with the '3 consecutive wrong' Refocus popup
            return nextE;
          });
        },
        onFailLimit: () => {
          // If they fail 3 times in a row, the rethink prompt dominates
          setShowEnergyPrompt(false); 
          setShowRethinkPrompt(true);
        },
        onCombo: (val) => {
          if (val >= 2) setComboPopup({ val, id: Date.now() });
        },
      });
    }, 60);
    return () => { clearTimeout(id); if (engineRef.current) { engineRef.current.destroy(); engineRef.current = null; } };
  }, [level.id]);

  const timePassedRef = useRef(0);
  useEffect(() => {
    if (gameEnded) return;
    const t = setInterval(() => {
      setTimePassed(p => {
        timePassedRef.current = p + 1;
        return p + 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [gameEnded]);

  const handleHint = useCallback(() => {
    if (!engineRef.current) return;
    if (myEnergy <= 0) {
      setShowEnergyPrompt(true);
      return;
    }
    engineRef.current.triggerHint(myEnergy, newE => {
      setMyEnergy(newE); onEnergyChange(newE); saveEnergy(newE);
    });
  }, [myEnergy]);

  const handleEnergyRecharge = useCallback((e) => {
    e.preventDefault();
    if (isValidWord(typedWord.trim())) {
      const newE = 5;
      setMyEnergy(newE); onEnergyChange(newE); saveEnergy(newE);
      setShowEnergyPrompt(false);
      setTypedWord('');
    } else {
      setTypedWord('');
    }
  }, [typedWord]);

  const handleRethinkRecharge = useCallback((e) => {
    e.preventDefault();
    if (isValidWord(typedWord.trim())) {
      // "proceeds with new 3 energy" per user
      const newE = 3;
      setMyEnergy(newE); onEnergyChange(newE); saveEnergy(newE);
      setShowRethinkPrompt(false);
      setTypedWord('');
    } else {
      setTypedWord('');
    }
  }, [typedWord]);

  const pct = Math.min(100, (hudData.wordsFound / level.targetWords) * 100);
  const thresholds = hudData.thresholds || getStarThresholds(level);

  const min = Math.floor(timePassed / 60);
  const sec = timePassed % 60;
  const timeStr = `${min}:${sec.toString().padStart(2, '0')}`;

  return (
    <div className="view-enter" style={{
      position:'fixed', inset:0, zIndex:10, height: '100dvh',
      display:'flex', flexDirection:'column',
    }}>
      {/* ═══ TOP HUD — compact ═══════════════════════════════════════ */}
      <div style={{
        flexShrink:0, height: TOP_H,
        padding:'8px 14px 0',
        background:'rgba(255,255,255,0.72)',
        backdropFilter:'blur(28px) saturate(1.8)',
        WebkitBackdropFilter:'blur(28px) saturate(1.8)',
        borderBottom:'1px solid rgba(255,255,255,0.9)',
        boxShadow:'0 2px 18px rgba(0,0,0,0.06)',
        position:'relative', zIndex:20,
      }}>
        {/* Level name */}
        <div style={{
          textAlign:'center', fontFamily:"'Fredoka One',sans-serif",
          fontSize:'.92rem', color:'#5b2d8e',
          letterSpacing:'.3px', marginBottom:7,
        }}>
          Level {level.id} — {level.name}
        </div>

        {/* 3 stat pills instead of score/moves */}
        <div style={{display:'flex', gap:6, justifyContent:'center'}}>
          {[
            { label:'Words',  value: `${hudData.wordsFound} / ${level.targetWords}`, color:'#009688' },
            { label:'Time',  value: timeStr, color:'#7b2fff' },
            { label:'Energy', value: `⚡${myEnergy}`, color:'#ff9800' },
          ].map(({label,value,color}) => (
            <div key={label} className="stat-pill" style={{flex:1, maxWidth:120}}>
              <div className="label">{label}</div>
              <div className="value" style={{color}}>{value}</div>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div style={{
          height:6, background:'rgba(155,46,255,0.12)', borderRadius:3,
          marginTop:6, position:'relative', overflow:'visible',
        }}>
          <div style={{
            height:'100%', width:`${pct}%`, borderRadius:3,
            background:'linear-gradient(90deg,#22e86e,#ffd700,#ff8c1a)',
            transition:'width .6s cubic-bezier(0.34,1.56,0.64,1)',
            boxShadow:'0 0 10px rgba(34,232,110,.55)',
          }}/>
          {/* Star markers */}
          {[1,2,3].map(i => {
            const lit = hudData.wordsFound >= thresholds[i];
            const pos = i===1 ? '33.3%' : i===2 ? '66.6%' : '100%';
            return (
              <div key={i} className={`star-shape prog-star${lit?' lit':''}`} style={{
                position:'absolute', top:'50%', left:pos,
                transform:`translate(-50%,-50%) scale(${lit?1.6:1})`,
                width:14, height:14,
                background: lit ? '#ffd700' : 'rgba(155,46,255,0.3)',
              }}/>
            );
          })}
        </div>
      </div>

      {/* ═══ WORD BAR ════════════════════════════════════════════════ */}
      <div style={{
        flexShrink:0, height: WORD_H,
        padding:'0 14px',
        background:'rgba(255,255,255,0.55)',
        backdropFilter:'blur(16px)',
        WebkitBackdropFilter:'blur(16px)',
        borderBottom:'1px solid rgba(255,255,255,0.8)',
        display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center', gap:4,
        position:'relative', zIndex:15,
      }}>
        <div style={{display:'flex',gap:5,justifyContent:'center',alignItems:'center',flexWrap:'nowrap',maxWidth:'100%'}}>
          {wordBar.letters.length === 0 ? (
            <div style={{fontSize:'.8rem',color:'rgba(91,45,142,0.4)',fontFamily:"'Fredoka One',sans-serif"}}>
              Swipe candy letters in a straight line ✦
            </div>
          ) : wordBar.letters.map((item, i) => (
            <div key={i} className={`word-tile-mini${wordBar.valid?' wt-valid':''}`}
              style={{ background:`radial-gradient(circle,${item.glowColor}30 0%,rgba(255,255,255,.85) 70%)`,
                borderColor: wordBar.valid ? '#22e86e' : `rgba(${hexToRgb(item.glowColor)||'155,46,255'},.4)` }}>
              <img src={`/assets/Letters/Letter ${item.letter}.png`} alt={item.letter}
                onError={e=>e.target.style.display='none'}
                style={{width:'80%',height:'80%',objectFit:'contain',position:'relative',zIndex:1}}/>
            </div>
          ))}
        </div>
        {wordBar.letters.length > 0 && (
          <div style={{
            fontSize:'.78rem', fontFamily:"'Fredoka One',sans-serif",
            color: wordBar.valid ? '#22c55e' : '#ef4444',
          }}>
            {wordBar.valid
              ? `✓  ${wordBar.word}  +${wordBar.pts} pts`
              : wordBar.word.length >= 2 ? `"${wordBar.word}" – keep trying!` : 'Keep swiping…'}
          </div>
        )}
        {hudData.combo > 1 && (
          <div className="combo-pop" style={{
            fontFamily:"'Fredoka One',sans-serif", fontSize:'.75rem',
            color:'#ff8c1a', fontWeight:800,
          }}>⚡ ×{hudData.combo} COMBO!</div>
        )}
      </div>

      {/* ═══ CANVAS AREA ═════════════════════════════════════════════ */}
      <div style={{
        flex:1,
        display:'flex', alignItems:'center', justifyContent:'center',
        position:'relative', zIndex:10,
        padding:8,
      }}>
        {/* Apple liquid glass board frame wrapper */}
        <div style={{
          position: 'relative',
          display:'flex', alignItems:'center', justifyContent:'center',
        }}>
          {/* Glass background plate — removing CSS blur for buttery smooth iOS tablet performance */}
          <div style={{
            position:'absolute',
            inset: 40,
            borderRadius:28,
            border:'1px solid rgba(255,255,255,0.95)',
            boxShadow: '0 24px 60px rgba(0,0,0,0.1), inset 0 2px 24px rgba(255,255,255,0.7)',
            background:'radial-gradient(120% 120% at 50% 0%, rgba(255,255,255,0.95) 0%, rgba(240,248,255,0.85) 100%)',
            transform:'perspective(800px) rotateX(2.5deg)',
            pointerEvents:'none',
            zIndex: 1,
          }}/>
          {/* Canvas itself */}
          <canvas
            ref={canvasRef}
            style={{ 
              display:'block', touchAction:'none', cursor:'crosshair',
              position:'relative', zIndex:2,
              transform:'perspective(800px) rotateX(2.5deg)',
            }}
          />
        </div>
      </div>

      {/* ═══ ACTION BAR (BOTTOM OR LEFT SIDEBAR) ═══════════════════ */}
      <div style={{
        flexShrink:0,
        height: isTablet ? 'auto' : BOTTOM_H,
        width: isTablet ? 100 : '100%',
        position: isTablet ? 'absolute' : 'relative',
        left: isTablet ? 12 : 0,
        top: isTablet ? '50%' : 'auto',
        transform: isTablet ? 'translateY(-50%)' : 'none',
        display:'flex', 
        flexDirection: isTablet ? 'column' : 'row',
        alignItems:'center', justifyContent: isTablet ? 'center' : 'space-around',
        padding: isTablet ? '20px 10px' : '0 20px',
        background:'rgba(255,255,255,0.88)',
        backdropFilter:'blur(28px) saturate(2)',
        WebkitBackdropFilter:'blur(28px) saturate(2)',
        border: isTablet ? '1px solid rgba(255,255,255,0.95)' : 'none',
        borderTop: isTablet ? 'none' : '1px solid rgba(255,255,255,0.95)',
        borderRadius: isTablet ? 24 : 0,
        boxShadow: isTablet ? '0 10px 40px rgba(0,0,0,0.1)' : '0 -4px 24px rgba(0,0,0,0.07)',
        zIndex:20,
        gap: 16,
      }}>
        {/* Home button */}
        <button
          onClick={onReturnMap}
          style={{
            width: isTablet ? '100%' : 'auto',
            flex: isTablet ? 'none' : 1, 
            maxWidth:140, height:60, borderRadius:18,
            cursor:'pointer',
            background:'linear-gradient(135deg,rgba(91,45,142,0.12),rgba(155,46,255,0.15))',
            border:'1.5px solid rgba(155,46,255,0.2)',
            display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:4,
            transition:'all .22s cubic-bezier(0.34,1.56,0.64,1)',
            color:'#5b2d8e',
          }}
          onMouseEnter={e=>e.currentTarget.style.transform='scale(1.07)'}
          onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}
          onMouseDown={e=>e.currentTarget.style.transform='scale(0.93)'}
          onMouseUp={e=>e.currentTarget.style.transform='scale(1.07)'}
        >
          {/* House icon — CSS-drawn */}
          <div style={{position:'relative',width:22,height:18}}>
            <div style={{width:22,height:13,background:'linear-gradient(135deg,#9b2eff,#ff6ec7)',
              clipPath:'polygon(0 40%,50% 0%,100% 40%,100% 100%,0 100%)',
              borderRadius:'0 0 3px 3px'}}/>
          </div>
          <span style={{fontFamily:"'Fredoka One',sans-serif",fontSize:'.72rem',letterSpacing:'.3px'}}>
            Map
          </span>
        </button>

        {/* Words found — center badge */}
        <div style={{
          display:'flex', flexDirection:'column', alignItems:'center',
          fontFamily:"'Fredoka One',sans-serif", color:'rgba(91,45,142,0.5)',
          fontSize:'.65rem',
        }}>
          <div style={{fontSize:'1.2rem',color:'#5b2d8e'}}>{Math.floor((hudData.wordsFound/level.targetWords)*100)}%</div>
          Complete
        </div>

        {/* Hint button */}
        <button
          onClick={handleHint}
          style={{
            width: isTablet ? '100%' : 'auto',
            flex: isTablet ? 'none' : 1, 
            maxWidth:160, height:60, borderRadius:18,
            border:'none', cursor:'pointer',
            background: myEnergy>0
              ? 'linear-gradient(135deg,#ffd700,#ff9800)'
              : 'rgba(200,200,200,0.8)',
            boxShadow: myEnergy>0 ? '0 4px 18px rgba(255,152,0,0.35)' : 'none',
            display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:4,
            transition:'all .22s cubic-bezier(0.34,1.56,0.64,1)',
            position:'relative',
          }}
          onMouseEnter={e=>{ e.currentTarget.style.transform='scale(1.07)'; }}
          onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}
          onMouseDown={e=>{ e.currentTarget.style.transform='scale(0.93)'; }}
          onMouseUp={e=>{ e.currentTarget.style.transform='scale(1.07)'; }}
        >
          {/* Light bulb icon */}
          <div style={{position:'relative',width:16,height:20}}>
            <div style={{position:'absolute',top:0,left:'50%',transform:'translateX(-50%)',
              width:14,height:14,background:'rgba(255,255,255,0.9)',borderRadius:'50% 50% 20% 20%'}}/>
            <div style={{position:'absolute',bottom:0,left:'50%',transform:'translateX(-50%)',
              width:10,height:7,background:'rgba(255,255,255,0.7)',borderRadius:'0 0 4px 4px'}}/>
          </div>
          <span style={{fontFamily:"'Fredoka One',sans-serif",fontSize:'.72rem',
            color: myEnergy>0?'#3d1500':'#333',letterSpacing:'.3px'}}>
            {myEnergy>0 ? 'Hint (-1⚡)' : 'Recharge'}
          </span>
          {myEnergy <= 0 && (
            <div style={{position:'absolute',top:-6,right:-6,background:'#ff3f52',
              color:'#fff',borderRadius:8,padding:'2px 6px',fontSize:'.55rem',
              fontFamily:"'Fredoka One',sans-serif"}}>0 Energy!</div>
          )}
        </button>
      </div>

      {/* Hint toast */}
      <div className={`hint-toast${toastVis?' visible':''}`}>
        Tap Hint to reveal hidden words in the grid!
      </div>

      {/* BIG COMBO POPUPS OVERLAY */}
      {comboPopup && (
        <div key={comboPopup.id} className="mega-combo-pop" style={{
          position:'fixed', top:'45%', left:'50%', transform:'translate(-50%,-50%)',
          zIndex: 800, pointerEvents:'none',
          fontFamily:"'Fredoka One',sans-serif", textAlign:'center',
          animation: 'comboBlast 1.2s cubic-bezier(0.34,1.56,0.64,1) both'
        }}>
          {comboPopup.val === 2 && <div style={{fontSize:'4rem',color:'#facc15',textShadow:'0 8px 30px rgba(0,0,0,0.3)',WebkitTextStroke:'3px #a16207'}}><span style={{fontSize:'3rem'}}>⭐</span> 2X <span style={{fontSize:'3rem'}}>⭐</span></div>}
          {comboPopup.val === 3 && <div style={{fontSize:'5rem',color:'#f97316',textShadow:'0 8px 30px rgba(0,0,0,0.3)',WebkitTextStroke:'3px #9a3412'}}><span style={{fontSize:'3.5rem'}}>🔥</span> 3X <span style={{fontSize:'3.5rem'}}>🔥</span></div>}
          {comboPopup.val === 4 && <div style={{fontSize:'6rem',color:'#ef4444',textShadow:'0 10px 40px rgba(0,0,0,0.4)',WebkitTextStroke:'4px #7f1d1d'}}><span style={{fontSize:'4rem'}}>🚀</span> 4X <span style={{fontSize:'4rem'}}>🚀</span></div>}
          {comboPopup.val === 5 && <div style={{fontSize:'7rem',color:'#ec4899',textShadow:'0 10px 50px rgba(0,0,0,0.5)',WebkitTextStroke:'5px #831843'}}><span style={{fontSize:'4.5rem'}}>💥</span> 5X <span style={{fontSize:'4.5rem'}}>💥</span></div>}
          {comboPopup.val >= 6 && <div style={{fontSize:'8rem',color:'#06b6d4',textShadow:'0 10px 60px rgba(0,255,255,0.6)',WebkitTextStroke:'6px #083344'}}><span style={{fontSize:'5rem'}}>💎</span> {comboPopup.val}X <span style={{fontSize:'5rem'}}>💎</span></div>}
        </div>
      )}

      {/* Win celebration video */}
      {showWin && <WinScreen onDone={() => setShowWin(false)} />}

      {/* Energy recharge modal */}
      {showEnergyPrompt && (
        <div className="overlay-backdrop" style={{zIndex:900}}>
          <div className="overlay-panel" style={{
            width: '90vw', maxWidth: '400px', padding: '24px', textAlign: 'center',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
          }}>
            <h2 style={{fontFamily:"'Fredoka One',sans-serif", color:'#ff3f52', marginBottom: '16px', fontSize: '1.8rem'}}>
              Out of Energy!
            </h2>
            <p style={{fontSize: '1.1rem', color:'#5b2d8e', marginBottom: '24px'}}>
              Type a word you saw on the board to refill your energy!
            </p>
            <form onSubmit={handleEnergyRecharge} style={{width: '100%'}}>
              <input 
                type="text" 
                value={typedWord} 
                onChange={e=>setTypedWord(e.target.value)} 
                placeholder="Type a word here..."
                autoComplete="off"
                style={{
                  width:'100%', padding:'12px', fontSize:'1.2rem', textAlign:'center',
                  borderRadius:12, border:'2px solid #5b2d8e', marginBottom:'20px',
                  fontFamily:"'Fredoka One',sans-serif", textTransform:'uppercase'
                }}
              />
              <div style={{display:'flex', gap:10, justifyContent:'center'}}>
                <button type="submit" className="btn-candy btn-primary-candy" style={{flex:1, fontSize: '1.1rem', padding: '12px'}}>Submit</button>
                <button type="button" className="btn-candy btn-secondary-candy" onClick={()=>setShowEnergyPrompt(false)} style={{flex:1, fontSize: '1.1rem', padding: '12px'}}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Force-Rethink modal after 3 mistakes */}
      {showRethinkPrompt && (
        <div className="overlay-backdrop" style={{zIndex:900}}>
          <div className="overlay-panel" style={{
            width: '90vw', maxWidth: '400px', padding: '24px', textAlign: 'center',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
          }}>
            <h2 style={{fontFamily:"'Fredoka One',sans-serif", color:'#ff8c1a', marginBottom: '16px', fontSize: '1.8rem'}}>
              Let's Refocus!
            </h2>
            <p style={{fontSize: '1.1rem', color:'#5b2d8e', marginBottom: '24px'}}>
              You seem a bit stuck. Type any meaningful word you can see on the board to reset and get 3 Energy!
            </p>
            <form onSubmit={handleRethinkRecharge} style={{width: '100%'}}>
              <input 
                type="text" 
                value={typedWord} 
                onChange={e=>setTypedWord(e.target.value)} 
                placeholder="Type word to continue..."
                autoComplete="off"
                style={{
                  width:'100%', padding:'12px', fontSize:'1.2rem', textAlign:'center',
                  borderRadius:12, border:'2px solid #ff8c1a', marginBottom:'20px',
                  fontFamily:"'Fredoka One',sans-serif", textTransform:'uppercase'
                }}
              />
              <div style={{display:'flex', gap:10, justifyContent:'center'}}>
                {/* Notice - NO Cancel button here, forcing completion */}
                <button type="submit" className="btn-candy btn-primary-candy" style={{width:'100%', fontSize: '1.1rem', padding: '12px'}}>Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Game end overlay */}
      {gameEnded && endData && !showWin && (
        <GameEndOverlay
          endData={endData}
          levels={levels}
          onReturnMap={onReturnMap}
          onNext={nextLv => { onReturnMap(); setTimeout(()=>onPlayNext(nextLv), 80); }}
        />
      )}
    </div>
  );
}

// Tiny hex→rgb util for border colors
function hexToRgb(hex) {
  if (!hex || !hex.startsWith('#')) return null;
  const r = parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}

function GameEndOverlay({ endData, levels, onReturnMap, onNext }) {
  const { stars, score, level } = endData;
  const won = stars > 0;
  const nextLv = levels.find(l => l.id === level.id + 1);
  const [shownStars, setShownStars] = useState([false,false,false]);

  useEffect(() => {
    [0.3,0.65,1.0].forEach((d,i) => {
      if (stars > i) setTimeout(() => setShownStars(p => { const n=[...p]; n[i]=true; return n; }), d*1000);
    });
  }, []);

  return (
    <div className="overlay-backdrop">
      <div className="overlay-panel">
        {/* Trophy candy */}
        <img
          src={won ? '/assets/Other/Star Candy.png' : '/assets/Other/Donut Candy.png'}
          alt=""
          style={{
            width:80, height:80, objectFit:'contain', margin:'0 auto 14px', display:'block',
            animation:'candyBob 2.5s ease-in-out infinite',
            filter:'drop-shadow(0 4px 20px rgba(155,46,255,0.4))',
          }}
        />

        <div style={{
          fontFamily:"'Fredoka One',sans-serif", fontSize:'1.75rem', marginBottom:4,
          background: `linear-gradient(135deg,${won?'#9b2eff,#ff6ec7':'#ff3f52,#ff8c1a'})`,
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
        }}>
          {won ? 'Wonderful! 🎉' : 'So close!'}
        </div>

        <div style={{fontSize:'1.05rem', color:'rgba(45,27,78,0.6)', marginBottom:16}}>
          Time Taken: <strong style={{color:'#5b2d8e'}}>{Math.floor((endData.timePassed||0)/60)}:{(endData.timePassed||0)%60 < 10 ? '0' : ''}{(endData.timePassed||0)%60}</strong>
        </div>

        <div style={{display:'flex', justifyContent:'center', gap:16, marginBottom:16}}>
          {[0,1,2].map(i => (
            <div key={i} className={`star-shape result-star-item${shownStars[i]?' earned':''}`}/>
          ))}
        </div>

        {won && (
          <div style={{
            display:'inline-flex', alignItems:'center', gap:6,
            background:'linear-gradient(135deg,rgba(34,232,110,.15),rgba(0,212,170,.15))',
            border:'1px solid rgba(34,232,110,.3)',
            borderRadius:20, padding:'7px 16px', marginBottom:16, fontSize:'.85rem', color:'#15803d',
            fontWeight:700,
          }}>
            ⚡ +5 energy earned!
          </div>
        )}

        <div style={{display:'flex', flexWrap:'wrap', justifyContent:'center', gap:10}}>
          {won && nextLv && (
            <button className="btn-candy btn-primary-candy" onClick={() => onNext(nextLv)} style={{minWidth:140}}>
              Next Level →
            </button>
          )}
          <button className="btn-candy btn-secondary-candy" onClick={onReturnMap} style={{minWidth:110}}>
            {won ? 'Back to Map' : 'Try Again'}
          </button>
        </div>

        <style>{`@keyframes candyBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}`}</style>
      </div>
    </div>
  );
}
