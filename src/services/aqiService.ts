// @ts-nocheck
import axios from 'axios';
import { FALLBACK_AQI } from './fallbackData';
const TOKEN = import.meta.env.VITE_WAQI_TOKEN || 'demo';
const CACHE_KEY = 'swi_aqi_v1';
export async function fetchAQI() {
  const urls = [
    `https://api.waqi.info/map/bounds/?token=${TOKEN}&latlng=-5,45,45,110`,
    `https://api.waqi.info/map/bounds/?token=demo&latlng=6,68,38,98`,
  ];
  for (const url of urls) {
    try {
      const res = await axios.get(url, { timeout: 8000 });
      const stations = (res.data?.data || []).filter((d: any) => d.lat && d.lon && d.aqi !== '-').map((d: any) => ({
        uid: d.uid, lat: d.lat, lng: d.lon, stationName: d.station?.name || 'Station', aqi: parseInt(d.aqi, 10) || 0,
        dominantPollutant: 'pm25',
        category: parseInt(d.aqi) <= 50 ? 'good' : parseInt(d.aqi) <= 100 ? 'moderate' : parseInt(d.aqi) <= 150 ? 'usg' : parseInt(d.aqi) <= 200 ? 'unhealthy' : parseInt(d.aqi) <= 300 ? 'very_unhealthy' : 'hazardous',
        updatedAt: new Date().toISOString(),
      }));
      if (stations.length > 5) { localStorage.setItem(CACHE_KEY, JSON.stringify(stations)); return stations; }
    } catch {}
  }
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null') || FALLBACK_AQI; } catch { return FALLBACK_AQI; }
}
export async function fetchAQIStationDetail(uid: number) {
  try {
    const res = await axios.get(`https://api.waqi.info/feed/@${uid}/?token=${TOKEN}`, { timeout: 6000 });
    const d = res.data?.data;
    if (!d) return null;
    return { uid, pm25: d.iaqi?.pm25?.v, pm10: d.iaqi?.pm10?.v, o3: d.iaqi?.o3?.v, no2: d.iaqi?.no2?.v, so2: d.iaqi?.so2?.v, co: d.iaqi?.co?.v, temp: d.iaqi?.t?.v, humidity: d.iaqi?.h?.v, pressure: d.iaqi?.p?.v, windSpeed: d.iaqi?.w?.v, windDirection: d.iaqi?.wd?.v, dominantPollutant: d.dominentpol };
  } catch { return null; }
}
