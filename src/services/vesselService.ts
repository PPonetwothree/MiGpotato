// @ts-nocheck
// ── SCYTHEWELL v3 — VESSEL SERVICE ──────────────────────────────────────────
// Fallback chain: hardcoded → MyShipTracking → AISHub → localStorage
import axios from 'axios';

const CACHE_KEY = 'swi_vessels_v3';

// Fallback: realistic vessel positions across Indian Ocean region
const FALLBACK_VESSELS = [
  { mmsi: '353366000', name: 'EVER GIVEN', callsign: 'VRDE9', flag: 'PA', vesselType: 'container', status: 'underway_engine', lat: 22.42, lng: 59.87, heading: 127, cog: 127, sog: 14.2, draught: 14.5, destination: 'CNSHA', eta: '2026-03-14T06:00:00Z', lengthM: 399, widthM: 58.8 },
  { mmsi: '636092799', name: 'MAERSK HAMBURG', callsign: 'D5TM7', flag: 'LR', vesselType: 'container', status: 'underway_engine', lat: 12.5, lng: 73.1, heading: 285, cog: 283, sog: 18.6, draught: 13.2, destination: 'AEAUH', eta: '2026-03-09T18:00:00Z', lengthM: 366, widthM: 48.2 },
  { mmsi: '477328800', name: 'PACIFIC PEARL', callsign: 'VRPC2', flag: 'HK', vesselType: 'bulk_carrier', status: 'underway_engine', lat: 8.2, lng: 76.8, heading: 195, cog: 193, sog: 11.4, draught: 12.1, destination: 'INNSA', eta: '2026-03-07T12:00:00Z', lengthM: 289, widthM: 45 },
  { mmsi: '538007567', name: 'FRONT ALTA', callsign: 'V7FH6', flag: 'MH', vesselType: 'tanker', status: 'underway_engine', lat: 24.1, lng: 56.8, heading: 45, cog: 47, sog: 12.8, draught: 16.2, destination: 'INMUN', eta: '2026-03-10T08:00:00Z', lengthM: 333, widthM: 60 },
  { mmsi: '419000123', name: 'INS VIKRAMADITYA', callsign: 'VTIA', flag: 'IN', vesselType: 'naval', status: 'underway_engine', lat: 14.8, lng: 68.5, heading: 180, cog: 178, sog: 18.0, draught: 10.2, destination: 'INKRI', eta: '', lengthM: 283, widthM: 51 },
  { mmsi: '636017565', name: 'MSC GULSUN', callsign: 'D5JD4', flag: 'LR', vesselType: 'container', status: 'underway_engine', lat: 6.5, lng: 80.2, heading: 315, cog: 312, sog: 19.1, draught: 15.8, destination: 'AEJEA', eta: '2026-03-11T14:00:00Z', lengthM: 399, widthM: 61.5 },
  { mmsi: '477456800', name: 'SEASPAN EMERALD', callsign: 'VRGE5', flag: 'HK', vesselType: 'container', status: 'at_anchor', lat: 22.78, lng: 69.65, heading: 340, cog: 0, sog: 0.1, draught: 11.0, destination: 'INMUN', eta: '2026-03-07T06:00:00Z', lengthM: 294, widthM: 32.2 },
  { mmsi: '235112345', name: 'OCEAN VOYAGER', callsign: 'MCFR8', flag: 'GB', vesselType: 'passenger', status: 'underway_engine', lat: 15.5, lng: 73.8, heading: 200, cog: 198, sog: 16.5, draught: 8.5, destination: 'LKCMB', eta: '2026-03-08T10:00:00Z', lengthM: 296, widthM: 36 },
  { mmsi: '412345678', name: 'TIAN HE', callsign: 'BEND4', flag: 'CN', vesselType: 'bulk_carrier', status: 'underway_engine', lat: 4.2, lng: 89.5, heading: 270, cog: 268, sog: 13.0, draught: 14.8, destination: 'INNSA', eta: '2026-03-12T22:00:00Z', lengthM: 292, widthM: 45 },
  { mmsi: '419087654', name: 'MATSYA RANI', callsign: 'ATMA2', flag: 'IN', vesselType: 'fishing', status: 'underway_engine', lat: 10.2, lng: 76.0, heading: 240, cog: 238, sog: 6.2, draught: 3.5, destination: 'INCOK', eta: '', lengthM: 42, widthM: 8 },
  { mmsi: '538001234', name: 'YANG MING WELLNESS', callsign: 'V7EK9', flag: 'MH', vesselType: 'container', status: 'underway_engine', lat: 1.8, lng: 96.5, heading: 310, cog: 308, sog: 17.8, draught: 13.0, destination: 'AEAUH', eta: '2026-03-13T20:00:00Z', lengthM: 368, widthM: 51 },
  { mmsi: '218000111', name: 'EUROPA SEAWAYS', callsign: 'DCFG', flag: 'DE', vesselType: 'passenger', status: 'underway_engine', lat: 25.0, lng: 55.3, heading: 90, cog: 88, sog: 20.5, draught: 6.8, destination: 'INMUM', eta: '2026-03-09T04:00:00Z', lengthM: 199, widthM: 25 },
];

export async function fetchVessels() {
  // Try MyShipTracking API
  const mstKey = import.meta.env.VITE_MYSHIPTRACKING_API_KEY;
  if (mstKey) {
    try {
      const res = await axios.get(`https://www.myshiptracking.com/api/v2/get_vessels_in_area?key=${mstKey}&lat_min=-15&lat_max=30&lng_min=40&lng_max=105`, { timeout: 10000 });
      if (res.data?.length > 5) {
        const vessels = res.data.slice(0, 200).map(v => normalizeVessel(v));
        localStorage.setItem(CACHE_KEY, JSON.stringify(vessels));
        return vessels;
      }
    } catch {}
  }

  // Try AISHub
  const aisUser = import.meta.env.VITE_AISHUB_USERNAME;
  if (aisUser) {
    try {
      const res = await axios.get(`http://data.aishub.net/ws.php?username=${aisUser}&format=1&output=json&compress=0&latmin=-15&latmax=30&lngmin=40&lngmax=105`, { timeout: 10000 });
      if (res.data?.length > 5) {
        const vessels = res.data.slice(0, 200).map(v => normalizeAISHub(v));
        localStorage.setItem(CACHE_KEY, JSON.stringify(vessels));
        return vessels;
      }
    } catch {}
  }

  // localStorage cache
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) return JSON.parse(cached);
  } catch {}

  return FALLBACK_VESSELS;
}

function normalizeVessel(v) {
  const typeMap = { 70: 'cargo', 80: 'tanker', 71: 'container', 75: 'bulk_carrier', 60: 'passenger', 35: 'naval', 30: 'fishing', 52: 'tug', 36: 'yacht' };
  return {
    mmsi: String(v.mmsi || v.MMSI),
    name: v.name || v.SHIPNAME || 'Unknown',
    callsign: v.callsign || '',
    flag: v.flag || v.country || '',
    vesselType: typeMap[v.ship_type] || typeMap[v.type] || 'other',
    status: v.navigational_status === 0 ? 'underway_engine' : v.navigational_status === 1 ? 'at_anchor' : v.navigational_status === 5 ? 'moored' : 'unknown',
    lat: v.lat || v.LATITUDE,
    lng: v.lon || v.lng || v.LONGITUDE,
    heading: v.heading || v.TRUE_HEADING || 511,
    cog: v.cog || v.COG || 0,
    sog: v.sog || v.SOG || 0,
    draught: v.draught || 0,
    destination: v.destination || '',
    eta: v.eta || '',
    lengthM: v.length || 0,
    widthM: v.width || v.beam || 0,
  };
}

function normalizeAISHub(v) {
  return normalizeVessel(v);
}
