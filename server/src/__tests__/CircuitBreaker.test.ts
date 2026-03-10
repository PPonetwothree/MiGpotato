// ── SCYTHEWELL — CircuitBreaker Unit Tests ────────────────────────────────────
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CircuitBreaker, CircuitState } from '../../src/sources/CircuitBreaker';

describe('CircuitBreaker', () => {
  let cb: CircuitBreaker;

  beforeEach(() => {
    cb = new CircuitBreaker({ threshold: 3, cooldownMs: 1000, name: 'test' });
  });

  it('starts in CLOSED state', () => {
    expect(cb.circuitState).toBe(CircuitState.CLOSED);
    expect(cb.failureCount).toBe(0);
  });

  it('CLOSED: passes through successful calls', async () => {
    const result = await cb.call(async () => 'ok');
    expect(result).toBe('ok');
    expect(cb.circuitState).toBe(CircuitState.CLOSED);
    expect(cb.failureCount).toBe(0);
  });

  it('increments failure count on error', async () => {
    await expect(cb.call(async () => { throw new Error('fail'); })).rejects.toThrow();
    expect(cb.failureCount).toBe(1);
    expect(cb.circuitState).toBe(CircuitState.CLOSED);
  });

  it('opens after threshold failures', async () => {
    for (let i = 0; i < 3; i++) {
      await expect(cb.call(async () => { throw new Error('fail'); })).rejects.toThrow();
    }
    expect(cb.circuitState).toBe(CircuitState.OPEN);
  });

  it('OPEN: fast-fails without calling fn', async () => {
    // Trip the breaker
    for (let i = 0; i < 3; i++) {
      await expect(cb.call(async () => { throw new Error(); })).rejects.toThrow();
    }
    const fn = vi.fn(async () => 'called');
    await expect(cb.call(fn)).rejects.toThrow('[CB:test] Circuit OPEN');
    expect(fn).not.toHaveBeenCalled();
  });

  it('OPEN → HALF_OPEN after cooldown', async () => {
    const shortCb = new CircuitBreaker({ threshold: 1, cooldownMs: 10, name: 't' });
    await expect(shortCb.call(async () => { throw new Error(); })).rejects.toThrow();
    expect(shortCb.circuitState).toBe(CircuitState.OPEN);
    await new Promise(r => setTimeout(r, 20));
    // Next call transitions to HALF_OPEN
    await expect(shortCb.call(async () => { throw new Error(); })).rejects.toThrow();
    // After half-open failure → stays OPEN
    expect(shortCb.circuitState).toBe(CircuitState.OPEN);
  });

  it('HALF_OPEN → CLOSED on success', async () => {
    const shortCb = new CircuitBreaker({ threshold: 1, cooldownMs: 10, name: 't' });
    await expect(shortCb.call(async () => { throw new Error(); })).rejects.toThrow();
    await new Promise(r => setTimeout(r, 20));
    const result = await shortCb.call(async () => 'recovered');
    expect(result).toBe('recovered');
    expect(shortCb.circuitState).toBe(CircuitState.CLOSED);
    expect(shortCb.failureCount).toBe(0);
  });

  it('reset() clears state', async () => {
    for (let i = 0; i < 3; i++) {
      await expect(cb.call(async () => { throw new Error(); })).rejects.toThrow();
    }
    cb.reset();
    expect(cb.circuitState).toBe(CircuitState.CLOSED);
    expect(cb.failureCount).toBe(0);
  });

  it('snapshot() returns correct fields', async () => {
    await expect(cb.call(async () => { throw new Error(); })).rejects.toThrow();
    const snap = cb.snapshot();
    expect(snap.state).toBe(CircuitState.CLOSED);
    expect(snap.failures).toBe(1);
    expect(snap.lastFailTime).toBeGreaterThan(0);
  });
});
