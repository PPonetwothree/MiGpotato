// @ts-nocheck
import axios from 'axios';
import { FALLBACK_FLIGHTS } from './fallbackData';
const CACHE_KEY = 'swi_flights_v2';
const AIRPORTS: Record<string, { lat: number; lng: number; name: string }> = {
  DEL: { lat: 28.5562, lng: 77.1, name: 'Delhi' },
  BOM: { lat: 19.0896, lng: 72.8656, name: 'Mumbai' },
  MAA: { lat: 12.9941, lng: 80.1709, name: 'Chennai' },
  BLR: { lat: 12.9606, lng: 77.7066, name: 'Bengaluru' },
  CCU: { lat: 22.6527, lng: 88.4467, name: 'Kolkata' },
  HYD: { lat: 17.2403, lng: 78.4294, name: 'Hyderabad' },
  AMD: { lat: 23.0738, lng: 72.6347, name: 'Ahmedabad' },
  COK: { lat: 10.1522, lng: 76.3919, name: 'Kochi' },
  GOI: { lat: 15.3808, lng: 73.8314, name: 'Goa' },
  DXB: { lat: 25.2532, lng: 55.3657, name: 'Dubai' },
  DOH: { lat: 25.2732, lng: 51.6145, name: 'Doha' },
  SIN: { lat: 1.3644, lng: 103.9915, name: 'Singapore' },
};
function guessRoute(lat: number, lng: number) {
  const keys = Object.keys(AIRPORTS);
  const sorted = keys.sort((a, b) => {
    const da = Math.hypot(AIRPORTS[a].lat - lat, AIRPORTS[a].lng - lng);
    const db = Math.hypot(AIRPORTS[b].lat - lat, AIRPORTS[b].lng - lng);
    return da - db;
  });
  return { origin: AIRPORTS[sorted[2]] || AIRPORTS.DEL, destination: AIRPORTS[sorted[sorted.length - 1]] || AIRPORTS.BOM };
}
export async function fetchFlights() {
  try {
    const res = await axios.get('https://opensky-network.org/api/states/all?lamin=0&lomin=58&lamax=42&lomax=100', { timeout: 8000 });
    const states = (res.data?.states || []).filter((s: any) => s[5] && s[6] && !s[8]);
    const flights = states.slice(0, 150).map((s: any) => {
      const lat = s[6], lng = s[5];
      const r = guessRoute(lat, lng);
      return { icao24: s[0], callsign: (s[1] || 'UNKNOWN').trim(), originCountry: s[2] || '?', lat, lng, altitudeM: s[7] || 8000, heading: s[10] ?? 0, speedMs: s[9] || 200, verticalRateMs: s[11] || 0, onGround: false, squawk: s[14] || '0000', lastSeen: Date.now(), smoothedHeading: s[10] ?? 0, origin: r.origin, destination: r.destination };
    });
    if (flights.length > 5) { localStorage.setItem(CACHE_KEY, JSON.stringify(flights)); return flights; }
    throw new Error('empty');
  } catch {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null') || FALLBACK_FLIGHTS; } catch { return FALLBACK_FLIGHTS; }
  }
}
