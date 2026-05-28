import { describe, it, expect } from 'vitest';
import { calculateOfflineProgress, DEFAULT_OFFLINE_CAP_SECONDS } from './accrual';

const HOUR = 3600;

describe('calculateOfflineProgress', () => {
  it('shows nothing on first launch (no last session)', () => {
    const r = calculateOfflineProgress({
      lastSessionEnd: null,
      now: 1_000_000,
      capSeconds: 4 * HOUR,
      ratesPerSecond: [10],
    });
    expect(r.shouldShowModal).toBe(false);
    expect(r.softGain).toBe(0);
  });

  it('skips brief background blips under the 60s minimum', () => {
    const now = 1_000_000;
    const r = calculateOfflineProgress({
      lastSessionEnd: now - 30_000, // 30s
      now,
      capSeconds: 4 * HOUR,
      ratesPerSecond: [10],
    });
    expect(r.shouldShowModal).toBe(false);
    expect(r.softGain).toBe(0);
  });

  it('accrues automated production over the elapsed window', () => {
    const now = 10 * HOUR * 1000;
    const r = calculateOfflineProgress({
      lastSessionEnd: now - HOUR * 1000, // 1h ago
      now,
      capSeconds: 4 * HOUR,
      ratesPerSecond: [10, 5], // 15 units/sec combined
    });
    expect(r.wasCapped).toBe(false);
    expect(r.cappedSeconds).toBe(HOUR);
    expect(r.softGain).toBe(15 * HOUR);
    expect(r.shouldShowModal).toBe(true);
  });

  it('caps the elapsed window at capSeconds', () => {
    const now = 100 * HOUR * 1000;
    const r = calculateOfflineProgress({
      lastSessionEnd: now - 10 * HOUR * 1000, // 10h ago
      now,
      capSeconds: 4 * HOUR,
      ratesPerSecond: [10],
    });
    expect(r.wasCapped).toBe(true);
    expect(r.cappedSeconds).toBe(4 * HOUR);
    expect(r.softGain).toBe(10 * 4 * HOUR);
  });

  it('does not show the modal when no generators are automated (zero gain)', () => {
    const now = 10 * HOUR * 1000;
    const r = calculateOfflineProgress({
      lastSessionEnd: now - HOUR * 1000,
      now,
      capSeconds: 4 * HOUR,
      ratesPerSecond: [], // nothing automated
    });
    expect(r.softGain).toBe(0);
    expect(r.shouldShowModal).toBe(false);
  });

  it('treats backwards clock skew as no elapsed time', () => {
    const now = 1_000_000;
    const r = calculateOfflineProgress({
      lastSessionEnd: now + 5000, // last session "after" now
      now,
      capSeconds: 4 * HOUR,
      ratesPerSecond: [10],
    });
    expect(r.shouldShowModal).toBe(false);
    expect(r.softGain).toBe(0);
  });

  it('exposes a sane default cap (4 hours)', () => {
    expect(DEFAULT_OFFLINE_CAP_SECONDS).toBe(4 * HOUR);
  });
});
