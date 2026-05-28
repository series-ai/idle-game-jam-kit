/**
 * BIGNUMBERS service — arithmetic wrapper over `RundotGameAPI.numbers`.
 *
 * Contract: docs/sdk-wiring.md § BIGNUMBERS. The split is deliberate:
 *  - *Arithmetic* (normalize, geometric-series cost, max-affordable, the `BE:`
 *    persistence codec) lives here, on the SDK's canonical math.
 *  - *Presentation* (the K/M/B/T/Aa cutoffs) lives in `src/idle/big-number/`
 *    because it's a design call. We re-export it as {@link format} so SDK call
 *    sites have one formatting entry point.
 *
 * The SDK types `Decimal` and its return values as `any`. We surface them under
 * a `KitDecimal` alias so callers don't depend on `any` leaking through, while
 * acknowledging the value is an opaque SDK Decimal instance.
 *
 * Fail-loud: malformed input to {@link normalize}/{@link deserialize} (a bad
 * `BE:` string, NaN) throws {@link KitNumberError} — the kit treats a malformed
 * number as corrupt save state, which the storage layer recovers from.
 */
import RundotGameAPI from '@series-inc/rundot-game-sdk/api';
import { formatBigNumber } from '../idle/big-number/format';

/** Opaque SDK Decimal instance. The SDK types this as `any`. */
export type KitDecimal = unknown;

/** Prefix the SDK uses to mark a serialized big-number string in storage. */
export const BE_PREFIX = 'BE:';

/** Typed big-number failure. */
export class KitNumberError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KitNumberError';
  }
}

/**
 * Inflate a stored string or raw number into an SDK Decimal. Throws
 * {@link KitNumberError} on a value the SDK can't normalize (NaN, malformed
 * `BE:` string).
 */
export function normalize(value: string | number): KitDecimal {
  if (typeof value === 'number' && !Number.isFinite(value)) {
    throw new KitNumberError(`cannot normalize non-finite number: ${value}`);
  }
  try {
    return RundotGameAPI.numbers.normalize(value);
  } catch (err) {
    throw new KitNumberError(`normalize failed for "${String(value)}": ${String(err)}`);
  }
}

/**
 * Presentation formatter (re-exported from the idle module). Accepts a JS
 * number — the idle game's magnitudes stay in float64 range. For an SDK Decimal,
 * use {@link formatDecimal}.
 */
export const format = formatBigNumber;

/**
 * Format an SDK Decimal for display via the SDK's incremental formatter
 * (K/M/B/T...). Use this when a value has already been normalized to a Decimal.
 */
export function formatDecimal(value: KitDecimal): string {
  try {
    return RundotGameAPI.numbers.format.incremental(value);
  } catch (err) {
    throw new KitNumberError(`formatDecimal failed: ${String(err)}`);
  }
}

/**
 * Total cost to buy `quantity` upgrades of a generator whose cost follows a
 * geometric series (base × multiplier^level). Wraps
 * `numbers.calculateGeometricSeriesCost`.
 */
export function geometricSeriesCost(
  baseCost: number | string,
  multiplier: number,
  currentLevel: number,
  quantity: number,
): KitDecimal {
  try {
    return RundotGameAPI.numbers.calculateGeometricSeriesCost(
      baseCost,
      multiplier,
      currentLevel,
      quantity,
    );
  } catch (err) {
    throw new KitNumberError(`geometricSeriesCost failed: ${String(err)}`);
  }
}

/**
 * How many upgrades the player can afford right now, as an integer quantity for
 * bulk-buy controls. Wraps `numbers.calculateMaxAffordableDecimal`.
 */
export function maxAffordable(
  playerCash: number | string,
  baseCost: number | string,
  multiplier: number,
  currentLevel: number,
): number {
  try {
    return RundotGameAPI.numbers.calculateMaxAffordableDecimal(
      playerCash,
      baseCost,
      multiplier,
      currentLevel,
    );
  } catch (err) {
    throw new KitNumberError(`maxAffordable failed: ${String(err)}`);
  }
}

/**
 * Serialize a Decimal to the `BE:`-prefixed string the SDK expects in storage.
 * Inverse of {@link deserialize}.
 */
export function serialize(value: KitDecimal): string {
  if (value == null || typeof (value as { toString?: unknown }).toString !== 'function') {
    throw new KitNumberError('cannot serialize a non-Decimal value');
  }
  const body = (value as { toString(): string }).toString();
  return body.startsWith(BE_PREFIX) ? body : `${BE_PREFIX}${body}`;
}

/**
 * Parse a `BE:`-prefixed (or bare) stored string back into a Decimal. Throws
 * {@link KitNumberError} on a malformed string.
 */
export function deserialize(raw: string): KitDecimal {
  if (typeof raw !== 'string' || raw.length === 0) {
    throw new KitNumberError('cannot deserialize an empty string');
  }
  // normalize accepts the BE: form directly; pass it through so the SDK owns
  // the parse and rejects malformed bodies.
  return normalize(raw);
}
