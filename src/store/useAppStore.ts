import { create } from 'zustand';
import type { LayerKey, MapBaseLayer, SatelliteObject, EventObject, FlightObject, WAQIStation, VesselObject } from '../types';

interface AppState {
  mapEngine: 'google' | 'leaflet';
  setMapEngine: (e: 'google' | 'leaflet') => void;
  mapBaseLayer: MapBaseLayer;
  setMapBaseLayer: (l: MapBaseLayer) => void;
  mapCenter: { lat: number; lng: number };
  mapZoom: number;
  setMapView: (center: { lat: number; lng: number }, zoom: number) => void;

  activeLayers: Record<LayerKey, boolean>;
  toggleLayer: (key: LayerKey) => void;
  setLayer: (key: LayerKey, val: boolean) => void;

  timeOffset: number;
  setTimeOffset: (t: number) => void;
  isLive: boolean;

  selectedObject: SatelliteObject | EventObject | FlightObject | WAQIStation | VesselObject | null;
  setSelectedObject: (o: AppState['selectedObject']) => void;

  observerLat: number;
  observerLng: number;

  appReady: boolean;
  setAppReady: (v: boolean) => void;

  // v3 live counts
  satelliteCount: number;
  flightCount: number;
  vesselCount: number;
  setSatelliteCount: (n: number) => void;
  setFlightCount: (n: number) => void;
  setVesselCount: (n: number) => void;
}

const DEFAULT_LAYERS: Record<LayerKey, boolean> = {
  sat_iss: true,
  sat_irnss: true,
  sat_gps: false,
  sat_glonass: false,
  sat_galileo: false,
  sat_beidou: false,
  sat_starlink: false,
  sat_oneweb: false,
  sat_geo: false,
  sat_weather: false,
  earthquakes: true,
  wildfires: true,
  cyclones: false,
  tsunamis: false,
  floods: false,
  volcanoes: false,
  aqi: false,
  weather_radar: false,
  weather_stations: false,
  flights: false,
  vessels: false,
  ports: false,
  solar: true,
  day_night: true,
};

export const useAppStore = create<AppState>((set) => ({
  mapEngine: 'leaflet',
  setMapEngine: (e) => set({ mapEngine: e }),
  mapBaseLayer: (localStorage.getItem('swi_map_layer') as MapBaseLayer) || 'dark',
  setMapBaseLayer: (l) => { localStorage.setItem('swi_map_layer', l); set({ mapBaseLayer: l }); },
  mapCenter: { lat: 20.5937, lng: 78.9629 },
  mapZoom: 5,
  setMapView: (center, zoom) => set({ mapCenter: center, mapZoom: zoom }),

  activeLayers: DEFAULT_LAYERS,
  toggleLayer: (key) => set((s) => ({ activeLayers: { ...s.activeLayers, [key]: !s.activeLayers[key] } })),
  setLayer: (key, val) => set((s) => ({ activeLayers: { ...s.activeLayers, [key]: val } })),

  timeOffset: 0,
  setTimeOffset: (t) => set({ timeOffset: t, isLive: t === 0 }),
  isLive: true,

  selectedObject: null,
  setSelectedObject: (o) => set({ selectedObject: o }),

  observerLat: 28.6139,
  observerLng: 77.2090,

  appReady: false,
  setAppReady: (v) => set({ appReady: v }),

  satelliteCount: 0,
  flightCount: 0,
  vesselCount: 0,
  setSatelliteCount: (n) => set({ satelliteCount: n }),
  setFlightCount: (n) => set({ flightCount: n }),
  setVesselCount: (n) => set({ vesselCount: n }),
}));
