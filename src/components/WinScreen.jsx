import { useRef, useEffect, useState } from 'react';

export default function WinScreen({ onDone }) {
  const videoRef = useRef(null);
  const [opacity, setOpacity] = useState(0);
  const dismissed = useRef(false);

  function dismiss() {
    if (dismissed.current) return;
    dismissed.current = true;
    setOpacity(0);
    setTimeout(onDone, 520);
  }

  useEffect(() => {
    // Fade in
    setTimeout(() => setOpacity(1), 30);
    const video = videoRef.current;
    if (!video) { setTimeout(onDone, 4000); return; }
    video.currentTime = 0;
    video.play().catch(dismiss);
    video.addEventListener('ended', dismiss, {once:true});
    video.addEventListener('error', dismiss, {once:true});
    const fallback = setTimeout(dismiss, 14000);
    return () => clearTimeout(fallback);
  }, []);

  return (
    <div className="overlay-backdrop" style={{ zIndex: 900, opacity, transition: 'opacity 0.3s ease' }}>
      <div className="overlay-panel" style={{
        /* Using max-content and padding to hug the video tightly */
        height: '70vh', padding: '3vh', textAlign: 'center',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between',
        background: 'linear-gradient(135deg, #fff 0%, #ffe6f0 100%)',
        margin: '0 auto' 
      }}>
        
        <div>
          <h2 style={{ fontFamily: "'Fredoka One',sans-serif", color: '#ff3fa3', marginBottom: '1vh', fontSize: '5vh', letterSpacing: '1px' }}>
            Sweet!
          </h2>
          <div style={{ fontFamily: "'Fredoka One',sans-serif", color: '#5b2d8e', fontSize: '2.5vh', marginBottom: '2vh' }}>
            You won! 🎉
          </div>
        </div>
        
        <div style={{
          /* Force exact 16:9 aspect ratio matching the video so there are no black bars */
          height: '40vh', aspectRatio: '16 / 9', borderRadius: 16, overflow: 'hidden',
          boxShadow: '0 8px 30px rgba(255,63,163,0.3)',
          marginBottom: '2vh',
          background: '#000',
          position: 'relative'
        }}>
          <video ref={videoRef}
            src="/videos/Joyful_Level_Success_Video_Generated.mp4"
            muted playsInline preload="auto"
            style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, objectFit: 'contain' }}
          />
        </div>

        <button className="btn-candy btn-primary-candy" onClick={dismiss} style={{ width: '80%', fontSize: '3vh', padding: '2vh' }}>
          Next ➔
        </button>
        
      </div>
    </div>
  );
}
