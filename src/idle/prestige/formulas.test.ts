import { describe, it, expect } from 'vitest';
import {
  prestigeCurrencyEarned,
  prestigeMultiplier,
  canPrestige,
} from './formulas';

describe('prestigeCurrencyEarned', () => {
  it('is floor(sqrt(lifetimeSoftEarned / 1000))', () => {
    expect(prestigeCurrencyEarned(1000)).toBe(1); // sqrt(1) = 1
    expect(prestigeCurrencyEarned(4000)).toBe(2); // sqrt(4) = 2
    expect(prestigeCurrencyEarned(100_000)).toBe(10); // sqrt(100) = 10
  });

  it('floors fractional results', () => {
    expect(prestigeCurrencyEarned(2000)).toBe(1); // sqrt(2) ≈ 1.41 → 1
    expect(prestigeCurrencyEarned(9000)).toBe(3); // sqrt(9) = 3
    expect(prestigeCurrencyEarned(8999)).toBe(2); // sqrt(8.999) ≈ 2.99 → 2
  });

  it('is zero below the first threshold', () => {
    expect(prestigeCurrencyEarned(999)).toBe(0);
    expect(prestigeCurrencyEarned(0)).toBe(0);
  });
});

describe('prestigeMultiplier', () => {
  it('is 1x with no prestige currency', () => {
    expect(prestigeMultiplier(0)).toBe(1);
  });

  it('adds 10% per prestige currency point', () => {
    expect(prestigeMultiplier(1)).toBeCloseTo(1.1);
    expect(prestigeMultiplier(10)).toBeCloseTo(2.0);
    expect(prestigeMultiplier(50)).toBeCloseTo(6.0);
  });
});

describe('canPrestige', () => {
  it('is true once the earned currency reaches the minimum (default 1)', () => {
    expect(canPrestige(1000)).toBe(true); // earns 1
  });

  it('is false below the minimum', () => {
    expect(canPrestige(999)).toBe(false); // earns 0
  });

  it('respects a custom minimum', () => {
    expect(canPrestige(4000, 3)).toBe(false); // earns 2, need 3
    expect(canPrestige(9000, 3)).toBe(true); // earns 3
  });
});
