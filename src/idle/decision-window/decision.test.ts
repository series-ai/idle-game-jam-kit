import { describe, it, expect } from 'vitest';
import {
  decisionWindowOpen,
  DECISION_INTERVAL_MS,
} from './decision';

const HOUR = 3_600_000;

describe('decisionWindowOpen', () => {
  it('is open on first run (never resolved)', () => {
    expect(decisionWindowOpen(10 * HOUR, null, DECISION_INTERVAL_MS)).toBe(true);
  });

  it('is closed until the interval elapses since the last resolution', () => {
    const now = 100 * HOUR;
    expect(decisionWindowOpen(now, now - 1 * HOUR, 6 * HOUR)).toBe(false);
    expect(decisionWindowOpen(now, now - 6 * HOUR, 6 * HOUR)).toBe(true);
    expect(decisionWindowOpen(now, now - 7 * HOUR, 6 * HOUR)).toBe(true);
  });

  it('defaults to a 6-hour cadence', () => {
    expect(DECISION_INTERVAL_MS).toBe(6 * HOUR);
  });
});
