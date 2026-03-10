// ── SCYTHEWELL — Source Health Store ─────────────────────────────────────────
import { create } from 'zustand';
import type { SourceName, SourceHealthSnapshot, DataQuality } from '../types/normalized';

interface SourceHealthState {
  snapshots: Partial<Record<SourceName, SourceHealthSnapshot>>;
  lastUpdated: string | null;
  sseConnected: boolean;

  setSnapshots: (snaps: Partial<Record<SourceName, SourceHealthSnapshot>>) => void;
  setSseConnected: (v: boolean) => void;

  // Derived helpers
  getQuality: (name: SourceName) => DataQuality;
  overallQuality: () => DataQuality;
}

export const useSourceHealthStore = create<SourceHealthState>((set, get) => ({
  snapshots: {},
  lastUpdated: null,
  sseConnected: false,

  setSnapshots: (snaps) => set({ snapshots: snaps, lastUpdated: new Date().toISOString() }),
  setSseConnected: (v) => set({ sseConnected: v }),

  getQuality: (name) => get().snapshots[name]?.quality ?? 'fallback',

  overallQuality: () => {
    const snaps = Object.values(get().snapshots);
    if (snaps.length === 0) return 'fallback';
    if (snaps.some(s => s.quality === 'live')) return 'live';
    if (snaps.some(s => s.quality === 'cached')) return 'cached';
    if (snaps.some(s => s.quality === 'stale')) return 'stale';
    return 'fallback';
  },
}));
