import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { LayerKey } from '../types';

// Layers UI-listed but not yet implemented on the map
const STUB_LAYERS = new Set<LayerKey>(['cyclones', 'tsunamis', 'volcanoes', 'floods', 'weather_radar']);

type LayerDef = { key: LayerKey; label: string; color: string; icon: string };
type Group = { title: string; color: string; layers: LayerDef[] };

const GROUPS: Group[] = [
  { title: 'SATELLITES', color: '#388bfd', layers: [
    { key: 'sat_iss', label: 'ISS', color: '#fff', icon: '🛸' },
    { key: 'sat_irnss', label: 'IRNSS/NavIC', color: '#f78166', icon: '🛰' },
    { key: 'sat_gps', label: 'GPS Block III', color: '#4ade80', icon: '🛰' },
    { key: 'sat_glonass', label: 'GLONASS', color: '#f472b6', icon: '🛰' },
    { key: 'sat_galileo', label: 'Galileo', color: '#60a5fa', icon: '🛰' },
    { key: 'sat_beidou', label: 'BeiDou', color: '#fbbf24', icon: '🛰' },
    { key: 'sat_starlink', label: 'Starlink', color: '#818cf8', icon: '🛰' },
    { key: 'sat_oneweb', label: 'OneWeb', color: '#2dd4bf', icon: '🛰' },
    { key: 'sat_geo', label: 'GEO Communications', color: '#fb923c', icon: '🛰' },
    { key: 'sat_weather', label: 'Weather Sats', color: '#38bdf8', icon: '🛰' },
  ]},
  { title: 'LIVE MOTION', color: '#22d3ee', layers: [
    { key: 'flights', label: '✈ Flights (OpenSky)', color: '#60a5fa', icon: '✈' },
    { key: 'vessels', label: '🚢 Vessels (AIS)', color: '#2dd4bf', icon: '🚢' },
    { key: 'ports', label: '⚓ Major Ports', color: '#fb923c', icon: '⚓' },
  ]},
  { title: 'NATURAL EVENTS', color: '#ef4444', layers: [
    { key: 'earthquakes', label: 'Earthquakes (USGS)', color: '#ef4444', icon: '🔴' },
    { key: 'wildfires', label: 'Wildfires (NASA)', color: '#f97316', icon: '🔥' },
    { key: 'cyclones', label: 'Cyclones / Storms', color: '#3b82f6', icon: '🌀' },
    { key: 'tsunamis', label: 'Tsunamis', color: '#06b6d4', icon: '🌊' },
    { key: 'volcanoes', label: 'Volcanoes', color: '#dc2626', icon: '🌋' },
    { key: 'floods', label: 'Floods', color: '#0ea5e9', icon: '💧' },
  ]},
  { title: 'ENVIRONMENT', color: '#4ade80', layers: [
    { key: 'aqi', label: 'Air Quality (WAQI)', color: '#a3e635', icon: '💨' },
    { key: 'weather_stations', label: 'Weather Stations', color: '#38bdf8', icon: '🌡️' },
    { key: 'day_night', label: 'Day / Night', color: '#64748b', icon: '🌗' },
  ]},
  { title: 'SPACE WEATHER', color: '#c084fc', layers: [
    { key: 'solar', label: 'Solar / Kp HUD', color: '#c084fc', icon: '☀' },
  ]},
];

export default function LayerControlPanel() {
  const { activeLayers, toggleLayer } = useAppStore();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const tog = (t: string) => setCollapsed(c => ({ ...c, [t]: !c[t] }));

  return (
    <div style={{ position: 'absolute', top: 60, left: 12, width: 250, background: 'rgba(6,8,16,0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(56,139,253,0.15)', borderRadius: 12, zIndex: 1000, maxHeight: 'calc(100vh - 120px)', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.7)' }} className="scythe-scroll">
      <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, letterSpacing: '0.25em', color: 'rgba(56,139,253,0.7)' }}>LAYER CONTROLS</span>
      </div>
      <div style={{ padding: '6px 6px 10px' }}>
        {GROUPS.map(g => (
          <div key={g.title}>
            <button onClick={() => tog(g.title)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 6, padding: '5px 8px', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: 6 }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: g.color, boxShadow: `0 0 6px ${g.color}` }} />
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, letterSpacing: '0.18em', color: 'rgba(255,255,255,0.35)', flex: 1, textAlign: 'left' }}>{g.title}</span>
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 9 }}>{collapsed[g.title] ? '▶' : '▼'}</span>
            </button>
            {!collapsed[g.title] && g.layers.map(l => {
              const on = activeLayers[l.key];
              return (
                <label key={l.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 8px', borderRadius: 6, cursor: 'pointer', background: on ? `${l.color}0d` : 'transparent', marginBottom: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12 }}>{l.icon}</span>
                    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: on ? '#fff' : 'rgba(255,255,255,0.4)' }}>{l.label}</span>
                    {STUB_LAYERS.has(l.key) && <span style={{ fontSize: 7, fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.1em', color: 'rgba(255,200,50,0.55)', background: 'rgba(255,200,50,0.07)', border: '1px solid rgba(255,200,50,0.2)', borderRadius: 3, padding: '1px 4px', marginLeft: 2 }}>SOON</span>}
                  </div>
                  <div onClick={() => toggleLayer(l.key)} style={{ width: 30, height: 16, borderRadius: 8, background: on ? l.color : 'rgba(255,255,255,0.1)', position: 'relative', cursor: 'pointer', transition: 'background 0.2s', boxShadow: on ? `0 0 8px ${l.color}60` : 'none', flexShrink: 0 }}>
                    <div style={{ position: 'absolute', top: 2, left: on ? 14 : 2, width: 12, height: 12, borderRadius: '50%', background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.4)' }} />
                  </div>
                </label>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
