import { useEffect, useState } from 'react';

interface Props { onComplete: () => void; }

const STAGES = [
  'Initializing satellite propagation engine',
  'Loading TLE orbital data from CelesTrak',
  'Connecting to WAQI atmospheric network',
  'Calibrating day/night terminator',
  'Syncing USGS earthquake feed',
  'Establishing NASA EONET wildfire relay',
  'Systems nominal — engaging map engine',
];

export default function LoadingScreen({ onComplete }: Props) {
  const [stage, setStage] = useState(0);
  const [pcts, setPcts] = useState<number[]>(new Array(STAGES.length).fill(0));
  const [nameRevealed, setNameRevealed] = useState(0);
  const NAME = 'SCYTHEWELL INTELLIGENCE';

  useEffect(() => {
    // Animate name reveal
    let i = 0;
    const nameTimer = setInterval(() => {
      i++;
      setNameRevealed(i);
      if (i >= NAME.length) clearInterval(nameTimer);
    }, 50);

    // Progress stages
    let s = 0;
    const stageTimer = setInterval(() => {
      if (s >= STAGES.length - 1) { clearInterval(stageTimer); setTimeout(onComplete, 600); return; }
      s++;
      setStage(s);
    }, 1000);

    // Animate progress bars
    const pctTimer = setInterval(() => {
      setPcts(prev => prev.map((p, i) => {
        const target = i < stage ? 100 : i === stage ? Math.min(p + 4, 90) : 0;
        return p + (target - p) * 0.15;
      }));
    }, 50);

    // Hard timeout 8s
    const hard = setTimeout(onComplete, 8000);

    return () => { clearInterval(nameTimer); clearInterval(stageTimer); clearInterval(pctTimer); clearTimeout(hard); };
  }, []);

  useEffect(() => {
    setPcts(prev => prev.map((p, i) => i < stage ? 100 : i === stage ? 5 : p));
  }, [stage]);

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#060810', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0 }}>
      {/* Scanning grid lines */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(56,139,253,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(56,139,253,0.04) 1px, transparent 1px)', backgroundSize: '40px 40px', pointerEvents: 'none' }} />

      {/* Animated globe SVG */}
      <div style={{ marginBottom: 40, position: 'relative' }}>
        <svg width="120" height="120" viewBox="0 0 120 120">
          <defs>
            <radialGradient id="globeGrad" cx="40%" cy="35%">
              <stop offset="0%" stopColor="#1a3a5c" />
              <stop offset="100%" stopColor="#060810" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="50" fill="url(#globeGrad)" stroke="rgba(56,139,253,0.3)" strokeWidth="1" />
          {/* Latitude lines */}
          {[-30, 0, 30].map(lat => {
            const r = 50 * Math.cos(lat * Math.PI / 180);
            const y = 60 + 50 * Math.sin(lat * Math.PI / 180);
            return <ellipse key={lat} cx="60" cy={y} rx={r} ry={r * 0.2} fill="none" stroke="rgba(56,139,253,0.2)" strokeWidth="0.8" />;
          })}
          {/* Longitude lines */}
          {[0, 60, 120].map(lon => <ellipse key={lon} cx="60" cy="60" rx="50" ry="18" fill="none" stroke="rgba(56,139,253,0.15)" strokeWidth="0.8" style={{ transform: `rotate(${lon}deg)`, transformOrigin: '60px 60px' }} />)}
          {/* Orbiting satellite dot */}
          <circle r="4" fill="#f78166" style={{ filter: 'drop-shadow(0 0 6px #f78166)', animation: 'orbitSat 3s linear infinite', transformOrigin: '60px 60px' }}
            transform={`rotate(0) translate(70, 0)`} />
          {/* Second orbit ring */}
          <ellipse cx="60" cy="60" rx="68" ry="25" fill="none" stroke="rgba(247,129,102,0.2)" strokeWidth="0.8" strokeDasharray="3 6" />
        </svg>
        <style>{`
          @keyframes orbitSat { from { transform: rotate(0deg) translate(68px, 0); } to { transform: rotate(360deg) translate(68px, 0); } }
        `}</style>
      </div>

      {/* Brand name — character-by-character reveal */}
      <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800, letterSpacing: '0.3em', color: '#fff', marginBottom: 6, textAlign: 'center', height: 36 }}>
        {NAME.split('').map((ch, i) => (
          <span key={i} style={{ opacity: i < nameRevealed ? 1 : 0, transition: 'opacity 0.1s', color: ch === ' ' ? 'transparent' : i < 9 ? '#fff' : 'rgba(56,139,253,0.9)' }}>
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </div>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, letterSpacing: '0.3em', color: 'rgba(56,139,253,0.6)', marginBottom: 48 }}>
        PLANETARY SURVEILLANCE SYSTEM
      </div>

      {/* Stage progress bars */}
      <div style={{ width: 440, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {STAGES.map((s, i) => {
          const pct = pcts[i] ?? 0;
          const active = i === stage;
          const done = pct >= 99;
          return (
            <div key={i} style={{ opacity: i <= stage ? 1 : 0.3, transition: 'opacity 0.4s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: active ? '#38bdf8' : done ? '#4ade80' : 'rgba(255,255,255,0.3)' }}>
                  ◈ {s}...
                </span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: done ? '#4ade80' : 'rgba(255,255,255,0.4)' }}>
                  {done ? '✓' : `${Math.round(pct)}%`}
                </span>
              </div>
              <div style={{ height: 2, background: 'rgba(255,255,255,0.07)', borderRadius: 2 }}>
                <div style={{ height: '100%', borderRadius: 2, width: `${pct}%`, background: done ? '#4ade80' : '#388bfd', boxShadow: active ? `0 0 8px #388bfd` : 'none', transition: 'width 0.1s' }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
