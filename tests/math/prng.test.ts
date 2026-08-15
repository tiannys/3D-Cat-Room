import { describe, it, expect } from 'vitest';
import { PRNG } from '../../src/math/prng';

describe('Deterministic PRNG Utility', () => {
  it('produces identical sequences for identical seeds', () => {
    const prng1 = new PRNG(42);
    const prng2 = new PRNG(42);

    const seq1 = [prng1.next(), prng1.next(), prng1.next(), prng1.next()];
    const seq2 = [prng2.next(), prng2.next(), prng2.next(), prng2.next()];

    expect(seq1).toEqual(seq2);
  });

  it('produces different sequences for different seeds', () => {
    const prng1 = new PRNG(100);
    const prng2 = new PRNG(200);

    expect(prng1.next()).not.toEqual(prng2.next());
  });

  it('generates values within range', () => {
    const prng = new PRNG(999);
    for (let i = 0; i < 100; i++) {
      const val = prng.range(5, 15);
      expect(val).toBeGreaterThanOrEqual(5);
      expect(val).toBeLessThan(15);
    }
  });

  it('generates integer values within rangeInt inclusive', () => {
    const prng = new PRNG(777);
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
    for (let i = 0; i < 300; i++) {
      const val = prng.rangeInt(1, 3);
      expect(Number.isInteger(val)).toBe(true);
      expect(val).toBeGreaterThanOrEqual(1);
      expect(val).toBeLessThanOrEqual(3);
      counts[val]++;
    }
    expect(counts[1]).toBeGreaterThan(0);
    expect(counts[2]).toBeGreaterThan(0);
    expect(counts[3]).toBeGreaterThan(0);
  });

  it('picks random element using choice', () => {
    const prng = new PRNG(12345);
    const items = ['apple', 'banana', 'cherry'];
    const chosen = prng.choice(items);
    expect(items).toContain(chosen);

    expect(() => prng.choice([])).toThrow();
  });

  it('returns booleans matching probability', () => {
    const prng = new PRNG(54321);
    let trueCount = 0;
    const trials = 1000;
    for (let i = 0; i < trials; i++) {
      if (prng.boolean(0.7)) {
        trueCount++;
      }
    }
    // 70% with reasonable tolerance
    expect(trueCount / trials).toBeGreaterThan(0.63);
    expect(trueCount / trials).toBeLessThan(0.77);
  });

  it('resets seed correctly', () => {
    const prng = new PRNG(123);
    const first = prng.next();
    prng.setSeed(123);
    expect(prng.next()).toBe(first);
  });
});
