/**
 * Decision window — a D7+ presence-rewarded mechanic (default-OFF in
 * kit.config.ts). Periodically the game offers a choice between two boosts;
 * the reward is *being there to choose*, not optimal play. It is opt-in because
 * it nudges toward active check-ins, which only suits some idle themes.
 *
 * This module ships the timing logic + a minimal UI. Creators enable it via
 * kit.config and wire the chosen boost into their economy.
 */

/** Default cadence between decision windows. */
export const DECISION_INTERVAL_MS = 6 * 3_600_000;

/** Whether a decision window is currently open. */
export function decisionWindowOpen(
  nowMs: number,
  lastResolvedMs: number | null,
  intervalMs: number = DECISION_INTERVAL_MS,
): boolean {
  if (lastResolvedMs === null) return true;
  return nowMs - lastResolvedMs >= intervalMs;
}
