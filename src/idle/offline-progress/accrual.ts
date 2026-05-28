/**
 * Offline accrual math (docs/idle-design.md rule 6).
 *
 * On resume, automated generators "kept running" while the player was away — up
 * to a cap (default 4h unboosted, 24h after a rewarded-ad boost). Only automated
 * generators accrue offline; the caller passes their per-second rates.
 *
 * Pure and clock-injected: the caller supplies server-anchored `now` and
 * `lastSessionEnd` (never Date.now — see src/services/time.ts) so client-clock
 * tampering can't mint offline gains.
 */

/** Default offline accumulation cap: 4 hours, unboosted. */
export const DEFAULT_OFFLINE_CAP_SECONDS = 4 * 3600;

/** Below this, a return is a background blip — skip the welcome-back modal. */
export const MINIMUM_OFFLINE_SECONDS = 60;

export interface OfflineProgressParams {
  /** Server-time ms of the last session end, or null on first launch. */
  lastSessionEnd: number | null;
  /** Server-time ms now. */
  now: number;
  /** Offline cap in seconds (4h unboosted, 24h boosted). */
  capSeconds: number;
  /** Per-second soft-currency production of each *automated* generator. */
  ratesPerSecond: number[];
  /** Override the brief-blip threshold (default 60s). */
  minimumSeconds?: number;
}

export interface OfflineProgressResult {
  /** Show the WelcomeBackModal? True only when elapsed ≥ minimum and gain > 0. */
  shouldShowModal: boolean;
  /** Raw seconds elapsed since last session (0 on first launch / clock skew). */
  elapsedSeconds: number;
  /** Elapsed seconds after applying the cap. */
  cappedSeconds: number;
  /** Whether the cap clipped the window (drives the "capped" sub-copy). */
  wasCapped: boolean;
  /** Total soft currency accrued offline. */
  softGain: number;
}

const EMPTY: OfflineProgressResult = {
  shouldShowModal: false,
  elapsedSeconds: 0,
  cappedSeconds: 0,
  wasCapped: false,
  softGain: 0,
};

export function calculateOfflineProgress(
  params: OfflineProgressParams,
): OfflineProgressResult {
  const { lastSessionEnd, now, capSeconds, ratesPerSecond } = params;
  const minimumSeconds = params.minimumSeconds ?? MINIMUM_OFFLINE_SECONDS;

  if (lastSessionEnd === null) return EMPTY;

  const elapsedSeconds = (now - lastSessionEnd) / 1000;
  if (elapsedSeconds < minimumSeconds) return EMPTY;

  const cappedSeconds = Math.min(elapsedSeconds, capSeconds);
  const wasCapped = elapsedSeconds > capSeconds;
  const ratePerSecond = ratesPerSecond.reduce((sum, r) => sum + r, 0);
  const softGain = ratePerSecond * cappedSeconds;

  return {
    shouldShowModal: softGain > 0,
    elapsedSeconds,
    cappedSeconds,
    wasCapped,
    softGain,
  };
}
