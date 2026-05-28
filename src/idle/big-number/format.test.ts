import { describe, it, expect } from 'vitest';
import { formatBigNumber } from './format';

describe('formatBigNumber', () => {
  it('shows small integers without a suffix', () => {
    expect(formatBigNumber(0)).toBe('0');
    expect(formatBigNumber(1)).toBe('1');
    expect(formatBigNumber(42)).toBe('42');
    expect(formatBigNumber(999)).toBe('999');
  });

  it('rounds sub-1000 values to integers', () => {
    expect(formatBigNumber(42.7)).toBe('43');
    expect(formatBigNumber(999.4)).toBe('999');
  });

  it('uses K/M/B/T suffixes at the right thresholds', () => {
    expect(formatBigNumber(1_000)).toBe('1.00K');
    expect(formatBigNumber(1_000_000)).toBe('1.00M');
    expect(formatBigNumber(1_000_000_000)).toBe('1.00B');
    expect(formatBigNumber(1_000_000_000_000)).toBe('1.00T');
  });

  it('applies the mantissa precision ladder (2 / 1 / 0 decimals)', () => {
    expect(formatBigNumber(1_230)).toBe('1.23K'); // < 10 → 2 decimals
    expect(formatBigNumber(12_300)).toBe('12.3K'); // 10–100 → 1 decimal
    expect(formatBigNumber(123_000)).toBe('123K'); // ≥ 100 → 0 decimals
  });

  it('rolls into the next tier at exactly 1000x', () => {
    expect(formatBigNumber(999_999)).toBe('1.00M'); // rounds up across the boundary
    expect(formatBigNumber(1_500_000)).toBe('1.50M');
    expect(formatBigNumber(14_200_000)).toBe('14.2M');
  });

  it('uses double-letter suffixes above T (Aa, Ab, Ac...)', () => {
    expect(formatBigNumber(1e15)).toBe('1.00Aa');
    expect(formatBigNumber(1e18)).toBe('1.00Ab');
    expect(formatBigNumber(1e21)).toBe('1.00Ac');
    expect(formatBigNumber(2.5e16)).toBe('25.0Aa');
  });

  it('keeps using letters across the whole finite float64 range', () => {
    // Double letters Aa..Zz cover ~1e2040 — well past float64's ~1e308 ceiling,
    // so scientific notation never appears in normal play.
    expect(formatBigNumber(1e90)).toBe('1.00Az');
    expect(formatBigNumber(1e300)).toMatch(/^1\.00[A-Z][a-z]$/);
  });

  it('handles negative values symmetrically', () => {
    expect(formatBigNumber(-1500)).toBe('-1.50K');
    expect(formatBigNumber(-42)).toBe('-42');
  });

  it('treats non-finite input defensively', () => {
    expect(formatBigNumber(NaN)).toBe('0');
    expect(formatBigNumber(Infinity)).toBe('∞');
    expect(formatBigNumber(-Infinity)).toBe('-∞');
  });
});
