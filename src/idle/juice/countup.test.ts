import { describe, it, expect } from 'vitest';
import { smoothingFactor, approach } from './countup';

describe('smoothingFactor', () => {
  it('is 0 for a zero-length step (nothing moves)', () => {
    expect(smoothingFactor(0, 150)).toBe(0);
  });

  it('snaps (returns 1) when the time constant is non-positive', () => {
    expect(smoothingFactor(16, 0)).toBe(1);
    expect(smoothingFactor(16, -5)).toBe(1);
  });

  it('grows toward 1 as the step lengthens', () => {
    const small = smoothingFactor(16, 150);
    const large = smoothingFactor(160, 150);
    expect(small).toBeGreaterThan(0);
    expect(small).toBeLessThan(large);
    expect(large).toBeLessThan(1);
  });

  it('never exceeds 1 for a huge step', () => {
    const f = smoothingFactor(100_000, 150);
    expect(f).toBeLessThanOrEqual(1);
    expect(f).toBeCloseTo(1, 5);
  });
});

describe('approach', () => {
  it('stays put when no time passes', () => {
    expect(approach(0, 100, 0, 150)).toBe(0);
  });

  it('moves toward the target without overshooting', () => {
    const v = approach(0, 100, 16, 150);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(100);
  });

  it('snaps to the target once within the epsilon', () => {
    expect(approach(99.7, 100, 1, 150, 0.5)).toBe(100);
  });

  it('eases downward too (buying spends soft)', () => {
    const v = approach(100, 0, 16, 150);
    expect(v).toBeLessThan(100);
    expect(v).toBeGreaterThan(0);
  });

  it('tracks a target that climbs every frame instead of stalling', () => {
    // Reproduces the bug: with automated production, the target rises every
    // animation frame. A fixed-duration tween that restarts each frame freezes
    // near the start; exponential smoothing must keep climbing and stay close.
    let display = 50; // STARTING_SOFT
    let target = 50;
    for (let frame = 0; frame < 120; frame++) {
      target += 10; // production credited this frame
      display = approach(display, target, 16, 150);
    }
    // Did not stall near the starting 50...
    expect(display).toBeGreaterThan(1000);
    // ...and trails the live balance by only a bounded, small amount.
    expect(target - display).toBeLessThan(200);
    expect(display).toBeLessThanOrEqual(target);
  });
});
