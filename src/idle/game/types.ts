/**
 * Core game-state types shared across idle modules.
 *
 * Generators are the non-toggleable substrate of the genre — there's no "off"
 * switch for them — so they live in the core game layer, not in the toggleable
 * module list. A `GeneratorDef` is static (authored by the kit or demo content);
 * `GeneratorState` is the dynamic per-player slice the store mutates.
 */
import type { CurrencyLedger } from '../currency/ledger';

/** Static definition of a generator (authored content). */
export interface GeneratorDef {
  id: string;
  name: string;
  /** Display glyph/emoji for the generator card (cosmetic; fallback for `art`). */
  icon?: string;
  /** Image URL for the business building art on the map (falls back to `icon`). */
  art?: string;
  /** Placement on the game-scene map: normalized 0..1 coordinates (cosmetic). */
  scene?: { x: number; y: number };
  /** Soft-currency cost of the first level. */
  baseCost: number;
  /** Geometric cost growth per level (1.07–1.15 per idle-design rule 3). */
  costMultiplier: number;
  /** Units/sec produced at level 1. */
  baseRate: number;
  /** Seconds per production cycle (manual collect cap = one cycle's output). */
  baseDurationSeconds: number;
  /** Soft-currency cost to hire this generator's manager (grants automation). */
  managerHireCost: number;
  /** Manager display name (cosmetic). Defaults to "<name> Manager". */
  managerName?: string;
  /** Cosmetic star rating 1–5 (docs/idle-design.md rule 12 — never a stat boost). */
  managerStars?: number;
}

/** Dynamic per-player generator state. */
export interface GeneratorState {
  level: number;
  /** Manager hired → auto-collects and accrues offline. */
  automated: boolean;
  /** Uncollected output (manual generators only; capped at one cycle). */
  pending: number;
}

/** The whole persisted game state. */
export interface GameState {
  ledger: CurrencyLedger;
  generators: Record<string, GeneratorState>;
  /** Sum of all soft currency ever earned — drives the prestige formula. */
  lifetimeSoftEarned: number;
  prestigeCount: number;
  /** Accumulated premium currency in the Piggy Bank (separate from the ledger). */
  piggyBank: number;
  /** Day index (days since epoch) of the last daily-gift claim, or null. */
  lastDailyGiftDay: number | null;
  /** Server-time ms of the last session end, or null on first launch. */
  lastSessionEnd: number | null;
  /** Soft-currency storage cap (Vault). Production halts at the cap. */
  softCap: number;
}
