// @ts-nocheck
import axios from 'axios';
import { FALLBACK_WEATHER } from './fallbackData';
const OWM_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || '';
const CACHE_KEY = 'swi_weather_v1';

export const WEATHER_CITIES = [
  { id: 'w-del', name: 'New Delhi', country: 'IN', lat: 28.63, lng: 77.22 },
  { id: 'w-mum', name: 'Mumbai', country: 'IN', lat: 19.08, lng: 72.88 },
  { id: 'w-ben', name: 'Bengaluru', country: 'IN', lat: 12.97, lng: 77.59 },
  { id: 'w-che', name: 'Chennai', country: 'IN', lat: 13.08, lng: 80.27 },
  { id: 'w-kol', name: 'Kolkata', country: 'IN', lat: 22.57, lng: 88.36 },
  { id: 'w-hyd', name: 'Hyderabad', country: 'IN', lat: 17.38, lng: 78.49 },
  { id: 'w-ahm', name: 'Ahmedabad', country: 'IN', lat: 23.03, lng: 72.59 },
  { id: 'w-jpr', name: 'Jaipur', country: 'IN', lat: 26.91, lng: 75.79 },
  { id: 'w-lko', name: 'Lucknow', country: 'IN', lat: 26.85, lng: 80.95 },
  { id: 'w-pbl', name: 'Port Blair', country: 'IN', lat: 11.62, lng: 92.73 },
  { id: 'w-khi', name: 'Karachi', country: 'PK', lat: 24.86, lng: 67.01 },
  { id: 'w-lhr', name: 'Lahore', country: 'PK', lat: 31.55, lng: 74.34 },
  { id: 'w-isl', name: 'Islamabad', country: 'PK', lat: 33.72, lng: 73.06 },
  { id: 'w-dha', name: 'Dhaka', country: 'BD', lat: 23.72, lng: 90.41 },
  { id: 'w-cgp', name: 'Chittagong', country: 'BD', lat: 22.33, lng: 91.83 },
  { id: 'w-kat', name: 'Kathmandu', country: 'NP', lat: 27.71, lng: 85.31 },
  { id: 'w-col', name: 'Colombo', country: 'LK', lat: 6.93, lng: 79.85 },
  { id: 'w-knd', name: 'Kandy', country: 'LK', lat: 7.29, lng: 80.63 },
  { id: 'w-rgn', name: 'Yangon', country: 'MM', lat: 16.87, lng: 96.19 },
  { id: 'w-kab', name: 'Kabul', country: 'AF', lat: 34.52, lng: 69.18 },
  { id: 'w-thp', name: 'Thimphu', country: 'BT', lat: 27.47, lng: 89.64 },
];

export async function fetchWeatherStations() {
  if (!OWM_KEY) return FALLBACK_WEATHER;
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    const ts = parseInt(localStorage.getItem(CACHE_KEY + '_ts') || '0');
    if (cached && Date.now() - ts < 15 * 60000) return JSON.parse(cached);

    const results = await Promise.allSettled(
      WEATHER_CITIES.map(city =>
        axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${city.lat}&lon=${city.lng}&appid=${OWM_KEY}&units=metric`, { timeout: 5000 })
          .then(r => {
            const d = r.data;
            return { id: city.id, name: city.name, country: city.country, lat: city.lat, lng: city.lng, temp: d.main.temp, feelsLike: d.main.feels_like, humidity: d.main.humidity, pressure: d.main.pressure, windSpeed: d.wind.speed, windDirection: d.wind.deg, windGust: d.wind.gust, visibility: d.visibility, cloudCover: d.clouds.all, weatherCode: d.weather[0].id, weatherDesc: d.weather[0].description, icon: d.weather[0].icon, sunrise: new Date(d.sys.sunrise * 1000).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST', sunset: new Date(d.sys.sunset * 1000).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST', updatedAt: new Date().toISOString() };
          })
      )
    );
    const stations = results.filter(r => r.status === 'fulfilled').map((r: any) => r.value);
    if (stations.length > 3) { localStorage.setItem(CACHE_KEY, JSON.stringify(stations)); localStorage.setItem(CACHE_KEY + '_ts', Date.now().toString()); return stations; }
    throw new Error('insufficient data');
  } catch {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null') || FALLBACK_WEATHER; } catch { return FALLBACK_WEATHER; }
  }
}
