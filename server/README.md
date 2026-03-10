# SCYTHEWELL Intelligence — Backend Server

Node.js/Express ingestion & SSE relay server for the SCYTHEWELL Intelligence platform.

## Quick Start

```bash
cd server
cp .env.example .env          # Edit with your API keys
npm install
npm run dev                    # Starts on http://localhost:3001
```

## Architecture

```
External APIs (OpenSky, USGS, NOAA, etc.)
    ↓  (retry + circuit breaker + backoff)
SourcePoller (one per data source)
    ↓  normalize → NormalizedEnvelope<T>
SSEBroker.broadcast / broadcastDelta
    ↓  text/event-stream
Browser clients (one EventSource per tab)
```

## Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/sse` | SSE stream — subscribe to all channels |
| `GET` | `/health` | JSON: per-source health snapshot |
| `GET` | `/api/data/:channel` | REST fallback: latest data for a channel |

### SSE Event Types

All events follow: `event: <channel>\ndata: <JSON>\n\n`

| Event | Payload type | Delta? |
|---|---|---|
| `connected` | `{ clientId }` | — |
| `flights` | `NormalizedEnvelope<NormalizedFlight>` | ✅ delta |
| `vessels` | `NormalizedEnvelope<NormalizedVessel>` | ✅ delta |
| `earthquakes` | `NormalizedEnvelope<NormalizedQuake>` | full |
| `wildfires` | `NormalizedEnvelope<NormalizedFire>` | full |
| `aqi` | `NormalizedEnvelope<NormalizedAQIStation>` | full |
| `weather_stations` | `NormalizedEnvelope<NormalizedWeatherStation>` | full |
| `solar` | `NormalizedEnvelope<NormalizedSolarData>` | full |
| `health` | `{ timestamp, sources: HealthPayload }` | — |

### Envelope Schema

```typescript
{
  channel: string;
  data: T[];
  meta: {
    source: SourceName;
    provider: string;
    fetchedAt: string;       // ISO timestamp
    staleAfter: string;      // ISO timestamp
    latencyMs: number;
    confidence: number;      // 0–1
    isFallback: boolean;
    quality: 'live' | 'cached' | 'fallback' | 'stale';
  };
  version: number;
  _delta?: { removedIds: string[]; total: number };  // flights/vessels only
}
```

## Source Poll Intervals

| Source | Interval | TTL |
|---|---|---|
| OpenSky (flights) | 30s | 90s |
| AIS (vessels) | 60s | 3m |
| USGS (earthquakes) | 2m | 5m |
| NASA EONET (wildfires) | 5m | 10m |
| WAQI (AQI) | 10m | 20m |
| OpenWeatherMap | 15m | 30m |
| NOAA SWPC (solar) | 5m | 10m |

## Circuit Breaker

Each source has an independent circuit breaker:

- **CLOSED** → normal operation
- **OPEN** → after `CB_THRESHOLD` consecutive failures; fast-fails all calls
- **HALF_OPEN** → after `CB_COOLDOWN_MS`; probes the source once
- On success → CLOSED; on probe failure → OPEN again

## Reliability

- Exponential backoff with ±25% jitter between retries
- `maxRetries=3` per poll cycle
- Per-request timeout: 10s
- On exhausted retries: fallback data broadcast with `isFallback: true`
- Source health tracked over sliding window of 20 attempts

## Environment Variables

See `.env.example` for full documentation.

| Var | Required | Description |
|---|---|---|
| `PORT` | No (3001) | HTTP server port |
| `OPENWEATHER_API_KEY` | Yes | OpenWeatherMap API key |
| `WAQI_TOKEN` | No ('demo') | WAQI API token |
| `MYSHIPTRACKING_API_KEY` | No | Vessel tracking primary source |
| `AISHUB_USERNAME` | No | AISHub username (secondary) |
| `CORS_ORIGINS` | Yes (prod) | Comma-separated allowed origins |
| `CB_THRESHOLD` | No (3) | Failures before circuit opens |
| `CB_COOLDOWN_MS` | No (30000) | Cooldown before HALF_OPEN |

## Running Tests

```bash
npm test            # Run all server unit tests
npm run test:watch  # Watch mode
```

## Building for Production

```bash
npm run build       # Compiles to dist/
npm start           # Runs compiled output
```
