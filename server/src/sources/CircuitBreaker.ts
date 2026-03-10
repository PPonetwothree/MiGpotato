// ── SCYTHEWELL — CircuitBreaker ───────────────────────────────────────────────
// States: CLOSED (normal) → OPEN (failing, reject fast) → HALF_OPEN (probe).

export enum CircuitState { CLOSED = 'CLOSED', OPEN = 'OPEN', HALF_OPEN = 'HALF_OPEN' }

export interface CircuitBreakerOptions {
  threshold?: number;       // consecutive failures to open   (default: 3)
  cooldownMs?: number;      // ms before moving to HALF_OPEN  (default: 30_000)
  name?: string;
}

export class CircuitBreaker {
  private state = CircuitState.CLOSED;
  private failures = 0;
  private lastFailTime = 0;
  private readonly threshold: number;
  private readonly cooldownMs: number;
  readonly name: string;

  constructor(opts: CircuitBreakerOptions = {}) {
    this.threshold = opts.threshold ?? 3;
    this.cooldownMs = opts.cooldownMs ?? 30_000;
    this.name = opts.name ?? 'unknown';
  }

  get circuitState(): CircuitState { return this.state; }
  get failureCount(): number { return this.failures; }
  get lastError(): number { return this.lastFailTime; }

  async call<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (Date.now() - this.lastFailTime > this.cooldownMs) {
        this.state = CircuitState.HALF_OPEN;
      } else {
        throw new Error(`[CB:${this.name}] Circuit OPEN — fast-fail`);
      }
    }
    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (err) {
      this.onFailure();
      throw err;
    }
  }

  private onSuccess(): void {
    this.failures = 0;
    this.state = CircuitState.CLOSED;
  }

  private onFailure(): void {
    this.failures++;
    this.lastFailTime = Date.now();
    if (this.failures >= this.threshold || this.state === CircuitState.HALF_OPEN) {
      this.state = CircuitState.OPEN;
    }
  }

  reset(): void {
    this.state = CircuitState.CLOSED;
    this.failures = 0;
    this.lastFailTime = 0;
  }

  snapshot(): { state: CircuitState; failures: number; lastFailTime: number } {
    return { state: this.state, failures: this.failures, lastFailTime: this.lastFailTime };
  }
}
