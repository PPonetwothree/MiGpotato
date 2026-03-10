// @ts-nocheck
import { memo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { fetchWeatherStations } from '../../../services/weatherService';
import { useAppStore } from '../../../store/useAppStore';

const COUNTRY_FLAGS: Record<string, string> = { IN: '🇮🇳', PK: '🇵🇰', BD: '🇧🇩', NP: '🇳🇵', LK: '🇱🇰', MM: '🇲🇲', AF: '🇦🇫', BT: '🇧🇹', CN: '🇨🇳' };
const OWM_ICONS: Record<string, string> = { '01d': '☀️', '01n': '🌙', '02d': '⛅', '02n': '🌙', '03d': '☁️', '03n': '☁️', '04d': '☁️', '04n': '☁️', '09d': '🌧️', '10d': '🌦️', '11d': '⛈️', '13d': '❄️', '50d': '🌫️' };

function makeWeatherIcon(temp: number, icon: string) {
  const emoji = OWM_ICONS[icon] || '🌡️';
  const color = temp < 10 ? '#60a5fa' : temp < 20 ? '#4ade80' : temp < 30 ? '#fbbf24' : '#f97316';
  return new L.DivIcon({
    className: '', iconSize: [52, 28], iconAnchor: [26, 14],
    html: `<div style="background:rgba(8,10,22,0.9);border:1px solid ${color}55;border-radius:6px;padding:2px 6px;display:flex;align-items:center;gap:4px;white-space:nowrap;font-family:'Inter',sans-serif;font-size:11px;font-weight:600;color:${color}">${emoji} ${temp.toFixed(0)}°</div>`,
  });
}

export default memo(function WeatherLayer() {
  const { activeLayers, setSelectedObject } = useAppStore();
  const { data: stations = [] } = useQuery({ queryKey: ['weather_stations'], queryFn: fetchWeatherStations, refetchInterval: 900000, enabled: activeLayers.weather_stations, staleTime: 900000 });
  if (!activeLayers.weather_stations) return null;
  return <>
    {stations.map((s: any) => (
      <Marker key={s.id} position={[s.lat, s.lng]} icon={makeWeatherIcon(s.temp, s.icon)} eventHandlers={{ click: () => setSelectedObject({ ...s, type: 'weather_stations', title: `${COUNTRY_FLAGS[s.country] || ''} ${s.name}`, timestamp: s.updatedAt, source: 'OpenWeatherMap', magnitude: s.temp }) }}>
        <Popup><div style={{ fontFamily: 'monospace', fontSize: 11 }}><b>{COUNTRY_FLAGS[s.country]} {s.name}</b><br />{s.temp}°C · {s.humidity}% RH · {s.weatherDesc}</div></Popup>
      </Marker>
    ))}
  </>;
});
