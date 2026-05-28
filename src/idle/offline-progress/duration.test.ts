import { describe, it, expect } from 'vitest';
import { formatDuration } from './duration';

describe('formatDuration', () => {
  it('formats seconds-only durations', () => {
    expect(formatDuration(45)).toBe('45s');
  });

  it('formats minutes and seconds', () => {
    expect(formatDuration(125)).toBe('2m 5s');
  });

  it('formats hours and minutes (dropping seconds)', () => {
    expect(formatDuration(3600 + 23 * 60 + 12)).toBe('1h 23m');
  });

  it('clamps negatives to 0s', () => {
    expect(formatDuration(-10)).toBe('0s');
  });

  it('rounds down to whole seconds', () => {
    expect(formatDuration(90.9)).toBe('1m 30s');
  });
});
