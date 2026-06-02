/**
 * kit.config.ts — the single source of truth for which idle modules are on.
 *
 * Every module reads its flag here at boot and self-disables when false. The
 * dependency graph and the boot-time validator live in src/lib/kit-runtime.ts;
 * importing this file runs the validator so an invalid flag combination throws
 * immediately (fail loud, never cascade-disable).
 *
 * See docs/toggling-modules.md for the full pattern and dependency graph.
 */
import {
  validateKitConfig,
  type KitModuleConfig,
  type ModuleId,
} from './lib/kit-runtime';

export interface KitConfig {
  readonly modules: KitModuleConfig;
}

export const kitConfig = {
  modules: {
    // Wired by the skeleton, so they ship on: currency (and its bigNumber
    // dependency) plus the offline-progress welcome-back modal.
    bigNumber: true,
    currency: true, // load-bearing — most other modules depend on this
    offlineProgress: true,
    // Optional parts, off by default. To use one, flip it to true and mount its
    // component (see docs/primitives-guide.md). The code stays in src/idle/*
    // either way; the flag only gates rendering.
    actionRibbon: false,
    prestige: false,
    piggyBank: false,
    flyby: false,
    dailyGift: false,
    managerCards: false,
    decisionWindow: false,
  },
} as const satisfies KitConfig;

// Boot-time validation. Throws KitConfigError on flag conflicts.
validateKitConfig(kitConfig.modules);

/** Narrow helper: is a given module enabled in the current config? */
export function isModuleEnabled(id: ModuleId): boolean {
  return kitConfig.modules[id];
}
