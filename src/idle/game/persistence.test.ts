import { describe, it, expect } from 'vitest';
import { toSaveData, fromSaveData } from './persistence';
import type { GameState } from './types';

const STATE: GameState = {
  ledger: { soft: 1234, premium: 50, prestige: 7 },
  generators: { g0: { level: 5, automated: true, pending: 3 } },
  lifetimeSoftEarned: 99999,
  prestigeCount: 2,
  piggyBank: 480,
  lastDailyGiftDay: 19500,
  lastSessionEnd: 1700000000000,
  softCap: 10_000_000,
};

describe('toSaveData', () => {
  it('captures the persisted fields (not lastSessionEnd — that is the envelope savedAt)', () => {
    const data = toSaveData(STATE);
    expect(data['ledger']).toEqual(STATE.ledger);
    expect(data['generators']).toEqual(STATE.generators);
    expect(data['lifetimeSoftEarned']).toBe(99999);
    expect(data['prestigeCount']).toBe(2);
    expect(data['piggyBank']).toBe(480);
    expect(data['lastDailyGiftDay']).toBe(19500);
    expect(data['softCap']).toBe(10_000_000);
    expect(data).not.toHaveProperty('lastSessionEnd');
  });
});

describe('fromSaveData', () => {
  it('round-trips through toSaveData and sets lastSessionEnd from savedAt', () => {
    const data = toSaveData(STATE);
    const restored = fromSaveData(data, 1700000005000);
    expect(restored.ledger).toEqual(STATE.ledger);
    expect(restored.generators).toEqual(STATE.generators);
    expect(restored.lifetimeSoftEarned).toBe(99999);
    expect(restored.lastSessionEnd).toBe(1700000005000);
  });

  it('treats a zero savedAt (first launch) as no prior session', () => {
    const restored = fromSaveData({}, 0);
    expect(restored.lastSessionEnd).toBeNull();
  });

  it('ignores missing fields so old/empty saves load on defaults', () => {
    const restored = fromSaveData({ piggyBank: 12 }, 1700000000000);
    expect(restored.piggyBank).toBe(12);
    expect(restored.ledger).toBeUndefined(); // not present → store keeps default
  });
});
