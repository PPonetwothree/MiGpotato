// @ts-nocheck
import { memo, useEffect, useState } from 'react';
import { Polygon } from 'react-leaflet';
import { generateNightPolygon } from '../../../utils/dayNightTerminator';
import { useAppStore } from '../../../store/useAppStore';

export default memo(function DayNightLayer() {
  const { activeLayers } = useAppStore();
  const [pts, setPts] = useState<[number, number][]>([]);

  useEffect(() => {
    if (!activeLayers.day_night) return;
    const update = () => setPts(generateNightPolygon(new Date()));
    update();
    const t = setInterval(update, 60000);
    return () => clearInterval(t);
  }, [activeLayers.day_night]);

  if (!activeLayers.day_night || pts.length === 0) return null;

  // Build night polygon: terminator points + poles extend to fill night hemisphere
  const lat0 = pts[0]?.[0] ?? 0;
  const polePts: [number, number][] = lat0 > 0
    ? [...pts, [90, 180], [90, -180]]   // night is in north
    : [...pts, [-90, 180], [-90, -180]]; // night is in south

  return (
    <Polygon
      positions={polePts}
      pathOptions={{ color: 'rgba(255,200,50,0.4)', fillColor: '#000011', fillOpacity: 0.35, weight: 1, dashArray: '4 8' }}
    />
  );
});
