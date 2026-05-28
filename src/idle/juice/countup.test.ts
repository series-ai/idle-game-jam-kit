import { describe, it, expect } from 'vitest';
import { easeOutQuad, countUpValue } from './countup';

describe('easeOutQuad', () => {
  it('maps 0→0 and 1→1', () => {
    expect(easeOutQuad(0)).toBe(0);
    expect(easeOutQuad(1)).toBe(1);
  });

  it('decelerates (past halfway by t=0.5)', () => {
    expect(easeOutQuad(0.5)).toBeCloseTo(0.75);
  });

  it('clamps out-of-range input', () => {
    expect(easeOutQuad(-1)).toBe(0);
    expect(easeOutQuad(2)).toBe(1);
  });
});

describe('countUpValue', () => {
  it('starts at the from value', () => {
    expect(countUpValue(0, 100, 0, 600)).toBe(0);
  });

  it('reaches the target at the end of the duration', () => {
    expect(countUpValue(0, 100, 600, 600)).toBe(100);
  });

  it('eases toward the target mid-flight', () => {
    expect(countUpValue(0, 100, 300, 600)).toBeCloseTo(75);
  });

  it('clamps past the duration to the target', () => {
    expect(countUpValue(0, 100, 9999, 600)).toBe(100);
  });

  it('handles a zero/negative duration by snapping to target', () => {
    expect(countUpValue(0, 100, 0, 0)).toBe(100);
  });

  it('counts downward too', () => {
    expect(countUpValue(100, 0, 600, 600)).toBe(0);
  });
});
