// @ts-nocheck
// ── SCYTHEWELL INTELLIGENCE — FALLBACK SEEDED DATA ───────────────────────────
import type { EventObject, SatelliteObject, FlightObject } from '../types';

const now = () => new Date().toISOString();

export const FALLBACK_EARTHQUAKES: EventObject[] = [
  { id: 'swi-eq-1', type: 'earthquakes', lat: 23.3, lng: 77.4, title: 'M5.2 — Central India', magnitude: 5.2, severity: 'high', timestamp: now(), source: 'USGS (cached)' },
  { id: 'swi-eq-2', type: 'earthquakes', lat: 34.1, lng: 74.8, title: 'M4.1 — Kashmir Region', magnitude: 4.1, severity: 'medium', timestamp: now(), source: 'USGS (cached)' },
  { id: 'swi-eq-3', type: 'earthquakes', lat: 7.0, lng: 93.8, title: 'M5.9 — Andaman Islands', magnitude: 5.9, severity: 'high', timestamp: now(), source: 'USGS (cached)' },
  { id: 'swi-eq-4', type: 'earthquakes', lat: 22.5, lng: 70.1, title: 'M4.3 — Kutch, Gujarat', magnitude: 4.3, severity: 'medium', timestamp: now(), source: 'USGS (cached)' },
  { id: 'swi-eq-5', type: 'earthquakes', lat: 30.9, lng: 79.4, title: 'M4.7 — Uttarakhand', magnitude: 4.7, severity: 'medium', timestamp: now(), source: 'USGS (cached)' },
  { id: 'swi-eq-6', type: 'earthquakes', lat: 24.8, lng: 93.9, title: 'M5.1 — Manipur', magnitude: 5.1, severity: 'high', timestamp: now(), source: 'USGS (cached)' },
  { id: 'swi-eq-7', type: 'earthquakes', lat: 13.0, lng: 80.3, title: 'M3.8 — Tamil Nadu Coast', magnitude: 3.8, severity: 'medium', timestamp: now(), source: 'USGS (cached)' },
  { id: 'swi-eq-8', type: 'earthquakes', lat: 28.6, lng: 77.2, title: 'M2.9 — Delhi NCR', magnitude: 2.9, severity: 'low', timestamp: now(), source: 'USGS (cached)' },
];

export const FALLBACK_WILDFIRES: EventObject[] = [
  { id: 'swi-fire-1', type: 'wildfires', lat: 22.1, lng: 80.5, title: 'Active Wildfire — Chhattisgarh', severity: 'high', timestamp: now(), source: 'NASA EONET (cached)' },
  { id: 'swi-fire-2', type: 'wildfires', lat: 19.7, lng: 82.3, title: 'Forest Fire — Odisha', severity: 'medium', timestamp: now(), source: 'NASA EONET (cached)' },
  { id: 'swi-fire-3', type: 'wildfires', lat: 30.3, lng: 77.6, title: 'Forest Fire — Himachal Pradesh', severity: 'high', timestamp: now(), source: 'NASA EONET (cached)' },
  { id: 'swi-fire-4', type: 'wildfires', lat: 11.5, lng: 76.9, title: 'Nilgiri Wildfire — Tamil Nadu', severity: 'critical', timestamp: now(), source: 'NASA EONET (cached)' },
  { id: 'swi-fire-5', type: 'wildfires', lat: 25.4, lng: 86.2, title: 'Agricultural Burn — Bihar', severity: 'low', timestamp: now(), source: 'NASA EONET (cached)' },
];

export const FALLBACK_AQI = [
  { uid: 1, lat: 28.7, lng: 77.1, stationName: 'Delhi Anand Vihar', aqi: 287, pm25: 142, pm10: 98, o3: 42, no2: 23, so2: 8, co: 0.7, temp: 24, humidity: 58, pressure: 1012, dominantPollutant: 'pm25', category: 'unhealthy', updatedAt: now() },
  { uid: 2, lat: 19.0, lng: 72.8, stationName: 'Mumbai Bandra', aqi: 156, pm25: 78, pm10: 52, o3: 28, no2: 18, so2: 5, co: 0.4, temp: 29, humidity: 82, pressure: 1007, dominantPollutant: 'pm25', category: 'usg', updatedAt: now() },
  { uid: 3, lat: 12.9, lng: 77.6, stationName: 'Bengaluru BTM Layout', aqi: 87, pm25: 34, pm10: 48, o3: 35, no2: 12, so2: 3, co: 0.3, temp: 22, humidity: 65, pressure: 918, dominantPollutant: 'pm10', category: 'moderate', updatedAt: now() },
  { uid: 4, lat: 22.5, lng: 88.4, stationName: 'Kolkata Victoria', aqi: 203, pm25: 112, pm10: 87, o3: 18, no2: 31, so2: 14, co: 0.8, temp: 27, humidity: 78, pressure: 1010, dominantPollutant: 'pm25', category: 'unhealthy', updatedAt: now() },
  { uid: 5, lat: 17.4, lng: 78.5, stationName: 'Hyderabad Bollaram', aqi: 134, pm25: 62, pm10: 74, o3: 44, no2: 16, so2: 4, co: 0.4, temp: 28, humidity: 55, pressure: 1005, dominantPollutant: 'pm10', category: 'usg', updatedAt: now() },
  { uid: 6, lat: 26.9, lng: 80.9, stationName: 'Lucknow Lalbagh', aqi: 312, pm25: 189, pm10: 142, o3: 22, no2: 45, so2: 18, co: 1.2, temp: 22, humidity: 70, pressure: 1011, dominantPollutant: 'pm25', category: 'very_unhealthy', updatedAt: now() },
  { uid: 7, lat: 23.0, lng: 72.6, stationName: 'Ahmedabad GIFT City', aqi: 189, pm25: 94, pm10: 78, o3: 32, no2: 28, so2: 11, co: 0.6, temp: 26, humidity: 48, pressure: 1009, dominantPollutant: 'pm25', category: 'unhealthy', updatedAt: now() },
  { uid: 8, lat: 25.6, lng: 85.1, stationName: 'Patna Gandhi Maidan', aqi: 245, pm25: 131, pm10: 106, o3: 16, no2: 38, so2: 16, co: 0.9, temp: 23, humidity: 72, pressure: 1013, dominantPollutant: 'pm25', category: 'very_unhealthy', updatedAt: now() },
  { uid: 9, lat: 24.9, lng: 67.0, stationName: 'Karachi Saddar', aqi: 178, pm25: 88, pm10: 95, o3: 29, no2: 21, so2: 9, co: 0.5, temp: 31, humidity: 62, pressure: 1010, dominantPollutant: 'pm10', category: 'unhealthy', updatedAt: now() },
  { uid: 10, lat: 23.7, lng: 90.4, stationName: 'Dhaka Mirpur', aqi: 196, pm25: 108, pm10: 82, o3: 14, no2: 27, so2: 12, co: 0.7, temp: 28, humidity: 80, pressure: 1008, dominantPollutant: 'pm25', category: 'unhealthy', updatedAt: now() },
];

export const FALLBACK_FLIGHTS: FlightObject[] = [
  { icao24: 'ai101', callsign: 'AI101', originCountry: 'India', lat: 24.5, lng: 74.2, altitudeM: 9800, heading: 195, speedMs: 245, onGround: false, squawk: '4321', lastSeen: Date.now(), origin: { lat: 28.5562, lng: 77.1, name: 'Delhi' }, destination: { lat: 19.0896, lng: 72.8656, name: 'Mumbai' } },
  { icao24: 'ai203', callsign: 'AI203', originCountry: 'India', lat: 22.0, lng: 73.5, altitudeM: 8500, heading: 185, speedMs: 230, onGround: false, squawk: '1234', lastSeen: Date.now(), origin: { lat: 28.5562, lng: 77.1, name: 'Delhi' }, destination: { lat: 12.9941, lng: 80.1709, name: 'Chennai' } },
  { icao24: 'sg550', callsign: 'SG550', originCountry: 'India', lat: 18.0, lng: 74.5, altitudeM: 10200, heading: 160, speedMs: 255, onGround: false, squawk: '2345', lastSeen: Date.now(), origin: { lat: 19.0896, lng: 72.8656, name: 'Mumbai' }, destination: { lat: 12.9941, lng: 80.1709, name: 'Chennai' } },
  { icao24: 'uk807', callsign: 'UK807', originCountry: 'India', lat: 20.5, lng: 79.2, altitudeM: 7800, heading: 310, speedMs: 220, onGround: false, squawk: '3456', lastSeen: Date.now(), origin: { lat: 17.2403, lng: 78.4294, name: 'Hyderabad' }, destination: { lat: 28.5562, lng: 77.1, name: 'Delhi' } },
  { icao24: 'ix340', callsign: 'IX340', originCountry: 'India', lat: 24.5, lng: 80.3, altitudeM: 9100, heading: 45, speedMs: 240, onGround: false, squawk: '4567', lastSeen: Date.now(), origin: { lat: 12.9606, lng: 77.7066, name: 'Bengaluru' }, destination: { lat: 22.6527, lng: 88.4467, name: 'Kolkata' } },
  { icao24: 'ek569', callsign: 'EK569', originCountry: 'UAE', lat: 23.1, lng: 71.5, altitudeM: 11000, heading: 280, speedMs: 270, onGround: false, squawk: '5678', lastSeen: Date.now(), origin: { lat: 19.0896, lng: 72.8656, name: 'Mumbai' }, destination: { lat: 25.2532, lng: 55.3657, name: 'Dubai' } },
  { icao24: 'sq520', callsign: 'SQ520', originCountry: 'Singapore', lat: 15.8, lng: 84.2, altitudeM: 11200, heading: 130, speedMs: 268, onGround: false, squawk: '6789', lastSeen: Date.now(), origin: { lat: 28.5562, lng: 77.1, name: 'Delhi' }, destination: { lat: 1.3644, lng: 103.9915, name: 'Singapore' } },
  { icao24: 'go482', callsign: 'GO482', originCountry: 'India', lat: 16.8, lng: 73.4, altitudeM: 6500, heading: 350, speedMs: 210, onGround: false, squawk: '7890', lastSeen: Date.now(), origin: { lat: 15.4, lng: 73.8, name: 'Goa' }, destination: { lat: 28.5562, lng: 77.1, name: 'Delhi' } },
];

export const FALLBACK_SATELLITES: Partial<SatelliteObject>[] = [
  { id: '25544', noradId: 25544, name: 'ISS (ZARYA)', category: 'iss', lat: 20.5, lng: 78.9, altitudeKm: 408, altitudeMi: 253, speedKmS: 7.66, speedMiS: 4.76, azimuth: 180, elevation: 45, rightAscension: '14h 12m 0.0s', declination: '+20° 30\' 0.0"', localSiderealTime: '14:10:00', utcTime: new Date().toISOString(), localTime: '14:00:00 UTC+5', satellitePeriod: '1h 32.6min', inDaylight: true, coverageRadiusKm: 2800, tleLine1: '', tleLine2: '', inclination: 51.6, eccentricity: 0.0001, meanMotion: 15.5, epoch: new Date().toISOString().slice(0, 10), tleAgeHours: 0 },
  { id: '40547', noradId: 40547, name: 'IRNSS-1C', category: 'irnss', lat: 24.0, lng: 83.0, altitudeKm: 35786, altitudeMi: 22236, speedKmS: 3.07, speedMiS: 1.91, azimuth: 192, elevation: 38, rightAscension: '14h 23m 18.4s', declination: '+29° 12\' 44.2"', localSiderealTime: '16:41:29', utcTime: new Date().toISOString(), localTime: '14:23:07 UTC+5.5', satellitePeriod: '23h 56min', inDaylight: true, coverageRadiusKm: 8000, tleLine1: '', tleLine2: '', inclination: 29.0, eccentricity: 0.000421, meanMotion: 1.003, epoch: new Date().toISOString().slice(0, 10), tleAgeHours: 2 },
  { id: '41241', noradId: 41241, name: 'IRNSS-1F', category: 'irnss', lat: 24.0, lng: 32.5, altitudeKm: 35786, altitudeMi: 22236, speedKmS: 3.07, speedMiS: 1.91, azimuth: 245, elevation: 22, rightAscension: '06h 10m 0.0s', declination: '+29° 0\' 0.0"', localSiderealTime: '06:10:00', utcTime: new Date().toISOString(), localTime: '14:23:07 UTC+2', satellitePeriod: '23h 56min', inDaylight: true, coverageRadiusKm: 8000, tleLine1: '', tleLine2: '', inclination: 29.0, eccentricity: 0.0002, meanMotion: 1.003, epoch: new Date().toISOString().slice(0, 10), tleAgeHours: 3 },
];

export const FALLBACK_SOLAR = { kp: 3.2, stormAlert: false, flareFlux: 1.2e-7, flareClass: 'B' };

export const FALLBACK_WEATHER = [
  { id: 'w-del', name: 'New Delhi', country: 'IN', lat: 28.63, lng: 77.22, temp: 24, feelsLike: 26, humidity: 58, pressure: 1012, windSpeed: 3.4, windDirection: 280, visibility: 8000, cloudCover: 20, weatherCode: 801, weatherDesc: 'Few clouds', icon: '02d', sunrise: '06:32 IST', sunset: '18:28 IST', updatedAt: now() },
  { id: 'w-mum', name: 'Mumbai', country: 'IN', lat: 19.08, lng: 72.88, temp: 29, feelsLike: 34, humidity: 82, pressure: 1007, windSpeed: 5.1, windDirection: 240, visibility: 8500, cloudCover: 45, weatherCode: 802, weatherDesc: 'Scattered clouds', icon: '03d', sunrise: '06:42 IST', sunset: '18:51 IST', updatedAt: now() },
  { id: 'w-ben', name: 'Bengaluru', country: 'IN', lat: 12.97, lng: 77.59, temp: 22, feelsLike: 23, humidity: 65, pressure: 918, windSpeed: 2.8, windDirection: 300, visibility: 10000, cloudCover: 15, weatherCode: 800, weatherDesc: 'Clear sky', icon: '01d', sunrise: '06:21 IST', sunset: '18:30 IST', updatedAt: now() },
  { id: 'w-che', name: 'Chennai', country: 'IN', lat: 13.08, lng: 80.27, temp: 31, feelsLike: 36, humidity: 75, pressure: 1008, windSpeed: 4.2, windDirection: 220, visibility: 7000, cloudCover: 60, weatherCode: 803, weatherDesc: 'Broken clouds', icon: '04d', sunrise: '06:16 IST', sunset: '18:22 IST', updatedAt: now() },
  { id: 'w-kol', name: 'Kolkata', country: 'IN', lat: 22.57, lng: 88.36, temp: 27, feelsLike: 30, humidity: 78, pressure: 1010, windSpeed: 3.6, windDirection: 200, visibility: 9000, cloudCover: 35, weatherCode: 802, weatherDesc: 'Scattered clouds', icon: '03d', sunrise: '05:48 IST', sunset: '17:54 IST', updatedAt: now() },
  { id: 'w-khi', name: 'Karachi', country: 'PK', lat: 24.86, lng: 67.01, temp: 31, feelsLike: 33, humidity: 62, pressure: 1010, windSpeed: 6.2, windDirection: 260, visibility: 9500, cloudCover: 10, weatherCode: 800, weatherDesc: 'Clear sky', icon: '01d', sunrise: '06:55 IST', sunset: '18:58 IST', updatedAt: now() },
  { id: 'w-dha', name: 'Dhaka', country: 'BD', lat: 23.72, lng: 90.41, temp: 28, feelsLike: 32, humidity: 80, pressure: 1008, windSpeed: 3.1, windDirection: 190, visibility: 8000, cloudCover: 55, weatherCode: 803, weatherDesc: 'Broken clouds', icon: '04d', sunrise: '05:59 IST', sunset: '17:58 IST', updatedAt: now() },
  { id: 'w-kat', name: 'Kathmandu', country: 'NP', lat: 27.71, lng: 85.31, temp: 14, feelsLike: 12, humidity: 55, pressure: 880, windSpeed: 2.1, windDirection: 320, visibility: 15000, cloudCover: 5, weatherCode: 800, weatherDesc: 'Clear sky', icon: '01d', sunrise: '06:10 IST', sunset: '18:12 IST', updatedAt: now() },
  { id: 'w-col', name: 'Colombo', country: 'LK', lat: 6.93, lng: 79.85, temp: 30, feelsLike: 35, humidity: 85, pressure: 1010, windSpeed: 4.8, windDirection: 250, visibility: 8000, cloudCover: 70, weatherCode: 500, weatherDesc: 'Light rain', icon: '10d', sunrise: '06:10 IST', sunset: '18:18 IST', updatedAt: now() },
];
