// ── SCYTHEWELL — Solar Source (NOAA SWPC) ────────────────────────────────────
import axios from 'axios';
import { SourceBase } from './SourceBase';
import type { NormalizedSolarData, SourceName } from '../types/schema';

const FALLBACK: NormalizedSolarData[] = [{ kp: 3.2, stormAlert: false, flareFlux: 1.2e-7, flareClass: 'B' }];

export class SolarSource extends SourceBase<NormalizedSolarData> {
  get sourceName(): SourceName  { return 'noaa_swpc'; }
  get providerLabel(): string   { return 'NOAA Space Weather Prediction Center'; }
  get channel(): string         { return 'solar'; }
  get pollIntervalMs(): number  { return 300_000; }
  get ttlMs(): number           { return 600_000; }
  protected get fallbackData()  { return FALLBACK; }

  protected async fetchAndNormalize(): Promise<NormalizedSolarData[]> {
    const [kpRes, flareRes] = await Promise.allSettled([
      axios.get<unknown[]>('https://services.swpc.noaa.gov/json/planetary_k_index_1m.json', { timeout: this.timeoutMs }),
      axios.get<Array<{ flux: string }>>('https://services.swpc.noaa.gov/json/goes/primary/xrays-7-day.json', { timeout: this.timeoutMs }),
    ]);

    let kp = 0;
    if (kpRes.status === 'fulfilled' && Array.isArray(kpRes.value.data) && kpRes.value.data.length > 0) {
      const last = kpRes.value.data[kpRes.value.data.length - 1] as unknown[];
      kp = parseFloat(String(last[1] ?? '0')) || 0;
    }

    let flareFlux = 1e-9;
    let flareClass: NormalizedSolarData['flareClass'] = 'A';
    if (flareRes.status === 'fulfilled' && Array.isArray(flareRes.value.data)) {
      const recent = flareRes.value.data.slice(-20);
      flareFlux = Math.max(...recent.map(f => parseFloat(f.flux) || 0));
      if      (flareFlux >= 1e-4) flareClass = 'X';
      else if (flareFlux >= 1e-5) flareClass = 'M';
      else if (flareFlux >= 1e-6) flareClass = 'C';
      else if (flareFlux >= 1e-7) flareClass = 'B';
    }

    return [{ kp, stormAlert: kp > 5, flareFlux, flareClass }];
  }
}
