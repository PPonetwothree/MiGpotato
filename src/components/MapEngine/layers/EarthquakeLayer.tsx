// @ts-nocheck
import { memo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Circle, Popup } from 'react-leaflet';
import { fetchEarthquakes } from '../../../services/earthquakeService';
import { useAppStore } from '../../../store/useAppStore';

export default memo(function EarthquakeLayer() {
  const { activeLayers, setSelectedObject } = useAppStore();
  const { data: earthquakes = [] } = useQuery({ queryKey: ['earthquakes'], queryFn: fetchEarthquakes, refetchInterval: 120000, enabled: activeLayers.earthquakes, staleTime: 120000 });
  if (!activeLayers.earthquakes) return null;
  return <>
    {earthquakes.map((eq: any) => {
      const mag = eq.magnitude || 1;
      const color = mag >= 6 ? '#ef4444' : mag >= 5 ? '#f97316' : mag >= 4 ? '#eab308' : '#84cc16';
      return <Circle key={eq.id} center={[eq.lat, eq.lng]} radius={mag * 20000} pathOptions={{ color, fillColor: color, fillOpacity: 0.2, weight: 1.5 }} eventHandlers={{ click: () => setSelectedObject(eq) }}>
        <Popup><div style={{ fontFamily: 'monospace', fontSize: 11 }}><b style={{ color }}>{eq.title}</b><br />M{mag?.toFixed(1)} — Depth: {eq.depth?.toFixed(0) || '?'}km</div></Popup>
      </Circle>;
    })}
  </>;
});
