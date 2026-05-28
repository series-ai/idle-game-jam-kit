import { describe, it, expect } from 'vitest';
import {
  costForLevel,
  totalCostForLevels,
  maxAffordableLevels,
  productionPerSecond,
  productionPerCycle,
} from './curves';

describe('costForLevel', () => {
  it('returns baseCost at level 0', () => {
    expect(costForLevel(100, 1.15, 0)).toBe(100);
  });

  it('grows geometrically by the multiplier', () => {
    expect(costForLevel(100, 1.15, 1)).toBe(115);
    expect(costForLevel(100, 1.15, 2)).toBe(Math.floor(100 * 1.15 ** 2));
  });

  it('floors fractional costs', () => {
    expect(costForLevel(10, 1.07, 3)).toBe(Math.floor(10 * 1.07 ** 3));
  });
});

describe('totalCostForLevels', () => {
  it('equals costForLevel for a single level', () => {
    expect(totalCostForLevels(100, 1.15, 0, 1)).toBe(100);
    expect(totalCostForLevels(100, 1.15, 5, 1)).toBe(costForLevel(100, 1.15, 5));
  });

  it('sums a geometric series across multiple levels', () => {
    // Buying levels 0 and 1: 100 + 115 = 215 (continuous sum floored).
    expect(totalCostForLevels(100, 1.15, 0, 2)).toBe(215);
  });

  it('returns 0 for a non-positive quantity', () => {
    expect(totalCostForLevels(100, 1.15, 0, 0)).toBe(0);
    expect(totalCostForLevels(100, 1.15, 0, -5)).toBe(0);
  });

  it('scales the whole series by the starting level', () => {
    const fromZero = totalCostForLevels(100, 1.15, 0, 10);
    const fromTen = totalCostForLevels(100, 1.15, 10, 10);
    expect(fromTen).toBeGreaterThan(fromZero);
  });
});

describe('maxAffordableLevels', () => {
  it('returns 0 when the next level is unaffordable', () => {
    expect(maxAffordableLevels(50, 100, 1.15, 0)).toBe(0);
  });

  it('returns 1 when exactly one level is affordable', () => {
    expect(maxAffordableLevels(100, 100, 1.15, 0)).toBe(1);
    expect(maxAffordableLevels(114, 100, 1.15, 0)).toBe(1); // 2nd level costs 115
  });

  it('returns the count whose cumulative cost fits the cash', () => {
    // 100 + 115 = 215 affords 2; 214 affords only 1.
    expect(maxAffordableLevels(215, 100, 1.15, 0)).toBe(2);
    expect(maxAffordableLevels(214, 100, 1.15, 0)).toBe(1);
  });

  it('never returns a negative count', () => {
    expect(maxAffordableLevels(0, 100, 1.15, 0)).toBe(0);
  });
});

describe('productionPerSecond', () => {
  it('is zero at level 0 (generator is locked)', () => {
    expect(productionPerSecond(5, 0)).toBe(0);
  });

  it('scales linearly with level', () => {
    expect(productionPerSecond(5, 1)).toBe(5);
    expect(productionPerSecond(5, 3)).toBe(15);
  });

  it('applies the manager automation bonus multiplicatively', () => {
    expect(productionPerSecond(5, 2, 0.5)).toBe(15); // 5*2*1.5
  });
});

describe('productionPerCycle', () => {
  it('multiplies per-second rate by the cycle duration', () => {
    // rate = 5*2 = 10 units/sec, 3s cycle → 30 units
    expect(productionPerCycle(5, 2, 3)).toBe(30);
  });

  it('includes the manager bonus', () => {
    expect(productionPerCycle(5, 2, 3, 0.5)).toBe(45);
  });
});
