// @ts-nocheck
import axios from 'axios';
import { FALLBACK_SOLAR } from './fallbackData';

const CACHE_KEY = 'swi_solar_v1';
const SERVER_URL = import.meta.env.VITE_SERVER_URL ?? 'http://localhost:3001';

function fromEnvelope(payload: any) {
  const row = Array.isArray(payload?.data) ? payload.data[0] : null;
  if (!row) return null;
  return {
    kp: Number(row.kp) || 0,
    stormAlert: Boolean(row.stormAlert),
    flareFlux: Number(row.flareFlux) || 1e-9,
    flareClass: row.flareClass || 'A',
  };
}

export async function fetchSolarData() {
  try {
    const apiRes = await axios.get(`${SERVER_URL}/api/data/solar`, { timeout: 7000 });
    const parsed = fromEnvelope(apiRes.data);
    if (parsed) {
      localStorage.setItem(CACHE_KEY, JSON.stringify(parsed));
      return parsed;
    }
  } catch {
    // fall through to direct NOAA attempt
  }

  try {
    const [kpRes, flareRes] = await Promise.allSettled([
      axios.get('https://services.swpc.noaa.gov/json/planetary_k_index_1m.json', { timeout: 7000 }),
      axios.get('https://services.swpc.noaa.gov/json/goes/primary/xrays-7-day.json', { timeout: 7000 }),
    ]);
    let kp = 0;
    if (kpRes.status === 'fulfilled' && kpRes.value.data?.length) {
      kp = parseFloat(kpRes.value.data[kpRes.value.data.length - 1][1] || '0') || 0;
    }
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
