// ── SCYTHEWELL — SourceBase ───────────────────────────────────────────────────
// Abstract base for all data source pollers.
// Provides: retry+backoff+jitter, circuit breaker integration, lifecycle hooks.

import { CircuitBreaker, CircuitBreakerOptions } from './CircuitBreaker';
import type { NormalizedEnvelope, SourceMeta, SourceName, DataQuality } from '../types/schema';

const sleep = (ms: number): Promise<void> => new Promise(r => setTimeout(r, ms));

/** Exponential backoff with ±25% jitter */
function backoffMs(attempt: number, baseMs = 1000, maxMs = 30_000): number {
  const exp = Math.min(baseMs * Math.pow(2, attempt), maxMs);
  return exp * (0.75 + Math.random() * 0.5); // ±25% jitter
}

export interface SourceBaseOptions {
  cb?: CircuitBreakerOptions;
  maxRetries?: number;
  timeoutMs?: number;
}

export abstract class SourceBase<T> {
  protected readonly cb: CircuitBreaker;
  protected readonly maxRetries: number;
  protected readonly timeoutMs: number;
  private timer: NodeJS.Timeout | null = null;
  private running = false;
  private version = 0;

  // Health tracking (last N=20 attempts)
  private readonly WINDOW = 20;
  private latencies: number[] = [];
  private successes: boolean[] = [];
  private lastFetchedAt: string | null = null;
  private lastSuccessAt: string | null = null;
  private lastError: string | null = null;

  constructor(opts: SourceBaseOptions = {}) {
    this.cb = new CircuitBreaker({
      threshold:  opts.cb?.threshold,
      cooldownMs: opts.cb?.cooldownMs,
      // name resolved after construction — set in start() if needed
    });
    this.maxRetries = opts.maxRetries ?? 3;
    this.timeoutMs = opts.timeoutMs ?? 10_000;
  }

  // Subclasses implement these ─────────────────────────────────────────────────
  abstract get sourceName(): SourceName;
  abstract get providerLabel(): string;
  abstract get channel(): string;
  abstract get pollIntervalMs(): number;
  abstract get ttlMs(): number;
  protected abstract fetchAndNormalize(): Promise<T[]>;
  protected abstract get fallbackData(): T[];

  // Lifecycle ──────────────────────────────────────────────────────────────────
  start(onData: (envelope: NormalizedEnvelope<T>) => void): void {
    if (this.running) return;
    this.running = true;
    const tick = async (): Promise<void> => {
      if (!this.running) return;
      const envelope = await this.doPoll();
      onData(envelope);
      this.timer = setTimeout(tick, this.pollIntervalMs);
    };
    // Fire immediately, then on interval
    void tick();
  }

  stop(): void {
    this.running = false;
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
  }

  // Core poll with retry/backoff/CB ────────────────────────────────────────────
  protected async doPoll(): Promise<NormalizedEnvelope<T>> {
    const startMs = Date.now();
    let lastErr: unknown;
    let isFallback = false;
    let data: T[] = [];

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        data = await this.cb.call(() => this.withTimeout(this.fetchAndNormalize()));
        const latencyMs = Date.now() - startMs;
        this.recordSuccess(latencyMs);
        return this.buildEnvelope(data, latencyMs, false, 'live');
      } catch (err) {
        lastErr = err;
        if (attempt < this.maxRetries - 1) {
          await sleep(backoffMs(attempt));
        }
      }
    }

    // All retries exhausted → use fallback
    const latencyMs = Date.now() - startMs;
    this.recordFailure(String(lastErr));
    data = this.fallbackData;
    isFallback = true;
    return this.buildEnvelope(data, latencyMs, isFallback, 'fallback');
  }

  private buildEnvelope(
    data: T[], latencyMs: number, isFallback: boolean, quality: DataQuality,
  ): NormalizedEnvelope<T> {
    const now = new Date();
    const staleAfter = new Date(now.getTime() + this.ttlMs);
    const meta: SourceMeta = {
      source: this.sourceName,
      provider: this.providerLabel,
      fetchedAt: now.toISOString(),
      staleAfter: staleAfter.toISOString(),
      latencyMs,
      confidence: isFallback ? 0.3 : 1.0,
      isFallback,
      quality,
    };
    return { channel: this.channel, data, meta, version: ++this.version };
  }

  private withTimeout<R>(promise: Promise<R>): Promise<R> {
    return Promise.race([
      promise,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Timeout after ${this.timeoutMs}ms`)), this.timeoutMs),
      ),
    ]);
  }

  // Health helpers ─────────────────────────────────────────────────────────────
  private recordSuccess(latencyMs: number): void {
    const now = new Date().toISOString();
    this.lastFetchedAt = now;
    this.lastSuccessAt = now;
    this.lastError = null;
    this.latencies.push(latencyMs);
    this.successes.push(true);
    if (this.latencies.length > this.WINDOW) this.latencies.shift();
    if (this.successes.length > this.WINDOW) this.successes.shift();
  }

  private recordFailure(err: string): void {
    this.lastFetchedAt = new Date().toISOString();
    this.lastError = err;
    this.successes.push(false);
    if (this.successes.length > this.WINDOW) this.successes.shift();
  }

  healthSnapshot() {
    const cbSnap = this.cb.snapshot();
    const n = this.successes.length;
    const successCount = this.successes.filter(Boolean).length;
    const successRate = n > 0 ? successCount / n : 1;
    const avgLatencyMs = this.latencies.length > 0
      ? this.latencies.reduce((a, b) => a + b, 0) / this.latencies.length : 0;
    let quality: DataQuality = 'live';
    if (cbSnap.state === 'OPEN') quality = 'stale';
    else if (successRate < 0.5) quality = 'cached';
    else if (!this.lastSuccessAt) quality = 'fallback';
    return {
      name: this.sourceName,
      provider: this.providerLabel,
      circuitState: cbSnap.state,
      lastFetchedAt: this.lastFetchedAt,
      lastSuccessAt: this.lastSuccessAt,
      avgLatencyMs: Math.round(avgLatencyMs),
      successRate,
      consecutiveFailures: cbSnap.failures,
      quality,
      error: this.lastError ?? undefined,
    };
  }
}
