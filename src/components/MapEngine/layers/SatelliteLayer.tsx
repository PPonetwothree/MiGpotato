// @ts-nocheck
// ── SCYTHEWELL v3 — SATELLITE LAYER (Imperative markers via AnimController) ──
import { memo, useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { useSatellites } from '../../../hooks/useSatellites';
import { satAnimController } from '../../../services/satelliteAnimationController';
import { useAppStore } from '../../../store/useAppStore';

const CAT_COLOR = {
  irnss: '#f78166', gps: '#4ade80', glonass: '#f472b6', galileo: '#60a5fa',
  beidou: '#fbbf24', starlink: '#818cf8', oneweb: '#2dd4bf', iss: '#ffffff',
  geo: '#fb923c', weather: '#38bdf8', other: '#94a3b8',
};

const SAT_LAYER_MAP = {
  irnss: 'sat_irnss', gps: 'sat_gps', glonass: 'sat_glonass', galileo: 'sat_galileo',
  beidou: 'sat_beidou', starlink: 'sat_starlink', oneweb: 'sat_oneweb', iss: 'sat_iss',
  geo: 'sat_geo', weather: 'sat_weather', other: 'sat_irnss',
};

export default memo(function SatelliteLayer() {
  const map = useMap();
  const { satellites } = useSatellites();
  const { activeLayers, setSelectedObject } = useAppStore();
  const markersRef = useRef(new Map());

  useEffect(() => {
    // Create/update markers imperatively
    const toShow = new Set();
    for (const sat of satellites) {
      const layerKey = SAT_LAYER_MAP[sat.category];
      if (!layerKey || !activeLayers[layerKey]) continue;
      toShow.add(sat.id);

      if (!markersRef.current.has(sat.id)) {
        const color = CAT_COLOR[sat.category] || '#94a3b8';
        const icon = L.divIcon({
          className: '',
          iconSize: [12, 12],
          iconAnchor: [6, 6],
          html: `<div style="width:10px;height:10px;border-radius:50%;background:${color};box-shadow:0 0 10px ${color},0 0 4px ${color}"></div>`,
        });
        const marker = L.marker([sat.lat, sat.lng], { icon, zIndexOffset: 1000, interactive: true });
        marker.addTo(map);
        marker.on('click', () => setSelectedObject(sat));
        markersRef.current.set(sat.id, marker);
        // Register with animation controller for rAF updates
        satAnimController.registerMarker(sat.id, marker);
      }
    }

    // Remove markers for hidden layers
    for (const [id, marker] of markersRef.current) {
      if (!toShow.has(id)) {
        map.removeLayer(marker);
        markersRef.current.delete(id);
        satAnimController.unregisterMarker(id);
      }
    }

    return () => {};
  }, [satellites, JSON.stringify(Object.entries(activeLayers).filter(([k]) => k.startsWith('sat_')))]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      for (const [id, marker] of markersRef.current) {
        map.removeLayer(marker);
        satAnimController.unregisterMarker(id);
      }
      markersRef.current.clear();
    };
  }, []);

  return null; // Rendering handled imperatively
});
