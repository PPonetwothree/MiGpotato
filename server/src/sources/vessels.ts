// ── SCYTHEWELL — Vessels Source (MyShipTracking / AISHub fallback) ───────────
import axios from 'axios';
import { SourceBase } from './SourceBase';
import type { NormalizedVessel, SourceName } from '../types/schema';

const TYPE_MAP: Record<number, string> = {
  70: 'cargo', 71: 'container', 75: 'bulk_carrier', 80: 'tanker',
  60: 'passenger', 35: 'naval', 30: 'fishing', 52: 'tug', 36: 'yacht',
};

const STATUS_MAP: Record<number, NormalizedVessel['status']> = {
  0: 'underway_engine', 1: 'at_anchor', 5: 'moored',
};

function normalize(v: Record<string, unknown>): NormalizedVessel {
  return {
    mmsi:        String(v.mmsi ?? v.MMSI ?? ''),
    name:        String(v.name ?? v.SHIPNAME ?? 'Unknown'),
    callsign:    String(v.callsign ?? ''),
    flag:        String(v.flag ?? v.country ?? ''),
    vesselType:  TYPE_MAP[Number(v.ship_type ?? v.type)] ?? 'other',
    status:      STATUS_MAP[Number(v.navigational_status)] ?? 'unknown',
    lat:         Number(v.lat ?? v.LATITUDE ?? 0),
    lng:         Number(v.lon ?? v.lng ?? v.LONGITUDE ?? 0),
    heading:     Number(v.heading ?? v.TRUE_HEADING ?? 511),
    cog:         Number(v.cog ?? v.COG ?? 0),
    sog:         Number(v.sog ?? v.SOG ?? 0),
    draught:     Number(v.draught ?? 0),
    destination: String(v.destination ?? ''),
    eta:         String(v.eta ?? ''),
    lengthM:     Number(v.length ?? 0),
    widthM:      Number(v.width ?? v.beam ?? 0),
  };
}

const FALLBACK: NormalizedVessel[] = [
  { mmsi: '353366000', name: 'EVER GIVEN',       callsign: 'VRDE9', flag: 'PA', vesselType: 'container',   status: 'underway_engine', lat: 22.42, lng: 59.87,  heading: 127, cog: 127, sog: 14.2, draught: 14.5, destination: 'CNSHA', eta: '', lengthM: 399, widthM: 58.8 },
  { mmsi: '636092799', name: 'MAERSK HAMBURG',   callsign: 'D5TM7', flag: 'LR', vesselType: 'container',   status: 'underway_engine', lat: 12.5,  lng: 73.1,   heading: 285, cog: 283, sog: 18.6, draught: 13.2, destination: 'AEAUH', eta: '', lengthM: 366, widthM: 48.2 },
  { mmsi: '538007567', name: 'FRONT ALTA',       callsign: 'V7FH6', flag: 'MH', vesselType: 'tanker',      status: 'underway_engine', lat: 24.1,  lng: 56.8,   heading: 45,  cog: 47,  sog: 12.8, draught: 16.2, destination: 'INMUN', eta: '', lengthM: 333, widthM: 60   },
  { mmsi: '419000123', name: 'INS VIKRAMADITYA', callsign: 'VTIA',  flag: 'IN', vesselType: 'naval',       status: 'underway_engine', lat: 14.8,  lng: 68.5,   heading: 180, cog: 178, sog: 18.0, draught: 10.2, destination: 'INKRI', eta: '', lengthM: 283, widthM: 51   },
  { mmsi: '636017565', name: 'MSC GULSUN',       callsign: 'D5JD4', flag: 'LR', vesselType: 'container',   status: 'underway_engine', lat: 6.5,   lng: 80.2,   heading: 315, cog: 312, sog: 19.1, draught: 15.8, destination: 'AEJEA', eta: '', lengthM: 399, widthM: 61.5 },
  { mmsi: '477328800', name: 'PACIFIC PEARL',    callsign: 'VRPC2', flag: 'HK', vesselType: 'bulk_carrier', status: 'underway_engine', lat: 8.2,   lng: 76.8,   heading: 195, cog: 193, sog: 11.4, draught: 12.1, destination: 'INNSA', eta: '', lengthM: 289, widthM: 45   },
  { mmsi: '235112345', name: 'OCEAN VOYAGER',    callsign: 'MCFR8', flag: 'GB', vesselType: 'passenger',   status: 'underway_engine', lat: 15.5,  lng: 73.8,   heading: 200, cog: 198, sog: 16.5, draught: 8.5,  destination: 'LKCMB', eta: '', lengthM: 296, widthM: 36   },
  { mmsi: '419087654', name: 'MATSYA RANI',      callsign: 'ATMA2', flag: 'IN', vesselType: 'fishing',     status: 'underway_engine', lat: 10.2,  lng: 76.0,   heading: 240, cog: 238, sog: 6.2,  draught: 3.5,  destination: 'INCOK', eta: '', lengthM: 42,  widthM: 8    },
];

export class VesselsSource extends SourceBase<NormalizedVessel> {
  get sourceName(): SourceName  { return 'ais'; }
  get providerLabel(): string   { return 'AIS / MyShipTracking'; }
  get channel(): string         { return 'vessels'; }
  get pollIntervalMs(): number  { return 60_000; }
  get ttlMs(): number           { return 180_000; }
  protected get fallbackData()  { return FALLBACK; }

  protected async fetchAndNormalize(): Promise<NormalizedVessel[]> {
    const mstKey = process.env.MYSHIPTRACKING_API_KEY;

    // Primary: MyShipTracking
    if (mstKey) {
      const res = await axios.get<Record<string, unknown>[]>(
        `https://www.myshiptracking.com/api/v2/get_vessels_in_area?key=${mstKey}&lat_min=-15&lat_max=30&lng_min=40&lng_max=105`,
        { timeout: this.timeoutMs },
      );
      if (Array.isArray(res.data) && res.data.length > 5) {
        return res.data.slice(0, 200).map(normalize);
      }
    }

    // Secondary: AISHub (HTTP — resolved through server, no mixed-content)
    const aisUser = process.env.AISHUB_USERNAME;
    if (aisUser) {
      const res = await axios.get<Record<string, unknown>[][]>(
        `http://data.aishub.net/ws.php?username=${aisUser}&format=1&output=json&compress=0&latmin=-15&latmax=30&lngmin=40&lngmax=105`,
        { timeout: this.timeoutMs },
      );
      const data = Array.isArray(res.data) ? res.data.flat() : [];
      if (data.length > 5) return data.slice(0, 200).map(normalize);
    }

    throw new Error('No vessel API key configured');
  }
}
