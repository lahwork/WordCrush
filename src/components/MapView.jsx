import { useState } from 'react';
import { WORLDS, isLevelUnlocked } from '../data/levels.js';

const CANDY_FILES = [
  'Lolipop Candy.png','Gummybear Candy.png','Donut Candy.png',
  'Orange Candy.png','Blue Candy.png','Star Candy.png',
  'Jellybeans Candy.png','Multicolor Candy.png','Orange Candy 2.png',
  'Gift Candy.png','Candy Bomb.png',
];

const ZIGZAG = ['left','center','right','center','left'];

export default function MapView({ levels, energy, onPlay }) {
  const [selected, setSelected] = useState(null);
  const totalStars = levels.reduce((s, l) => s + (l.stars || 0), 0);

  const worlds = WORLDS.map(w => ({
    ...w, levels: levels.filter(l => l.world === w.id),
  }));

  return (
    <div className="view-enter" style={{
      position:'fixed', inset:0, zIndex:10,
      display:'flex', flexDirection:'column', alignItems:'stretch',
    }}>
      {/* Header */}
      <header style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'14px 20px 10px',
        background:'rgba(255,255,255,0.82)',
        backdropFilter:'blur(28px) saturate(1.8)',
        borderBottom:'1px solid rgba(255,255,255,0.95)',
        boxShadow:'0 2px 18px rgba(0,0,0,0.06)',
        flexShrink:0, position:'relative', zIndex:20,
      }}>
        <div className="logo-text" style={{fontSize:'2rem', letterSpacing:'2px'}}>WordCrush</div>
        <div style={{display:'flex', gap:10, alignItems:'center'}}>
          {/* Energy pill */}
          <div style={{
            display:'flex', alignItems:'center', gap:6,
            background:'rgba(255,182,193,0.2)',
            border:'1px solid rgba(233,30,99,0.3)',
            borderRadius:20, padding:'5px 14px',
            fontFamily:"'Fredoka One',sans-serif",
            fontSize:'1.05rem', color:'#c2185b',
          }}>
            <img src="/assets/Other/Blue Candy.png" alt="" style={{width:22,height:22,objectFit:'contain'}} />
            <span>{energy}<span style={{opacity:.45,fontSize:'.8rem'}}>/10</span></span>
          </div>
          {/* Stars pill */}
          <div style={{
            display:'flex', alignItems:'center', gap:6,
            background:'rgba(255,215,0,0.15)',
            border:'1px solid rgba(255,152,0,0.3)',
            borderRadius:20, padding:'5px 14px',
            fontFamily:"'Fredoka One',sans-serif",
            fontSize:'1.05rem', color:'#e65100',
          }}>
            <div className="star-shape" style={{width:18,height:18,background:'#ffe03d',flexShrink:0}} />
            {totalStars}
          </div>
        </div>
      </header>

      {/* Scroll area */}
      <div style={{flex:1, overflowY:'auto', overflowX:'hidden', position:'relative', zIndex:10, paddingBottom:60}}>
        {worlds.map((world, wi) => (
          <section key={world.id} style={{marginBottom:8}}>
            {/* World banner */}
            <div style={{
              textAlign:'center', padding:'18px 24px 12px',
              background:`linear-gradient(135deg, ${world.gradient.replace('linear-gradient(135deg,','').replace(')','').split(',')[0]}18 0%, transparent 100%)`,
            }}>
              <div style={{
                fontFamily:"'Fredoka One',sans-serif", fontSize:'1.55rem',
                background: world.gradient,
                WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
                backgroundClip:'text',
                filter:`drop-shadow(0 2px 12px rgba(0,0,0,0.5))`,
              }}>
                World {world.id} — {world.name}
              </div>
              <div style={{fontSize:'.75rem', opacity:.5, marginTop:3}}>
                {world.levels.filter(l=>l.stars>0).length}/{world.levels.length} completed
              </div>
            </div>

            {/* Level path */}
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',padding:'0 20px'}}>
              {world.levels.map((lv, li) => {
                const unlocked = isLevelUnlocked(lv.id, levels);
                const completed = lv.stars > 0;
                const pos = ZIGZAG[li % ZIGZAG.length];
                const candySrc = `/assets/Other/${CANDY_FILES[lv.id % CANDY_FILES.length]}`;

                return (
                  <div key={lv.id} style={{width:'100%', maxWidth:400}}>
                    {li > 0 && (
                      <div style={{
                        width:3, height:32, margin:'0 auto',
                        background:'linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.05))',
                        borderRadius:2,
                      }}/>
                    )}
                    <div style={{
                      display:'flex',
                      justifyContent: pos==='left'?'flex-start': pos==='right'?'flex-end':'center',
                      paddingLeft: pos==='left'?28:0,
                      paddingRight: pos==='right'?28:0,
                    }}>
                      <button
                        className={`map-node ${unlocked?'unlocked':''} ${completed?'completed':''} ${!unlocked?'locked':''} ${lv.isBoss?'boss':''}`}
                        onClick={() => unlocked && setSelected(lv)}
                        style={{
                          width: lv.isBoss ? 90 : 78,
                          height: lv.isBoss ? 90 : 78,
                          background: completed
                            ? 'linear-gradient(135deg,#22e86e,#16a34a)'
                            : unlocked
                            ? 'linear-gradient(135deg,rgba(255,63,163,.3),rgba(155,46,255,.3))'
                            : 'rgba(255,255,255,0.07)',
                          boxShadow: completed ? '0 0 18px rgba(34,232,110,.6)' : undefined,
                        }}
                      >
                        {/* Candy image background */}
                        <img src={candySrc} alt="" style={{
                          position:'absolute', inset:0,
                          width:'100%', height:'100%',
                          objectFit:'contain', borderRadius:'50%',
                          opacity: unlocked ? 0.9 : 0.25,
                          filter: !unlocked ? 'grayscale(1)' : completed ? 'saturate(1.4)' : undefined,
                        }}/>

                        {/* Content overlay */}
                        <div style={{position:'relative',zIndex:2,textAlign:'center'}}>
                          {unlocked ? (
                            <>
                              <div style={{fontFamily:"'Fredoka One',sans-serif",fontSize:'1.3rem',color:'#fff',textShadow:'0 2px 6px rgba(0,0,0,.7)'}}>
                                {lv.id}
                              </div>
                              <div style={{display:'flex',gap:2,justifyContent:'center'}}>
                                {[1,2,3].map(s => (
                                  <div key={s} className="star-shape" style={{
                                    width:9, height:9,
                                    background: lv.stars>=s ? '#ffe03d' : 'rgba(255,255,255,.25)',
                                    filter: lv.stars>=s ? 'drop-shadow(0 0 3px rgba(255,224,61,.9))' : undefined,
                                  }}/>
                                ))}
                              </div>
                            </>
                          ) : (
                            <div style={{
                              width:20, height:26, margin:'0 auto',
                              background:'rgba(255,255,255,.45)', borderRadius:'3px 3px 2px 2px',
                              position:'relative',
                            }}>
                              <div style={{position:'absolute',top:-9,left:2,width:16,height:11,border:'3px solid rgba(255,255,255,.45)',borderBottom:'none',borderRadius:'8px 8px 0 0'}}/>
                            </div>
                          )}
                        </div>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Level detail popup */}
      {selected && (
        <LevelPopup
          level={selected}
          energy={energy}
          candySrc={`/assets/Other/${CANDY_FILES[selected.id % CANDY_FILES.length]}`}
          onClose={() => setSelected(null)}
          onPlay={() => { setSelected(null); onPlay(selected); }}
        />
      )}
    </div>
  );
}

function LevelPopup({ level, energy, candySrc, onClose, onPlay }) {
  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div className="overlay-panel" onClick={e => e.stopPropagation()} style={{maxWidth:320}}>
        {/* Candy icon */}
        <img src={candySrc} alt="" style={{
          width:88, height:88, objectFit:'contain', margin:'0 auto 12px',
          display:'block', filter:'drop-shadow(0 0 20px rgba(255,63,163,.6))',
          animation:'gentleBob 2s ease-in-out infinite',
        }}/>

        <div style={{fontFamily:"'Fredoka One',sans-serif",fontSize:'1.65rem',
          background:'linear-gradient(135deg,#ffe03d,#ff3fa3,#9b2eff)',
          WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text',
          marginBottom:2}}>
          {level.name}
        </div>
        <div style={{fontSize:'.75rem',opacity:.5,marginBottom:6}}>Level {level.id}</div>
        <div style={{fontSize:'.85rem',opacity:.75,marginBottom:16}}>{level.description}</div>

        {/* Stats row */}
        <div style={{display:'flex',gap:8,justifyContent:'center',marginBottom:16}}>
          {[
            ['Target Words',level.targetWords,'#ff3fa3'],
          ].map(([label,val,color]) => (
            <div key={label} className="glass-card" style={{flex:1,padding:'8px 10px',textAlign:'center'}}>
              <div style={{fontSize:'.6rem',opacity:.5,textTransform:'uppercase',letterSpacing:'.8px'}}>{label}</div>
              <div style={{fontFamily:"'Fredoka One',sans-serif",fontSize:'1.35rem',color}}>{val}</div>
            </div>
          ))}
        </div>

        {/* Energy info */}
        <div style={{fontSize:'.8rem',color:'#00e5cc',marginBottom:14,opacity:.8}}>
          Energy: {energy}/10 — Tips cost 1 energy
        </div>

        {/* Buttons */}
        <button className="btn-candy btn-primary-candy" onClick={onPlay}
          style={{width:'100%',marginBottom:8,fontSize:'1.2rem',padding:'13px'}}>
          Play!
        </button>
        <button className="btn-candy btn-ghost-candy" onClick={onClose}
          style={{width:'100%',border:'1px solid rgba(255,255,255,.15)'}}>
          Cancel
        </button>

        <style>{`@keyframes gentleBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}`}</style>
      </div>
    </div>
  );
}
