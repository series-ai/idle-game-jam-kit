# Toggling Modules

How to enable or disable any of the kit's idle modules.

**Status:** Skeleton. Contract is set; the runtime validator and the modules themselves are not yet implemented. Flesh out in Phase 2.5 + Phase 3.

---

## The pattern

`src/kit.config.ts` is the **single source of truth** for which modules are on. Each module reads its own flag at boot and self-disables.

```typescript
// src/kit.config.ts (target shape)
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
    decisionWindow: false,    // off by default — D7+ retention add
  },
} as const
```

## Two ways to disable

### Easy mode — flip the flag

```typescript
// src/kit.config.ts
modules: {
  piggyBank: false,  // <-- disabled
}
```

The piggy-bank module's UI disappears, its analytics events stop firing, and its save state is no-oped. The code stays in the bundle (Vite's tree-shaker handles partial dropping, but the module file is still imported). Recommended for: "I want this off for now but might turn it back on."

### Hardcore mode — delete the module

1. Delete `src/idle/piggy-bank/`
2. Remove `piggyBank` from `src/kit.config.ts`
3. Remove any imports of `src/idle/piggy-bank/*` from `src/demo/*` (if you're keeping the demo)
4. Run `tsc --noEmit` to catch dangling references

Recommended for: "I will never use this and want it gone from my bundle entirely."

---

## Dependency graph

Each module declares its dependencies. The boot-time validator throws if a flag combination violates the graph.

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

The validator (`validateKitConfig` in `src/lib/kit-runtime.ts`) runs at boot in dev and production — it's called at the bottom of `src/kit.config.ts`, so any import of the config triggers it. It **throws** on conflict — it does **not** silently auto-disable dependents. It collects *every* violation in one pass, so you fix them all at once instead of one-per-boot:

```
KitConfigError: Invalid kit.config.ts module flags — 1 dependency conflict(s):
  - Module 'piggyBank' is enabled but its required module 'currency' is disabled.
    Fix one of: set modules.currency = true, or set modules.piggyBank = false.
```

Why fail loud instead of cascade-disable: cascade-disable hides what the creator actually got. Failing loud makes the intent vs configuration mismatch visible immediately.

---

## Where the dependency graph lives

The graph is **centralized** in `src/lib/kit-runtime.ts` as `MODULE_DEPENDENCIES`, not declared per-module. This is deliberate: the validator must run *before* any module is imported (importing a module can have side effects — state registration, analytics wiring), so it can't rely on reading a `requires` export off each module. One central, side-effect-free map is the single source of truth.

```typescript
// src/lib/kit-runtime.ts
export const MODULE_DEPENDENCIES: Record<ModuleId, readonly ModuleId[]> = {
  bigNumber: [],
  currency: ['bigNumber'],
  piggyBank: ['currency', 'bigNumber'],
  // ...
};
```

When you add a new module, add its row here and the validator covers it automatically.

## Module API contract

Every idle module exports the same shape so the kit can treat them uniformly:

```typescript
// src/idle/<name>/index.ts (target shape)

export const moduleId = '<name>' as const

/**
 * Mount UI. Returns null if the module's flag is false.
 */
export function MountUI(): JSX.Element | null { ... }

/**
 * Register state slice. Called once at boot if flag is true. No-op if flag is false.
 */
export function registerState(): void { ... }

/**
 * Module's own analytics event names. Read by the kit's central analytics service.
 * Empty array if flag is false.
 */
export const analyticsEvents: readonly string[] = [...]
```

The module's dependencies are declared centrally in `MODULE_DEPENDENCIES` (above), not on the module itself. This contract is documented per-module in each module's local `README.md`.

---

## What about the demo?

The demo (`src/demo/*`) is itself toggleable — but at a coarser grain. Either you have a demo (point `src/App.tsx` at `DemoApp`) or you don't (replace `src/App.tsx` with your own entry). When the demo is present, **it reads `kit.config.ts` and renders only the panels for enabled modules.** Disabling `piggyBank` removes the piggy-bank widget from Slow Pour's UI as well as from the kit primitives.

---

## What if I want to extend a module instead of replacing it?

That's the third path. Each module exports its primitives via a stable surface (`src/idle/<name>/api.ts`). Build your custom variant in your own component using those primitives, register it alongside the kit module, and disable the kit's default. Document your variant in your repo, not in the kit.
