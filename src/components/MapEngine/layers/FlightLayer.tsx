// @ts-nocheck
// ── SCYTHEWELL v3 — FLIGHT LAYER (Imperative via FlightAnimController) ──────
import { memo, useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import { useQuery } from '@tanstack/react-query';
import { fetchFlights } from '../../../services/flightService';
import { flightAnimController } from '../../../services/flightAnimationController';
import { useAppStore } from '../../../store/useAppStore';

export default memo(function FlightLayer() {
  const map = useMap();
  const { activeLayers, setFlightCount } = useAppStore();
  const initializedRef = useRef(false);

  useQuery({
    queryKey: ['flights'],
    queryFn: async () => {
      const flights = await fetchFlights();
      // Normalize for v3 animation controller
      const normalized = flights.map(f => ({
        ...f,
        _prevLat: f.lat, _prevLng: f.lng,
        _targetLat: f.lat, _targetLng: f.lng,
        _smoothedHeading: f.heading || 0,
        _prevHeading: f.heading || 0,
        _lastPollTime: performance.now(),
        _interpolationProgress: 0,
        _trailPoints: [{ lat: f.lat, lng: f.lng, t: Date.now() }],
        verticalRateMs: f.verticalRateMs || 0,
        lastContact: f.lastSeen || Date.now() / 1000,
      }));
      flightAnimController.onNewPollData(normalized);
      return normalized;
    },
    refetchInterval: 30000,
    enabled: activeLayers.flights,
    staleTime: 15000,
  });

  useEffect(() => {
    if (!activeLayers.flights) {
      flightAnimController.stopLoop();
      flightAnimController.clear();
      initializedRef.current = false;
      return;
    }

    if (!initializedRef.current) {
      flightAnimController.setMapRef(map);
      flightAnimController.setOnCountChange(setFlightCount);
      flightAnimController.startLoop();
      initializedRef.current = true;
    }

    return () => {
      flightAnimController.stopLoop();
      flightAnimController.clear();
      initializedRef.current = false;
    };
  }, [activeLayers.flights, map]);

  return null; // Rendering handled by FlightAnimationController
});
