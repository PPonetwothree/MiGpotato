# SCYTHEWELL Intelligence — Migration Notes

## What Changed

### New: Backend Ingestion Server (`server/`)

A Node.js/Express server has been added. It:
- Polls external APIs server-side (fixes all CORS and mixed-content issues)
- Normalizes data to a common typed schema
- Broadcasts updates via SSE on `GET :3001/sse`
- Exposes `GET :3001/health` for observability

### New Environment Variables

#### Frontend (`.env` / `.env.local`)
```
# URL of the backend server (default: http://localhost:3001)
VITE_SERVER_URL=http://localhost:3001
```

#### Backend (`server/.env`)
```
PORT=3001
NODE_ENV=production

# OpenWeatherMap API key (required for weather layer)
OPENWEATHER_API_KEY=your_key_here

# WAQI token (use 'demo' for limited stations)
WAQI_TOKEN=demo

# AIS vessel sources (both optional — falls back to static data)
MYSHIPTRACKING_API_KEY=
AISHUB_USERNAME=

# CORS: comma-separated origins that may connect to the SSE stream
CORS_ORIGINS=https://your-frontend-domain.com

# Circuit breaker tuning (optional)
CB_THRESHOLD=3
CB_COOLDOWN_MS=30000
```

> **Note:** Existing frontend env vars (`VITE_WAQI_TOKEN`, `VITE_MYSHIPTRACKING_API_KEY`, `VITE_AISHUB_USERNAME`) are no longer read by the browser. Move those values to `server/.env`.

---

## Deployment Topology

### Development (local)
```bash
# Terminal 1 — Frontend
npm run dev          # http://localhost:5173

# Terminal 2 — Backend
cd server && npm install && npm run dev   # http://localhost:3001
```

### Production

The frontend and backend are **two separate deployments**:

| Service | Command | Platform examples |
|---|---|---|
| Frontend (static) | `npm run build` → serve `dist/` | Netlify, Vercel, Nginx |
| Backend (Node) | `cd server && npm run build && npm start` | Railway, Render, Fly.io, EC2 |

**Backend requirements:** Node ≥ 18, `server/.env` configured, port 3001 open.

**Important:** Set `CORS_ORIGINS` in `server/.env` to your frontend production URL, or SSE will be blocked by CORS.

---

## Breaking Changes

| Area | Before | After |
|---|---|---|
| WAQI calls | Browser → WAQI directly | Backend → WAQI → SSE |
| AISHub calls | Browser (mixed-content block) | Backend → AISHub (resolved) |
| Flight data | Browser → OpenSky every 60s | Backend → OpenSky every 30s |
| Source health | None | `/health` endpoint + SourceStatusPanel |
| Alerts | None | `useAlertsStore` + AlertsPanel |

---

## Rollback

If the backend is unavailable:
- The frontend **gracefully degrades** to direct API calls via existing TanStack Query hooks
- `SourceStatusPanel` shows "SSE DISCONNECTED" and source quality degrades to "FALLBACK"
- No user-facing errors are thrown
- Satellite layer (CelesTrak TLE) is unaffected — always runs in the browser worker
