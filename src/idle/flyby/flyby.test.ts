import { describe, it, expect } from 'vitest';
import { flybyReward, FLYBY_BASE_SECONDS, FLYBY_AD_MULTIPLIER } from './flyby';

describe('flybyReward', () => {
  it('grants 5 seconds of the best generator output at 1×', () => {
    expect(flybyReward(10, 1)).toBe(50); // 10/s × 5s
  });

  it('grants 50 seconds (10×) when boosted by a rewarded ad', () => {
    expect(flybyReward(10, 10)).toBe(500); // 10/s × 5s × 10
  });

  it('is zero when nothing is producing', () => {
    expect(flybyReward(0, 1)).toBe(0);
  });

  it('exposes its calibration constants', () => {
    expect(FLYBY_BASE_SECONDS).toBe(5);
    expect(FLYBY_AD_MULTIPLIER).toBe(10);
  });
});
