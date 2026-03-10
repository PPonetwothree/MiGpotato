// ── SCYTHEWELL — Watchlist Store ──────────────────────────────────────────────
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type LayerKey = string; // 'flights' | 'vessels' | 'satellites' | ...

interface WatchlistState {
  watched: Record<LayerKey, Set<string>>;
  add:    (layer: LayerKey, id: string) => void;
  remove: (layer: LayerKey, id: string) => void;
  toggle: (layer: LayerKey, id: string) => void;
  isWatched: (layer: LayerKey, id: string) => boolean;
  countFor:  (layer: LayerKey) => number;
}

// Zustand persist can't serialize Set — use Record<id, true> internally
type SerializedWatched = Record<LayerKey, Record<string, true>>;

function toSet(r: SerializedWatched): Record<LayerKey, Set<string>> {
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, new Set(Object.keys(v))]));
}
function fromSet(r: Record<LayerKey, Set<string>>): SerializedWatched {
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Object.fromEntries([...v].map(id => [id, true as const]))]));
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      watched: {},

      add: (layer, id) => set(s => {
        const next = { ...s.watched, [layer]: new Set(s.watched[layer] ?? []) };
        next[layer].add(id);
        return { watched: next };
      }),

      remove: (layer, id) => set(s => {
        const next = { ...s.watched, [layer]: new Set(s.watched[layer] ?? []) };
        next[layer].delete(id);
        return { watched: next };
      }),

      toggle: (layer, id) => get().isWatched(layer, id)
        ? get().remove(layer, id)
        : get().add(layer, id),

      isWatched: (layer, id) => get().watched[layer]?.has(id) ?? false,
      countFor:  (layer)     => get().watched[layer]?.size ?? 0,
    }),
    {
      name: 'swi-watchlist',
      partialize: (s) => ({ watched: fromSet(s.watched) }),
      merge: (persisted, current) => ({
        ...current,
        watched: toSet(((persisted as { watched: SerializedWatched }).watched) ?? {}),
      }),
    },
  ),
);
