// @ts-nocheck
import React, { memo } from 'react';
import { Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { useAppStore } from '../../../store/useAppStore';

export const MAJOR_PORTS = [
  { id: 'IN-MUN', name: 'Mundra Port', country: 'India', lat: 22.84, lng: 69.71, unlocode: 'INMUN', type: 'mega', annualTEU: 7000000, distanceFromIndiaNm: 5 },
  { id: 'IN-MUM', name: 'JNPT Mumbai', country: 'India', lat: 18.93, lng: 72.94, unlocode: 'INNSA', type: 'mega', annualTEU: 5800000, distanceFromIndiaNm: 0 },
  { id: 'IN-CHE', name: 'Chennai Port', country: 'India', lat: 13.10, lng: 80.29, unlocode: 'INMAA', type: 'major', annualTEU: 1800000, distanceFromIndiaNm: 10 },
  { id: 'IN-COC', name: 'Cochin Port', country: 'India', lat: 9.95, lng: 76.27, unlocode: 'INCOK', type: 'major', annualTEU: 1100000, distanceFromIndiaNm: 3 },
  { id: 'AE-JEB', name: 'Jebel Ali Dubai', country: 'UAE', lat: 25.01, lng: 55.06, unlocode: 'AEJEA', type: 'mega', annualTEU: 14000000, distanceFromIndiaNm: 1070 },
  { id: 'LK-CMB', name: 'Port of Colombo', country: 'Sri Lanka', lat: 6.95, lng: 79.85, unlocode: 'LKCMB', type: 'mega', annualTEU: 7200000, distanceFromIndiaNm: 300 },
  { id: 'SG-SIN', name: 'Port of Singapore', country: 'Singapore', lat: 1.27, lng: 103.82, unlocode: 'SGSIN', type: 'mega', annualTEU: 37000000, distanceFromIndiaNm: 1900 },
  { id: 'MY-KLG', name: 'Port Klang', country: 'Malaysia', lat: 3.01, lng: 101.37, unlocode: 'MYPKG', type: 'mega', annualTEU: 13700000, distanceFromIndiaNm: 1700 },
  { id: 'OM-SAL', name: 'Port of Salalah', country: 'Oman', lat: 16.95, lng: 54.00, unlocode: 'OMSAL', type: 'major', annualTEU: 4800000, distanceFromIndiaNm: 900 },
  { id: 'PK-KHI', name: 'Port of Karachi', country: 'Pakistan', lat: 24.80, lng: 66.99, unlocode: 'PKKAR', type: 'major', distanceFromIndiaNm: 400 },
  { id: 'BD-CGP', name: 'Chittagong Port', country: 'Bangladesh', lat: 22.33, lng: 91.83, unlocode: 'BDCGP', type: 'major', distanceFromIndiaNm: 700 },
  { id: 'TH-LCH', name: 'Laem Chabang', country: 'Thailand', lat: 13.08, lng: 100.88, unlocode: 'THLCH', type: 'mega', annualTEU: 8000000, distanceFromIndiaNm: 1800 },
  { id: 'SA-DMM', name: 'Dammam Port', country: 'Saudi Arabia', lat: 26.43, lng: 50.10, unlocode: 'SADMM', type: 'major', distanceFromIndiaNm: 1400 },
];

function portIcon(type: string) {
  const colors = { mega: '#f78166', major: '#60a5fa', regional: '#4ade80' };
  const color = colors[type] || '#94a3b8';
  return new L.DivIcon({
    className: '', iconSize: [20, 20], iconAnchor: [10, 10],
    html: `<div style="width:16px;height:16px;background:${color}22;border:2px solid ${color};border-radius:3px;display:flex;align-items:center;justify-content:center;font-size:9px;box-shadow:0 0 8px ${color}55">⚓</div>`,
  });
}

// Approximate offshore anchor points for shipping lane animation
function getAnchor(port: any) {
  // ~150nm offshore from each port
  return [port.lat + (port.lat > 10 ? 1.5 : -1.5), port.lng + (port.lng > 80 ? 3 : -3)] as [number, number];
}

export default memo(function PortLayer() {
  const { activeLayers, setSelectedObject } = useAppStore();
  if (!activeLayers.ports) return null;
  return (
    <>
      {MAJOR_PORTS.map(p => (
        <React.Fragment key={p.id}>
          {/* Dotted shipping lane approach line */}
          <Polyline
            positions={[getAnchor(p), [p.lat, p.lng]]}
            pathOptions={{ color: '#60a5fa', weight: 1, opacity: 0.4, dashArray: '3 8' }}
          />
          <Marker
            position={[p.lat, p.lng]}
            icon={portIcon(p.type)}
            eventHandlers={{ click: () => setSelectedObject({ id: p.id, type: 'ports', lat: p.lat, lng: p.lng, title: p.name, timestamp: new Date().toISOString(), source: 'UN/LOCODE', ...p }) }}
          >
            <Popup>
              <div style={{ fontFamily: 'monospace', fontSize: 11 }}>
                <b>⚓ {p.name}</b><br />
                {p.country} | {p.unlocode}<br />
                {p.annualTEU ? `${(p.annualTEU / 1000000).toFixed(1)}M TEU/yr` : 'Regional Port'}
              </div>
            </Popup>
          </Marker>
        </React.Fragment>
      ))}
    </>
  );
});
