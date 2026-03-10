// ── SCYTHEWELL — Alerts Panel ─────────────────────────────────────────────────
import { useState } from 'react';
import { useAlertsStore } from '../store/useAlertsStore';
import type { AlertTrigger, AlertSeverity } from '../types/normalized';

const SEV_COLOR: Record<AlertSeverity, string> = {
  info:     '#60a5fa',
  warning:  '#fbbf24',
  critical: '#ef4444',
};

const SEV_BG: Record<AlertSeverity, string> = {
  info:     'rgba(96,165,250,0.08)',
  warning:  'rgba(251,191,36,0.08)',
  critical: 'rgba(239,68,68,0.08)',
};

function TriggerCard({ t, onDismiss }: { t: AlertTrigger; onDismiss: () => void }) {
  const color = SEV_COLOR[t.severity];
  const bg    = SEV_BG[t.severity];
  const ago   = Math.round((Date.now() - new Date(t.triggeredAt).getTime()) / 1000);
  const agoStr = ago < 60 ? `${ago}s ago` : `${Math.round(ago / 60)}m ago`;
  return (
    <div style={{ padding: '8px 12px', background: bg, borderLeft: `2px solid ${color}`, marginBottom: 4, borderRadius: '0 6px 6px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, fontWeight: 600, color: '#fff', marginBottom: 2 }}>
            {t.label}
          </div>
          {t.entityTitle && (
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: 'rgba(255,255,255,0.4)' }}>
              {t.entityTitle} · value: <span style={{ color }}>{t.value.toFixed(1)}</span>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0, marginLeft: 8 }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 7.5, letterSpacing: '0.1em', color, background: `${color}20`, padding: '1px 5px', borderRadius: 3 }}>
            {t.severity.toUpperCase()}
          </span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8, color: 'rgba(255,255,255,0.2)' }}>{agoStr}</span>
          <button onClick={onDismiss} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'rgba(255,255,255,0.25)', padding: 0 }}>✕</button>
        </div>
      </div>
    </div>
  );
}

export default function AlertsPanel() {
  const { triggers, dismissTrigger, clearDismissed, undismissedCount } = useAlertsStore();
  const [open, setOpen] = useState(false);
  const active = triggers.filter(t => !t.dismissed);
  const criticalCount = active.filter(t => t.severity === 'critical').length;

  if (undismissedCount() === 0 && !open) return null;

  return (
    <div style={{ position: 'absolute', top: 60, right: open ? 12 : -1000, zIndex: 1060, transition: 'right 0.3s ease' }}>
      {/* Badge trigger (always shown if alerts exist) */}
      {!open && undismissedCount() > 0 && (
        <button
          onClick={() => setOpen(true)}
          style={{
            position: 'fixed', top: 66, right: 12,
            display: 'flex', alignItems: 'center', gap: 6,
            background: criticalCount > 0 ? 'rgba(239,68,68,0.15)' : 'rgba(251,191,36,0.12)',
            border: `1px solid ${criticalCount > 0 ? 'rgba(239,68,68,0.4)' : 'rgba(251,191,36,0.3)'}`,
            borderRadius: 8, padding: '4px 10px', cursor: 'pointer',
            animation: criticalCount > 0 ? 'swPulse 1.5s ease-in-out infinite' : 'none',
          }}
        >
          <span style={{ fontSize: 12 }}>{criticalCount > 0 ? '🔴' : '🟡'}</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, letterSpacing: '0.1em', color: criticalCount > 0 ? '#f87171' : '#fbbf24' }}>
            {undismissedCount()} ALERT{undismissedCount() !== 1 ? 'S' : ''}
          </span>
        </button>
      )}

      {open && (
        <div style={{
          position: 'fixed', top: 66, right: 12, width: 320,
          background: 'rgba(6,8,16,0.97)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12,
          boxShadow: '0 20px 60px rgba(0,0,0,0.7)', zIndex: 1060,
          maxHeight: 'calc(100vh - 140px)', display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, letterSpacing: '0.18em', color: 'rgba(239,68,68,0.8)' }}>
              ⚡ ACTIVE ALERTS ({active.length})
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              {active.length > 0 && (
                <button onClick={clearDismissed} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'JetBrains Mono, monospace', fontSize: 8, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em' }}>
                  CLEAR ALL
                </button>
              )}
              <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>×</button>
            </div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '6px 8px' }} className="scythe-scroll">
            {active.length === 0 ? (
              <div style={{ padding: 16, textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: 'rgba(255,255,255,0.2)' }}>No active alerts</div>
            ) : (
              active.map(t => <TriggerCard key={t.id} t={t} onDismiss={() => dismissTrigger(t.id)} />)
            )}
          </div>
        </div>
      )}
    </div>
  );
}
