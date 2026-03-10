// @ts-nocheck
import axios from 'axios';
import { FALLBACK_SOLAR } from './fallbackData';
const CACHE_KEY = 'swi_solar_v1';
export async function fetchSolarData() {
  try {
    const [kpRes, flareRes] = await Promise.allSettled([
      axios.get('https://services.swpc.noaa.gov/json/planetary_k_index_1m.json', { timeout: 5000 }),
      axios.get('https://services.swpc.noaa.gov/json/goes/primary/xrays-7-day.json', { timeout: 5000 }),
    ]);
    let kp = 0;
    if (kpRes.status === 'fulfilled' && kpRes.value.data?.length) { kp = parseFloat(kpRes.value.data[kpRes.value.data.length - 1][1] || '0') || 0; }
    let flareFlux = 1e-9; let flareClass = 'A';
    if (flareRes.status === 'fulfilled' && flareRes.value.data?.length) {
      flareFlux = Math.max(...flareRes.value.data.slice(-20).map((f: any) => parseFloat(f.flux) || 0));
      flareClass = flareFlux >= 1e-4 ? 'X' : flareFlux >= 1e-5 ? 'M' : flareFlux >= 1e-6 ? 'C' : flareFlux >= 1e-7 ? 'B' : 'A';
    }
    const result = { kp, stormAlert: kp > 5, flareFlux, flareClass };
    localStorage.setItem(CACHE_KEY, JSON.stringify(result));
    return result;
  } catch {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null') || FALLBACK_SOLAR; } catch { return FALLBACK_SOLAR; }
  }
}
