// @ts-nocheck
// ── SCYTHEWELL v3 — MAP LAYER TOGGLE ─────────────────────────────────────────
import { useAppStore } from '../../store/useAppStore';

const MODES = [
  { key: 'satellite', label: 'SAT', icon: '🛰', color: '#60a5fa' },
  { key: 'topographic', label: 'TOPO', icon: '🗻', color: '#4ade80' },
  { key: 'dark', label: 'DARK', icon: '🌑', color: '#94a3b8' },
];

export default function MapLayerToggle() {
  const { mapBaseLayer, setMapBaseLayer } = useAppStore();
  return (
    <div style={{ display: 'flex', gap: 2, background: 'rgba(255,255,255,0.06)', borderRadius: 6, padding: 2 }}>
      {MODES.map(m => {
        const active = mapBaseLayer === m.key;
        return (
          <button
            key={m.key}
            onClick={() => setMapBaseLayer(m.key)}
            style={{
              padding: '4px 10px', borderRadius: 4, fontSize: 10, cursor: 'pointer',
              fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.08em',
              background: active ? `${m.color}22` : 'transparent',
              border: active ? `1px solid ${m.color}55` : '1px solid transparent',
              color: active ? m.color : 'rgba(255,255,255,0.35)',
              transition: 'all 0.2s',
              display: 'flex', alignItems: 'center', gap: 4,
            }}
          >
            <span style={{ fontSize: 11 }}>{m.icon}</span>
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
