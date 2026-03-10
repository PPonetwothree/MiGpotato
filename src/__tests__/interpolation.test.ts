// ── SCYTHEWELL — Interpolation Helper Unit Tests ─────────────────────────────
// Tests the math in our animation controllers: lerpLng (anti-meridian safe),
// smoothHeading (wrap-safe EMA), and VesselAnimationController.deadReckon.
import { describe, it, expect } from 'vitest';

// Duplicated here so tests don't depend on DOM-only Leaflet in JSDOM
function lerpLng(from: number, to: number, t: number): number {
  let diff = to - from;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return from + diff * t;
}

function smoothHeading(prev: number, next: number): number {
  let diff = ((next - prev + 540) % 360) - 180;
  return (prev + diff * 0.25 + 360) % 360;
}

interface Vessel {
  sog: number; status: string; _targetLat: number; _targetLng: number; cog: number; heading?: number;
}
function deadReckon(vessel: Vessel, elapsedSec: number): { lat: number; lng: number } {
  if (vessel.sog < 0.5 || vessel.status === 'at_anchor' || vessel.status === 'moored') {
    return { lat: vessel._targetLat, lng: vessel._targetLng };
  }
  const distM = vessel.sog * 0.514444 * elapsedSec;
  const distDeg = distM / 111320;
  const cogRad = (vessel.cog || vessel.heading || 0) * (Math.PI / 180);
  return {
    lat: vessel._targetLat + distDeg * Math.cos(cogRad),
    lng: vessel._targetLng + (distDeg * Math.sin(cogRad)) / Math.cos(vessel._targetLat * Math.PI / 180),
  };
}

describe('lerpLng — anti-meridian safe longitude interpolation', () => {
  it('linearly interpolates normal range', () => {
    expect(lerpLng(0, 10, 0.5)).toBeCloseTo(5);
    expect(lerpLng(-10, 10, 0.5)).toBeCloseTo(0);
  });

  it('t=0 returns from, t=1 returns to', () => {
    expect(lerpLng(20, 80, 0)).toBeCloseTo(20);
    expect(lerpLng(20, 80, 1)).toBeCloseTo(80);
  });

  it('wraps correctly crossing anti-meridian 170° → -170°', () => {
    // Going east: 170 → 190 = -170, shortest path is +20°
    const result = lerpLng(170, -170, 0.5);
    expect(Math.abs(result - 180)).toBeLessThan(1); // midpoint ≈ 180°
  });

  it('wraps correctly crossing anti-meridian -170° → 170°', () => {
    // Going west: -170 → 170, shortest path is -20°
    const result = lerpLng(-170, 170, 0.5);
    expect(Math.abs(Math.abs(result) - 180)).toBeLessThan(1);
  });

  it('handles t > 1 (extrapolation) without breaking', () => {
    const result = lerpLng(0, 10, 1.3);
    expect(result).toBeCloseTo(13);
  });
});

describe('smoothHeading — EMA with wrap handling', () => {
  it('smooths heading by 25% toward target', () => {
    const result = smoothHeading(0, 40);
    expect(result).toBeCloseTo(10, 0);
  });

  it('wraps correctly 359° → 1° short path', () => {
    // Should go toward 1, wrapping past 360 to 0
    const result = smoothHeading(359, 3);
    // result = 359 + (3-359+360=4)*0.25 = 359 + 1 = 360 = 0 in 360 mod
    expect(result % 360).toBeCloseTo(0, 0);
  });

  it('wraps correctly 1° → 359° short path', () => {
    const result = smoothHeading(1, 357);
    // diff = (357-1+540)%360-180 = (896)%360-180 = 176-180 = -4
    // result = 1 + (-4)*0.25 = 0
    expect(result).toBeCloseTo(0, 0);
  });

  it('stays within 0–360', () => {
    for (let i = 0; i < 360; i += 15) {
      const result = smoothHeading(i, (i + 90) % 360);
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThan(360);
    }
  });
});

describe('deadReckon — vessel dead-reckoning', () => {
  it('returns static position for moored vessel', () => {
    const vessel = { sog: 0, status: 'moored', _targetLat: 10, _targetLng: 80, cog: 90, heading: 90 };
    const { lat, lng } = deadReckon(vessel, 60);
    expect(lat).toBe(10);
    expect(lng).toBe(80);
  });

  it('returns static position for very slow vessel (sog < 0.5)', () => {
    const vessel = { sog: 0.2, status: 'underway_engine', _targetLat: 10, _targetLng: 80, cog: 0, heading: 0 };
    const { lat } = deadReckon(vessel, 120);
    expect(lat).toBe(10);
  });

  it('extrapolates northward for vessel heading due north', () => {
    const vessel = { sog: 10, status: 'underway_engine', _targetLat: 20, _targetLng: 70, cog: 0, heading: 0 };
    const { lat, lng } = deadReckon(vessel, 3600); // 1 hour
    // 10 knots * 1h = 10 nm ≈ 18.5 km ≈ 0.166°
    expect(lat).toBeGreaterThan(20);
    expect(lng).toBeCloseTo(70, 2); // lng should not change for due-north heading
  });

  it('extrapolates eastward for vessel heading due east', () => {
    const vessel = { sog: 10, status: 'underway_engine', _targetLat: 0, _targetLng: 70, cog: 90, heading: 90 };
    const { lat, lng } = deadReckon(vessel, 3600);
    expect(lat).toBeCloseTo(0, 2);
    expect(lng).toBeGreaterThan(70);
  });
});
