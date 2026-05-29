/**
 * The game store — the Zustand integration spine for the idle core.
 *
 * Holds the full game state and the actions that mutate it. The arithmetic is
 * delegated to the already-tested pure modules (ledger, curves, prestige); this
 * layer is the wiring. Production accrual applies the prestige multiplier, so
 * automated generators credit soft currency directly (which is what makes
 * offline accrual possible) while manual generators fill `pending` up to one
 * cycle's worth until the player collects.
 *
 * `createGameStore` is a factory so tests get isolated instances; the app builds
 * one singleton from it (see src/idle/game/index.ts).
 */
import { createStore, type StoreApi } from 'zustand/vanilla';
import {
  addCurrency,
  createLedger,
  spendCurrency,
  type CurrencyLedger,
} from '../currency/ledger';
import {
  productionPerSecond,
  totalCostForLevels,
} from '../economy/curves';
import {
  canPrestige,
  prestigeCurrencyEarned,
  prestigeMultiplier,
  DEFAULT_PRESTIGE_DIVISOR,
  DEFAULT_MULTIPLIER_PER_POINT,
} from '../prestige/formulas';
import { DEFAULT_OFFLINE_CAP_SECONDS } from '../offline-progress/accrual';
import { DEFAULT_PIGGY_CAPACITY } from '../piggy-bank/piggy';
import {
  canClaimDailyGift,
  dayIndexUtc,
  rewardForDay,
  type DailyReward,
} from '../daily-gift/calendar';
import type { GameState, GeneratorDef, GeneratorState } from './types';

/** Premium currency deposited into the Piggy Bank per successful buy action. */
export const PIGGY_DEPOSIT_PER_BUY = 2;
/** Soft currency a fresh run starts with (also the first generator's cost). */
export const STARTING_SOFT = 50;

export interface GameActions {
  buyGenerator(id: string, quantity: number): { success: boolean; levelsBought: number };
  hireManager(id: string): boolean;
  collectGenerator(id: string): number;
  tick(deltaSeconds: number): void;
  prestige(): { earned: number } | null;
  /** Spend premium on a shop good. Returns false (unchanged) if unaffordable. */
  spendPremium(amount: number): boolean;
  /**
   * Grant `seconds` of automated production as soft currency (a purchased time
   * skip). Mirrors offline accrual: only automated generators count. Returns the
   * amount credited (after the soft cap).
   */
  timeSkip(seconds: number): number;
  breakPiggyBank(): number;
  claimDailyGift(nowMs: number, rewards: readonly DailyReward[]): DailyReward | null;
  applyOfflineGain(amount: number): void;
  grantCurrency(id: 'soft' | 'premium' | 'prestige', amount: number): void;
  setLastSessionEnd(ms: number): void;
  /** Live-tune a generator's definition (debug console / creator tooling). */
  updateGeneratorDef(id: string, patch: Partial<GeneratorDef>): void;
  /** Live-tune global balance knobs. */
  updateTuning(patch: Partial<GameTuning>): void;
}

/** Global balance knobs, creator-tunable at runtime. Config, not saved. */
export interface GameTuning {
  /** Offline accumulation cap, seconds. */
  offlineCapSeconds: number;
  /** Divisor inside the prestige sqrt formula (lower → faster prestige). */
  prestigeDivisor: number;
  /** Production multiplier added per point of prestige currency. */
  prestigeMultiplierPerPoint: number;
  /** Piggy Bank premium-currency capacity. */
  piggyCapacity: number;
}

/** Config exposed on the store for components/tooling to read. Not persisted. */
export interface GameStatics {
  /** Generator definitions — live-editable via updateGeneratorDef. */
  readonly defs: readonly GeneratorDef[];
  /** Global balance knobs — live-editable via updateTuning. */
  readonly tuning: GameTuning;
}

export type GameStore = GameState & GameActions & GameStatics;
export type GameStoreApi = StoreApi<GameStore>;

export function defaultTuning(): GameTuning {
  return {
    offlineCapSeconds: DEFAULT_OFFLINE_CAP_SECONDS,
    prestigeDivisor: DEFAULT_PRESTIGE_DIVISOR,
    prestigeMultiplierPerPoint: DEFAULT_MULTIPLIER_PER_POINT,
    piggyCapacity: DEFAULT_PIGGY_CAPACITY,
  };
}

function initialGenerators(defs: GeneratorDef[]): Record<string, GeneratorState> {
  const out: Record<string, GeneratorState> = {};
  for (const def of defs) {
    out[def.id] = { level: 0, automated: false, pending: 0 };
  }
  return out;
}

function defaultState(defs: GeneratorDef[]): GameState {
  return {
    ledger: createLedger({ soft: STARTING_SOFT }),
    generators: initialGenerators(defs),
    lifetimeSoftEarned: 0,
    prestigeCount: 0,
    piggyBank: 0,
    lastDailyGiftDay: null,
    lastSessionEnd: null,
    softCap: Number.MAX_SAFE_INTEGER,
  };
}

export function createGameStore(
  defs: GeneratorDef[],
  initial: Partial<GameState> = {},
): GameStoreApi {
  return createStore<GameStore>()((set, get) => {
    /** Credit soft currency (capped) and track lifetime earnings by the real delta. */
    function creditSoft(ledger: CurrencyLedger, amount: number): { ledger: CurrencyLedger; credited: number } {
      const { softCap } = get();
      const before = ledger.soft;
      const next = addCurrency(ledger, 'soft', amount, softCap);
      return { ledger: next, credited: next.soft - before };
    }

    /** Current def for an id, read from live state (so tuning takes effect). */
    function findDef(id: string): GeneratorDef | undefined {
      return get().defs.find((d) => d.id === id);
    }

    return {
      ...defaultState(defs),
      ...initial,
      defs,
      tuning: defaultTuning(),

      buyGenerator(id, quantity) {
        const def = findDef(id);
        const state = get();
        const gen = state.generators[id];
        if (!def || !gen || quantity <= 0) return { success: false, levelsBought: 0 };

        const cost = totalCostForLevels(def.baseCost, def.costMultiplier, gen.level, quantity);
        const spend = spendCurrency(state.ledger, 'soft', cost);
        if (!spend.success) return { success: false, levelsBought: 0 };

        set({
          ledger: spend.ledger, // premium lives in piggyBank until broken, not in the ledger
          piggyBank: state.piggyBank + PIGGY_DEPOSIT_PER_BUY,
          generators: {
            ...state.generators,
            [id]: { ...gen, level: gen.level + quantity },
          },
        });
        return { success: true, levelsBought: quantity };
      },

      hireManager(id) {
        const def = findDef(id);
        const state = get();
        const gen = state.generators[id];
        if (!def || !gen || gen.automated) return false;

        const spend = spendCurrency(state.ledger, 'soft', def.managerHireCost);
        if (!spend.success) return false;

        set({
          ledger: spend.ledger,
          generators: { ...state.generators, [id]: { ...gen, automated: true } },
        });
        return true;
      },

      collectGenerator(id) {
        const state = get();
        const gen = state.generators[id];
        if (!gen || gen.pending <= 0) return 0;

        const { ledger, credited } = creditSoft(state.ledger, gen.pending);
        set({
          ledger,
          lifetimeSoftEarned: state.lifetimeSoftEarned + credited,
          generators: { ...state.generators, [id]: { ...gen, pending: 0 } },
        });
        return credited;
      },

      tick(deltaSeconds) {
        if (deltaSeconds <= 0) return;
        const state = get();
        const multiplier = prestigeMultiplier(state.ledger.prestige, state.tuning.prestigeMultiplierPerPoint);

        let ledger = state.ledger;
        let lifetime = state.lifetimeSoftEarned;
        const generators = { ...state.generators };

        for (const def of state.defs) {
          const gen = generators[def.id];
          if (!gen || gen.level <= 0) continue;
          const rate = productionPerSecond(def.baseRate, gen.level) * multiplier;

          if (gen.automated) {
            const before = ledger.soft;
            ledger = addCurrency(ledger, 'soft', rate * deltaSeconds, state.softCap);
            lifetime += ledger.soft - before;
          } else {
            const cycleCap = rate * def.baseDurationSeconds; // one cycle at the effective rate
            generators[def.id] = {
              ...gen,
              pending: Math.min(gen.pending + rate * deltaSeconds, cycleCap),
            };
          }
        }

        set({ ledger, lifetimeSoftEarned: lifetime, generators });
      },

      prestige() {
        const state = get();
        const divisor = state.tuning.prestigeDivisor;
        if (!canPrestige(state.lifetimeSoftEarned, 1, divisor)) return null;

        const earned = prestigeCurrencyEarned(state.lifetimeSoftEarned, divisor);
        set({
          ledger: {
            soft: STARTING_SOFT,
            premium: state.ledger.premium, // preserved
            prestige: state.ledger.prestige + earned,
          },
          generators: initialGenerators([...state.defs]),
          lifetimeSoftEarned: 0,
          prestigeCount: state.prestigeCount + 1,
          // piggyBank, lastDailyGiftDay, lastSessionEnd preserved
        });
        return { earned };
      },

      spendPremium(amount) {
        if (amount <= 0) return false;
        const spend = spendCurrency(get().ledger, 'premium', amount);
        if (!spend.success) return false;
        set({ ledger: spend.ledger });
        return true;
      },

      timeSkip(seconds) {
        if (seconds <= 0) return 0;
        const state = get();
        const multiplier = prestigeMultiplier(
          state.ledger.prestige,
          state.tuning.prestigeMultiplierPerPoint,
        );

        let ratePerSecond = 0;
        for (const def of state.defs) {
          const gen = state.generators[def.id];
          if (!gen || gen.level <= 0 || !gen.automated) continue;
          ratePerSecond += productionPerSecond(def.baseRate, gen.level) * multiplier;
        }

        const gain = ratePerSecond * seconds;
        if (gain <= 0) return 0;
        const { ledger, credited } = creditSoft(state.ledger, gain);
        set({ ledger, lifetimeSoftEarned: state.lifetimeSoftEarned + credited });
        return credited;
      },

      breakPiggyBank() {
        const state = get();
        const claimed = state.piggyBank;
        if (claimed <= 0) return 0;
        set({
          ledger: addCurrency(state.ledger, 'premium', claimed),
          piggyBank: 0,
        });
        return claimed;
      },

      claimDailyGift(nowMs, rewards) {
        const state = get();
        const today = dayIndexUtc(nowMs);
        if (!canClaimDailyGift(state.lastDailyGiftDay, today)) return null;

        const reward = rewardForDay(today, rewards);
        if (reward.currency === 'soft') {
          const { ledger, credited } = creditSoft(state.ledger, reward.amount);
          set({
            ledger,
            lifetimeSoftEarned: state.lifetimeSoftEarned + credited,
            lastDailyGiftDay: today,
          });
        } else {
          set({
            ledger: addCurrency(state.ledger, reward.currency, reward.amount),
            lastDailyGiftDay: today,
          });
        }
        return reward;
      },

      applyOfflineGain(amount) {
        if (amount <= 0) return;
        const state = get();
        const { ledger, credited } = creditSoft(state.ledger, amount);
        set({ ledger, lifetimeSoftEarned: state.lifetimeSoftEarned + credited });
      },

      grantCurrency(id, amount) {
        if (amount <= 0) return;
        const state = get();
        if (id === 'soft') {
          const { ledger, credited } = creditSoft(state.ledger, amount);
          set({ ledger, lifetimeSoftEarned: state.lifetimeSoftEarned + credited });
        } else {
          set({ ledger: addCurrency(state.ledger, id, amount) });
        }
      },

      setLastSessionEnd(ms) {
        set({ lastSessionEnd: ms });
      },

      updateGeneratorDef(id, patch) {
        const defs = get().defs;
        if (!defs.some((d) => d.id === id)) return;
        set({ defs: defs.map((d) => (d.id === id ? { ...d, ...patch } : d)) });
      },

      updateTuning(patch) {
        set({ tuning: { ...get().tuning, ...patch } });
      },
    };
  });
}
