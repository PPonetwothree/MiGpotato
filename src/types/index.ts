// ─── SCYTHEWELL INTELLIGENCE v3 — GLOBAL TYPE DEFINITIONS ────────────────────

export type LayerKey =
  | 'sat_irnss' | 'sat_gps' | 'sat_glonass' | 'sat_galileo' | 'sat_beidou'
  | 'sat_starlink' | 'sat_oneweb' | 'sat_iss' | 'sat_geo' | 'sat_weather'
  | 'wildfires' | 'earthquakes' | 'cyclones' | 'tsunamis' | 'floods' | 'volcanoes'
  | 'aqi' | 'weather_stations' | 'weather_radar'
  | 'flights' | 'vessels'
  | 'ports' | 'solar' | 'day_night';

export type MapBaseLayer = 'satellite' | 'topographic' | 'dark';
export type MapEngine = 'google' | 'leaflet';

// ── SATELLITE ─────────────────────────────────────────────────────────────────
export interface SatelliteObject {
  id: string;
  noradId: number;
  name: string;
  cosparId: string;
  category: 'irnss' | 'gps' | 'glonass' | 'galileo' | 'beidou' | 'starlink' | 'oneweb' | 'iss' | 'geo' | 'weather' | 'other';
  lat: number;
  lng: number;
  prevLat: number;
  prevLng: number;
  altitudeKm: number;
  altitudeMi: number;
  speedKmS: number;
  speedMiS: number;
  azimuth: number;
  elevation: number;
  rightAscension: string;
  declination: string;
  localSiderealTime: string;
  utcTime: string;
  localTime: string;
  satellitePeriod: string;
  inDaylight: boolean;
  coverageRadiusKm: number;
  tleLine1: string;
  tleLine2: string;
  inclination: number;
  eccentricity: number;
  meanMotion: number;
  epoch: string;
  tleAgeHours: number;
}

// ── FLIGHT ────────────────────────────────────────────────────────────────────
export interface FlightObject {
  icao24: string;
  callsign: string;
  originCountry: string;
  lat: number;
  lng: number;
  altitudeM: number;
  heading: number;
  speedMs: number;
  verticalRateMs: number;
  squawk: string;
  onGround: boolean;
  lastContact: number;
  // Animation interpolation state (mutated by rAF, NOT React)
  _prevLat: number;
  _prevLng: number;
  _targetLat: number;
  _targetLng: number;
  _prevHeading: number;
  _smoothedHeading: number;
  _interpolationProgress: number;
  _lastPollTime: number;
  _trailPoints: Array<{ lat: number; lng: number; t: number }>;
}

// ── VESSEL ────────────────────────────────────────────────────────────────────
export type VesselType = 'cargo' | 'tanker' | 'container' | 'bulk_carrier' | 'passenger' | 'naval' | 'fishing' | 'tug' | 'yacht' | 'other';
export type VesselNavStatus = 'underway_engine' | 'at_anchor' | 'not_under_command' | 'restricted_manoeuvrability' | 'moored' | 'aground' | 'unknown';

export interface VesselObject {
  mmsi: string;
  name: string;
  callsign: string;
  flag: string;
  vesselType: VesselType;
  status: VesselNavStatus;
  lat: number;
  lng: number;
  heading: number;
  cog: number;
  sog: number;
  draught: number;
  destination: string;
  eta: string;
  lengthM: number;
  widthM: number;
  // Animation state (mutated by rAF, NOT React)
  _prevLat: number;
  _prevLng: number;
  _targetLat: number;
  _targetLng: number;
  _smoothedHeading: number;
  _interpolationProgress: number;
  _lastPollTime: number;
  _trailPoints: Array<{ lat: number; lng: number; t: number; sog: number }>;
}

// ── PORT ──────────────────────────────────────────────────────────────────────
export interface PortObject {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  unlocode: string;
  type: 'mega' | 'major' | 'regional';
  annualTEU?: number;
  distanceFromIndiaNm: number;
}

// ── AQI STATION ──────────────────────────────────────────────────────────────
export interface WAQIStation {
  uid: number;
  lat: number;
  lng: number;
  stationName: string;
  aqi: number;
  pm25?: number;
  pm10?: number;
  o3?: number;
  no2?: number;
  so2?: number;
  co?: number;
  temp?: number;
  humidity?: number;
  pressure?: number;
  windSpeed?: number;
  windDirection?: number;
  dominantPollutant: string;
  category: 'good' | 'moderate' | 'usg' | 'unhealthy' | 'very_unhealthy' | 'hazardous';
  updatedAt: string;
}

// ── WEATHER STATION ──────────────────────────────────────────────────────────
export interface WeatherStation {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  temp: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  windGust?: number;
  visibility: number;
  cloudCover: number;
  weatherCode: number;
  weatherDesc: string;
  icon: string;
  sunrise: string;
  sunset: string;
  updatedAt: string;
}

// ── EVENT ─────────────────────────────────────────────────────────────────────
export interface EventObject {
  id: string;
  type: LayerKey;
  lat: number;
  lng: number;
  title: string;
  magnitude?: number;
  depth?: number;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  source: string;
  url?: string;
}
