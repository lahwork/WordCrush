import { useEffect, useRef } from 'react';

const CANDY_FILES = [
  'Lolipop Candy.png','Gummybear Candy.png','Donut Candy.png',
  'Orange Candy.png','Blue Candy.png','Star Candy.png',
  'Jellybeans Candy.png','Multicolor Candy.png','Orange Candy 2.png',
  'Gift Candy.png',
];

// Static deep-background decorations (large, very subtle)
const STATIC = [
  { x:-4,  y:5,   s:110, r:-18, op:0.18, blur:0  },
  { x:84,  y:3,   s:90,  r:22,  op:0.15, blur:0  },
  { x:46,  y:1,   s:70,  r:10,  op:0.13, blur:0  },
  { x:90,  y:38,  s:80,  r:-35, op:0.14, blur:0  },
  { x:5,   y:52,  s:85,  r:32,  op:0.15, blur:0  },
  { x:72,  y:58,  s:100, r:-12, op:0.16, blur:0  },
  { x:22,  y:78,  s:90,  r:45,  op:0.15, blur:0  },
  { x:58,  y:80,  s:80,  r:-8,  op:0.13, blur:0  },
  { x:88,  y:76,  s:95,  r:-28, op:0.16, blur:0  },
  { x:35,  y:28,  s:60,  r:20,  op:0.10, blur:0  },
  { x:65,  y:14,  s:65,  r:-16, op:0.11, blur:0  },
  { x:16,  y:35,  s:72,  r:38,  op:0.11, blur:0  },
];

export default function CandyScene() {
  const containerRef = useRef(null);
  const stateRef = useRef({ index: 0, active: [], raf: null });
  const injectStyle = useRef(false);

  useEffect(() => {
    // Inject keyframes once
    if (!injectStyle.current) {
      injectStyle.current = true;
      const style = document.createElement('style');
      style.textContent = `
        @keyframes candyRise {
          0%   { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; }
          7%   { opacity: var(--op, 0.7); }
          93%  { opacity: var(--op, 0.7); }
          100% { transform: translate3d(var(--dx,0px), -108vh, 0) rotate(var(--rot,40deg)); opacity: 0; }
        }
        @keyframes candySway {
          0%,100% { --fake:0; }
        }
        @keyframes candyBob {
          0%, 100% { transform: translate3d(0, 0,      0) rotate(var(--ir,0deg)); }
          50%      { transform: translate3d(0, -14px,  0) rotate(var(--ir,0deg)); }
        }
        .c-float {
          position: absolute;
          object-fit: contain;
          pointer-events: none;
          will-change: transform, opacity;
          filter: drop-shadow(0 6px 16px rgba(0,0,0,0.15)) saturate(1.1);
        }
        .c-static {
          position: absolute;
          object-fit: contain;
          pointer-events: none;
          will-change: transform;
          filter: drop-shadow(0 4px 12px rgba(0,0,0,0.1)) saturate(1.1);
          animation: candyBob var(--dur,4s) var(--delay,0s) ease-in-out infinite;
        }
      `;
      document.head.appendChild(style);
    }

    const container = containerRef.current;
    if (!container) return;

    const st = stateRef.current;

    function spawn() {
      const file = CANDY_FILES[st.index % CANDY_FILES.length];
      st.index++;

      const el = document.createElement('img');
      el.className = 'c-float';
      el.src = `/assets/Other/${file}`;
      el.alt = '';

      const size  = 56 + Math.random() * 70;           // 56-126px
      const left  = 4  + Math.random() * 92;           // 4-96%
      const dur   = 14 + Math.random() * 12;           // 14-26s delay for ultra smooth
      const delay = Math.random() * 4;
      const rot   = (Math.random() - 0.5) * 110;       // ±55°
      const dx    = (Math.random() - 0.5) * 80 + 'px'; // sideways drift
      const op    = (0.4 + Math.random() * 0.35).toFixed(2);

      el.style.cssText = `
        left: ${left}%;
        bottom: -130px;
        width: ${size}px;
        height: ${size}px;
        --rot: ${rot}deg;
        --dx: ${dx};
        --op: ${op};
        animation: candyRise ${dur}s ${delay}s linear forwards;
      `;
      el.onerror = () => el.remove();
      container.appendChild(el);

      // Self-clean
      setTimeout(() => el.remove(), (dur + delay + 1) * 1000);
    }

    // Initial staggered spawn
    for (let i = 0; i < 8; i++) setTimeout(spawn, i * 700);

    // Ongoing spawn — every 2.5s
    const interval = setInterval(spawn, 2500);

    return () => {
      clearInterval(interval);
      // Don't wipe the container so existing floats finish gracefully
    };
  }, []);

  return (
    <>
      {/* Cloud puffs — GPU-accelerated blur, very subtle */}
      <div style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'hidden'}}>
        {[
          {w:320,h:120,x:'5%', y:'8%',  op:0.5},
          {w:280,h:100,x:'60%',y:'6%',  op:0.45},
          {w:240,h:90, x:'30%',y:'72%', op:0.4},
          {w:300,h:110,x:'70%',y:'65%', op:0.45},
        ].map((c,i) => (
          <div key={i} style={{
            position:'absolute', left: c.x, top: c.y,
            width: c.w, height: c.h,
            background:'rgba(255,255,255,0.8)',
            borderRadius:'50%',
            filter:'blur(40px)',
            opacity: c.op,
            animation:`cloudDrift ${18+i*4}s ${i*3}s ease-in-out infinite alternate`,
          }}/>
        ))}
      </div>

      {/* Static background candy decorations */}
      {STATIC.map((d, i) => (
        <img
          key={i}
          className="c-static"
          src={`/assets/Other/${CANDY_FILES[i % CANDY_FILES.length]}`}
          alt=""
          style={{
            left: `${d.x}%`, top: `${d.y}%`,
            width: d.s, height: d.s,
            opacity: d.op,
            '--ir': `${d.r}deg`,
            '--dur': `${3.5 + i * 0.45}s`,
            '--delay': `${i * 0.38}s`,
          }}
        />
      ))}

      {/* Floating rising candies */}
      <div ref={containerRef} style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'hidden'}} />

      <style>{`
        @keyframes cloudDrift {
          from { transform: translate3d(0,0,0) scale(1); }
          to   { transform: translate3d(18px,-10px,0) scale(1.06); }
        }
      `}</style>
    </>
  );
}
