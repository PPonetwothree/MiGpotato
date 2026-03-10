// @ts-nocheck
// ── SCYTHEWELL v3 — FLIGHT ANIMATION CONTROLLER ─────────────────────────────
// rAF interpolation between OpenSky polls. EMA heading smoothing.
// Direct map API calls — zero React re-renders.
import L from 'leaflet';

export class FlightAnimationController {
  private flights = new Map();
  private markerMap = new Map();
  private trailMap = new Map();
  private labelMap = new Map();
  private rafId = null;
  private pollIntervalMs = 60000;
  private mapRef = null;
  private onCountChange = null;

  setMapRef(map) { this.mapRef = map; }
  setPollInterval(ms) { this.pollIntervalMs = ms; }
  setOnCountChange(cb) { this.onCountChange = cb; }

  // Anti-meridian safe lerp
  static lerpLng(from, to, t) {
    let d = to - from;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return from + d * t;
  }

  // EMA heading smoothing — handles 359°→1° wrap
  static smoothHeading(prev, next) {
    let diff = ((next - prev + 540) % 360) - 180;
    return (prev + diff * 0.25 + 360) % 360;
  }

  // Altitude → color
  static altColor(altM) {
    if (altM < 100) return '#888888';
    if (altM < 1000) return '#ff4444';
    if (altM < 5000) return '#ff8c00';
    if (altM < 10000) return '#ffd700';
    if (altM < 13000) return '#00bfff';
    return '#ffffff';
  }

  onNewPollData(newFlights) {
    const now = performance.now();
    const seen = new Set();

    for (const nf of newFlights) {
      seen.add(nf.icao24);
      const existing = this.flights.get(nf.icao24);

      if (existing) {
        existing._prevLat = existing._targetLat;
        existing._prevLng = existing._targetLng;
        existing._targetLat = nf.lat;
        existing._targetLng = nf.lng;
        existing._lastPollTime = now;
        existing._interpolationProgress = 0;
        existing.heading = nf.heading;
        existing.speedMs = nf.speedMs;
        existing.altitudeM = nf.altitudeM;
        existing.verticalRateMs = nf.verticalRateMs;
        existing.lastContact = nf.lastContact;
        // Append to trail
        existing._trailPoints.push({ lat: nf.lat, lng: nf.lng, t: Date.now() });
        if (existing._trailPoints.length > 25) existing._trailPoints.shift();
      } else {
        nf._prevLat = nf.lat;
        nf._prevLng = nf.lng;
        nf._targetLat = nf.lat;
        nf._targetLng = nf.lng;
        nf._smoothedHeading = nf.heading || 0;
        nf._lastPollTime = now;
        nf._trailPoints = [{ lat: nf.lat, lng: nf.lng, t: Date.now() }];
        this.flights.set(nf.icao24, nf);
        this.createMarker(nf);
      }
    }

    // Remove stale flights
    for (const [id, flight] of this.flights) {
      if (!seen.has(id) && Date.now() / 1000 - flight.lastContact > 120) {
        this.removeMarker(id);
        this.flights.delete(id);
      }
    }
    if (this.onCountChange) this.onCountChange(this.flights.size);
  }

  createMarker(flight) {
    if (!this.mapRef) return;
    const color = FlightAnimationController.altColor(flight.altitudeM);
    const icon = L.divIcon({
      className: '',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
      html: `<div style="transform:rotate(${flight._smoothedHeading || 0}deg);font-size:18px;filter:drop-shadow(0 0 4px ${color});line-height:1;text-align:center;color:${color}">✈</div>`,
    });
    const marker = L.marker([flight.lat, flight.lng], { icon, zIndexOffset: 500, interactive: true });
    marker.addTo(this.mapRef);
    marker.bindPopup(`<div style="font-family:monospace;font-size:11px"><b>${flight.callsign}</b> (${flight.originCountry})<br>Alt: ${Math.round(flight.altitudeM)}m | ${Math.round(flight.speedMs * 1.944)}kts</div>`);
    this.markerMap.set(flight.icao24, marker);

    // Trail polyline
    const trail = L.polyline([], { color, weight: 1.5, opacity: 0.4, dashArray: '4 6' });
    trail.addTo(this.mapRef);
    this.trailMap.set(flight.icao24, trail);
  }

  removeMarker(id) {
    const marker = this.markerMap.get(id);
    if (marker) { this.mapRef?.removeLayer(marker); this.markerMap.delete(id); }
    const trail = this.trailMap.get(id);
    if (trail) { this.mapRef?.removeLayer(trail); this.trailMap.delete(id); }
  }

  startLoop() {
    const loop = () => {
      const now = performance.now();
      for (const [id, flight] of this.flights) {
        if (flight.onGround) continue;
        const marker = this.markerMap.get(id);
        if (!marker) continue;

        const elapsed = now - flight._lastPollTime;
        const progress = Math.min(elapsed / this.pollIntervalMs, 1.3);

        const interpLat = flight._prevLat + (flight._targetLat - flight._prevLat) * progress;
        const interpLng = FlightAnimationController.lerpLng(flight._prevLng, flight._targetLng, progress);

        // Smooth heading
        flight._smoothedHeading = FlightAnimationController.smoothHeading(flight._smoothedHeading, flight.heading);
        const color = FlightAnimationController.altColor(flight.altitudeM);

        marker.setLatLng([interpLat, interpLng]);
        const iconEl = marker.getElement();
        if (iconEl) {
          const inner = iconEl.querySelector('div');
          if (inner) {
            inner.style.transform = `rotate(${flight._smoothedHeading}deg)`;
            inner.style.color = color;
          }
        }

        // Update trail (keep 5min of points)
        const trail = this.trailMap.get(id);
        if (trail) {
          const cutoff = Date.now() - 300000;
          const pts = flight._trailPoints.filter(p => p.t > cutoff).map(p => [p.lat, p.lng]);
          pts.push([interpLat, interpLng]);
          trail.setLatLngs(pts);
          trail.setStyle({ color });
        }
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stopLoop() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  getFlightData(icao24) { return this.flights.get(icao24); }
  getAll() { return Array.from(this.flights.values()); }

  clear() {
    for (const [id] of this.markerMap) this.removeMarker(id);
    this.flights.clear();
  }
}

export const flightAnimController = new FlightAnimationController();
