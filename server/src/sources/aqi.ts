// ── SCYTHEWELL — AQI Source (WAQI) ───────────────────────────────────────────
import axios from 'axios';
import { SourceBase } from './SourceBase';
import type { NormalizedAQIStation, SourceName } from '../types/schema';

const TOKEN = () => process.env.WAQI_TOKEN ?? 'demo';

const FALLBACK: NormalizedAQIStation[] = [
  { uid: 1, lat: 28.7, lng: 77.1, stationName: 'Delhi Anand Vihar',   aqi: 287, pm25: 142, pm10: 98,  o3: 42, no2: 23, so2: 8,  co: 0.7, temp: 24, humidity: 58, pressure: 1012, dominantPollutant: 'pm25', category: 'unhealthy',     updatedAt: new Date().toISOString() },
  { uid: 2, lat: 19.0, lng: 72.8, stationName: 'Mumbai Bandra',       aqi: 156, pm25: 78,  pm10: 52,  o3: 28, no2: 18, so2: 5,  co: 0.4, temp: 29, humidity: 82, pressure: 1007, dominantPollutant: 'pm25', category: 'usg',           updatedAt: new Date().toISOString() },
  { uid: 3, lat: 12.9, lng: 77.6, stationName: 'Bengaluru BTM Layout',aqi:  87, pm25: 34,  pm10: 48,  o3: 35, no2: 12, so2: 3,  co: 0.3, temp: 22, humidity: 65, pressure: 918,  dominantPollutant: 'pm10', category: 'moderate',       updatedAt: new Date().toISOString() },
  { uid: 4, lat: 22.5, lng: 88.4, stationName: 'Kolkata Victoria',    aqi: 203, pm25: 112, pm10: 87,  o3: 18, no2: 31, so2: 14, co: 0.8, temp: 27, humidity: 78, pressure: 1010, dominantPollutant: 'pm25', category: 'unhealthy',     updatedAt: new Date().toISOString() },
  { uid: 5, lat: 26.9, lng: 80.9, stationName: 'Lucknow Lalbagh',     aqi: 312, pm25: 189, pm10: 142, o3: 22, no2: 45, so2: 18, co: 1.2, temp: 22, humidity: 70, pressure: 1011, dominantPollutant: 'pm25', category: 'very_unhealthy', updatedAt: new Date().toISOString() },
];

function aqi2category(v: number): NormalizedAQIStation['category'] {
  if (v <= 50)  return 'good';
  if (v <= 100) return 'moderate';
  if (v <= 150) return 'usg';
  if (v <= 200) return 'unhealthy';
  if (v <= 300) return 'very_unhealthy';
  return 'hazardous';
}

export class AQISource extends SourceBase<NormalizedAQIStation> {
  get sourceName(): SourceName  { return 'waqi'; }
  get providerLabel(): string   { return 'World Air Quality Index (WAQI)'; }
  get channel(): string         { return 'aqi'; }
  get pollIntervalMs(): number  { return 600_000; }
  get ttlMs(): number           { return 1_200_000; }
  protected get fallbackData()  { return FALLBACK; }

  protected async fetchAndNormalize(): Promise<NormalizedAQIStation[]> {
    const res = await axios.get<{ status: string; data: unknown[] }>(
      `https://api.waqi.info/map/bounds/?token=${TOKEN()}&latlng=-5,45,45,110`,
      { timeout: this.timeoutMs },
    );
    const stns = (res.data?.data ?? []) as Array<{ uid: number; lat: number; lon: number; aqi: string; station?: { name?: string } }>;
    const valid = stns.filter(d => d.lat && d.lon && d.aqi !== '-');
    if (valid.length < 5) throw new Error('Insufficient WAQI data');
    return valid.map(d => {
      const aqi = parseInt(d.aqi, 10) || 0;
      return {
        uid: d.uid, lat: d.lat, lng: d.lon,
        stationName: d.station?.name ?? 'Station',
        aqi, dominantPollutant: 'pm25',
        category: aqi2category(aqi),
        updatedAt: new Date().toISOString(),
      };
    });
  }
}
