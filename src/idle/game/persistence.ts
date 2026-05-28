/**
 * Persistence bridge between the game store and the storage service's opaque
 * save envelope (src/services/storage.ts KitSaveState.data).
 *
 * The storage layer owns the envelope (version, savedAt); the idle layer owns
 * the payload shape. `lastSessionEnd` is NOT stored in the payload — it IS the
 * envelope's `savedAt`, so offline accrual anchors to the moment of the last
 * write (server time), not a value the client could tamper with.
 */
import type { GameState } from './types';

/** Game-state fields persisted into the save envelope's `data` payload. */
type PersistedKey =
  | 'ledger'
  | 'generators'
  | 'lifetimeSoftEarned'
  | 'prestigeCount'
  | 'piggyBank'
  | 'lastDailyGiftDay'
  | 'softCap';

const PERSISTED_KEYS: readonly PersistedKey[] = [
  'ledger',
  'generators',
  'lifetimeSoftEarned',
  'prestigeCount',
  'piggyBank',
  'lastDailyGiftDay',
  'softCap',
];

/** Serialize the persisted slice of game state into a plain payload object. */
export function toSaveData(state: GameState): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const key of PERSISTED_KEYS) {
    data[key] = state[key];
  }
  return data;
}

/**
 * Rehydrate a partial game state from a save payload and the envelope's
 * `savedAt`. Missing keys are omitted so the store keeps its defaults (forward
 * compatible with older/empty saves). `lastSessionEnd` is derived from
 * `savedAt`; a zero savedAt means first launch (no prior session).
 */
export function fromSaveData(
  data: Record<string, unknown>,
  savedAt: number,
): Partial<GameState> {
  const restored: Partial<GameState> = {};
  for (const key of PERSISTED_KEYS) {
    if (key in data && data[key] !== undefined) {
      // The storage layer has already validated JSON; trust the typed payload.
      (restored as Record<string, unknown>)[key] = data[key];
    }
  }
  restored.lastSessionEnd = savedAt > 0 ? savedAt : null;
  return restored;
}
