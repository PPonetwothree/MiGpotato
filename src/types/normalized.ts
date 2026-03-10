// ── SCYTHEWELL — Normalized Types (frontend mirror of server schema) ──────────
// Re-export from server schema + add frontend-only types.

export type SourceName = 'opensky' | 'ais' | 'usgs' | 'eonet' | 'waqi' | 'openweather' | 'noaa_swpc';
export type DataQuality = 'live' | 'cached' | 'fallback' | 'stale';

export interface SourceMeta {
  source: SourceName;
  provider: string;
  fetchedAt: string;
  staleAfter: string;
  latencyMs: number;
  confidence: number;
  isFallback: boolean;
  quality: DataQuality;
}

export interface NormalizedEnvelope<T> {
  channel: string;
  data: T[];
  meta: SourceMeta;
  version: number;
  _delta?: { removedIds: string[]; total: number };
}

export interface SourceHealthSnapshot {
  name: SourceName;
  provider: string;
  circuitState: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  lastFetchedAt: string | null;
  lastSuccessAt: string | null;
  avgLatencyMs: number;
  successRate: number;
  consecutiveFailures: number;
  quality: DataQuality;
  error?: string;
}

export type HealthPayload = Record<SourceName, SourceHealthSnapshot>;

export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface AlertRule {
  id: string;
  label: string;
  enabled: boolean;
  channel: string;
  field: string;
  operator: '>' | '>=' | '<' | '<=' | '==' | '!=';
  threshold: number;
  severity: AlertSeverity;
}

export interface AlertTrigger {
  id: string;
  ruleId: string;
  label: string;
  severity: AlertSeverity;
  value: number;
  entityId: string;
  entityTitle: string;
  triggeredAt: string;
  dismissed: boolean;
}
