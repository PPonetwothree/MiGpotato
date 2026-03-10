// ── SCYTHEWELL — SSEBroker ────────────────────────────────────────────────────
// Manages all connected SSE clients and broadcasts typed envelopes.
// Delta diffing for flights/vessels: only resend changed/added/removed objects.

import type { Response } from 'express';
import type { NormalizedEnvelope } from '../types/schema';

interface Client { id: string; res: Response }

export class SSEBroker {
  private clients: Client[] = [];
  // Last broadcast per channel (for delta diffing keyed objects)
  private lastPayload = new Map<string, Map<string, string>>(); // channel → id → JSON

  addClient(id: string, res: Response): void {
    res.writeHead(200, {
      'Content-Type':  'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection':    'keep-alive',
      'X-Accel-Buffering': 'no',            // nginx: disable proxy buffering
      'Access-Control-Allow-Origin': '*',
    });
    // Heartbeat comment every 15s to keep the connection alive through proxies
    const hb = setInterval(() => res.write(': ping\n\n'), 15_000);
    res.on('close', () => { clearInterval(hb); this.removeClient(id); });
    this.clients.push({ id, res });
    res.write(`event: connected\ndata: ${JSON.stringify({ clientId: id })}\n\n`);
  }

  removeClient(id: string): void {
    this.clients = this.clients.filter(c => c.id !== id);
  }

  get connectionCount(): number { return this.clients.length; }

  /** Broadcast a full envelope to all connected clients */
  broadcast<T>(envelope: NormalizedEnvelope<T>): void {
    const payload = `event: ${envelope.channel}\ndata: ${JSON.stringify(envelope)}\n\n`;
    for (const client of this.clients) {
      try { client.res.write(payload); }
      catch { this.removeClient(client.id); }
    }
  }

  /**
   * Broadcast delta for identity-keyed collections (flights/vessels).
   * Only sends objects that changed, were added, or were removed.
   * Reduces bandwidth by ~60–80% for large stable fleets.
   */
  broadcastDelta<T extends Record<string, unknown>>(
    envelope: NormalizedEnvelope<T>,
    idField: keyof T,
  ): void {
    const channel = envelope.channel;
    const prev = this.lastPayload.get(channel) ?? new Map<string, string>();
    const next = new Map<string, string>();
    const changed: T[] = [];
    const removedIds: string[] = [];

    for (const item of envelope.data) {
      const id = String(item[idField]);
      const json = JSON.stringify(item);
      next.set(id, json);
      if (prev.get(id) !== json) changed.push(item);
    }

    for (const id of prev.keys()) {
      if (!next.has(id)) removedIds.push(id);
    }

    this.lastPayload.set(channel, next);

    if (changed.length === 0 && removedIds.length === 0) return; // Nothing changed

    const deltaEnvelope = {
      ...envelope,
      data: changed,
      _delta: { removedIds, total: next.size },
    };
    const payload = `event: ${channel}\ndata: ${JSON.stringify(deltaEnvelope)}\n\n`;
    for (const client of this.clients) {
      try { client.res.write(payload); }
      catch { this.removeClient(client.id); }
    }
  }

  /** Send a health snapshot to all clients on the special 'health' channel */
  broadcastHealth(snapshot: Record<string, unknown>): void {
    const payload = `event: health\ndata: ${JSON.stringify(snapshot)}\n\n`;
    for (const client of this.clients) {
      try { client.res.write(payload); }
      catch { this.removeClient(client.id); }
    }
  }
}

export const sseBroker = new SSEBroker();
