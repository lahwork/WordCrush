import React, { useState, useEffect, useRef } from 'react';
import WinScreen from './WinScreen.jsx';
import { saveEnergy } from '../data/levels.js';

const BOTTOM_H = 74;   // bottom action bar
const TOP_H    = 80;   // compact HUD

export default function FillLettersView({ level, energy, onEnergyChange, onEnd, onReturnMap, winData, levels, onPlayNext }) {
  const [currentSentenceIdx, setCurrentSentenceIdx] = useState(0);
  const [myEnergy, setMyEnergy] = useState(energy);
  const [gameEnded, setGameEnded] = useState(false);
  const [endData, setEndData] = useState(null);
  const [showWin, setShowWin] = useState(false);
  const [wrongShake, setWrongShake] = useState(false);
  const [showEnergyPrompt, setShowEnergyPrompt] = useState(false);
  const [typedWord, setTypedWord] = useState('');
  const [timePassed, setTimePassed] = useState(0);
  const timePassedRef = useRef(0);
  
  // Audio state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTablet, setIsTablet] = useState(window.innerWidth >= 600);

  useEffect(() => {
    const handleResize = () => setIsTablet(window.innerWidth >= 600);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const sentenceData = level.sentences?.[currentSentenceIdx];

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

  const handleLetterClick = (letter) => {
    if (isSpeaking || showEnergyPrompt || gameEnded) return;

    if (letter === sentenceData.missingLetter) {
      // Correct!
      handleCorrectAnswer();
    } else {
      // Wrong
      handleWrongAnswer();
    }
  };

  const handleCorrectAnswer = () => {
    setIsSpeaking(true);
    
    // Play TTS
    const utterance = new SpeechSynthesisUtterance(sentenceData.fullText);
    utterance.onend = () => {
      setIsSpeaking(false);
      proceedToNextSentence();
    };
    
    // Fallback if TTS fails or doesn't trigger onend
    const fallbackTimeout = setTimeout(() => {
        if (isSpeaking) {
            setIsSpeaking(false);
            proceedToNextSentence();
        }
    }, 4000);
    
    utterance.onerror = () => {
        clearTimeout(fallbackTimeout);
        setIsSpeaking(false);
        proceedToNextSentence();
    }

    speechSynthesis.speak(utterance);
  };

  const proceedToNextSentence = () => {
    if (currentSentenceIdx + 1 < level.sentences.length) {
      setCurrentSentenceIdx(p => p + 1);
    } else {
      // Level complete!
      const stars = 3; // Always award 3 stars for completion for now
      setGameEnded(true);
      const score = level.sentences.length * 100;
      setEndData({ stars, score, level, timePassed: timePassedRef.current });
      onEnd(stars, score, level);
      
      const newE = Math.min(myEnergy + 5, 15);
      setMyEnergy(newE); 
      onEnergyChange(newE); 
      saveEnergy(newE);
      setShowWin(true);
    }
  };

  const handleWrongAnswer = () => {
    setWrongShake(true);
    setTimeout(() => setWrongShake(false), 500);

    setMyEnergy(prev => {
      const nextE = Math.max(0, prev - 1);
      onEnergyChange(nextE);
      saveEnergy(nextE);
      if (nextE <= 0) {
        setShowEnergyPrompt(true);
      }
      return nextE;
    });
  };

  const handleEnergyRecharge = (e) => {
    e.preventDefault();
    if (typedWord.trim().length >= 3) {
      const newE = 5;
      setMyEnergy(newE); onEnergyChange(newE); saveEnergy(newE);
      setShowEnergyPrompt(false);
      setTypedWord('');
    } else {
      setTypedWord('');
    }
  };

  const pct = Math.min(100, (currentSentenceIdx / (level.sentences?.length || 1)) * 100);
  const min = Math.floor(timePassed / 60);
  const sec = timePassed % 60;
  const timeStr = `${min}:${sec.toString().padStart(2, '0')}`;

  if (!sentenceData) return null;

  return (
    <div className="view-enter" style={{
      position:'fixed', inset:0, zIndex:10, height: '100dvh',
      display:'flex', flexDirection:'column',
      background: `url(${level.bg || WORLDS[level.world - 1]?.bg || '/backgrounds/candy_lane_bg.png'}) center/cover no-repeat`
    }}>
      {/* HUD */}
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
        <div style={{
          textAlign:'center', fontFamily:"'Fredoka One',sans-serif",
          fontSize:'.92rem', color:'#5b2d8e',
          letterSpacing:'.3px', marginBottom:7,
        }}>
          Level {level.id} — {level.name}
        </div>
        <div style={{display:'flex', gap:6, justifyContent:'center'}}>
          {[
            { label:'Progress',  value: `${currentSentenceIdx} / ${level.sentences.length}`, color:'#009688' },
            { label:'Time',  value: timeStr, color:'#7b2fff' },
            { label:'Energy', value: `⚡${myEnergy}`, color:'#ff9800' },
          ].map(({label,value,color}) => (
            <div key={label} className="stat-pill" style={{flex:1, maxWidth:120}}>
              <div className="label">{label}</div>
              <div className="value" style={{color}}>{value}</div>
            </div>
          ))}
        </div>
        <div style={{
          height:6, background:'rgba(155,46,255,0.12)', borderRadius:3,
          marginTop:6, position:'relative', overflow:'hidden',
        }}>
          <div style={{
            height:'100%', width:`${pct}%`, borderRadius:3,
            background:'linear-gradient(90deg,#22e86e,#ffd700,#ff8c1a)',
            transition:'width .6s cubic-bezier(0.34,1.56,0.64,1)',
          }}/>
        </div>
      </div>

      {/* Main Game Area */}
      <div style={{
        flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
        padding:20,
      }}>
        <div style={{
          background: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(20px)',
          borderRadius: 24,
          padding: '40px 20px',
          width: '100%',
          maxWidth: 600,
          boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
          border: '2px solid rgba(255,255,255,0.9)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40,
        }}>
          {/* Sentence Display */}
          <div className={wrongShake ? 'shake-animation' : ''} style={{
            display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10,
            fontSize: '2.5rem', fontFamily: "'Fredoka One', sans-serif", color: '#5b2d8e',
            letterSpacing: '2px'
          }}>
            {sentenceData.text.split('').map((char, i) => {
              if (char === '_') {
                return (
                  <div key={i} style={{
                    width: 50, height: 60, 
                    borderBottom: '4px solid #ff3fa3',
                    display: 'inline-block',
                    margin: '0 4px',
                    backgroundColor: isSpeaking ? 'rgba(34,232,110,0.2)' : 'rgba(155,46,255,0.05)',
                    borderRadius: '8px 8px 0 0',
                    transition: 'background-color 0.3s'
                  }}>
                    {isSpeaking && <span style={{ color: '#22e86e', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>{sentenceData.missingLetter}</span>}
                  </div>
                );
              }
              if (char === ' ') return <span key={i} style={{ width: 14 }}></span>;
              return <span key={i}>{char}</span>;
            })}
          </div>

          {/* Options */}
          <div style={{
            display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center'
          }}>
            {sentenceData.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleLetterClick(opt)}
                disabled={isSpeaking}
                style={{
                  width: 80, height: 80,
                  borderRadius: 20,
                  border: 'none',
                  background: 'none',
                  cursor: isSpeaking ? 'default' : 'pointer',
                  transition: 'transform 0.2s',
                  position: 'relative',
                  filter: isSpeaking ? 'grayscale(50%) opacity(0.7)' : 'drop-shadow(0 8px 16px rgba(0,0,0,0.15))'
                }}
                onMouseEnter={e => { if(!isSpeaking) e.currentTarget.style.transform = 'scale(1.1)'; }}
                onMouseLeave={e => { if(!isSpeaking) e.currentTarget.style.transform = 'scale(1)'; }}
                onMouseDown={e => { if(!isSpeaking) e.currentTarget.style.transform = 'scale(0.95)'; }}
                onMouseUp={e => { if(!isSpeaking) e.currentTarget.style.transform = 'scale(1.1)'; }}
              >
                <div style={{
                  position: 'absolute', inset: 0,
                  background: `radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(200,200,255,0.4) 100%)`,
                  borderRadius: 20,
                  zIndex: -1
                }} />
                <img 
                  src={`/assets/Letters/Letter ${opt}.png`} 
                  alt={opt}
                  style={{ width: '85%', height: '85%', objectFit: 'contain' }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Action Bar (Bottom or Left Sidebar) */}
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
        <button
          onClick={onReturnMap}
          style={{
            width: isTablet ? '100%' : 'auto',
            flex: isTablet ? 'none' : 1, 
            maxWidth:140, height:60, borderRadius:18,
            cursor:'pointer',
            background:'linear-gradient(135deg,rgba(91,45,142,0.12),rgba(155,46,255,0.15))',
            border:'1.5px solid rgba(155,46,255,0.2)',
            display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:1,
            transition:'all .22s cubic-bezier(0.34,1.56,0.64,1)',
            color:'#5b2d8e',
          }}
          onMouseEnter={e=>e.currentTarget.style.transform='scale(1.07)'}
          onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}
          onMouseDown={e=>e.currentTarget.style.transform='scale(0.93)'}
          onMouseUp={e=>e.currentTarget.style.transform='scale(1.07)'}
        >
          <div style={{position:'relative',width:22,height:18}}>
            <div style={{width:22,height:13,background:'linear-gradient(135deg,#9b2eff,#ff6ec7)',
              clipPath:'polygon(0 40%,50% 0%,100% 40%,100% 100%,0 100%)',
              borderRadius:'0 0 3px 3px'}}/>
          </div>
          <span style={{fontFamily:"'Fredoka One',sans-serif",fontSize:'.72rem',letterSpacing:'.3px'}}>
            Map
          </span>
        </button>
      </div>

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
              Type a word you know to refill your energy!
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

      {/* Win celebration video */}
      {showWin && <WinScreen onDone={() => setShowWin(false)} />}
      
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

const WORLDS = [
    { id:1, name:'Candy Cane Lane',    bg:'/backgrounds/candy_lane_bg.png',   gradient:'linear-gradient(135deg,#ff3fa3,#ff8c1a)' },
    { id:2, name:'Chocolate Mountain', bg:'/backgrounds/chocolate_bg.png',    gradient:'linear-gradient(135deg,#92400e,#d97706)' },
    { id:3, name:'Rainbow Ridge',      bg:'/backgrounds/rainbow_bg.png',      gradient:'linear-gradient(135deg,#7c3aed,#db2777)'  },
];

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
