// @ts-nocheck
// ── SCYTHEWELL v3 — useSatellites hook ─────────────────────────────────────
// Bridges: TLE fetch → Worker INIT → 1s tick loop → AnimationController
// React state ONLY holds the satellite list (for UI/detail panel).
// Positional updates go ONLY to the AnimationController (no setState).
import { useState, useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import { satAnimController } from '../services/satelliteAnimationController';
import { fetchTLEWithFallback, parseTLE } from '../services/satelliteEngine';
import { FALLBACK_SATELLITES } from '../services/fallbackData';

const TLE_FEEDS = {
  sat_irnss:   'https://celestrak.org/SPACEDATA/GP.php?GROUP=irnss&FORMAT=tle',
  sat_gps:     'https://celestrak.org/SPACEDATA/GP.php?GROUP=gps-ops&FORMAT=tle',
  sat_glonass: 'https://celestrak.org/SPACEDATA/GP.php?GROUP=glo-ops&FORMAT=tle',
  sat_galileo: 'https://celestrak.org/SPACEDATA/GP.php?GROUP=galileo&FORMAT=tle',
  sat_beidou:  'https://celestrak.org/SPACEDATA/GP.php?GROUP=beidou&FORMAT=tle',
  sat_starlink:'https://celestrak.org/SPACEDATA/GP.php?GROUP=starlink&FORMAT=tle',
  sat_oneweb:  'https://celestrak.org/SPACEDATA/GP.php?GROUP=oneweb&FORMAT=tle',
  sat_iss:     'https://celestrak.org/SPACEDATA/GP.php?CATNR=25544&FORMAT=tle',
  sat_geo:     'https://celestrak.org/SPACEDATA/GP.php?GROUP=geo&FORMAT=tle',
  sat_weather: 'https://celestrak.org/SPACEDATA/GP.php?GROUP=weather&FORMAT=tle',
};

const CATEGORY_MAP = {
  sat_irnss: 'irnss', sat_gps: 'gps', sat_glonass: 'glonass',
  sat_galileo: 'galileo', sat_beidou: 'beidou', sat_starlink: 'starlink',
  sat_oneweb: 'oneweb', sat_iss: 'iss', sat_geo: 'geo', sat_weather: 'weather',
};

export function useSatellites() {
  const [satellites, setSatellites] = useState(FALLBACK_SATELLITES);
  const [isLoading, setIsLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(true);
  const workerRef = useRef(null);
  const tickIntervalRef = useRef(null);
  const loadedCatsRef = useRef(new Set());
  const { activeLayers, observerLat, observerLng, setSatelliteCount } = useAppStore();

  // Initialize worker
  useEffect(() => {
    const worker = new Worker(
      new URL('../workers/satelliteWorker.ts', import.meta.url),
      { type: 'module' }
    );
    workerRef.current = worker;

    worker.onmessage = ({ data }) => {
      if (data.type === 'INIT_COMPLETE') {
        console.log(`[SWI] Worker compiled ${data.count} satrecs`);
      }
      if (data.type === 'POSITIONS') {
        satAnimController.updatePositions(data.positions);
        setSatelliteCount(data.positions.length);
        // Update React state infrequently (every 2s) for detail panel
        setSatellites(data.positions);
        setUsingFallback(false);
        setIsLoading(false);
      }
    };

    // Start rAF animation loop
    satAnimController.startLoop();

    // Start 1-second tick loop
    tickIntervalRef.current = setInterval(() => {
      worker.postMessage({
        type: 'TICK',
        dateMs: Date.now(),
        observerLat,
        observerLng,
      });
    }, 1000);

    return () => {
      worker.terminate();
      satAnimController.stopLoop();
      satAnimController.clear();
      clearInterval(tickIntervalRef.current);
    };
  }, []);

  // Update observer position in tick
  useEffect(() => {
    if (tickIntervalRef.current) {
      clearInterval(tickIntervalRef.current);
      tickIntervalRef.current = setInterval(() => {
        workerRef.current?.postMessage({
          type: 'TICK',
          dateMs: Date.now(),
          observerLat,
          observerLng,
        });
      }, 1000);
    }
  }, [observerLat, observerLng]);

  // Load TLEs when layers toggle on
  useEffect(() => {
    const activeKeys = Object.keys(activeLayers).filter(k => activeLayers[k] && TLE_FEEDS[k]);
    const newKeys = activeKeys.filter(k => !loadedCatsRef.current.has(k));

    if (newKeys.length === 0) return;
    setIsLoading(true);

    Promise.allSettled(newKeys.map(async key => {
      try {
        const raw = await fetchTLEWithFallback(TLE_FEEDS[key]);
        const parsed = parseTLE(raw);
        if (parsed.length > 0) {
          loadedCatsRef.current.add(key);
          const cat = CATEGORY_MAP[key] || 'other';
          const tles = parsed.map(t => ({ ...t, category: cat }));
          workerRef.current?.postMessage({ type: 'INIT_TLES', tles });
        }
      } catch (err) {
        console.warn(`[SWI] TLE fetch failed for ${key}:`, err);
      }
    })).then(() => setIsLoading(false));
  }, [JSON.stringify(Object.keys(activeLayers).filter(k => activeLayers[k] && TLE_FEEDS[k]))]);

  return { satellites, isLoading, usingFallback };
}
