// @ts-nocheck
import axios from 'axios';
import { FALLBACK_EARTHQUAKES } from './fallbackData';
const CACHE_KEY = 'swi_eq_v1';
export async function fetchEarthquakes() {
  const urls = [
    'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
    'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson',
    'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson',
  ];
  for (const url of urls) {
    try {
      const res = await axios.get(url, { timeout: 8000 });
      const events = res.data.features.map((f: any) => ({
        id: f.id, type: 'earthquakes', lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0],
        title: f.properties.title, magnitude: f.properties.mag,
        severity: f.properties.mag >= 6 ? 'critical' : f.properties.mag >= 5 ? 'high' : f.properties.mag >= 4 ? 'medium' : 'low',
        timestamp: new Date(f.properties.time).toISOString(), source: 'USGS', url: f.properties.url, depth: f.geometry.coordinates[2],
      }));
      if (events.length) { localStorage.setItem(CACHE_KEY, JSON.stringify(events)); return events; }
    } catch {}
  }
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null') || FALLBACK_EARTHQUAKES; } catch { return FALLBACK_EARTHQUAKES; }
}
