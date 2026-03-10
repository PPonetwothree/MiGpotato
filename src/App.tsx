// @ts-nocheck
import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MapEngine from './components/MapEngine';
import LayerControlPanel from './components/LayerControlPanel';
import DetailPanel from './components/DetailPanel';
import SolarHUD from './components/SolarHUD';
import TimeScrubber from './components/TimeScrubber';
import StatsBar from './components/StatsBar';
import LoadingScreen from './components/LoadingScreen';
import MapLayerToggle from './components/Controls/MapLayerToggle';

const qc = new QueryClient({ defaultOptions: { queries: { retry: 2, refetchOnWindowFocus: false } } });

export default function App() {
  const [loaded, setLoaded] = useState(false);

  return (
    <QueryClientProvider client={qc}>
      {!loaded && <LoadingScreen onComplete={() => setLoaded(true)} />}

      <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative', background: '#060810' }}>
        {/* Map — z-index 0 */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
          <MapEngine />
        </div>

        {/* ── Header — z-index 1100 ────────────────────────────── */}
        <header style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 54, background: 'rgba(4,5,14,0.96)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(56,139,253,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', zIndex: 1100 }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="12" stroke="rgba(56,139,253,0.5)" strokeWidth="1.5" fill="none" />
              <path d="M14 2 Q18 8 22 14 Q18 20 14 26 Q10 20 6 14 Q10 8 14 2Z" fill="none" stroke="rgba(56,139,253,0.3)" strokeWidth="0.8" />
              <circle cx="14" cy="14" r="3" fill="#388bfd" style={{ filter: 'drop-shadow(0 0 6px #388bfd)' }} />
              <circle cx="23" cy="6" r="2.5" fill="#f78166" style={{ filter: 'drop-shadow(0 0 6px #f78166)' }} />
            </svg>
            <div>
              <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, fontWeight: 800, letterSpacing: '0.18em', color: '#fff', lineHeight: 1 }}>SCYTHEWELL</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, letterSpacing: '0.25em', color: 'rgba(56,139,253,0.7)', lineHeight: 1 }}>INTELLIGENCE</div>
            </div>
          </div>

          {/* Center: Map Layer Toggle */}
          <MapLayerToggle />

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 5px #4ade80', animation: 'swPulse 2s ease-in-out infinite' }} />
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.12em' }}>SYSTEMS NOMINAL</span>
            </div>
            <div style={{ padding: '3px 9px', borderRadius: 4, background: 'rgba(56,139,253,0.1)', border: '1px solid rgba(56,139,253,0.25)', fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: 'rgba(56,139,253,0.9)', letterSpacing: '0.12em' }}>● LIVE</div>
          </div>
        </header>

        {/* ── Left: Layer Control ─────────────────────────────────── */}
        <LayerControlPanel />

        {/* ── Right: Detail Panel ─────────────────────────────────── */}
        <DetailPanel />

        {/* ── Right top: Solar HUD ────────────────────────────────── */}
        <SolarHUD />

        {/* ── Bottom center: Time Scrubber ────────────────────────── */}
        <div style={{ position: 'absolute', bottom: 32, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 1000, pointerEvents: 'none' }}>
          <div style={{ pointerEvents: 'auto', width: '100%', maxWidth: 680, padding: '0 14px' }}>
            <TimeScrubber />
          </div>
        </div>

        {/* ── Bottom bar: Stats ───────────────────────────────────── */}
        <StatsBar />
      </div>

      <style>{`
        @keyframes swPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
        .scythe-scroll::-webkit-scrollbar { width: 3px; }
        .scythe-scroll::-webkit-scrollbar-track { background: transparent; }
        .scythe-scroll::-webkit-scrollbar-thumb { background: rgba(56,139,253,0.3); border-radius: 2px; }
      `}</style>
    </QueryClientProvider>
  );
}
