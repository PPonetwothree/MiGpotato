// ── SCYTHEWELL — Flights Source (OpenSky Network) ────────────────────────────
import axios from 'axios';
import { SourceBase } from './SourceBase';
import type { NormalizedFlight, SourceName } from '../types/schema';

const AIRPORTS: Record<string, { lat: number; lng: number; name: string }> = {
  DEL: { lat: 28.5562, lng: 77.1,    name: 'Delhi'     },
  BOM: { lat: 19.0896, lng: 72.8656, name: 'Mumbai'    },
  MAA: { lat: 12.9941, lng: 80.1709, name: 'Chennai'   },
  BLR: { lat: 12.9606, lng: 77.7066, name: 'Bengaluru' },
  CCU: { lat: 22.6527, lng: 88.4467, name: 'Kolkata'   },
  HYD: { lat: 17.2403, lng: 78.4294, name: 'Hyderabad' },
  DXB: { lat: 25.2532, lng: 55.3657, name: 'Dubai'     },
  SIN: { lat: 1.3644,  lng: 103.9915,name: 'Singapore' },
  DOH: { lat: 25.2732, lng: 51.6145, name: 'Doha'      },
};

function guessRoute(lat: number, lng: number): { origin: typeof AIRPORTS[string]; destination: typeof AIRPORTS[string] } {
  const keys = Object.keys(AIRPORTS);
  keys.sort((a, b) =>
    Math.hypot(AIRPORTS[a].lat - lat, AIRPORTS[a].lng - lng) -
    Math.hypot(AIRPORTS[b].lat - lat, AIRPORTS[b].lng - lng),
  );
  return { origin: AIRPORTS[keys[2]] ?? AIRPORTS.DEL, destination: AIRPORTS[keys[keys.length - 1]] ?? AIRPORTS.BOM };
}

const FALLBACK: NormalizedFlight[] = [
  { icao24: 'ai101', callsign: 'AI101', originCountry: 'India', lat: 24.5, lng: 74.2, altitudeM: 9800,  heading: 195, speedMs: 245, verticalRateMs: 0, onGround: false, squawk: '4321', lastSeen: Date.now(), origin: AIRPORTS.DEL, destination: AIRPORTS.BOM },
  { icao24: 'sg550', callsign: 'SG550', originCountry: 'India', lat: 18.0, lng: 74.5, altitudeM: 10200, heading: 160, speedMs: 255, verticalRateMs: 0, onGround: false, squawk: '2345', lastSeen: Date.now(), origin: AIRPORTS.BOM, destination: AIRPORTS.MAA },
  { icao24: 'ek569', callsign: 'EK569', originCountry: 'UAE',   lat: 23.1, lng: 71.5, altitudeM: 11000, heading: 280, speedMs: 270, verticalRateMs: 0, onGround: false, squawk: '5678', lastSeen: Date.now(), origin: AIRPORTS.BOM, destination: AIRPORTS.DXB },
  { icao24: 'sq520', callsign: 'SQ520', originCountry: 'Singapore', lat: 15.8, lng: 84.2, altitudeM: 11200, heading: 130, speedMs: 268, verticalRateMs: 0, onGround: false, squawk: '6789', lastSeen: Date.now(), origin: AIRPORTS.DEL, destination: AIRPORTS.SIN },
  { icao24: 'uk807', callsign: 'UK807', originCountry: 'India', lat: 20.5, lng: 79.2, altitudeM: 7800,  heading: 310, speedMs: 220, verticalRateMs: 0, onGround: false, squawk: '3456', lastSeen: Date.now(), origin: AIRPORTS.HYD, destination: AIRPORTS.DEL },
];

export class FlightsSource extends SourceBase<NormalizedFlight> {
  get sourceName(): SourceName   { return 'opensky'; }
  get providerLabel(): string    { return 'OpenSky Network'; }
  get channel(): string          { return 'flights'; }
  get pollIntervalMs(): number   { return 30_000; }
  get ttlMs(): number            { return 90_000; }
  protected get fallbackData()   { return FALLBACK; }

  protected async fetchAndNormalize(): Promise<NormalizedFlight[]> {
    const url = 'https://opensky-network.org/api/states/all?lamin=0&lomin=58&lamax=42&lomax=100';
    const res = await axios.get<{ states: unknown[][] | null }>(url, { timeout: this.timeoutMs });
    const states = (res.data?.states ?? []).filter((s) => s[5] && s[6] && !s[8]);
    if (states.length < 3) throw new Error('Insufficient flight data');
    return states.slice(0, 200).map((s) => {
      const lat = s[6] as number, lng = s[5] as number;
      const { origin, destination } = guessRoute(lat, lng);
      return {
        icao24:       (s[0] as string),
        callsign:     ((s[1] as string) || 'UNKNOWN').trim(),
        originCountry:(s[2] as string) || '?',
        lat, lng,
        altitudeM:    (s[7] as number) || 8000,
        heading:      (s[10] as number) ?? 0,
        speedMs:      (s[9] as number) || 200,
        verticalRateMs: (s[11] as number) || 0,
        onGround:     false,
        squawk:       (s[14] as string) || '0000',
        lastSeen:     Date.now(),
        origin,
        destination,
      } satisfies NormalizedFlight;
    });
  }
}
