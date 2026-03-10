// @ts-nocheck
// ── SCYTHEWELL v3 — SATELLITE PROPAGATION WORKER ─────────────────────────────
// INIT_TLES: Receive TLE data, compile satrecs once (expensive)
// TICK: Compute positions for all satellites using SGP4
import * as satellite from 'satellite.js';

let satrecs = [];

function compileSatrecs(tles) {
  satrecs = tles.map(tle => {
    try {
      return { satrec: satellite.twoline2satrec(tle.line1, tle.line2), name: tle.name, category: tle.category };
    } catch { return null; }
  }).filter(Boolean);
}

function checkDaylight(posEci, date) {
  try {
    const JD = 2451545.0 + (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
    const T = (JD - 2451545.0) / 36525;
    const L0 = (280.46646 + 36000.76983 * T) % 360;
    const M = ((357.52911 + 35999.05029 * T) % 360) * Math.PI / 180;
    const C = 1.914602 * Math.sin(M) + 0.019993 * Math.sin(2 * M);
    const sunLon = (L0 + C) * Math.PI / 180;
    const obliq = 23.439 * Math.PI / 180;
    const sunX = Math.cos(sunLon);
    const sunY = Math.cos(obliq) * Math.sin(sunLon);
    const sunZ = Math.sin(obliq) * Math.sin(sunLon);
    const satR = Math.sqrt(posEci.x ** 2 + posEci.y ** 2 + posEci.z ** 2);
    const dotProd = (posEci.x * sunX + posEci.y * sunY + posEci.z * sunZ) / satR;
    const sinAlpha = 6371 / satR;
    return dotProd > -Math.sqrt(1 - sinAlpha * sinAlpha);
  } catch { return true; }
}

function computePeriod(satrec) {
  try {
    const n = satrec.no * (1440 / (2 * Math.PI));
    const periodMin = 1440 / n;
    const h = Math.floor(periodMin / 60);
    const m = (periodMin % 60).toFixed(1);
    return h > 0 ? `${h}h ${m}min` : `${m} min`;
  } catch { return '---'; }
}

function eciToRADec(posEci) {
  try {
    const r = Math.sqrt(posEci.x ** 2 + posEci.y ** 2 + posEci.z ** 2);
    const decRad = Math.asin(posEci.z / r);
    let raRad = Math.atan2(posEci.y, posEci.x);
    if (raRad < 0) raRad += 2 * Math.PI;
    const raH = (raRad * 12) / Math.PI;
    const rh = Math.floor(raH), rm = Math.floor((raH - rh) * 60), rs = ((raH - rh) * 60 - rm) * 60;
    const decDeg = decRad * 180 / Math.PI;
    const sign = decDeg >= 0 ? '+' : '-';
    const ad = Math.abs(decDeg), dd = Math.floor(ad), dm = Math.floor((ad - dd) * 60), ds = ((ad - dd) * 60 - dm) * 60;
    return {
      ra: `${String(rh).padStart(2, '0')}h ${String(rm).padStart(2, '0')}m ${rs.toFixed(1)}s`,
      dec: `${sign}${String(dd).padStart(2, '0')}° ${String(dm).padStart(2, '0')}' ${ds.toFixed(1)}"`,
    };
  } catch { return { ra: '--', dec: '--' }; }
}

self.onmessage = ({ data }) => {
  if (data.type === 'INIT_TLES') {
    compileSatrecs(data.tles);
    self.postMessage({ type: 'INIT_COMPLETE', count: satrecs.length });
    return;
  }

  if (data.type === 'TICK') {
    const date = new Date(data.dateMs);
    const gmst = satellite.gstime(date);
    const positions = [];

    for (const { satrec, name, category } of satrecs) {
      try {
        const posVel = satellite.propagate(satrec, date);
        if (!posVel.position || typeof posVel.position === 'boolean') continue;
        const posEci = posVel.position;
        const velEci = posVel.velocity;
        const geo = satellite.eciToGeodetic(posEci, gmst);
        const lat = satellite.degreesLat(geo.latitude);
        const lng = satellite.degreesLong(geo.longitude);
        const altKm = geo.height;
        if (isNaN(lat) || isNaN(lng) || altKm < 0 || altKm > 65000) continue;

        const speedKmS = Math.sqrt(velEci.x ** 2 + velEci.y ** 2 + velEci.z ** 2);

        let azimuth = 0, elevation = 0;
        if (data.observerLat !== undefined) {
          const obsGd = { longitude: satellite.degreesToRadians(data.observerLng), latitude: satellite.degreesToRadians(data.observerLat), height: 0 };
          const posEcf = satellite.eciToEcf(posEci, gmst);
          const look = satellite.ecfToLookAngles(obsGd, posEcf);
          azimuth = satellite.radiansToDegrees(look.azimuth);
          elevation = satellite.radiansToDegrees(look.elevation);
        }

        const { ra, dec } = eciToRADec(posEci);

        // LST
        const lstRad = gmst + (lng * Math.PI) / 180;
        const lstH = ((lstRad * 12) / Math.PI + 48) % 24;
        const lh = Math.floor(lstH), lm = Math.floor((lstH - lh) * 60), ls = Math.floor(((lstH - lh) * 60 - lm) * 60);
        const lst = `${String(lh).padStart(2, '0')}:${String(lm).padStart(2, '0')}:${String(ls).padStart(2, '0')}`;

        const epochYear = satrec.epochyr < 57 ? 2000 + satrec.epochyr : 1900 + satrec.epochyr;
        const epochDate = new Date(epochYear, 0, 1);
        epochDate.setDate(epochDate.getDate() + Math.floor(satrec.epochdays) - 1);

        positions.push({
          id: String(satrec.satnum), noradId: satrec.satnum, name, category,
          lat, lng, altKm, altMi: altKm * 0.621371,
          speedKmS, speedMiS: speedKmS * 0.621371,
          azimuth: azimuth < 0 ? azimuth + 360 : azimuth, elevation,
          ra, dec, lst,
          inDaylight: checkDaylight(posEci, date),
          period: computePeriod(satrec),
          inclination: satrec.inclo * (180 / Math.PI),
          eccentricity: satrec.ecco,
          meanMotion: satrec.no * (1440 / (2 * Math.PI)),
          epoch: epochDate.toISOString().slice(0, 10),
          tleAgeHours: (date.getTime() - epochDate.getTime()) / 3600000,
          coverageRadiusKm: (() => { const Re = 6371; const eps = 5 * Math.PI / 180; const rho = Math.asin((Re / (Re + altKm)) * Math.cos(eps)); return Re * (Math.PI / 2 - eps - rho); })(),
        });
      } catch { /* skip bad propagation */ }
    }

    self.postMessage({ type: 'POSITIONS', positions, tickTime: data.dateMs });
  }
};
