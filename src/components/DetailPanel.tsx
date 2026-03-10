import { useEffect, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { SatelliteObject, EventObject } from '../types';
import dayjs from 'dayjs';

const FIELD = ({ label, value, color = '#e2e8f0' }: { label: string; value: string | number; color?: string }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.08em' }}>{label}</span>
    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10.5, color, fontWeight: 500 }}>{value}</span>
  </div>
);

function dirFromAz(az: number) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round(az / 22.5) % 16];
}

export default function DetailPanel() {
  const { selectedObject, setSelectedObject } = useAppStore();
  if (!selectedObject) return null;
  const obj = selectedObject as any;
  const isSat = 'altitudeKm' in obj;
  const isWeather = obj.type === 'weather_stations';
  const isAQI = obj.type === 'aqi';
  const isPort = obj.type === 'ports';
  const accentColor = isSat ? '#388bfd' : obj.type === 'earthquakes' ? '#ef4444' : obj.type === 'wildfires' ? '#f97316' : obj.type === 'aqi' ? '#a3e635' : obj.type === 'flights' ? '#60a5fa' : obj.type === 'ports' ? '#2dd4bf' : obj.type === 'weather_stations' ? '#38bdf8' : '#818cf8';

  const kpColor = (kp: number) => kp > 7 ? '#ef4444' : kp > 5 ? '#f97316' : kp > 3 ? '#eab308' : '#22c55e';
  const aqiColor = (v: number) => v <= 50 ? '#00e400' : v <= 100 ? '#ffff00' : v <= 150 ? '#ff7e00' : v <= 200 ? '#ff0000' : v <= 300 ? '#8f3f97' : '#7e0023';

  return (
    <div style={{ position: 'absolute', top: 60, right: 12, width: 310, background: 'rgba(6,8,16,0.97)', backdropFilter: 'blur(20px)', border: `1px solid ${accentColor}30`, borderRadius: 12, zIndex: 1010, boxShadow: '0 24px 64px rgba(0,0,0,0.8)', display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 80px)' }}>
      {/* Header */}
      <div style={{ padding: '12px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: accentColor, boxShadow: `0 0 8px ${accentColor}` }} />
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.4)' }}>
            {isSat ? 'SATELLITE TELEMETRY' : obj.type?.toUpperCase().replace('_', ' ') || 'DETAILS'}
          </span>
        </div>
        <button onClick={() => setSelectedObject(null)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}>×</button>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 14 }} className="scythe-scroll">
        <div style={{ fontFamily: isSat ? 'JetBrains Mono, monospace' : 'Inter, sans-serif', fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 12, lineHeight: 1.3 }}>{obj.name || obj.title || obj.callsign || '—'}</div>

        {isSat && (() => {
          const s: SatelliteObject = obj;
          return (
            <>
              <div style={{ background: 'rgba(56,139,253,0.07)', border: '1px solid rgba(56,139,253,0.15)', borderRadius: 8, padding: '8px 10px', marginBottom: 10 }}>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, letterSpacing: '0.15em', color: 'rgba(56,139,253,0.6)', marginBottom: 4 }}>IDENTITY</div>
                <FIELD label="NORAD ID" value={s.noradId} color="#388bfd" />
                <FIELD label="CATEGORY" value={s.category.toUpperCase()} color={accentColor} />
                <FIELD label="EPOCH" value={s.epoch} />
                <FIELD label="TLE AGE" value={`${s.tleAgeHours.toFixed(1)}h ${s.tleAgeHours < 24 ? '✅ Fresh' : '⚠️ Old'}`} color={s.tleAgeHours < 24 ? '#4ade80' : '#f97316'} />
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '8px 10px', marginBottom: 10 }}>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, letterSpacing: '0.15em', color: 'rgba(255,255,255,0.3)', marginBottom: 4 }}>TIME</div>
                <FIELD label="UTC" value={s.utcTime.slice(11, 19) + ' UTC'} color="#e2e8f0" />
                <FIELD label="LOCAL TIME" value={s.localTime} color="#60a5fa" />
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '8px 10px', marginBottom: 10 }}>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, letterSpacing: '0.15em', color: 'rgba(255,255,255,0.3)', marginBottom: 4 }}>POSITION</div>
                <FIELD label="LATITUDE" value={`${s.lat >= 0 ? '+' : ''}${s.lat.toFixed(4)}°`} color="#4ade80" />
                <FIELD label="LONGITUDE" value={`${s.lng >= 0 ? '+' : ''}${s.lng.toFixed(4)}°`} color="#4ade80" />
                <FIELD label="ALTITUDE [km]" value={`${s.altitudeKm.toFixed(2)} km`} color="#22d3ee" />
                <FIELD label="ALTITUDE [mi]" value={`${s.altitudeMi.toFixed(2)} mi`} color="#22d3ee" />
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '8px 10px', marginBottom: 10 }}>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, letterSpacing: '0.15em', color: 'rgba(255,255,255,0.3)', marginBottom: 4 }}>VELOCITY</div>
                <FIELD label="SPEED [km/s]" value={`${s.speedKmS.toFixed(4)} km/s`} color="#fbbf24" />
                <FIELD label="SPEED [mi/s]" value={`${s.speedMiS.toFixed(4)} mi/s`} color="#fbbf24" />
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '8px 10px', marginBottom: 10 }}>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, letterSpacing: '0.15em', color: 'rgba(255,255,255,0.3)', marginBottom: 4 }}>OBSERVER ANGLES</div>
                <FIELD label="AZIMUTH" value={`${s.azimuth.toFixed(1)}°  (${dirFromAz(s.azimuth)})`} />
                <FIELD label="ELEVATION" value={`${s.elevation > 0 ? '+' : ''}${s.elevation.toFixed(1)}°  ${s.elevation > 0 ? '(visible)' : '(below horizon)'}`} color={s.elevation > 0 ? '#4ade80' : '#94a3b8'} />
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '8px 10px', marginBottom: 10 }}>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, letterSpacing: '0.15em', color: 'rgba(255,255,255,0.3)', marginBottom: 4 }}>CELESTIAL</div>
                <FIELD label="RIGHT ASCENSION" value={s.rightAscension} color="#c084fc" />
                <FIELD label="DECLINATION" value={s.declination} color="#c084fc" />
                <FIELD label="LOCAL SIDEREAL" value={s.localSiderealTime} />
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '8px 10px', marginBottom: 10 }}>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8.5, letterSpacing: '0.15em', color: 'rgba(255,255,255,0.3)', marginBottom: 4 }}>ORBITAL PARAMS</div>
                <FIELD label="PERIOD" value={s.satellitePeriod} color="#f78166" />
                <FIELD label="INCLINATION" value={`${s.inclination.toFixed(2)}°`} />
                <FIELD label="ECCENTRICITY" value={s.eccentricity.toFixed(6)} />
                <FIELD label="MEAN MOTION" value={`${s.meanMotion.toFixed(4)} rev/day`} />
                <FIELD label="ILLUMINATION" value={s.inDaylight ? '☀ IN DAYLIGHT' : '🌑 IN SHADOW'} color={s.inDaylight ? '#fbbf24' : '#94a3b8'} />
              </div>
            </>
          );
        })()}

        {isAQI && (
          <>
            <FIELD label="AQI INDEX" value={obj.aqi} color={aqiColor(obj.aqi)} />
            {obj.pm25 != null && <FIELD label="PM2.5" value={`${obj.pm25} μg/m³`} color={obj.pm25 > 100 ? '#ef4444' : obj.pm25 > 50 ? '#f97316' : '#4ade80'} />}
            {obj.pm10 != null && <FIELD label="PM10" value={`${obj.pm10} μg/m³`} />}
            {obj.o3 != null && <FIELD label="OZONE (O₃)" value={obj.o3} />}
            {obj.no2 != null && <FIELD label="NO₂" value={obj.no2} />}
            {obj.so2 != null && <FIELD label="SO₂" value={obj.so2} />}
            {obj.co != null && <FIELD label="CO" value={obj.co} />}
            {obj.temp != null && <FIELD label="TEMPERATURE" value={`${obj.temp}°C`} />}
            {obj.humidity != null && <FIELD label="HUMIDITY" value={`${obj.humidity}%`} />}
            {obj.pressure != null && <FIELD label="PRESSURE" value={`${obj.pressure} hPa`} />}
          </>
        )}

        {isWeather && (
          <>
            <FIELD label="TEMP" value={`${obj.temp?.toFixed(1)}°C (feels ${obj.feelsLike?.toFixed(1)}°C)`} color="#fbbf24" />
            <FIELD label="HUMIDITY" value={`${obj.humidity}%`} />
            <FIELD label="PRESSURE" value={`${obj.pressure} hPa`} />
            <FIELD label="WIND" value={`${(obj.windSpeed * 3.6).toFixed(1)} km/h  ${obj.windDirection}°`} />
            <FIELD label="VISIBILITY" value={`${(obj.visibility / 1000).toFixed(1)} km`} />
            <FIELD label="CLOUD COVER" value={`${obj.cloudCover}%`} />
            <FIELD label="CONDITION" value={obj.weatherDesc} color="#60a5fa" />
            <FIELD label="SUNRISE" value={obj.sunrise} />
            <FIELD label="SUNSET" value={obj.sunset} />
          </>
        )}

        {isPort && (
          <>
            <FIELD label="UN/LOCODE" value={obj.unlocode} color="#2dd4bf" />
            <FIELD label="TYPE" value={obj.type?.toUpperCase()} color={obj.type === 'mega' ? '#f78166' : obj.type === 'major' ? '#60a5fa' : '#4ade80'} />
            <FIELD label="COUNTRY" value={obj.country} />
            {obj.annualTEU && <FIELD label="THROUGHPUT" value={`${(obj.annualTEU / 1000000).toFixed(1)}M TEU/yr`} color="#fbbf24" />}
            <FIELD label="FROM MUMBAI" value={`${obj.distanceFromIndiaNm} nm`} />
          </>
        )}

        {!isSat && !isAQI && !isWeather && !isPort && obj.magnitude != null && (
          <FIELD label="MAGNITUDE" value={obj.magnitude} color={accentColor} />
        )}
        {!isSat && !isAQI && !isWeather && !isPort && obj.source && (
          <FIELD label="SOURCE" value={obj.source} />
        )}
        {!isSat && !isAQI && !isWeather && !isPort && obj.timestamp && (
          <FIELD label="TIME" value={dayjs(obj.timestamp).format('DD MMM HH:mm')} />
        )}

        {/* Flight route */}
        {obj.origin && obj.destination && (
          <div style={{ marginTop: 10, background: 'rgba(96,165,250,0.08)', border: '1px solid rgba(96,165,250,0.2)', borderRadius: 8, padding: '8px 12px' }}>
            <div style={{ fontSize: 9, fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.15em', color: 'rgba(96,165,250,0.6)', marginBottom: 6 }}>ROUTE</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700 }}>
              <span style={{ color: '#22d3ee', background: 'rgba(34,211,238,0.1)', padding: '2px 8px', borderRadius: 4 }}>{obj.origin.name}</span>
              <span style={{ color: 'rgba(255,255,255,0.3)' }}>→</span>
              <span style={{ color: '#f97316', background: 'rgba(249,115,22,0.1)', padding: '2px 8px', borderRadius: 4 }}>{obj.destination.name}</span>
            </div>
            {obj.altitudeM && <div style={{ marginTop: 6, fontSize: 10, color: 'rgba(255,255,255,0.4)', fontFamily: 'JetBrains Mono, monospace' }}>Alt {Math.round(obj.altitudeM)}m · {Math.round((obj.speedMs || 0) * 1.944)} kts</div>}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 8 }}>
        <button style={{ flex: 1, padding: '6px 0', borderRadius: 6, background: `${accentColor}15`, border: `1px solid ${accentColor}40`, color: accentColor, fontSize: 10, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer', letterSpacing: '0.05em' }}
          onClick={() => navigator.clipboard?.writeText(`${obj.lat?.toFixed(5)}, ${obj.lng?.toFixed(5)}`)}>
          Copy Coords
        </button>
        {obj.url && <a href={obj.url} target="_blank" rel="noopener noreferrer" style={{ flex: 1, textAlign: 'center', padding: '6px 0', borderRadius: 6, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)', fontSize: 10, textDecoration: 'none', fontFamily: 'JetBrains Mono, monospace' }}>Source ↗</a>}
      </div>
    </div>
  );
}
