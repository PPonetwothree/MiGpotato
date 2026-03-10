// @ts-nocheck
import { memo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { fetchAQI } from '../../../services/aqiService';
import { useAppStore } from '../../../store/useAppStore';

const AQI_COLORS = [
  { max: 50, color: '#00e400' }, { max: 100, color: '#ffff00' }, { max: 150, color: '#ff7e00' },
  { max: 200, color: '#ff0000' }, { max: 300, color: '#8f3f97' }, { max: 9999, color: '#7e0023' },
];
function aqiColor(v: number) { return AQI_COLORS.find(c => v <= c.max)?.color || '#7e0023'; }

function makeAQIIcon(aqi: number) {
  const color = aqiColor(aqi);
  return new L.DivIcon({
    className: '', iconSize: [36, 36], iconAnchor: [18, 18],
    html: `<div style="width:36px;height:36px;border-radius:50%;background:${color}22;border:2px solid ${color};display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;color:${color};box-shadow:0 0 10px ${color}66">${aqi}</div>`,
  });
}

export default memo(function AQILayer() {
  const { activeLayers, setSelectedObject } = useAppStore();
  const { data: stations = [] } = useQuery({ queryKey: ['aqi'], queryFn: fetchAQI, refetchInterval: 600000, enabled: activeLayers.aqi, staleTime: 600000 });
  if (!activeLayers.aqi) return null;
  return <>
    {stations.map((s: any) => <Marker key={s.uid} position={[s.lat, s.lng]} icon={makeAQIIcon(s.aqi)} eventHandlers={{ click: () => setSelectedObject({ ...s, type: 'aqi', id: String(s.uid), title: s.stationName, magnitude: s.aqi, timestamp: s.updatedAt, source: 'WAQI' }) }}>
      <Popup><div style={{ fontFamily: 'monospace', fontSize: 11 }}><b style={{ color: aqiColor(s.aqi) }}>{s.stationName}</b><br />AQI: {s.aqi} | PM2.5: {s.pm25 || '?'}</div></Popup>
    </Marker>)}
  </>;
});
