// ── SCYTHEWELL — Alerts Store ─────────────────────────────────────────────────
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AlertRule, AlertTrigger } from '../types/normalized';
import { nanoid } from '../utils/nanoid';

interface AlertsState {
  rules: AlertRule[];
  triggers: AlertTrigger[];

  addRule: (rule: Omit<AlertRule, 'id'>) => void;
  updateRule: (id: string, patch: Partial<AlertRule>) => void;
  removeRule: (id: string) => void;
  toggleRule: (id: string) => void;

  /** Evaluate all enabled rules against an incoming data array */
  evaluate: (channel: string, items: Record<string, unknown>[]) => void;

  dismissTrigger: (id: string) => void;
  clearDismissed: () => void;
  undismissedCount: () => number;
}

const DEFAULT_RULES: AlertRule[] = [
  { id: 'r-quake-high',  label: 'Major Earthquake (M≥6)',   enabled: true,  channel: 'earthquakes', field: 'magnitude', operator: '>=', threshold: 6,   severity: 'critical' },
  { id: 'r-quake-med',   label: 'Moderate Earthquake (M≥5)',enabled: true,  channel: 'earthquakes', field: 'magnitude', operator: '>=', threshold: 5,   severity: 'warning'  },
  { id: 'r-aqi-hazard',  label: 'Hazardous AQI (>300)',     enabled: true,  channel: 'aqi',         field: 'aqi',       operator: '>',  threshold: 300, severity: 'critical' },
  { id: 'r-solar-storm', label: 'Geomagnetic Storm (Kp>5)', enabled: true,  channel: 'solar',       field: 'kp',        operator: '>',  threshold: 5,   severity: 'warning'  },
];

function evaluate(op: AlertRule['operator'], value: number, threshold: number): boolean {
  switch (op) {
    case '>':  return value >  threshold;
    case '>=': return value >= threshold;
    case '<':  return value <  threshold;
    case '<=': return value <= threshold;
    case '==': return value === threshold;
    case '!=': return value !== threshold;
  }
}

export const useAlertsStore = create<AlertsState>()(
  persist(
    (set, get) => ({
      rules:    DEFAULT_RULES,
      triggers: [],

      addRule: (rule) => set(s => ({ rules: [...s.rules, { ...rule, id: nanoid() }] })),
      updateRule: (id, patch) => set(s => ({ rules: s.rules.map(r => r.id === id ? { ...r, ...patch } : r) })),
      removeRule: (id) => set(s => ({ rules: s.rules.filter(r => r.id !== id) })),
      toggleRule: (id) => set(s => ({ rules: s.rules.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r) })),

      evaluate: (channel, items) => {
        const enabledRules = get().rules.filter(r => r.enabled && r.channel === channel);
        if (enabledRules.length === 0) return;

        const newTriggers: AlertTrigger[] = [];
        const now = new Date().toISOString();
        const existingIds = new Set(get().triggers.map(t => t.id));

        for (const item of items) {
          for (const rule of enabledRules) {
            const fieldValue = Number(item[rule.field]);
            if (isNaN(fieldValue)) continue;
            if (!evaluate(rule.operator, fieldValue, rule.threshold)) continue;
            const triggerId = `${rule.id}-${String(item.id ?? item.icao24 ?? item.mmsi ?? item.uid)}-${Math.floor(Date.now() / 60000)}`;
            if (existingIds.has(triggerId)) continue;
            newTriggers.push({
              id: triggerId,
              ruleId: rule.id,
              label: rule.label,
              severity: rule.severity,
              value: fieldValue,
              entityId: String(item.id ?? item.icao24 ?? item.mmsi ?? ''),
              entityTitle: String(item.title ?? item.callsign ?? item.name ?? item.stationName ?? ''),
              triggeredAt: now,
              dismissed: false,
            });
          }
        }

        if (newTriggers.length > 0) {
          set(s => ({ triggers: [...newTriggers, ...s.triggers].slice(0, 200) }));
        }
      },

      dismissTrigger: (id) => set(s => ({ triggers: s.triggers.map(t => t.id === id ? { ...t, dismissed: true } : t) })),
      clearDismissed: () => set(s => ({ triggers: s.triggers.filter(t => !t.dismissed) })),
      undismissedCount: () => get().triggers.filter(t => !t.dismissed).length,
    }),
    { name: 'swi-alerts', partialize: (s) => ({ rules: s.rules }) },
  ),
);
