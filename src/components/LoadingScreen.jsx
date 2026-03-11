import { useEffect, useRef, useState } from 'react';

export default function LoadingScreen({ onDone }) {
  const videoRef = useRef(null);
  const [opacity, setOpacity] = useState(1);
  const dismissed = useRef(false);

  function dismiss() {
    if (dismissed.current) return;
    dismissed.current = true;
    setOpacity(0);
    setTimeout(onDone, 550);
  }

  useEffect(() => {
    const video = videoRef.current;
    if (!video) { setTimeout(onDone, 500); return; }

    const onTime = () => { if (video.currentTime >= 5) dismiss(); };
    const onEnd  = () => dismiss();
    const onErr  = () => dismiss();
    video.addEventListener('timeupdate', onTime);
    video.addEventListener('ended', onEnd);
    video.addEventListener('error', onErr);
    video.play().catch(dismiss);
    const fallback = setTimeout(dismiss, 6500);

    return () => {
      video.removeEventListener('timeupdate', onTime);
      video.removeEventListener('ended', onEnd);
      video.removeEventListener('error', onErr);
      clearTimeout(fallback);
    };
  }, []);

  return (
    <div
      onClick={dismiss}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: '#000',
        opacity, transition: 'opacity 0.55s ease',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <video
        ref={videoRef}
        src="/videos/Word_Crush_Game_Loading_Animation.mp4"
        muted playsInline preload="auto"
        style={{ width:'100%', height:'100%', objectFit:'cover', position:'absolute', inset:0 }}
      />
      <div style={{
        position:'absolute', bottom:32, left:'50%', transform:'translateX(-50%)',
        fontFamily:"'Fredoka One',sans-serif", fontSize:'1rem',
        color:'rgba(255,255,255,0.6)',
        animation:'blink 1.4s ease-in-out infinite',
      }}>
        Tap anywhere to skip
      </div>
      <style>{`@keyframes blink{0%,100%{opacity:.3}50%{opacity:1}}`}</style>
    </div>
  );
}
