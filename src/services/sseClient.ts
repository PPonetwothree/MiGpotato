// ── SCYTHEWELL — SSE Client ────────────────────────────────────────────────────
// Typed EventSource wrapper with exponential-backoff auto-reconnect.
// Dispatches incoming envelopes to registered channel handlers.
// Zero React dependency — imperative singleton usable from animation controllers.

import type { NormalizedEnvelope, SourceHealthSnapshot, SourceName, HealthPayload } from './types/normalized';

const SERVER_URL = import.meta.env.VITE_SERVER_URL ?? 'http://localhost:3001';

type ChannelHandler<T = unknown> = (envelope: NormalizedEnvelope<T>) => void;
type HealthHandler = (payload: { timestamp: string; sources: HealthPayload }) => void;

class SSEClient {
  private es: EventSource | null = null;
  private channelHandlers = new Map<string, Set<ChannelHandler>>();
  private healthHandlers = new Set<HealthHandler>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
  private connected = false;
  private enabled = false;

  connect(): void {
    if (this.es || !this.enabled) return;
    try {
      this.es = new EventSource(`${SERVER_URL}/sse`);

      this.es.addEventListener('connected', () => {
        console.log('[SSE] Connected to SCYTHEWELL server');
        this.connected = true;
        this.reconnectAttempt = 0;
      });

      // Register handlers for all known channels
      const channels = ['flights','vessels','earthquakes','wildfires','aqi','weather_stations','solar'];
      for (const ch of channels) {
        this.es.addEventListener(ch, (e: Event) => {
          try {
            const envelope = JSON.parse((e as MessageEvent).data) as NormalizedEnvelope<unknown>;
            const handlers = this.channelHandlers.get(ch);
            if (handlers) for (const h of handlers) h(envelope);
          } catch { /* malformed frame — ignore */ }
        });
      }

      this.es.addEventListener('health', (e: Event) => {
        try {
          const payload = JSON.parse((e as MessageEvent).data) as { timestamp: string; sources: HealthPayload };
          for (const h of this.healthHandlers) h(payload);
        } catch { /* ignore */ }
      });

      this.es.onerror = () => {
        this.connected = false;
        this.es?.close();
        this.es = null;
        this.scheduleReconnect();
      };
    } catch (err) {
      console.warn('[SSE] Failed to connect:', err);
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer || !this.enabled) return;
    // Exponential backoff: 1s, 2s, 4s, 8s, 16s, max 30s
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempt), 30_000);
    this.reconnectAttempt++;
    console.log(`[SSE] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempt})`);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  disconnect(): void {
    this.enabled = false;
    if (this.reconnectTimer) { clearTimeout(this.reconnectTimer); this.reconnectTimer = null; }
    this.es?.close();
    this.es = null;
    this.connected = false;
  }

  enable(): void {
    this.enabled = true;
    if (!this.es) this.connect();
  }

  get isConnected(): boolean { return this.connected; }
  get serverUrl(): string { return SERVER_URL; }

  on<T>(channel: string, handler: ChannelHandler<T>): () => void {
    if (!this.channelHandlers.has(channel)) {
      this.channelHandlers.set(channel, new Set());
    }
    this.channelHandlers.get(channel)!.add(handler as ChannelHandler);
    return () => this.channelHandlers.get(channel)?.delete(handler as ChannelHandler);
  }

  onHealth(handler: HealthHandler): () => void {
    this.healthHandlers.add(handler);
    return () => this.healthHandlers.delete(handler);
  }
}

/** Singleton SSE client — import and call .enable() once in App.tsx */
export const sseClient = new SSEClient();

export type { ChannelHandler, HealthHandler };
export type { SourceHealthSnapshot, SourceName };
