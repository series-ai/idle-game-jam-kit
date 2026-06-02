# Toggling Modules

The optional idle modules ship off by default. Turn one on to use it, or off to drop one you don't want.

`src/kit.config.ts` is the **declared source of truth** for which modules your game runs. It holds the flags, a dependency graph, and a boot-time validator that fails loud on an impossible combination.

```typescript
// src/kit.config.ts
export const kitConfig = {
  modules: {
    // Wired by the skeleton — on by default.
    bigNumber: true,
    currency: true,           // most other modules depend on this
    offlineProgress: true,
    // Optional parts — off by default. Flip one to true and mount its
    // component to use it.
    actionRibbon: false,
    prestige: false,
    piggyBank: false,
    flyby: false,
    dailyGift: false,
    managerCards: false,
    decisionWindow: false,
  },
} as const;
```

The validator runs at boot: `src/main.tsx` imports `kit.config`, so an impossible combination throws a `KitConfigError` before any UI mounts — not only in the test suite.

Every toggleable module reads its own flag through `isModuleEnabled(id)` and renders nothing when it's off. The same reader is exported for your own UI:

```typescript
import { isModuleEnabled } from './kit.config';

if (isModuleEnabled('piggyBank')) { /* render your widget */ }
```

---

## Use an optional part

The optional modules ship off, so `isModuleEnabled('prestige')` returns `false` and the component renders nothing even if you mount it. To use one: set its flag to `true` in `src/kit.config.ts` and mount its component (the [`primitives-guide.md`](primitives-guide.md) catalog lists them). The dependency validator will tell you if it needs another module turned on too.

---

## How to turn a module off

Each toggleable module reads its own flag and self-disables, so flipping a flag is enough to hide it. There are two ways to turn one off, depending on whether you might want it back.

### Delete it (reliable, shrinks your bundle)

1. Delete `src/idle/piggy-bank/`.
2. Remove `piggyBank` from `src/kit.config.ts` (and `MODULE_DEPENDENCIES` in `src/lib/kit-runtime.ts`).
3. Remove any imports of `src/idle/piggy-bank/*` from your own code (if you wired the module into your game).
4. Run `npm run typecheck` to catch dangling references.

Best for: "I will never use this and want it gone."

### Flip the flag (keep the code, hide the feature)

Set the flag to `false`:

```typescript
// src/kit.config.ts
piggyBank: false,
```

The module's UI stops rendering right away. You don't need to wrap it or edit anything else, because the kit's modules check their own flag. Flip it back to restore it. The module file stays in the bundle. The flag check lives inside the component, so it keeps working wherever you mount that component.

The toggleable modules are `piggyBank`, `dailyGift`, `managerCards`, `flyby`, `actionRibbon`, `prestige`, and `offlineProgress` (disabling the last also skips offline accrual and its `offline_cap_overflow` analytics). `currency` and `bigNumber` are the core loop and have no off switch. `decisionWindow` is logic-only: the kit ships a `decisionWindowOpen()` helper (`src/idle/decision-window/decision.ts`) but no UI, so its flag gates a feature you build yourself. For your *own* components, gate them the way the kit does: `{isModuleEnabled('piggyBank') && <MyWidget />}`.

Best for: "I want this off for now but might turn it back on."

---

## Dependency graph

A module can't run without the modules it depends on. The validator throws if a flag combination violates this.

| Module | Requires | Required by |
|---|---|---|
| `bigNumber` | — | `currency`, `piggyBank` |
| `currency` | `bigNumber` | `offlineProgress`, `prestige`, `piggyBank`, `dailyGift`, `managerCards` |
| `offlineProgress` | `currency` | — |
| `actionRibbon` | — | — |
| `prestige` | `currency` | — |
| `piggyBank` | `currency`, `bigNumber` | — |
| `flyby` | — | — |
| `dailyGift` | `currency` | — |
| `managerCards` | `currency` | — |
| `decisionWindow` | — | — |

## Conflict resolution

`validateKitConfig` (in `src/lib/kit-runtime.ts`) **throws** on a conflict — it does **not** silently auto-disable dependents. It collects *every* violation in one pass, so you fix them all at once:

```
KitConfigError: Invalid kit.config.ts module flags — 1 dependency conflict(s):
  - Module 'piggyBank' is enabled but its required module 'currency' is disabled.
    Fix one of: set modules.currency = true, or set modules.piggyBank = false.
```

Why fail loud instead of cascade-disable: a silent cascade-disable hides what you actually got. Failing loud makes the mismatch between what you declared and what would run visible right away, so you fix the config instead of shipping a game that's quietly missing a feature.

## Where the dependency graph lives

The graph is **centralized** in `src/lib/kit-runtime.ts` as `MODULE_DEPENDENCIES`, not declared per-module:

```typescript
export const MODULE_DEPENDENCIES: Record<ModuleId, readonly ModuleId[]> = {
  bigNumber: [],
  currency: ['bigNumber'],
  piggyBank: ['currency', 'bigNumber'],
  // ...
};
```

It's centralized on purpose: the validator must run *before* any module is imported (importing a module can have side effects), so it can't read a `requires` export off each module. One central, side-effect-free map is the single source of truth. Add a new module → add its row here and the validator covers it.

---

## Extending or replacing a module

Want a custom variant instead of the kit's default? Build your component against the kit's primitives — for generators, the headless `useGeneratorCard(def)` hook; for pure math, the dependency-free logic modules (`economy/curves`, `prestige/formulas`, etc.). Render your variant in place of the kit's component and, if it's a generator skin, place it with `def.scene`. You never re-derive the economy math. See [`primitives-guide.md`](primitives-guide.md).
