// ── SCYTHEWELL Intelligence — Shared Normalized Types ─────────────────────────
// Single source of truth for all entity types flowing through the SSE pipeline.

export type SourceName =
  | 'opensky' | 'ais' | 'usgs' | 'eonet'
  | 'waqi' | 'openweather' | 'noaa_swpc';

export type DataQuality = 'live' | 'cached' | 'fallback' | 'stale';

export interface SourceMeta {
  source: SourceName;
  provider: string;          // human-readable provider name
  fetchedAt: string;         // ISO timestamp
  staleAfter: string;        // ISO timestamp (fetchedAt + TTL)
  latencyMs: number;
  confidence: number;        // 0–1: 1=live, 0.7=cached, 0.3=fallback
  isFallback: boolean;
  quality: DataQuality;
}

export interface NormalizedEnvelope<T> {
  channel: string;
  data: T[];
  meta: SourceMeta;
  version: number;           // monotonically increasing per channel
}

// ─── Entities ──────────────────────────────────────────────────────────────────

export interface NormalizedFlight {
  icao24: string;
  callsign: string;
  originCountry: string;
  lat: number;
  lng: number;
  altitudeM: number;
  heading: number;
  speedMs: number;
  verticalRateMs: number;
  onGround: boolean;
  squawk: string;
  lastSeen: number;          // epoch ms
  origin: { lat: number; lng: number; name: string };
  destination: { lat: number; lng: number; name: string };
}

export interface NormalizedVessel {
  mmsi: string;
  name: string;
  callsign: string;
  flag: string;
  vesselType: string;
  status: 'underway_engine' | 'at_anchor' | 'moored' | 'unknown';
  lat: number;
  lng: number;
  heading: number;
  cog: number;
  sog: number;               // knots
  draught: number;
  destination: string;
  eta: string;
  lengthM: number;
  widthM: number;
}

export interface NormalizedQuake {
  id: string;
  type: 'earthquakes';
  lat: number;
  lng: number;
  title: string;
  magnitude: number;
  depth: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  source: string;
  url?: string;
}

export interface NormalizedFire {
  id: string;
  type: 'wildfires';
  lat: number;
  lng: number;
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  source: string;
  url?: string;
}

export interface NormalizedAQIStation {
  uid: number;
  lat: number;
  lng: number;
  stationName: string;
  aqi: number;
  pm25?: number;
  pm10?: number;
  o3?: number;
  no2?: number;
  so2?: number;
  co?: number;
  temp?: number;
  humidity?: number;
  pressure?: number;
  dominantPollutant: string;
  category: 'good' | 'moderate' | 'usg' | 'unhealthy' | 'very_unhealthy' | 'hazardous';
  updatedAt: string;
}

export interface NormalizedWeatherStation {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  temp: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  visibility: number;
  cloudCover: number;
  weatherDesc: string;
  icon: string;
  sunrise: string;
  sunset: string;
  updatedAt: string;
}

export interface NormalizedSolarData {
  kp: number;
  stormAlert: boolean;
  flareFlux: number;
  flareClass: 'A' | 'B' | 'C' | 'M' | 'X';
}

// ─── Source Health Snapshot ────────────────────────────────────────────────────

export interface SourceHealthSnapshot {
  name: SourceName;
  provider: string;
  circuitState: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  lastFetchedAt: string | null;
  lastSuccessAt: string | null;
  avgLatencyMs: number;
  successRate: number;        // 0–1 over last N attempts
  consecutiveFailures: number;
  quality: DataQuality;
  error?: string;
}

export type HealthPayload = Record<SourceName, SourceHealthSnapshot>;

// ─── Alert types (shared) ──────────────────────────────────────────────────────

export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface AlertRule {
  id: string;
  label: string;
  enabled: boolean;
  channel: string;           // 'earthquakes' | 'flights' | 'wildfires' | ...
  field: string;             // e.g. 'magnitude', 'altitudeM', 'aqi'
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
