/**
 * Big-number presentation formatter.
 *
 * Idle players read *velocity*, not digits — so currency renders as
 * K / M / B / T / Aa / Ab / Ac ... (see docs/idle-design.md rule 9). This is the
 * kit-owned presentation layer; arithmetic at extreme scale can delegate to the
 * SDK (src/services/bignumbers.ts wraps RundotGameAPI.numbers).
 *
 * v1 uses JS `number` (float64). That covers idle-game magnitudes through ~1e308,
 * which is far beyond a jam game's reach (first prestige in 5–10 min keeps values
 * in the K–Aa range). Creators who need true unbounded scaling wire the SDK's
 * Decimal via the service wrapper.
 */

/** Single-letter tiers for 1e3 .. 1e12. Index 0 is the no-suffix (<1000) band. */
const SINGLE_TIERS = ['', 'K', 'M', 'B', 'T'] as const;

/**
 * Build the suffix for a tier index. Index 0..4 → '', K, M, B, T.
 * Index ≥ 5 → double letters Aa, Ab, ... Az, Ba, ... Zz.
 */
function suffixForTier(tierIndex: number): string {
  if (tierIndex < SINGLE_TIERS.length) {
    return SINGLE_TIERS[tierIndex]!;
  }
  const pos = tierIndex - SINGLE_TIERS.length; // 0-based into the double-letter space
  const first = String.fromCharCode(65 + Math.floor(pos / 26)); // 'A'..
  const second = String.fromCharCode(97 + (pos % 26)); // 'a'..
  return `${first}${second}`;
}

/** Decimal places for a mantissa in [1, 1000): <10 → 2, <100 → 1, else 0. */
function decimalsForMantissa(mantissa: number): number {
  if (mantissa < 10) return 2;
  if (mantissa < 100) return 1;
  return 0;
}

/**
 * Format a number for idle-game display.
 *
 * @example formatBigNumber(1_500_000) // "1.50M"
 * @example formatBigNumber(14_200_000) // "14.2M"
 */
export function formatBigNumber(value: number): string {
  if (Number.isNaN(value)) return '0';
  if (value === Infinity) return '∞';
  if (value === -Infinity) return '-∞';

  if (value < 0) return `-${formatBigNumber(-value)}`;

  if (value < 1000) {
    return String(Math.round(value));
  }

  // Tier such that mantissa = value / 1000^tier lands in [1, 1000).
  let tierIndex = Math.floor(Math.log10(value) / 3);
  let mantissa = value / 1000 ** tierIndex;
  let decimals = decimalsForMantissa(mantissa);

  // Rounding can push the mantissa to 1000 (e.g. 999_999 → "1000K"). Roll up a tier.
  if (Number(mantissa.toFixed(decimals)) >= 1000) {
    tierIndex += 1;
    mantissa = value / 1000 ** tierIndex;
    decimals = decimalsForMantissa(mantissa);
  }

  return `${mantissa.toFixed(decimals)}${suffixForTier(tierIndex)}`;
}
