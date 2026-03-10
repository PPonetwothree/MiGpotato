// @ts-nocheck
// ── SCYTHEWELL v3 — STATS BAR ───────────────────────────────────────────────
import { useAppStore } from '../store/useAppStore';
import { useQuery } from '@tanstack/react-query';
import { fetchEarthquakes } from '../services/earthquakeService';
import { fetchWildfires } from '../services/wildfireService';

export default function StatsBar() {
  const { satelliteCount, flightCount, vesselCount, activeLayers } = useAppStore();
  const { data: earthquakes = [] } = useQuery({ queryKey: ['earthquakes'], queryFn: fetchEarthquakes, staleTime: 60000, enabled: activeLayers.earthquakes });
  const { data: wildfires = [] } = useQuery({ queryKey: ['wildfires'], queryFn: fetchWildfires, staleTime: 60000, enabled: activeLayers.wildfires });

  const items = [
    { icon: '🛰', label: 'sats', count: satelliteCount, color: '#388bfd', show: true },
    { icon: '✈', label: 'flights', count: flightCount, color: '#60a5fa', show: activeLayers.flights },
    { icon: '🚢', label: 'vessels', count: vesselCount, color: '#2dd4bf', show: activeLayers.vessels },
    { icon: '🔴', label: 'quakes', count: earthquakes.length, color: '#ef4444', show: activeLayers.earthquakes },
    { icon: '🔥', label: 'fires', count: wildfires.length, color: '#f97316', show: activeLayers.wildfires },
  ].filter(i => i.show);

  return (
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 24, background: 'rgba(4,5,14,0.92)', borderTop: '1px solid rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', zIndex: 1000 }}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        {items.map(i => (
          <span key={i.label} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: i.color, letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 10 }}>{i.icon}</span>
            <span style={{ fontWeight: 600 }}>{i.count}</span>
            <span style={{ color: 'rgba(255,255,255,0.25)' }}>{i.label}</span>
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 4px #4ade80' }} />
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.25)' }}>SCYTHEWELL · NOMINAL</span>
      </div>
    </div>
  );
}
