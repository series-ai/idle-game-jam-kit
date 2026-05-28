# Primitives Guide — build from scratch on the kit

The clean-slate path. You delete the Slow Pour demo and compose your own game
directly from the `src/idle/*` primitives. More work than a reskin, full control.

---

## 1. Remove the demo

```bash
rm -rf src/demo
```

Then repoint `src/App.tsx` at your own root (replace the re-export).

## 2. Define your generators

Generators are plain data (`GeneratorDef[]`). Author them anywhere:

```ts
import type { GeneratorDef } from './idle/game/types';

export const MY_GENERATORS: GeneratorDef[] = [
  { id: 'g0', name: 'First', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 3, managerHireCost: 1000 },
  // ...
];
```

## 3. Create the store and provide it

```tsx
import { useRef } from 'react';
import { createGameStore, type GameStoreApi } from './idle/game/store';
import { GameProvider } from './idle/game/GameContext';
import { useGameRuntime } from './idle/game/useGameRuntime';
import { MY_GENERATORS } from './content';

export default function App() {
  const storeRef = useRef<GameStoreApi | null>(null);
  if (!storeRef.current) storeRef.current = createGameStore(MY_GENERATORS);
  const store = storeRef.current;

  useGameRuntime(store); // save/load + offline accrual + lifecycle (optional but recommended)

  return (
    <GameProvider store={store}>
      {/* your layout */}
    </GameProvider>
  );
}
```

`useGameRuntime` returns `{ offline, dismissOffline }` if you want to render the
`WelcomeBackModal` yourself.

## 4. Compose the UI from primitives

Either drop in the prebuilt screen:

```tsx
import { GeneratorWall } from './idle/components/GeneratorWall';
// <GeneratorWall /> — CurrencyHud + ActionRibbon + cards + prestige + piggy + flyby
```

…or build your own from the parts:

| Primitive | Import | Purpose |
|---|---|---|
| `CurrencyHud` | `idle/currency/CurrencyHud` | three-currency display |
| `GeneratorCard` | `idle/components/GeneratorCard` | one generator (bulk-buy, collect, hire) |
| `ActionRibbon` | `idle/action-ribbon/ActionRibbon` | ROI-ranked next actions |
| `PrestigeBar` | `idle/prestige/PrestigeBar` | multiplier + narrative-beat reset |
| `PiggyBankWidget` | `idle/piggy-bank/PiggyBankWidget` | premium accumulator |
| `DailyGiftSheet` | `idle/daily-gift/DailyGiftSheet` | streak-free calendar |
| `ManagerCardSheet` | `idle/manager-cards/ManagerCardSheet` | manager collection |
| `WelcomeBackModal` | `idle/offline-progress/WelcomeBackModal` | offline claim |
| `FlybyLayer` | `idle/flyby/FlybyLayer` | microevent scheduler |

Read state with `useGame(selector)` and call actions with `useGameActions()` (both
from `idle/game/GameContext`).

## 5. Reach for the pure logic directly

If you're building custom UI, the math modules are dependency-free and testable:
`big-number/format`, `economy/curves`, `prestige/formulas`, `offline-progress/accrual`,
`currency/ledger`, `piggy-bank/piggy`, `daily-gift/calendar`.

## 6. Turn modules off you don't want

Flip flags in `src/kit.config.ts` and respect the dependency graph — see
[`toggling-modules.md`](toggling-modules.md). The boot validator throws on conflicts.

---

## Keep the architecture intact

- All SDK access goes through `src/services/*`. Don't call `RundotGameAPI.*` from
  your app/UI code.
- The design canon in [`idle-design.md`](idle-design.md) still applies — the
  primitives encode it, but you can defeat it with bad content (e.g. a 1.3×
  cost curve). Read the twelve rules before deviating.
