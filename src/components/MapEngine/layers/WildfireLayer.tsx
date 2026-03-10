// @ts-nocheck
import { memo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { fetchWildfires } from '../../../services/wildfireService';
import { useAppStore } from '../../../store/useAppStore';

const FIRE_ICON = new L.DivIcon({ className: '', iconSize: [22, 22], iconAnchor: [11, 11], html: `<div style="font-size:20px;filter:drop-shadow(0 0 6px #f97316)">🔥</div>` });

export default memo(function WildfireLayer() {
  const { activeLayers, setSelectedObject } = useAppStore();
  const { data: fires = [] } = useQuery({ queryKey: ['wildfires'], queryFn: fetchWildfires, refetchInterval: 300000, enabled: activeLayers.wildfires, staleTime: 300000 });
  if (!activeLayers.wildfires) return null;
  return <>{fires.map((f: any) => <Marker key={f.id} position={[f.lat, f.lng]} icon={FIRE_ICON} eventHandlers={{ click: () => setSelectedObject(f) }}><Popup><div style={{ fontFamily: 'monospace', fontSize: 11 }}><b>🔥 {f.title}</b><br />{f.source}</div></Popup></Marker>)}</>;
});
