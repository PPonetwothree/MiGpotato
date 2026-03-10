// ── SCYTHEWELL — Source Status Panel ─────────────────────────────────────────
// Shows per-source freshness, circuit state, and confidence in a compact panel.
import { useState } from 'react';
import { useSourceHealthStore } from '../store/useSourceHealthStore';
import type { DataQuality, SourceHealthSnapshot } from '../types/normalized';

const QUALITY_COLOR: Record<DataQuality, string> = {
  live:     '#4ade80',
  cached:   '#fbbf24',
  fallback: '#f97316',
  stale:    '#ef4444',
};
const QUALITY_LABEL: Record<DataQuality, string> = {
  live:     'LIVE',
  cached:   'CACHED',
  fallback: 'FALLBACK',
  stale:    'STALE',
};

const CB_COLOR: Record<string, string> = { CLOSED: '#4ade80', OPEN: '#ef4444', HALF_OPEN: '#fbbf24' };

const SOURCE_DISPLAY: Record<string, string> = {
  opensky:    'Flights (OpenSky)',
  ais:        'Vessels (AIS)',
  usgs:       'Earthquakes (USGS)',
  eonet:      'Wildfires (EONET)',
  waqi:       'AQI (WAQI)',
  openweather:'Weather (OWM)',
  noaa_swpc:  'Solar (NOAA)',
};

function RelativeTime({ isoStr }: { isoStr: string | null }) {
  if (!isoStr) return <span style={{ color: 'rgba(255,255,255,0.2)' }}>—</span>;
  const sec = Math.round((Date.now() - new Date(isoStr).getTime()) / 1000);
  const label = sec < 60 ? `${sec}s ago` : sec < 3600 ? `${Math.round(sec / 60)}m ago` : `${Math.round(sec / 3600)}h ago`;
  return <span>{label}</span>;
}

function SourceRow({ snap }: { snap: SourceHealthSnapshot }) {
  const color = QUALITY_COLOR[snap.quality];
  const cbColor = CB_COLOR[snap.circuitState] ?? '#94a3b8';
  return (
    <div style={{ padding: '6px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 10.5, color: '#e2e8f0' }}>
          {SOURCE_DISPLAY[snap.name] ?? snap.name}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          {/* CB state dot */}
          <div style={{ width: 5, height: 5, borderRadius: '50%', background: cbColor, boxShadow: `0 0 5px ${cbColor}` }} title={`Circuit: ${snap.circuitState}`} />
          {/* Quality badge */}
          <span style={{
            fontFamily: 'JetBrains Mono, monospace', fontSize: 7.5, letterSpacing: '0.12em',
            color, background: `${color}18`, border: `1px solid ${color}40`,
            padding: '1px 5px', borderRadius: 3,
          }}>
            {QUALITY_LABEL[snap.quality]}
          </span>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
        {/* Confidence bar */}
        <div style={{ flex: 1, height: 2, background: 'rgba(255,255,255,0.06)', borderRadius: 1 }}>
          <div style={{ height: '100%', width: `${Math.round(snap.successRate * 100)}%`, background: color, borderRadius: 1, transition: 'width 0.4s ease' }} />
        </div>
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, color: 'rgba(255,255,255,0.3)', flexShrink: 0 }}>
          {snap.avgLatencyMs > 0 ? `${snap.avgLatencyMs}ms` : '—'}
        </span>
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, color: 'rgba(255,255,255,0.25)', flexShrink: 0 }}>
          <RelativeTime isoStr={snap.lastSuccessAt} />
        </span>
      </div>
      {snap.error && snap.circuitState !== 'CLOSED' && (
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 7.5, color: '#f87171', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          ⚠ {snap.error.slice(0, 60)}
        </div>
      )}
    </div>
  );
}

export default function SourceStatusPanel() {
  const { snapshots, sseConnected, lastUpdated } = useSourceHealthStore();
  const [open, setOpen] = useState(false);
  const snapshotList = Object.values(snapshots) as SourceHealthSnapshot[];

  const liveCnt  = snapshotList.filter(s => s.quality === 'live').length;
  const staleCnt = snapshotList.filter(s => s.quality === 'stale' || s.quality === 'fallback').length;
  const overallColor = staleCnt > 0 ? '#f97316' : liveCnt > 0 ? '#4ade80' : '#94a3b8';

  return (
    <div style={{ position: 'absolute', bottom: 32, right: 12, zIndex: 1050 }}>
      {/* Collapsed trigger */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(6,8,16,0.95)', backdropFilter: 'blur(16px)',
            border: `1px solid ${overallColor}40`, borderRadius: 8,
            padding: '5px 10px', cursor: 'pointer', boxShadow: `0 0 12px ${overallColor}20`,
          }}
        >
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: overallColor, boxShadow: `0 0 6px ${overallColor}`, animation: sseConnected ? 'swPulse 2s ease-in-out infinite' : 'none' }} />
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, letterSpacing: '0.12em', color: overallColor }}>
            {sseConnected ? 'SSE LIVE' : 'SSE OFF'} · {liveCnt}/{snapshotList.length || '?'} src
          </span>
        </button>
      )}

      {/* Expanded panel */}
      {open && (
        <div style={{
          width: 300, background: 'rgba(6,8,16,0.97)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(56,139,253,0.15)', borderRadius: 12,
          boxShadow: '0 20px 60px rgba(0,0,0,0.7)',
          animation: 'ls-fadeup 0.2s ease both',
        }}>
          <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: overallColor, boxShadow: `0 0 6px ${overallColor}` }} />
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, letterSpacing: '0.18em', color: 'rgba(255,255,255,0.5)' }}>SOURCE STATUS</span>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>×</button>
          </div>

          {/* SSE banner */}
          <div style={{ padding: '5px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, color: sseConnected ? '#4ade80' : '#f87171' }}>
              {sseConnected ? '● SSE CONNECTED' : '○ SSE DISCONNECTED'}
            </span>
            {lastUpdated && (
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8, color: 'rgba(255,255,255,0.2)' }}>
                <RelativeTime isoStr={lastUpdated} />
              </span>
            )}
          </div>

          {snapshotList.length === 0 ? (
            <div style={{ padding: '16px 12px', fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: 'rgba(255,255,255,0.25)', textAlign: 'center' }}>
              No server data yet — using direct API fallback
            </div>
          ) : (
            snapshotList.map(snap => <SourceRow key={snap.name} snap={snap} />)
          )}
        </div>
      )}
    </div>
  );
}
