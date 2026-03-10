import { useAppStore } from '../store/useAppStore';

export default function TimeScrubber() {
  const { timeOffset, setTimeOffset } = useAppStore();
  const isLive = timeOffset === 0;
  const now = new Date(Date.now() + timeOffset * 60000);
  const timeStr = now.toUTCString().slice(5, 25);
  const pct = ((timeOffset + 120) / 360) * 100;

  return (
    <div style={{ width: '100%', background: 'rgba(6,8,16,0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 -8px 32px rgba(0,0,0,0.5)' }}>
      <button onClick={() => setTimeOffset(0)} style={{ padding: '3px 10px', borderRadius: 5, fontSize: 10, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.1em', border: 'none', background: isLive ? '#ef4444' : 'rgba(255,255,255,0.07)', color: isLive ? '#fff' : 'rgba(255,255,255,0.4)', boxShadow: isLive ? '0 0 12px rgba(239,68,68,0.5)' : 'none', cursor: 'pointer', minWidth: 52, transition: 'all 0.2s' }}>
        {isLive ? '● LIVE' : 'LIVE'}
      </button>

      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, color: 'rgba(255,255,255,0.25)' }}>−120m</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {!isLive && <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9.5, color: '#f97316' }}>{timeOffset > 0 ? '+' : ''}{timeOffset}m</span>}
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#388bfd' }}>{timeStr} UTC</span>
          </div>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, color: 'rgba(255,255,255,0.25)' }}>+240m</span>
        </div>
        <div style={{ position: 'relative' }}>
          <input type="range" min={-120} max={240} value={timeOffset} onChange={e => setTimeOffset(parseInt(e.target.value))} style={{ width: '100%', height: 2, cursor: 'pointer', outline: 'none', borderRadius: 4, background: `linear-gradient(90deg, #388bfd ${pct}%, rgba(255,255,255,0.1) ${pct}%)`, accentColor: '#388bfd' }} />
          <div style={{ position: 'absolute', top: -4, left: '33.3%', width: 1.5, height: 10, background: 'rgba(239,68,68,0.6)', transform: 'translateX(-50%)', pointerEvents: 'none', borderRadius: 1 }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4 }}>
        {[-30, -10, +10, +30].map(d => (
          <button key={d} onClick={() => setTimeOffset(Math.max(-120, Math.min(240, timeOffset + d)))} style={{ width: 30, height: 22, borderRadius: 4, fontSize: 9, fontFamily: 'JetBrains Mono, monospace', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.45)', cursor: 'pointer' }}>
            {d > 0 ? `+${d}` : d}
          </button>
        ))}
      </div>
    </div>
  );
}
