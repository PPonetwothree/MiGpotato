// @ts-nocheck
import * as satellite from 'satellite.js';
import type { SatelliteObject } from '../types';

const CORS_PROXIES = [
  'https://api.allorigins.win/raw?url=',
  'https://corsproxy.io/?',
];

export async function fetchTLEWithFallback(url: string): Promise<string> {
  const cacheKey = `swi_tle_${btoa(url.slice(-60)).replace(/[^a-zA-Z0-9]/g, '')}`;
  const tsKey = `${cacheKey}_ts`;
  const cachedTs = localStorage.getItem(tsKey);
  const cachedData = localStorage.getItem(cacheKey);
  const TLE_TTL = 6 * 3600 * 1000;

  if (cachedTs && cachedData && Date.now() - parseInt(cachedTs) < TLE_TTL) {
    return cachedData;
  }

  try {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(timeout);
    if (res.ok) {
      const text = await res.text();
      if (text.length > 100) {
        localStorage.setItem(cacheKey, text);
        localStorage.setItem(tsKey, String(Date.now()));
        return text;
      }
    }
  } catch {}

  for (const proxy of CORS_PROXIES) {
    try {
      const ctrl = new AbortController();
      const timeout = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch(`${proxy}${encodeURIComponent(url)}`, { signal: ctrl.signal });
      clearTimeout(timeout);
      if (res.ok) {
        const text = await res.text();
        if (text.length > 100) {
          localStorage.setItem(cacheKey, text);
          localStorage.setItem(tsKey, String(Date.now()));
          return text;
        }
      }
    } catch {}
  }

  if (cachedData) return cachedData;
  throw new Error(`TLE fetch failed: ${url}`);
}

export function parseTLE(raw: string): Array<{ name: string; line1: string; line2: string }> {
  const lines = raw.trim().split('\n').map(l => l.trim()).filter(Boolean);
  const result: Array<{ name: string; line1: string; line2: string }> = [];
  for (let i = 0; i < lines.length - 2; i += 3) {
    if (lines[i + 1]?.startsWith('1 ') && lines[i + 2]?.startsWith('2 ')) {
      result.push({ name: lines[i], line1: lines[i + 1], line2: lines[i + 2] });
    }
  }
  return result;
}

export function computeCoverageRadius(altKm: number, minElevDeg = 5): number {
  const Re = 6371.0;
  const epsRad = (minElevDeg * Math.PI) / 180;
  const rhoRad = Math.asin((Re / (Re + altKm)) * Math.cos(epsRad));
  const lambdaRad = Math.PI / 2 - epsRad - rhoRad;
  return Re * lambdaRad;
}

export function computePeriod(tleLine2: string): string {
  try {
    const n = parseFloat(tleLine2.substring(52, 63).trim());
    const periodMin = 1440 / n;
    const h = Math.floor(periodMin / 60);
    const m = (periodMin % 60).toFixed(1);
    return h > 0 ? `${h}h ${m}min` : `${m} min`;
  } catch { return '---'; }
}

export function computeLocalSiderealTime(date: Date, lngDeg: number): string {
  try {
    const gmst = satellite.gstime(date);
    const lstRad = gmst + (lngDeg * Math.PI) / 180;
    const lstHours = ((lstRad * 12) / Math.PI + 48) % 24;
    const h = Math.floor(lstHours);
    const m = Math.floor((lstHours - h) * 60);
    const s = Math.floor(((lstHours - h) * 60 - m) * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  } catch { return '--:--:--'; }
}

export function eciToRADec(posEci: { x: number; y: number; z: number }): { ra: string; dec: string } {
  try {
    const r = Math.sqrt(posEci.x ** 2 + posEci.y ** 2 + posEci.z ** 2);
    const decRad = Math.asin(posEci.z / r);
    let raRad = Math.atan2(posEci.y, posEci.x);
    if (raRad < 0) raRad += 2 * Math.PI;
    const raHours = (raRad * 12) / Math.PI;
    const rah = Math.floor(raHours);
    const ram = Math.floor((raHours - rah) * 60);
    const ras = ((raHours - rah) * 60 - ram) * 60;
    const decDeg = (decRad * 180) / Math.PI;
    const sign = decDeg >= 0 ? '+' : '-';
    const absD = Math.abs(decDeg);
    const dd = Math.floor(absD);
    const dm = Math.floor((absD - dd) * 60);
    const ds = ((absD - dd) * 60 - dm) * 60;
    return {
      ra: `${String(rah).padStart(2, '0')}h ${String(ram).padStart(2, '0')}m ${ras.toFixed(1)}s`,
      dec: `${sign}${String(dd).padStart(2, '0')}° ${String(dm).padStart(2, '0')}' ${ds.toFixed(1)}"`,
    };
  } catch { return { ra: '--', dec: '--' }; }
}

export function isSatelliteInDaylight(posEci: { x: number; y: number; z: number }, date: Date): boolean {
  try {
    const Re = 6371;
    const d = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
    const L = (280.460 + 0.9856474 * d) % 360;
    const g = ((357.528 + 0.9856003 * d) % 360) * Math.PI / 180;
    const lambda = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * Math.PI / 180;
    const eps = 23.439 * Math.PI / 180;
    const sunDist = 1.496e8;
    const sunEci = { x: sunDist * Math.cos(lambda), y: sunDist * Math.sin(lambda) * Math.cos(eps), z: sunDist * Math.sin(lambda) * Math.sin(eps) };
    const satDist = Math.sqrt(posEci.x ** 2 + posEci.y ** 2 + posEci.z ** 2);
    const dot = posEci.x * sunEci.x + posEci.y * sunEci.y + posEci.z * sunEci.z;
    const penumbraAngle = Math.acos(Re / satDist);
    const satSunAngle = Math.acos(dot / (satDist * sunDist));
    return satSunAngle < (Math.PI / 2 + penumbraAngle);
  } catch { return true; }
}

export function propagateFullTelemetry(
  tle: { name: string; line1: string; line2: string },
  date: Date,
  observerLat: number,
  observerLng: number,
): SatelliteObject | null {
  try {
    const satrec = satellite.twoline2satrec(tle.line1, tle.line2);
    const posVel = satellite.propagate(satrec, date);
    if (!posVel.position || typeof posVel.position === 'boolean') return null;
    const posEci = posVel.position;
    const velEci = posVel.velocity;
    const gmst = satellite.gstime(date);
    const geo = satellite.eciToGeodetic(posEci, gmst);
    const lat = satellite.degreesLat(geo.latitude);
    const lng = satellite.degreesLong(geo.longitude);
    const altKm = geo.height;
    if (isNaN(lat) || isNaN(lng) || altKm < 0 || altKm > 60000) return null;
    const speedKmS = Math.sqrt(velEci.x ** 2 + velEci.y ** 2 + velEci.z ** 2);
    const observerGd = { longitude: satellite.degreesToRadians(observerLng), latitude: satellite.degreesToRadians(observerLat), height: 0 };
    const posEcf = satellite.eciToEcf(posEci, gmst);
    const lookAngles = satellite.ecfToLookAngles(observerGd, posEcf);
    const azimuth = satellite.radiansToDegrees(lookAngles.azimuth);
    const elevation = satellite.radiansToDegrees(lookAngles.elevation);
    const { ra, dec } = eciToRADec(posEci);
    const lst = computeLocalSiderealTime(date, lng);
    const tzOffsetH = Math.round(lng / 15);
    const localDate = new Date(date.getTime() + tzOffsetH * 3600000);
    const localTime = localDate.toISOString().slice(11, 19) + ` UTC${tzOffsetH >= 0 ? '+' : ''}${tzOffsetH}`;
    const inDaylight = isSatelliteInDaylight(posEci, date);
    const nameUpper = tle.name.toUpperCase();
    let category: SatelliteObject['category'] = 'other';
    if (nameUpper.includes('IRNSS') || nameUpper.includes('NAVIC')) category = 'irnss';
    else if (nameUpper.includes('GPS')) category = 'gps';
    else if (nameUpper.includes('GLONASS')) category = 'glonass';
    else if (nameUpper.includes('GALILEO')) category = 'galileo';
    else if (nameUpper.includes('BEIDOU')) category = 'beidou';
    else if (nameUpper.includes('STARLINK')) category = 'starlink';
    else if (nameUpper.includes('ONEWEB')) category = 'oneweb';
    else if (nameUpper.includes('ISS')) category = 'iss';
    const epochYear = satrec.epochyr < 57 ? 2000 + satrec.epochyr : 1900 + satrec.epochyr;
    const epochDate = new Date(epochYear, 0, 1);
    epochDate.setDate(epochDate.getDate() + Math.floor(satrec.epochdays) - 1);
    const tleAgeHours = (date.getTime() - epochDate.getTime()) / 3600000;
    return {
      id: String(satrec.satnum), noradId: satrec.satnum, name: tle.name.trim(), cosparId: '',
      category, lat, lng, altitudeKm: altKm, altitudeMi: altKm * 0.621371,
      speedKmS, speedMiS: speedKmS * 0.621371,
      azimuth: azimuth < 0 ? azimuth + 360 : azimuth, elevation,
      rightAscension: ra, declination: dec, localSiderealTime: lst,
      utcTime: date.toISOString(), localTime,
      satellitePeriod: computePeriod(tle.line2),
      inDaylight, coverageRadiusKm: computeCoverageRadius(altKm),
      tleLine1: tle.line1, tleLine2: tle.line2,
      inclination: satrec.inclo * (180 / Math.PI), eccentricity: satrec.ecco,
      meanMotion: satrec.no * (1440 / (2 * Math.PI)), epoch: epochDate.toISOString().slice(0, 10), tleAgeHours,
    };
  } catch { return null; }
}
