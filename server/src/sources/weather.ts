// ── SCYTHEWELL — Weather Source (OpenWeatherMap) ──────────────────────────────
import axios from 'axios';
import { SourceBase } from './SourceBase';
import type { NormalizedWeatherStation, SourceName } from '../types/schema';

const API_KEY = () => process.env.OPENWEATHER_API_KEY ?? '';

const CITIES = [
  { id: 'w-del', name: 'New Delhi',  country: 'IN', lat: 28.63, lng: 77.22 },
  { id: 'w-mum', name: 'Mumbai',     country: 'IN', lat: 19.08, lng: 72.88 },
  { id: 'w-ben', name: 'Bengaluru',  country: 'IN', lat: 12.97, lng: 77.59 },
  { id: 'w-che', name: 'Chennai',    country: 'IN', lat: 13.08, lng: 80.27 },
  { id: 'w-kol', name: 'Kolkata',    country: 'IN', lat: 22.57, lng: 88.36 },
  { id: 'w-hyd', name: 'Hyderabad',  country: 'IN', lat: 17.38, lng: 78.47 },
  { id: 'w-khi', name: 'Karachi',    country: 'PK', lat: 24.86, lng: 67.01 },
  { id: 'w-dha', name: 'Dhaka',      country: 'BD', lat: 23.72, lng: 90.41 },
  { id: 'w-col', name: 'Colombo',    country: 'LK', lat: 6.93,  lng: 79.85 },
  { id: 'w-kat', name: 'Kathmandu',  country: 'NP', lat: 27.71, lng: 85.31 },
];

const FALLBACK: NormalizedWeatherStation[] = CITIES.map(c => ({
  ...c, temp: 25, feelsLike: 27, humidity: 65, pressure: 1010, windSpeed: 3, windDirection: 270,
  visibility: 9000, cloudCover: 20, weatherDesc: 'Clear sky', icon: '01d',
  sunrise: '06:30', sunset: '18:30', updatedAt: new Date().toISOString(),
}));

export class WeatherSource extends SourceBase<NormalizedWeatherStation> {
  get sourceName(): SourceName  { return 'openweather'; }
  get providerLabel(): string   { return 'OpenWeatherMap'; }
  get channel(): string         { return 'weather_stations'; }
  get pollIntervalMs(): number  { return 900_000; }
  get ttlMs(): number           { return 1_800_000; }
  protected get fallbackData()  { return FALLBACK; }

  protected async fetchAndNormalize(): Promise<NormalizedWeatherStation[]> {
    const key = API_KEY();
    if (!key) throw new Error('OPENWEATHER_API_KEY not set');

    const results = await Promise.allSettled(
      CITIES.map(async (city) => {
        const res = await axios.get<Record<string, unknown>>(
          `https://api.openweathermap.org/data/2.5/weather?lat=${city.lat}&lon=${city.lng}&appid=${key}&units=metric`,
          { timeout: this.timeoutMs },
        );
        const d = res.data;
        const main = d.main as Record<string, number>;
        const wind = d.wind as Record<string, number>;
        const weather = (d.weather as Array<Record<string, string>>)[0];
        const sys = d.sys as Record<string, number>;
        return {
          id: city.id, name: city.name, country: city.country, lat: city.lat, lng: city.lng,
          temp:         main.temp,
          feelsLike:    main.feels_like,
          humidity:     main.humidity,
          pressure:     main.pressure,
          windSpeed:    wind.speed,
          windDirection:wind.deg ?? 0,
          visibility:   Number(d.visibility) || 10000,
          cloudCover:   (d.clouds as Record<string, number>).all ?? 0,
          weatherDesc:  weather.description,
          icon:         weather.icon,
          sunrise:      new Date(sys.sunrise * 1000).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) + ' IST',
          sunset:       new Date(sys.sunset  * 1000).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) + ' IST',
          updatedAt:    new Date().toISOString(),
        } satisfies NormalizedWeatherStation;
      }),
    );

    const stations = results.flatMap(r => r.status === 'fulfilled' ? [r.value] : []);
    if (stations.length < 3) throw new Error('Too many OpenWeatherMap failures');
    return stations;
  }
}
