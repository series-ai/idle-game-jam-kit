# Primitives Guide — the parts bin

This is the catalog of the parts bin in `src/idle/*`. The kit boots a two-tab
skeleton (a minimal clicker plus an SDK smoke-test panel). The skeleton is where
you start. Edit `src/skeleton/*` to grow it into your game, or replace it with
your own root and pull the pieces you want from the list below.

You compose a game from these parts. Each one is plain data or a small headless
hook, so you keep full control of how it looks.

---

## 1. Define your generators

Generators are plain data (`GeneratorDef[]`). Author them anywhere:

```ts
import type { GeneratorDef } from './idle/game/types';

export const MY_GENERATORS: GeneratorDef[] = [
  { id: 'g0', name: 'First', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 3, managerHireCost: 1000 },
  // ...
];
```

## 2. Create the store and provide it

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

## 3. Pick a skin, or build your own

The kit ships two presentations of the same game, both driven by the same state.
Pick how your game looks without rewriting mechanics:

```tsx
import { GameScene } from './idle/scene/GameScene';        // buildings placed on a map
import { GeneratorWall } from './idle/components/GeneratorWall'; // a list of cards
```

### The headless seam: build any presentation

Both skins are thin renderers over one headless hook, `useGeneratorCard(def)`.
It returns display data and bound actions, and no JSX:

```tsx
const c = useGeneratorCard(def);
// { level, locked, automated, ratePerSec, pending, cycleProgress,
//   canCollect, collect(), managerCost, canHire, hire(),
//   buyMode, setBuyMode, buyQty, buyCost, canBuy, buy() }
```

To build your own look (a custom card, an isometric building, a `<canvas>` or
Pixi sprite), write a component against this hook and place it with
`def.scene = { x, y }`. You never re-derive the economy math:

```tsx
function MyBuilding({ def }) {
  const c = useGeneratorCard(def);
  return <MySprite level={c.level} active={!c.locked} onTap={c.buy} />;
}
```

`BusinessNode` (the kit's map building) is about 120 lines of positioned DOM.
Copy it as a starting point, or swap in a real render engine against the same hook.

### Or drop in / compose the prebuilt parts:

| Primitive | Import | Purpose |
|---|---|---|
| `useGeneratorCard` | `idle/game/useGeneratorCard` | **headless** per-generator data + actions (build any skin on this) |
| `GameScene` | `idle/scene/GameScene` | map skin — businesses placed via `def.scene` |
| `BusinessNode` | `idle/scene/BusinessNode` | one generator as a placed building (copy to customize) |
| `GeneratorDetailSheet` | `idle/scene/GeneratorDetailSheet` | tap-in upgrade panel |
| `CurrencyHud` | `idle/currency/CurrencyHud` | three-currency display (count-up + icons) |
| `GeneratorCard` | `idle/components/GeneratorCard` | list skin — one generator (bulk-buy, collect, hire) |
| `ActionRibbon` | `idle/action-ribbon/ActionRibbon` | ROI-ranked next actions |
| `PrestigeBar` | `idle/prestige/PrestigeBar` | multiplier + narrative-beat reset |
| `PiggyBankWidget` | `idle/piggy-bank/PiggyBankWidget` | premium accumulator |
| `DailyGiftSheet` | `idle/daily-gift/DailyGiftSheet` | streak-free calendar |
| `ManagerCardSheet` | `idle/manager-cards/ManagerCardSheet` | manager collection |
| `WelcomeBackModal` | `idle/offline-progress/WelcomeBackModal` | offline claim |
| `FlybyLayer` | `idle/flyby/FlybyLayer` | microevent scheduler |
| `ProductionBar` / `useCountUp` | `idle/juice/*` | motion: production fill + counter tick-up |

For one generator, prefer `useGeneratorCard(def)`. For broad reads/writes, use
`useGame(selector)` + `useGameActions()` (both from `idle/game/GameContext`).

## 4. Reach for the pure logic directly

If you're building custom UI, the math modules are dependency-free and testable:
`big-number/format`, `economy/curves`, `prestige/formulas`, `offline-progress/accrual`,
`currency/ledger`, `piggy-bank/piggy`, `daily-gift/calendar`.

## 5. Turn on the modules you want

The optional modules ship off in `src/kit.config.ts`. To use one, set its flag to
`true` and mount its component. Respect the dependency graph — the boot validator
throws on conflicts. See [`toggling-modules.md`](toggling-modules.md).

---

## Keep the architecture intact

- All SDK access stays in `src/services/*`. Don't call `RundotGameAPI.*` from
  your app or UI code.

Optional: [`idle-genre.md`](idle-genre.md) has a few notes on the genre and some
games worth playing.
