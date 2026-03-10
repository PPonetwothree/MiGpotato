// @ts-nocheck
import { memo, useEffect, useState } from 'react';
import { Polygon } from 'react-leaflet';
import { generateNightPolygon, isNorthPoleInNight } from '../../../utils/dayNightTerminator';
import { useAppStore } from '../../../store/useAppStore';

export default memo(function DayNightLayer() {
  const { activeLayers } = useAppStore();
  const [pts, setPts] = useState<[number, number][]>([]);
  const [northPoleNight, setNorthPoleNight] = useState(false);

  useEffect(() => {
    if (!activeLayers.day_night) return;
    const update = () => {
      const now = new Date();
      setPts(generateNightPolygon(now));
      setNorthPoleNight(isNorthPoleInNight(now));
    };
    update();
    const t = setInterval(update, 60000);
    return () => clearInterval(t);
  }, [activeLayers.day_night]);

  if (!activeLayers.day_night || pts.length === 0) return null;

  // Build night polygon: terminator points + poles extend to fill night hemisphere.
  const polePts: [number, number][] = northPoleNight
    ? [...pts, [90, 180], [90, -180]]
    : [...pts, [-90, 180], [-90, -180]];

  return (
    <Polygon
      positions={polePts}
      pathOptions={{ color: 'rgba(255,200,50,0.4)', fillColor: '#000011', fillOpacity: 0.35, weight: 1, dashArray: '4 8' }}
    />
  );
});
