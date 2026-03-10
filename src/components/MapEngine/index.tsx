// @ts-nocheck
// ── SCYTHEWELL v3 — MAP ENGINE (Leaflet) ─────────────────────────────────────
// Dynamic tile switching (satellite/topo/dark), imperative layer mounting.
import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useAppStore } from '../../store/useAppStore';
import { MAP_TILE_SOURCES } from '../../services/mapLayerService';
import SatelliteLayer from './layers/SatelliteLayer';
import EarthquakeLayer from './layers/EarthquakeLayer';
import WildfireLayer from './layers/WildfireLayer';
import AQILayer from './layers/AQILayer';
import FlightLayerV3 from './layers/FlightLayer';
import VesselLayerV3 from './layers/VesselLayer';
import DayNightLayer from './layers/DayNightLayer';
import WeatherLayer from './layers/WeatherLayer';
import PortLayer from './layers/PortLayer';

function DynamicTileLayer() {
  const { mapBaseLayer } = useAppStore();
  const source = MAP_TILE_SOURCES[mapBaseLayer] || MAP_TILE_SOURCES.dark;
  return (
    <TileLayer
      key={mapBaseLayer}
      url={source.url}
      attribution={source.attribution}
      maxZoom={source.maxZoom}
      subdomains={source.subdomains || 'abc'}
    />
  );
}

export default function MapEngine() {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MapContainer
        center={[20.5937, 78.9629]} zoom={5} zoomControl={false}
        style={{ height: '100%', width: '100%', background: '#060810' }}
      >
        <DynamicTileLayer />
        <DayNightLayer />
        <EarthquakeLayer />
        <WildfireLayer />
        <PortLayer />
        <AQILayer />
        <WeatherLayer />
        <FlightLayerV3 />
        <VesselLayerV3 />
        <SatelliteLayer />
      </MapContainer>
    </div>
  );
}
