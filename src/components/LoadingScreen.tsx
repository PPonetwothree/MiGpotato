import { useEffect, useRef, useState } from 'react';

interface Props { onComplete: () => void; }

const STAGES = [
  { label: 'Initializing satellite propagation engine', duration: 900 },
  { label: 'Loading TLE orbital data from CelesTrak',   duration: 950 },
  { label: 'Connecting to WAQI atmospheric network',    duration: 800 },
  { label: 'Calibrating day/night terminator',          duration: 700 },
  { label: 'Syncing USGS earthquake feed',              duration: 850 },
  { label: 'Establishing NASA EONET wildfire relay',    duration: 750 },
  { label: 'Systems nominal — engaging map engine',     duration: 600 },
];

// Inline film-grain SVG as a data-URL — pure CSS noise, no external dep
const NOISE_SVG = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='200' height='200' filter='url(#n)' opacity='0.04'/></svg>`;
const NOISE_URL = `url("data:image/svg+xml,${encodeURIComponent(NOISE_SVG)}")`;

export default function LoadingScreen({ onComplete }: Props) {
  const [currentStage, setCurrentStage] = useState(0);
  const [completedStages, setCompletedStages] = useState<number[]>([]);
  const [exiting, setExiting] = useState(false);
  const [pct, setPct] = useState(0);
  const pctRef = useRef(0);
  const targetRef = useRef(0);
  const stageRef = useRef(0);
  const rafRef = useRef<number>(0);
  const [tick, setTick] = useState(0); // for arc animation

  useEffect(() => {
    let alive = true;

    // rAF smooth progress + arc tick
    let frame = 0;
    function loop() {
      if (!alive) return;
      // Smooth progress
      pctRef.current += (targetRef.current - pctRef.current) * 0.032;
      setPct(Math.min(pctRef.current, 100));
      // Arc tick (for rotating rings)
      frame++;
      if (frame % 2 === 0) setTick(t => t + 1);
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);

    // Stage runner
    function runStage(idx: number) {
      if (!alive || idx >= STAGES.length) return;
      setTimeout(() => {
        if (!alive) return;
        setCompletedStages(prev => [...prev, idx]);
        stageRef.current = idx + 1;
        targetRef.current = ((idx + 1) / STAGES.length) * 100;
        const next = idx + 1;
        if (next < STAGES.length) {
          setCurrentStage(next);
          runStage(next);
        } else {
          setTimeout(() => {
            if (!alive) return;
            targetRef.current = 100;
            setTimeout(() => {
              if (!alive) return;
              setExiting(true);
              setTimeout(onComplete, 1100);
            }, 500);
          }, 200);
        }
      }, STAGES[idx].duration);
    }
    runStage(0);

    const hard = setTimeout(() => { if (alive) { setExiting(true); setTimeout(onComplete, 1100); } }, 10000);
    return () => { alive = false; cancelAnimationFrame(rafRef.current); clearTimeout(hard); };
  }, []);

  const angle = tick * 0.7; // degrees per tick for ring animation

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: '#03040b',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      opacity: exiting ? 0 : 1,
      transform: exiting ? 'scale(1.015)' : 'scale(1)',
      transition: 'opacity 1.1s cubic-bezier(0.76,0,0.24,1), transform 1.1s cubic-bezier(0.76,0,0.24,1)',
      overflow: 'hidden',
    }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Orbitron:wght@400;700;900&family=JetBrains+Mono:wght@300;400;500&display=swap');

        @keyframes ls-drift   { 0%{transform:translate(0,0)} 100%{transform:translate(40px,40px)} }
        @keyframes ls-scan    { 0%{top:-2px;opacity:0} 8%{opacity:1} 92%{opacity:.5} 100%{top:100vh;opacity:0} }
        @keyframes ls-breathe { 0%,100%{opacity:.45;transform:scale(1)} 50%{opacity:1;transform:scale(1.06)} }
        @keyframes ls-ring1   { from{transform:rotate(0deg)}   to{transform:rotate(360deg)} }
        @keyframes ls-ring2   { from{transform:rotate(0deg)}   to{transform:rotate(-360deg)} }
        @keyframes ls-ring3   { from{transform:rotate(30deg)}  to{transform:rotate(390deg)} }
        @keyframes ls-core    { 0%,100%{r:10;opacity:.9} 50%{r:13;opacity:1} }
        @keyframes ls-flare   { 0%,100%{opacity:0;transform:scale(.8)} 50%{opacity:.6;transform:scale(1)} }
        @keyframes ls-particle{ 0%{opacity:0;transform:translate(0,0)} 30%{opacity:1} 100%{opacity:0;transform:translate(var(--dx),var(--dy))} }
        @keyframes ls-fadeup  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes ls-char    { from{opacity:0;filter:blur(8px);transform:translateY(5px) scaleY(.9)} to{opacity:1;filter:blur(0);transform:translateY(0) scaleY(1)} }
        @keyframes ls-word    { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes ls-shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        @keyframes ls-blink   { 0%,100%{opacity:1} 45%,55%{opacity:0} }
        @keyframes ls-corner  { 0%{opacity:.2} 50%{opacity:.7} 100%{opacity:.2} }
        @keyframes ls-halo    { 0%,100%{transform:scale(1);opacity:.08} 50%{transform:scale(1.18);opacity:.04} }
        @keyframes ls-orbit1  { from{transform:rotate(0deg)   translateX(62px) rotate(0deg)}   to{transform:rotate(360deg)  translateX(62px) rotate(-360deg)} }
        @keyframes ls-orbit2  { from{transform:rotate(120deg) translateX(80px) rotate(-120deg)} to{transform:rotate(480deg)  translateX(80px) rotate(-480deg)} }
        @keyframes ls-orbit3  { from{transform:rotate(240deg) translateX(52px) rotate(-240deg)} to{transform:rotate(-120deg) translateX(52px) rotate(120deg)} }
        @keyframes ls-line    { 0%{stroke-dashoffset:251} 100%{stroke-dashoffset:0} }
      `}</style>

      {/* ── Film-grain noise overlay ─────────────────────── */}
      <div style={{
        position: 'absolute', inset: 0, backgroundImage: NOISE_URL,
        backgroundRepeat: 'repeat', backgroundSize: '200px 200px',
        pointerEvents: 'none', mixBlendMode: 'overlay', opacity: 0.6,
      }} />

      {/* ── Drifting grid ───────────────────────────────── */}
      <div style={{
        position: 'absolute', inset: '-40px',
        backgroundImage: 'linear-gradient(rgba(56,139,253,0.028) 1px,transparent 1px),linear-gradient(90deg,rgba(56,139,253,0.028) 1px,transparent 1px)',
        backgroundSize: '48px 48px',
        animation: 'ls-drift 10s linear infinite',
        pointerEvents: 'none',
      }} />

      {/* ── Slow scan line ──────────────────────────────── */}
      <div style={{
        position: 'absolute', left: 0, right: 0, height: 2,
        background: 'linear-gradient(90deg,transparent 0%,rgba(56,139,253,.35) 30%,rgba(147,197,253,.7) 50%,rgba(56,139,253,.35) 70%,transparent 100%)',
        animation: 'ls-scan 5s linear infinite',
        pointerEvents: 'none',
      }} />

      {/* ── Deep radial halo ────────────────────────────── */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        width: 900, height: 900, borderRadius: '50%',
        background: 'radial-gradient(ellipse,rgba(56,139,253,0.11) 0%,rgba(20,40,120,0.06) 40%,transparent 70%)',
        transform: 'translate(-50%,-50%)',
        animation: 'ls-halo 5s ease-in-out infinite',
        pointerEvents: 'none',
      }} />

      {/* ── Corner accent brackets ──────────────────────── */}
      {[
        { top: 18, left: 18, borderTop: '1.5px solid', borderLeft: '1.5px solid' },
        { top: 18, right: 18, borderTop: '1.5px solid', borderRight: '1.5px solid' },
        { bottom: 18, left: 18, borderBottom: '1.5px solid', borderLeft: '1.5px solid' },
        { bottom: 18, right: 18, borderBottom: '1.5px solid', borderRight: '1.5px solid' },
      ].map((s, i) => (
        <div key={i} style={{
          position: 'absolute', width: 28, height: 28,
          borderColor: 'rgba(56,139,253,0.4)',
          animation: `ls-corner 3s ease-in-out ${i * 0.25}s infinite`,
          ...s,
        }} />
      ))}

      {/* ═══════════════════════════════════════════════════
          LOGO — Multi-ring animated orbital system
      ══════════════════════════════════════════════════════ */}
      <div style={{ position: 'relative', width: 200, height: 200, marginBottom: 44, flexShrink: 0 }}>
        <svg width="200" height="200" viewBox="0 0 200 200" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            {/* Planet body gradient */}
            <radialGradient id="planetGrad" cx="38%" cy="30%" r="65%">
              <stop offset="0%"   stopColor="#2a5fa8" stopOpacity="1"  />
              <stop offset="40%"  stopColor="#102040" stopOpacity="1"  />
              <stop offset="100%" stopColor="#03040b" stopOpacity="1"  />
            </radialGradient>
            {/* Equatorial shimmer */}
            <radialGradient id="equatorShimmer" cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor="#93c5fd" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#388bfd" stopOpacity="0"   />
            </radialGradient>
            {/* Glow filter */}
            <filter id="satGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="3.5" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <filter id="coreGlow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="5" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <filter id="ringGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            {/* Clip to circle */}
            <clipPath id="planetClip">
              <circle cx="100" cy="100" r="46"/>
            </clipPath>
          </defs>

          {/* ── Outer halo / pulse ring ──────────────────── */}
          <circle cx="100" cy="100" r="90"
            fill="none" stroke="rgba(56,139,253,0.06)" strokeWidth="1"
            style={{ animation: 'ls-breathe 4s ease-in-out infinite' }} />
          <circle cx="100" cy="100" r="78"
            fill="none" stroke="rgba(56,139,253,0.09)" strokeWidth="1"
            style={{ animation: 'ls-breathe 4s ease-in-out 0.4s infinite' }} />

          {/* ── Ring 1 — slow clockwise, dashed ─────────── */}
          <g style={{ transformOrigin: '100px 100px', animation: 'ls-ring1 18s linear infinite' }}>
            <ellipse cx="100" cy="100" rx="72" ry="22"
              fill="none" stroke="rgba(56,139,253,0.28)" strokeWidth="1"
              strokeDasharray="5 9" filter="url(#ringGlow)" />
          </g>

          {/* ── Ring 2 — medium counter-clockwise, tilted ─ */}
          <g style={{ transformOrigin: '100px 100px', animation: 'ls-ring2 11s linear infinite' }}>
            <ellipse cx="100" cy="100" rx="62" ry="18"
              fill="none" stroke="rgba(247,129,102,0.25)" strokeWidth="1"
              strokeDasharray="3 11"
              style={{ transform: 'rotate(38deg)', transformOrigin: '100px 100px' }} />
          </g>

          {/* ── Ring 3 — fast tilt, dotted ──────────────── */}
          <g style={{ transformOrigin: '100px 100px', animation: 'ls-ring3 7s linear infinite' }}>
            <ellipse cx="100" cy="100" rx="82" ry="16"
              fill="none" stroke="rgba(167,139,250,0.2)" strokeWidth="0.8"
              strokeDasharray="2 14"
              style={{ transform: 'rotate(-55deg)', transformOrigin: '100px 100px' }} />
          </g>

          {/* ── Planet body with grid lines ──────────────── */}
          <circle cx="100" cy="100" r="46" fill="url(#planetGrad)"
            stroke="rgba(56,139,253,0.5)" strokeWidth="1" />
          {/* Latitude lines (clipped) */}
          <g clipPath="url(#planetClip)">
            {[-20, 0, 20].map(lat => {
              const r = 46 * Math.cos(lat * Math.PI / 180);
              const y = 100 + 46 * Math.sin(lat * Math.PI / 180);
              return <ellipse key={lat} cx="100" cy={y} rx={r} ry={r * 0.25}
                fill="none" stroke="rgba(56,139,253,0.18)" strokeWidth="0.7"/>;
            })}
            {[0, 60, 120].map(lon => (
              <ellipse key={lon} cx="100" cy="100" rx="46" ry="17"
                fill="none" stroke="rgba(56,139,253,0.13)" strokeWidth="0.7"
                style={{ transform: `rotate(${lon}deg)`, transformOrigin: '100px 100px' }} />
            ))}
            {/* Shimmer overlay on planet */}
            <circle cx="100" cy="100" r="46" fill="url(#equatorShimmer)" />
          </g>
          {/* Limb highlight */}
          <circle cx="100" cy="100" r="46" fill="none"
            stroke="rgba(147,197,253,0.2)" strokeWidth="3"
            style={{ transform: 'translate(-3px,-3px) scale(0.97)', transformOrigin: '100px 100px' }} />

          {/* ── Core energy pulse ───────────────────────── */}
          <circle cx="100" cy="100" fill="#388bfd" filter="url(#coreGlow)"
            style={{ animation: 'ls-core 2.5s ease-in-out infinite' }} r="10" />
          <circle cx="100" cy="100" r="5" fill="#93c5fd" />

          {/* ── Orbiting satellites ─────────────────────── */}
          {/* Sat 1 — fast, orange */}
          <g style={{ transformOrigin: '100px 100px', animation: 'ls-orbit1 3.5s linear infinite' }}>
            <circle cx="100" cy="100" r="4.5" fill="#f78166" filter="url(#satGlow)" />
          </g>
          {/* Sat 2 — slower, blue */}
          <g style={{ transformOrigin: '100px 100px', animation: 'ls-orbit2 6s linear infinite' }}>
            <circle cx="100" cy="100" r="3.5" fill="#60a5fa" filter="url(#satGlow)" />
          </g>
          {/* Sat 3 — medium, purple */}
          <g style={{ transformOrigin: '100px 100px', animation: 'ls-orbit3 4.8s linear infinite' }}>
            <circle cx="100" cy="100" r="2.5" fill="#c084fc" filter="url(#satGlow)" />
          </g>

          {/* ── Progress arc — fills as pct grows ───────── */}
          <circle cx="100" cy="100" r="93"
            fill="none"
            stroke="rgba(56,139,253,0.08)"
            strokeWidth="1.5"
          />
          <circle cx="100" cy="100" r="93"
            fill="none"
            stroke="url(#arcGrad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 93}`}
            strokeDashoffset={`${2 * Math.PI * 93 * (1 - pct / 100)}`}
            style={{
              transform: 'rotate(-90deg)', transformOrigin: '100px 100px',
              transition: 'stroke-dashoffset 0.12s linear',
            }}
          />
          <defs>
            <linearGradient id="arcGrad" gradientTransform="rotate(90)">
              <stop offset="0%"   stopColor="#388bfd" />
              <stop offset="100%" stopColor="#93c5fd" />
            </linearGradient>
          </defs>
        </svg>

        {/* Floating pct label */}
        <div style={{
          position: 'absolute', bottom: -4, left: 0, right: 0,
          textAlign: 'center',
          fontFamily: 'Orbitron, monospace', fontWeight: 700, fontSize: 11,
          letterSpacing: '0.18em', color: 'rgba(56,139,253,0.7)',
        }}>
          {Math.round(pct)}<span style={{ fontSize: 8, opacity: 0.6 }}>%</span>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          BRAND NAME  — Space Grotesk + Orbitron
      ══════════════════════════════════════════════════════ */}
      <div style={{ textAlign: 'center', marginBottom: 6 }}>
        {/* Primary wordmark */}
        <div style={{
          fontFamily: 'Space Grotesk, Syne, sans-serif',
          fontWeight: 700, fontSize: 34,
          letterSpacing: '0.22em',
          lineHeight: 1,
          display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 0,
        }}>
          {'SCYTHE'.split('').map((ch, i) => (
            <span key={i} style={{
              color: '#ffffff',
              display: 'inline-block',
              animation: 'ls-char 0.5s cubic-bezier(0.22,1,0.36,1) both',
              animationDelay: `${i * 45}ms`,
              textShadow: '0 0 40px rgba(255,255,255,0.15)',
            }}>{ch}</span>
          ))}
          {'WELL'.split('').map((ch, i) => (
            <span key={i} style={{
              color: 'rgba(56,139,253,0.95)',
              display: 'inline-block',
              animation: 'ls-char 0.5s cubic-bezier(0.22,1,0.36,1) both',
              animationDelay: `${(i + 7) * 45}ms`,
              textShadow: '0 0 30px rgba(56,139,253,0.4)',
            }}>{ch}</span>
          ))}
        </div>

        {/* Sub wordmark — Orbitron */}
        <div style={{
          fontFamily: 'Orbitron, monospace',
          fontWeight: 400, fontSize: 10,
          letterSpacing: '0.55em',
          color: 'rgba(147,197,253,0.45)',
          marginTop: 7,
          animation: 'ls-word 0.6s ease 0.55s both',
        }}>
          INTELLIGENCE
        </div>
      </div>

      {/* Tagline */}
      <div style={{
        fontFamily: 'Space Grotesk, sans-serif',
        fontWeight: 300, fontSize: 11.5,
        letterSpacing: '0.14em',
        color: 'rgba(148,163,184,0.5)',
        marginBottom: 52,
        animation: 'ls-word 0.6s ease 0.75s both',
      }}>
        PLANETARY SURVEILLANCE · REAL TIME
      </div>

      {/* ═══════════════════════════════════════════════════
          STAGE LIST
      ══════════════════════════════════════════════════════ */}
      <div style={{ width: 460, display: 'flex', flexDirection: 'column', gap: 8, animation: 'ls-fadeup 0.7s ease 0.4s both' }}>
        {STAGES.map((s, i) => {
          const done = completedStages.includes(i);
          const active = i === currentStage && !done;
          const visible = i <= currentStage;
          return (
            <div key={i} style={{ opacity: visible ? 1 : 0.18, transition: 'opacity 0.5s ease' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  {/* Status dot */}
                  <div style={{
                    width: 5, height: 5, borderRadius: '50%', flexShrink: 0,
                    background: active ? '#7dd3fc' : done ? '#4ade80' : 'rgba(255,255,255,0.12)',
                    boxShadow: active ? '0 0 10px #7dd3fc, 0 0 20px rgba(125,211,252,0.4)' : done ? '0 0 8px #4ade80' : 'none',
                    transition: 'all 0.4s ease',
                    animation: active ? 'ls-blink 1.2s ease-in-out infinite' : 'none',
                  }} />
                  <span style={{
                    fontFamily: 'JetBrains Mono, monospace', fontWeight: 400, fontSize: 10,
                    color: active ? '#bfdbfe' : done ? 'rgba(74,222,128,0.8)' : 'rgba(255,255,255,0.22)',
                    transition: 'color 0.4s ease',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {s.label}
                  </span>
                </div>
                <span style={{
                  fontFamily: 'Orbitron, monospace', fontWeight: 400, fontSize: 8.5,
                  color: done ? 'rgba(74,222,128,0.7)' : active ? 'rgba(125,211,252,0.5)' : 'rgba(255,255,255,0.12)',
                  marginLeft: 14, flexShrink: 0, letterSpacing: '0.05em',
                  transition: 'color 0.4s ease',
                }}>
                  {done ? 'DONE' : active ? 'INIT' : '——'}
                </span>
              </div>

              {/* Progress bar */}
              <div style={{ height: 1, background: 'rgba(255,255,255,0.04)', borderRadius: 1, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: done ? '100%' : active ? '72%' : '0%',
                  borderRadius: 1,
                  background: done
                    ? 'linear-gradient(90deg,#16a34a,#4ade80)'
                    : 'linear-gradient(90deg,#1e3a8a,#1d4ed8,#388bfd,#60a5fa,#388bfd)',
                  backgroundSize: '400px 100%',
                  boxShadow: active ? '0 0 12px rgba(56,139,253,0.8)' : 'none',
                  transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1), box-shadow 0.4s ease',
                  animation: active ? 'ls-shimmer 2s linear infinite' : 'none',
                }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Bottom status strip ─────────────────────────── */}
      <div style={{
        position: 'absolute', bottom: 24, left: 0, right: 0,
        display: 'flex', justifyContent: 'center',
        gap: 32, alignItems: 'center',
        animation: 'ls-fadeup 0.6s ease 0.9s both',
      }}>
        {[
          { label: 'KERNEL', value: 'v3.0.0' },
          { label: 'TLE ENGINE', value: 'CELESTRAK' },
          { label: 'STATUS', value: 'BOOT' },
        ].map(item => (
          <div key={item.label} style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 7.5, letterSpacing: '0.22em', color: 'rgba(255,255,255,0.18)', marginBottom: 3 }}>{item.label}</div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, letterSpacing: '0.1em', color: 'rgba(56,139,253,0.55)' }}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
