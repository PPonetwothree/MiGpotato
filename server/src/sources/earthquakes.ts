// ── SCYTHEWELL — Earthquakes Source (USGS GeoJSON Feed) ──────────────────────
import axios from 'axios';
import { SourceBase } from './SourceBase';
import type { NormalizedQuake, SourceName } from '../types/schema';

const FALLBACK: NormalizedQuake[] = [
  { id: 'swi-eq-1', type: 'earthquakes', lat: 23.3, lng: 77.4, title: 'M5.2 — Central India',    magnitude: 5.2, depth: 25, severity: 'high',   timestamp: new Date().toISOString(), source: 'USGS (fallback)' },
  { id: 'swi-eq-2', type: 'earthquakes', lat: 34.1, lng: 74.8, title: 'M4.1 — Kashmir Region',   magnitude: 4.1, depth: 15, severity: 'medium', timestamp: new Date().toISOString(), source: 'USGS (fallback)' },
  { id: 'swi-eq-3', type: 'earthquakes', lat:  7.0, lng: 93.8, title: 'M5.9 — Andaman Islands',  magnitude: 5.9, depth: 40, severity: 'high',   timestamp: new Date().toISOString(), source: 'USGS (fallback)' },
  { id: 'swi-eq-4', type: 'earthquakes', lat: 22.5, lng: 70.1, title: 'M4.3 — Kutch, Gujarat',   magnitude: 4.3, depth: 12, severity: 'medium', timestamp: new Date().toISOString(), source: 'USGS (fallback)' },
  { id: 'swi-eq-5', type: 'earthquakes', lat: 30.9, lng: 79.4, title: 'M4.7 — Uttarakhand',      magnitude: 4.7, depth: 18, severity: 'medium', timestamp: new Date().toISOString(), source: 'USGS (fallback)' },
  { id: 'swi-eq-6', type: 'earthquakes', lat: 24.8, lng: 93.9, title: 'M5.1 — Manipur',          magnitude: 5.1, depth: 30, severity: 'high',   timestamp: new Date().toISOString(), source: 'USGS (fallback)' },
];

function mag2severity(m: number): NormalizedQuake['severity'] {
  if (m >= 6.5) return 'critical';
  if (m >= 5)   return 'high';
  if (m >= 4)   return 'medium';
  return 'low';
}

export class EarthquakesSource extends SourceBase<NormalizedQuake> {
  get sourceName(): SourceName  { return 'usgs'; }
  get providerLabel(): string   { return 'USGS National Earthquake Info Center'; }
  get channel(): string         { return 'earthquakes'; }
  get pollIntervalMs(): number  { return 120_000; }
  get ttlMs(): number           { return 300_000; }
  protected get fallbackData()  { return FALLBACK; }

  protected async fetchAndNormalize(): Promise<NormalizedQuake[]> {
    const res = await axios.get<{ features: unknown[] }>(
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
      { timeout: this.timeoutMs },
    );
    const features = res.data?.features ?? [];
    if (features.length === 0) throw new Error('Empty USGS response');
    return (features as Array<{ id: string; properties: Record<string, unknown>; geometry: { coordinates: number[] } }>).map(f => {
      const p = f.properties;
      const mag = Number(p.mag ?? 0);
      return {
        id:        f.id,
        type:      'earthquakes',
        lat:       f.geometry.coordinates[1],
        lng:       f.geometry.coordinates[0],
        title:     String(p.title ?? p.place ?? 'Unknown earthquake'),
        magnitude: mag,
        depth:     f.geometry.coordinates[2] ?? 0,
        severity:  mag2severity(mag),
        timestamp: new Date(Number(p.time)).toISOString(),
        source:    'USGS',
        url:       String(p.url ?? ''),
      } satisfies NormalizedQuake;
    });
  }
}
