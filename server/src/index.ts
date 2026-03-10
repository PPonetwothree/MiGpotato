// ── SCYTHEWELL — Express Server Entry Point ───────────────────────────────────
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { randomUUID } from 'crypto';
import { sseBroker } from './sse/SSEBroker';
import { FlightsSource }    from './sources/flights';
import { VesselsSource }    from './sources/vessels';
import { EarthquakesSource }from './sources/earthquakes';
import { WildfiresSource }  from './sources/wildfires';
import { AQISource }        from './sources/aqi';
import { WeatherSource }    from './sources/weather';
import { SolarSource }      from './sources/solar';
import type { NormalizedEnvelope } from './types/schema';

const PORT = Number(process.env.PORT ?? 3001);
const ALLOWED_ORIGINS = (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',').map(s => s.trim());

const app = express();
app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }));
app.use(express.json());

// ── Source instances ──────────────────────────────────────────────────────────
const sources = {
  flights:          new FlightsSource(),
  vessels:          new VesselsSource(),
  earthquakes:      new EarthquakesSource(),
  wildfires:        new WildfiresSource(),
  aqi:              new AQISource(),
  weather_stations: new WeatherSource(),
  solar:            new SolarSource(),
};

// ── Wire sources → broker ─────────────────────────────────────────────────────
function startSources(): void {
  sources.flights.start((env: NormalizedEnvelope<unknown>) => {
    sseBroker.broadcastDelta(env as NormalizedEnvelope<Record<string, unknown>>, 'icao24');
    broadcastHealth();
  });

  sources.vessels.start((env: NormalizedEnvelope<unknown>) => {
    sseBroker.broadcastDelta(env as NormalizedEnvelope<Record<string, unknown>>, 'mmsi');
    broadcastHealth();
  });

  sources.earthquakes.start((env) => { sseBroker.broadcast(env); broadcastHealth(); });
  sources.wildfires.start((env)   => { sseBroker.broadcast(env); broadcastHealth(); });
  sources.aqi.start((env)         => { sseBroker.broadcast(env); broadcastHealth(); });
  sources.weather_stations.start((env) => { sseBroker.broadcast(env); broadcastHealth(); });
  sources.solar.start((env)       => { sseBroker.broadcast(env); broadcastHealth(); });

  console.log('[SW] All sources started');
}

function broadcastHealth(): void {
  const snapshot = Object.fromEntries(
    Object.values(sources).map(s => [s.sourceName, s.healthSnapshot()]),
  );
  sseBroker.broadcastHealth({ timestamp: new Date().toISOString(), sources: snapshot });
}

// ── Routes ────────────────────────────────────────────────────────────────────

/** SSE stream */
app.get('/sse', (req, res) => {
  const clientId = randomUUID();
  sseBroker.addClient(clientId, res);
  console.log(`[SSE] +client ${clientId} (total: ${sseBroker.connectionCount})`);
});

/** Health / observability endpoint (JSON) */
app.get('/health', (_req, res) => {
  const health = Object.fromEntries(
    Object.values(sources).map(s => [s.sourceName, s.healthSnapshot()]),
  );
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    clients: sseBroker.connectionCount,
    timestamp: new Date().toISOString(),
    sources: health,
  });
});

/** REST fallback — returns latest cached/fallback data for a channel */
app.get('/api/data/:channel', async (req, res) => {
  const { channel } = req.params;
  const source = Object.values(sources).find(s => s.channel === channel);
  if (!source) { res.status(404).json({ error: `Unknown channel: ${channel}` }); return; }
  try {
    // Trigger a one-off poll and return the envelope
    const envelope = await (source as unknown as { doPoll: () => Promise<NormalizedEnvelope<unknown>> }).doPoll();
    res.json(envelope);
  } catch (err) {
    res.status(502).json({ error: String(err) });
  }
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`[SW] SCYTHEWELL Intelligence Server — http://localhost:${PORT}`);
  console.log(`[SW] Allowed origins: ${ALLOWED_ORIGINS.join(', ')}`);
  startSources();
});

export default app; // For integration tests
