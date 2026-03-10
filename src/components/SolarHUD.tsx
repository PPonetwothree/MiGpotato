import { useQuery } from '@tanstack/react-query';
import { fetchSolarData } from '../services/solarService';
import { useAppStore } from '../store/useAppStore';

export default function SolarHUD() {
  const { activeLayers, selectedObject } = useAppStore();
  const { data: solar } = useQuery({ queryKey: ['solar'], queryFn: fetchSolarData, refetchInterval: 300000, enabled: activeLayers.solar, staleTime: 300000 });
  if (!activeLayers.solar) return null;
  const detailPanelOpen = selectedObject !== null;
  const kp = (solar as any)?.kp ?? 0;
  const storm = (solar as any)?.stormAlert ?? false;
  const flareClass = (solar as any)?.flareClass ?? 'A';
  const kpPct = Math.min((kp / 9) * 100, 100);
  const kpColor = kp > 7 ? '#ef4444' : kp > 5 ? '#f97316' : kp > 3 ? '#eab308' : '#4ade80';
  const flareColor = flareClass === 'X' ? '#ef4444' : flareClass === 'M' ? '#f97316' : flareClass === 'C' ? '#eab308' : '#60a5fa';
  return (
    <div style={{ position: 'absolute', top: 60, right: detailPanelOpen ? 330 : 12, width: 210, background: 'rgba(6,8,16,0.95)', backdropFilter: 'blur(20px)', border: storm ? '1px solid rgba(239,68,68,0.4)' : '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '12px 14px', zIndex: 1000, boxShadow: storm ? '0 0 30px rgba(239,68,68,0.2)' : '0 16px 48px rgba(0,0,0,0.6)', transition: 'right 0.3s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
        <span style={{ fontSize: 14 }}>☀</span>
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.4)' }}>SPACE WEATHER</span>
        {storm && <span style={{ marginLeft: 'auto', fontSize: 8, padding: '2px 5px', borderRadius: 3, background: 'rgba(239,68,68,0.2)', color: '#ef4444', fontFamily: 'monospace', letterSpacing: '0.1em' }}>G-STORM</span>}
      </div>
      <div style={{ marginBottom: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', fontFamily: 'Inter, sans-serif' }}>Kp Index</span>
          <span style={{ fontSize: 14, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: kpColor }}>{kp.toFixed(1)}</span>
        </div>
        <div style={{ height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.07)' }}>
          <div style={{ height: '100%', borderRadius: 2, width: `${kpPct}%`, background: kpColor, boxShadow: `0 0 8px ${kpColor}`, transition: 'width 0.5s' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 2, fontSize: 8, color: 'rgba(255,255,255,0.2)', fontFamily: 'monospace' }}>
          <span>Quiet</span><span>Extreme</span>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', fontFamily: 'Inter, sans-serif' }}>Solar Flare</span>
        <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: flareColor }}>Class {flareClass}</span>
      </div>
    </div>
  );
}
