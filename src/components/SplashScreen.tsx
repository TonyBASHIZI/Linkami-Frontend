import { useState, useEffect } from 'react';

export function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 1800);
    const finishTimer = setTimeout(() => onFinish(), 2100);
    return () => { clearTimeout(fadeTimer); clearTimeout(finishTimer); };
  }, []);

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'linear-gradient(135deg, #0D0B1F 0%, #160D2E 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      zIndex: 99999, fontFamily: 'Inter, sans-serif',
      opacity: fadeOut ? 0 : 1, transition: 'opacity 0.3s ease',
    }}>
      <img src="/splash-logo.png" alt="Linkami" style={{
        width: 110, height: 110, borderRadius: 24,
        animation: 'splashPulse 1.8s ease-in-out infinite',
        marginBottom: 20,
      }} />
      <div style={{ fontSize: 28, fontWeight: 700, color: '#ffffff', letterSpacing: '-0.5px' }}>
        Linkami
      </div>
      <div style={{ marginTop: 8, fontSize: 14, color: 'rgba(255,255,255,0.5)' }}>
        Link with people around you
      </div>
      <style>{`
        @keyframes splashPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.06); opacity: 0.9; }
        }
      `}</style>
    </div>
  );
}