// ── SCYTHEWELL — Wildfires Source (NASA EONET) ────────────────────────────────
import axios from 'axios';
import { SourceBase } from './SourceBase';
import type { NormalizedFire, SourceName } from '../types/schema';

const FALLBACK: NormalizedFire[] = [
  { id: 'swi-fire-1', type: 'wildfires', lat: 22.1, lng: 80.5, title: 'Active Wildfire — Chhattisgarh',    severity: 'high',   timestamp: new Date().toISOString(), source: 'NASA EONET (fallback)' },
  { id: 'swi-fire-2', type: 'wildfires', lat: 19.7, lng: 82.3, title: 'Forest Fire — Odisha',               severity: 'medium', timestamp: new Date().toISOString(), source: 'NASA EONET (fallback)' },
  { id: 'swi-fire-3', type: 'wildfires', lat: 30.3, lng: 77.6, title: 'Forest Fire — Himachal Pradesh',    severity: 'high',   timestamp: new Date().toISOString(), source: 'NASA EONET (fallback)' },
  { id: 'swi-fire-4', type: 'wildfires', lat: 11.5, lng: 76.9, title: 'Nilgiri Wildfire — Tamil Nadu',     severity: 'critical', timestamp: new Date().toISOString(), source: 'NASA EONET (fallback)' },
];

export class WildfiresSource extends SourceBase<NormalizedFire> {
  get sourceName(): SourceName  { return 'eonet'; }
  get providerLabel(): string   { return 'NASA EONET v3'; }
  get channel(): string         { return 'wildfires'; }
  get pollIntervalMs(): number  { return 300_000; }
  get ttlMs(): number           { return 600_000; }
  protected get fallbackData()  { return FALLBACK; }

  protected async fetchAndNormalize(): Promise<NormalizedFire[]> {
    const res = await axios.get<{ events: unknown[] }>(
      'https://eonet.gsfc.nasa.gov/api/v3/events?category=wildfires&status=open&limit=100',
      { timeout: this.timeoutMs },
    );
    const events = res.data?.events ?? [];
    if (events.length === 0) throw new Error('Empty EONET response');
    return (events as Array<{ id: string; title: string; geometry: Array<{ coordinates: number[]; date: string }>; sources?: Array<{ url: string }> }>)
      .filter(e => e.geometry?.length)
      .map(e => {
        const coord = e.geometry[e.geometry.length - 1].coordinates;
        return {
          id:        e.id,
          type:      'wildfires',
          lat:       coord[1],
          lng:       coord[0],
          title:     e.title,
          severity:  'high',
          timestamp: e.geometry[0].date ?? new Date().toISOString(),
          source:    'NASA EONET',
          url:       e.sources?.[0]?.url,
        } satisfies NormalizedFire;
      });
  }
}
