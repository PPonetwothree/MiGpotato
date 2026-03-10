// @ts-nocheck
// ── SCYTHEWELL v3 — VESSEL ANIMATION CONTROLLER ─────────────────────────────
// Dead-reckoning between AIS polls. Dotted trail rendering.
import L from 'leaflet';

const VESSEL_COLORS = {
  cargo: '#4da6ff', tanker: '#ff6b35', container: '#00d4aa', bulk_carrier: '#a855f7',
  passenger: '#f59e0b', naval: '#ef4444', fishing: '#84cc16', tug: '#f97316',
  yacht: '#ec4899', other: '#6b7280',
};
const VESSEL_ICONS = {
  cargo: '🚢', tanker: '🛢', container: '📦', bulk_carrier: '⚓',
  passenger: '🛳', naval: '⚔', fishing: '🎣', tug: '🔧', yacht: '⛵', other: '●',
};

export class VesselAnimationController {
  private vessels = new Map();
  private markerMap = new Map();
  private trailMap = new Map();
  private rafId = null;
  private mapRef = null;
  private onCountChange = null;

  setMapRef(map) { this.mapRef = map; }
  setOnCountChange(cb) { this.onCountChange = cb; }

  // Dead reckoning: extrapolate using SOG + COG
  static deadReckon(vessel, elapsedSec) {
    if (vessel.sog < 0.5 || vessel.status === 'at_anchor' || vessel.status === 'moored') {
      return { lat: vessel._targetLat, lng: vessel._targetLng };
    }
    const distM = vessel.sog * 0.514444 * elapsedSec; // knots → m/s → meters
    const distDeg = distM / 111320;
    const cogRad = (vessel.cog || vessel.heading || 0) * (Math.PI / 180);
    return {
      lat: vessel._targetLat + distDeg * Math.cos(cogRad),
      lng: vessel._targetLng + (distDeg * Math.sin(cogRad)) / Math.cos(vessel._targetLat * Math.PI / 180),
    };
  }

  onNewPollData(newVessels) {
    const now = performance.now();
    const seen = new Set();

    for (const nv of newVessels) {
      seen.add(nv.mmsi);
      const existing = this.vessels.get(nv.mmsi);

      if (existing) {
        existing._prevLat = existing._targetLat;
        existing._prevLng = existing._targetLng;
        existing._targetLat = nv.lat;
        existing._targetLng = nv.lng;
        existing._lastPollTime = now;
        existing.heading = nv.heading;
        existing.cog = nv.cog;
        existing.sog = nv.sog;
        existing.status = nv.status;
        existing._trailPoints.push({ lat: nv.lat, lng: nv.lng, t: Date.now(), sog: nv.sog });
        if (existing._trailPoints.length > 15) existing._trailPoints.shift();
      } else {
        nv._prevLat = nv.lat;
        nv._prevLng = nv.lng;
        nv._targetLat = nv.lat;
        nv._targetLng = nv.lng;
        nv._smoothedHeading = nv.heading !== 511 ? nv.heading : nv.cog;
        nv._lastPollTime = now;
        nv._trailPoints = [{ lat: nv.lat, lng: nv.lng, t: Date.now(), sog: nv.sog }];
        this.vessels.set(nv.mmsi, nv);
        this.createMarker(nv);
      }
    }

    for (const [id] of this.vessels) {
      if (!seen.has(id) && performance.now() - this.vessels.get(id)._lastPollTime > 300000) {
        this.removeMarker(id);
        this.vessels.delete(id);
      }
    }
    if (this.onCountChange) this.onCountChange(this.vessels.size);
  }

  createMarker(vessel) {
    if (!this.mapRef) return;
    const color = VESSEL_COLORS[vessel.vesselType] || VESSEL_COLORS.other;
    const emoji = VESSEL_ICONS[vessel.vesselType] || '●';
    const hdg = vessel.heading !== 511 ? vessel.heading : vessel.cog;

    const icon = L.divIcon({
      className: '',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      html: `<div style="transform:rotate(${hdg}deg);font-size:16px;filter:drop-shadow(0 0 4px ${color});line-height:1;text-align:center">${emoji}</div>`,
    });
    const marker = L.marker([vessel.lat, vessel.lng], { icon, zIndexOffset: 400, interactive: true });
    marker.addTo(this.mapRef);
    marker.bindPopup(`<div style="font-family:monospace;font-size:11px"><b>${emoji} ${vessel.name}</b><br>${vessel.flag} | ${vessel.vesselType}<br>SOG: ${vessel.sog.toFixed(1)}kts | COG: ${vessel.cog}°${vessel.destination ? '<br>→ ' + vessel.destination : ''}</div>`);
    this.markerMap.set(vessel.mmsi, marker);

    // Dotted trail
    const trail = L.polyline([], { color, weight: 1.2, opacity: 0.5, dashArray: '3 6' });
    trail.addTo(this.mapRef);
    this.trailMap.set(vessel.mmsi, trail);
  }

  removeMarker(id) {
    const m = this.markerMap.get(id);
    if (m) { this.mapRef?.removeLayer(m); this.markerMap.delete(id); }
    const t = this.trailMap.get(id);
    if (t) { this.mapRef?.removeLayer(t); this.trailMap.delete(id); }
  }

  startLoop() {
    const loop = () => {
      const now = performance.now();
      for (const [id, vessel] of this.vessels) {
        const marker = this.markerMap.get(id);
        if (!marker) continue;

        const elapsedSec = (now - vessel._lastPollTime) / 1000;
        const { lat, lng } = VesselAnimationController.deadReckon(vessel, elapsedSec);

        marker.setLatLng([lat, lng]);
        const iconEl = marker.getElement();
        if (iconEl) {
          const inner = iconEl.querySelector('div');
          const hdg = vessel.heading !== 511 ? vessel.heading : vessel.cog;
          if (inner) inner.style.transform = `rotate(${hdg}deg)`;
        }

        // Update trail (keep 30 min of points)
        const trail = this.trailMap.get(id);
        if (trail && vessel.sog > 1.0) {
          const cutoff = Date.now() - 1800000;
          const pts = vessel._trailPoints.filter(p => p.t > cutoff).map(p => [p.lat, p.lng]);
          pts.push([lat, lng]);
          trail.setLatLngs(pts);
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

  clear() {
    for (const [id] of this.markerMap) this.removeMarker(id);
    this.vessels.clear();
  }
}

export const vesselAnimController = new VesselAnimationController();
