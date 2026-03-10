// @ts-nocheck
import axios from 'axios';
import { FALLBACK_WILDFIRES } from './fallbackData';
const CACHE_KEY = 'swi_fire_v1';
export async function fetchWildfires() {
  const urls = [
    'https://eonet.gsfc.nasa.gov/api/v3/events?category=wildfires&status=open&limit=100',
    'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&category=wildfires&days=30',
  ];
  for (const url of urls) {
    try {
      const res = await axios.get(url, { timeout: 8000 });
      const events = (res.data.events || []).filter((e: any) => e.geometry?.length).map((e: any) => {
        const coord = e.geometry[e.geometry.length - 1].coordinates;
        return { id: e.id, type: 'wildfires', lat: coord[1], lng: coord[0], title: e.title, severity: 'high', timestamp: e.geometry[0].date || new Date().toISOString(), source: 'NASA EONET', url: e.sources?.[0]?.url };
      });
      if (events.length) { localStorage.setItem(CACHE_KEY, JSON.stringify(events)); return events; }
    } catch {}
  }
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null') || FALLBACK_WILDFIRES; } catch { return FALLBACK_WILDFIRES; }
}
