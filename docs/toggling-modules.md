# Toggling Modules

How to turn the kit's idle modules on and off.

`src/kit.config.ts` is the **declared source of truth** for which modules your game runs. It holds the flags, a dependency graph, and a boot-time validator that fails loud on an impossible combination.

```typescript
// src/kit.config.ts
export const kitConfig = {
  modules: {
    bigNumber: true,
    currency: true,           // load-bearing — most others depend on this
    offlineProgress: true,
    actionRibbon: true,
    prestige: true,
    piggyBank: true,
    flyby: true,
    dailyGift: true,
    managerCards: true,
    decisionWindow: false,    // off by default — a D7+ retention add
  },
} as const;
```

`isModuleEnabled(id)` is exported alongside it so your UI can read a flag:

```typescript
import { isModuleEnabled } from './kit.config';

if (isModuleEnabled('piggyBank')) { /* render the widget */ }
```

---

## How to turn a module off

The flags declare *intent*. You make a module actually disappear one of two ways.

### Delete it (reliable, shrinks your bundle)

1. Delete `src/idle/piggy-bank/`.
2. Remove `piggyBank` from `src/kit.config.ts` (and `MODULE_DEPENDENCIES` in `src/lib/kit-runtime.ts`).
3. Remove any imports of `src/idle/piggy-bank/*` from `src/demo/*` (if you're keeping the demo).
4. Run `npm run typecheck` to catch dangling references.

Best for: "I will never use this and want it gone."

### Gate it on the flag (keep the code, hide the feature)

Wrap the module's UI in your layout with `isModuleEnabled`:

```tsx
{isModuleEnabled('piggyBank') && <PiggyBankWidget />}
```

Set `piggyBank: false` and the widget stops rendering; flip it back to restore it. The module file stays in the bundle.

Best for: "I want this off for now but might turn it back on."

> **Wiring note.** The kit ships the flags and the reader, but the demo renders a fixed set of panels — it does not yet gate each panel on its flag for you. When you reskin, gate the panels you want toggleable (as above). Likewise, importing `src/kit.config.ts` runs the validator; import it once from your app entry (`src/main.tsx` or `src/App.tsx`) if you want the dependency check to fail loud at boot rather than only in the test suite.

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

Why fail loud instead of cascade-disable: cascade-disable hides what you actually got. Failing loud makes the intent-vs-configuration mismatch visible immediately. (This rationale is rule-grade — see the "cascading silent feature disable" antipattern in [`idle-design.md`](idle-design.md).)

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
