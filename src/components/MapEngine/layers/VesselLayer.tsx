// @ts-nocheck
// ── SCYTHEWELL v3 — VESSEL LAYER (Imperative via VesselAnimController) ──────
import { memo, useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import { useQuery } from '@tanstack/react-query';
import { fetchVessels } from '../../../services/vesselService';
import { vesselAnimController } from '../../../services/vesselAnimationController';
import { useAppStore } from '../../../store/useAppStore';

export default memo(function VesselLayer() {
  const map = useMap();
  const { activeLayers, setVesselCount } = useAppStore();
  const initializedRef = useRef(false);

  useQuery({
    queryKey: ['vessels'],
    queryFn: async () => {
      const vessels = await fetchVessels();
      vesselAnimController.onNewPollData(vessels);
      return vessels;
    },
    refetchInterval: 60000,
    enabled: activeLayers.vessels,
    staleTime: 30000,
  });

  useEffect(() => {
    if (!activeLayers.vessels) {
      vesselAnimController.stopLoop();
      vesselAnimController.clear();
      initializedRef.current = false;
      return;
    }

    if (!initializedRef.current) {
      vesselAnimController.setMapRef(map);
      vesselAnimController.setOnCountChange(setVesselCount);
      vesselAnimController.startLoop();
      initializedRef.current = true;
    }

    return () => {
      vesselAnimController.stopLoop();
      vesselAnimController.clear();
      initializedRef.current = false;
    };
  }, [activeLayers.vessels, map]);

  return null;
});
