import { describe, it, expect } from 'vitest';
import {
  dayIndexUtc,
  canClaimDailyGift,
  rewardForDay,
  type DailyReward,
} from './calendar';

const DAY_MS = 86_400_000;

describe('dayIndexUtc', () => {
  it('is the count of whole UTC days since the epoch', () => {
    expect(dayIndexUtc(0)).toBe(0);
    expect(dayIndexUtc(DAY_MS)).toBe(1);
    expect(dayIndexUtc(DAY_MS * 19_500 + 12_000_000)).toBe(19_500);
  });
});

describe('canClaimDailyGift', () => {
  it('is true when today differs from the last claimed day', () => {
    expect(canClaimDailyGift(100, 101)).toBe(true);
    expect(canClaimDailyGift(null, 101)).toBe(true); // never claimed
  });

  it('is false when already claimed today (no streak — just one per day)', () => {
    expect(canClaimDailyGift(101, 101)).toBe(false);
  });

  it('is true again the next day, regardless of missed days (streak-free)', () => {
    // missed days 102..200 entirely; day 201 still claimable
    expect(canClaimDailyGift(101, 201)).toBe(true);
  });
});

describe('rewardForDay', () => {
  const rewards: DailyReward[] = [
    { currency: 'soft', amount: 1000 },
    { currency: 'soft', amount: 1000 },
    { currency: 'premium', amount: 25 },
    { currency: 'soft', amount: 1000 },
    { currency: 'soft', amount: 1000 },
    { currency: 'premium', amount: 50 },
    { currency: 'soft', amount: 1000 },
  ];

  it('rotates through the 7-day calendar by day index modulo 7', () => {
    expect(rewardForDay(0, rewards)).toEqual({ currency: 'soft', amount: 1000 });
    expect(rewardForDay(2, rewards)).toEqual({ currency: 'premium', amount: 25 });
    expect(rewardForDay(7, rewards)).toEqual(rewards[0]); // wraps
    expect(rewardForDay(9, rewards)).toEqual(rewards[2]);
  });

  it('handles large day indices', () => {
    expect(rewardForDay(19_505, rewards)).toEqual(rewards[19_505 % 7]);
  });
});
