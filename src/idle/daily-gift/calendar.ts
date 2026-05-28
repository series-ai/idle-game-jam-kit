/**
 * Daily gift — streak-FREE (docs/idle-design.md rule 8).
 *
 * A 7-day rotating calendar. "Today" is a UTC day index; the reward is keyed by
 * day index modulo 7. Missing days never resets anything — the calendar just
 * rotates forward. There is deliberately no streak counter.
 *
 * Day determination must use server time (src/services/time.ts), not the client
 * clock, so the calendar can't be gamed by changing the device date.
 */
import type { CurrencyId } from '../currency/ledger';

const DAY_MS = 86_400_000;

export interface DailyReward {
  currency: CurrencyId;
  amount: number;
}

/** Whole UTC days since the Unix epoch. */
export function dayIndexUtc(nowMs: number): number {
  return Math.floor(nowMs / DAY_MS);
}

/**
 * Whether today's gift is claimable. True when today differs from the last
 * claimed day (or nothing has ever been claimed). No streak logic — one claim
 * per day, missed days irrelevant.
 */
export function canClaimDailyGift(lastClaimedDay: number | null, todayDay: number): boolean {
  return lastClaimedDay !== todayDay;
}

/** The reward for a given day index, rotating through the 7-entry calendar. */
export function rewardForDay(dayIndex: number, rewards: readonly DailyReward[]): DailyReward {
  const len = rewards.length;
  const idx = ((dayIndex % len) + len) % len; // safe for negative indices
  return rewards[idx]!;
}
