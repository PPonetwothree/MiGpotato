// @ts-nocheck
// ── SCYTHEWELL v3 — SATELLITE ANIMATION CONTROLLER ──────────────────────────
// rAF 60fps loop — interpolates satellite positions between Worker ticks.
// Direct map API calls (marker.setLatLng) — ZERO React re-renders.
import L from 'leaflet';

export class SatelliteAnimationController {
  private positionMap = new Map();
  private markerMap = new Map();
  private rafId = null;
  private onPositionsCallback = null;

  updatePositions(positions) {
    const now = performance.now();
    for (const pos of positions) {
      const existing = this.positionMap.get(pos.id);
      this.positionMap.set(pos.id, {
        prevLat: existing?.targetLat ?? pos.lat,
        prevLng: existing?.targetLng ?? pos.lng,
        targetLat: pos.lat,
        targetLng: pos.lng,
        pollTime: now,
        data: pos,
      });
    }
    if (this.onPositionsCallback) this.onPositionsCallback(positions);
  }

  setOnPositions(cb) { this.onPositionsCallback = cb; }

  registerMarker(id, marker) { this.markerMap.set(id, marker); }
  unregisterMarker(id) { this.markerMap.delete(id); }

  // Anti-meridian safe longitude interpolation
  static lerpLng(from, to, t) {
    let diff = to - from;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    return from + diff * t;
  }

  startLoop() {
    const loop = () => {
      const now = performance.now();
      for (const [id, pos] of this.positionMap) {
        const marker = this.markerMap.get(id);
        if (!marker) continue;
        const progress = Math.min((now - pos.pollTime) / 1000, 1.2);
        const interpLat = pos.prevLat + (pos.targetLat - pos.prevLat) * progress;
        const interpLng = SatelliteAnimationController.lerpLng(pos.prevLng, pos.targetLng, progress);
        marker.setLatLng([interpLat, interpLng]);
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stopLoop() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  getPositionData(id) {
    return this.positionMap.get(id)?.data || null;
  }

  getAllPositions() {
    return Array.from(this.positionMap.values()).map(p => p.data);
  }

  clear() {
    this.positionMap.clear();
    this.markerMap.clear();
  }
}

// Singleton instance
export const satAnimController = new SatelliteAnimationController();
