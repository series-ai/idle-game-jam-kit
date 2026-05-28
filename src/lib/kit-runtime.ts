/**
 * Kit runtime — the boot-time contract for module feature flags.
 *
 * `src/kit.config.ts` owns the *values* (which modules are on). This file owns
 * the *contract*: the set of module IDs, the dependency graph between them, and
 * the validator that throws when a flag combination violates the graph.
 *
 * The validator fails loud and never cascade-disables. See docs/toggling-modules.md.
 */

/** Every toggleable idle module in the kit. */
export type ModuleId =
  | 'bigNumber'
  | 'currency'
  | 'offlineProgress'
  | 'actionRibbon'
  | 'prestige'
  | 'piggyBank'
  | 'flyby'
  | 'dailyGift'
  | 'managerCards'
  | 'decisionWindow';

/** Flag map: every module ID to an on/off boolean. */
export type KitModuleConfig = Record<ModuleId, boolean>;

/**
 * Dependency graph. `MODULE_DEPENDENCIES[x]` lists the modules that must be
 * enabled for `x` to be enabled. Mirrors the table in docs/toggling-modules.md.
 */
export const MODULE_DEPENDENCIES: Record<ModuleId, readonly ModuleId[]> = {
  bigNumber: [],
  currency: ['bigNumber'],
  offlineProgress: ['currency'],
  actionRibbon: [],
  prestige: ['currency'],
  piggyBank: ['currency', 'bigNumber'],
  flyby: [],
  dailyGift: ['currency'],
  managerCards: ['currency'],
  decisionWindow: [],
};

/** Thrown at boot when an enabled module's required dependency is disabled. */
export class KitConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KitConfigError';
  }
}

interface DependencyViolation {
  module: ModuleId;
  missing: ModuleId;
}

/**
 * Validate a module flag map against the dependency graph.
 *
 * Collects *every* violation (not just the first) so the creator can fix all
 * of them in one pass, then throws a single {@link KitConfigError} naming each
 * enabled module and the disabled dependency it needs. Throws nothing when the
 * config is internally consistent.
 */
export function validateKitConfig(modules: KitModuleConfig): void {
  const violations: DependencyViolation[] = [];

  for (const id of Object.keys(MODULE_DEPENDENCIES) as ModuleId[]) {
    if (!modules[id]) continue; // disabled module imposes no requirements
    for (const dep of MODULE_DEPENDENCIES[id]) {
      if (!modules[dep]) {
        violations.push({ module: id, missing: dep });
      }
    }
  }

  if (violations.length === 0) return;

  const lines = violations.map(
    (v) =>
      `  - Module '${v.module}' is enabled but its required module '${v.missing}' is disabled.\n` +
      `    Fix one of: set modules.${v.missing} = true, or set modules.${v.module} = false.`,
  );

  throw new KitConfigError(
    `Invalid kit.config.ts module flags — ${violations.length} dependency conflict(s):\n` +
      lines.join('\n'),
  );
}
