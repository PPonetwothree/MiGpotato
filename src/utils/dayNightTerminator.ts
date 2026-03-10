// @ts-nocheck
// ── SCYTHEWELL — DAY/NIGHT TERMINATOR (ASTRONOMICAL ACCURATE) ─────────────────
// Uses subsolar point method for correct terminator polygon generation.
// Reference: Jean Meeus, Astronomical Algorithms, 2nd Ed., Chapter 25

export function getSubsolarPoint(date: Date): { lat: number; lng: number } {
  const MS_PER_DAY = 86400000;
  const J2000 = 946728000000; // 2000-01-01T12:00:00Z in ms
  const d = (date.getTime() - J2000) / MS_PER_DAY; // Julian days since J2000

  // Solar mean longitude (degrees)
  const L = ((280.460 + 0.9856474 * d) % 360 + 360) % 360;
  // Solar mean anomaly (radians)
  const g = ((357.528 + 0.9856003 * d) % 360) * Math.PI / 180;
  // Ecliptic longitude (degrees)
  const lambda = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * Math.PI / 180;
  // Obliquity of ecliptic (degrees)
  const eps = (23.439 - 0.0000004 * d) * Math.PI / 180;

  // Solar declination
  const sinDec = Math.sin(eps) * Math.sin(lambda);
  const dec = Math.asin(sinDec) * 180 / Math.PI;

  // Greenwich Hour Angle: GHA = GMST - RA_sun
  // Right ascension of Sun (radians)
  const raSun = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda));
  // GMST (radians)
  const T = d / 36525;
  const gmst0 = ((6.697374558 + 2400.0513369 * T) % 24 + 24) % 24; // hours
  const utcH = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const gmst = ((gmst0 + utcH) % 24) * Math.PI / 12; // radians
  const gha = gmst - raSun; // radians
  const subLng = -gha * 180 / Math.PI;
  // Normalize to -180..180
  return { lat: dec, lng: ((subLng + 540) % 360) - 180 };
}

export function generateNightPolygon(date: Date, steps = 180): [number, number][] {
  const { lat: subLat, lng: subLng } = getSubsolarPoint(date);
  const slr = subLat * Math.PI / 180;
  const slnr = subLng * Math.PI / 180;
  const points: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const bearing = (i / steps) * 2 * Math.PI;
    const termLatR = Math.asin(
      Math.sin(slr) * Math.cos(Math.PI / 2) +
      Math.cos(slr) * Math.sin(Math.PI / 2) * Math.cos(bearing)
    );
    const termLngR = slnr + Math.atan2(
      Math.sin(bearing) * Math.sin(Math.PI / 2) * Math.cos(slr),
      Math.cos(Math.PI / 2) - Math.sin(slr) * Math.sin(termLatR)
    );
    const lng = ((termLngR * 180 / Math.PI + 540) % 360) - 180;
    const lat = termLatR * 180 / Math.PI;
    points.push([lat, lng]);
  }
  return points;
}

export function isNorthPoleInNight(date: Date): boolean {
  const { lat: subsolarLat } = getSubsolarPoint(date);
  // North pole is dark when the sun is in the southern hemisphere.
  return subsolarLat < 0;
}
