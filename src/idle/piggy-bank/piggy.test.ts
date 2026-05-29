import { describe, it, expect } from 'vitest';
import {
  fillFraction,
  canBreak,
  isOverflowing,
  breakCostRunbucks,
  DEFAULT_PIGGY_CAPACITY,
  DEFAULT_BREAK_THRESHOLD,
  RUNBUCKS_PER_PREMIUM,
} from './piggy';

describe('fillFraction', () => {
  it('is the ratio of amount to capacity', () => {
    expect(fillFraction(250, 500)).toBe(0.5);
    expect(fillFraction(0, 500)).toBe(0);
  });

  it('can exceed 1 when overflowing (deposits continue past capacity)', () => {
    expect(fillFraction(600, 500)).toBe(1.2);
  });
});

describe('canBreak', () => {
  it('is false below the 40% threshold', () => {
    expect(canBreak(199, 500)).toBe(false); // < 200
  });

  it('is true at or above the threshold', () => {
    expect(canBreak(200, 500)).toBe(true);
    expect(canBreak(500, 500)).toBe(true);
  });

  it('respects a custom threshold', () => {
    expect(canBreak(100, 500, 0.2)).toBe(true); // 20% = 100
    expect(canBreak(99, 500, 0.2)).toBe(false);
  });
});

describe('isOverflowing', () => {
  it('is true once the amount meets or exceeds capacity', () => {
    expect(isOverflowing(500, 500)).toBe(true);
    expect(isOverflowing(501, 500)).toBe(true);
    expect(isOverflowing(499, 500)).toBe(false);
  });
});

describe('breakCostRunbucks', () => {
  it('charges 1 RunBuck per 10 accumulated premium', () => {
    expect(breakCostRunbucks(200)).toBe(20); // break threshold
    expect(breakCostRunbucks(500)).toBe(50); // full
  });

  it('rounds a partial 10 up so a break is never free', () => {
    expect(breakCostRunbucks(201)).toBe(21);
    expect(breakCostRunbucks(5)).toBe(1);
  });

  it('is zero for an empty bank', () => {
    expect(breakCostRunbucks(0)).toBe(0);
  });
});

describe('defaults', () => {
  it('match the documented Egg-Inc.-derived calibration', () => {
    expect(DEFAULT_PIGGY_CAPACITY).toBe(500);
    expect(DEFAULT_BREAK_THRESHOLD).toBe(0.4);
    expect(RUNBUCKS_PER_PREMIUM).toBe(10);
  });
});
