# `src/idle/*` — idle runtime systems

The kit's genre primitives. Each module is self-contained, reads its flag from
[`src/kit.config.ts`](../kit.config.ts), and is independently testable. This is the
implementation index. For an optional look at the genre and a few games worth
playing, see [`docs/idle-genre.md`](../../docs/idle-genre.md).

## Architecture

```
src/idle/
├── game/        core, non-toggleable: store (Zustand), types, persistence,
│                React context (GameProvider/useGame), runtime (save/offline/tick),
│                and useGeneratorCard — the headless per-generator hook
├── economy/     pure cost-curve + production math (used by many modules)
├── scene/       the map skin: GameScene + BusinessNode + GeneratorDetailSheet
├── juice/       motion primitives: ProductionBar, useCountUp
├── components/  the list skin: GeneratorCard + GeneratorWall
├── ui/          shared visual tokens + animations (themeable via CSS vars)
└── <module>/    one folder per toggleable module (below)
```

State flows one way: pure logic → `game/store.ts` (the only mutator) → React
components via `useGame` / `useGeneratorCard`. SDK access is never here — it lives
in [`src/services/*`](../services) and is wired in through `game/useGameRuntime.ts`.

**Two skins, one brain.** `GameScene` (businesses on a map) and `GeneratorWall`
(a list of cards) are both thin renderers over the headless `useGeneratorCard`
hook. Build a third skin — your own canvas/sprite — by writing a component
against that hook and placing it with `def.scene`. See
[`docs/primitives-guide.md`](../../docs/primitives-guide.md).

## Modules

| Module | Flag | Requires | Pure logic | UI | Rule |
|---|---|---|---|---|---|
| `big-number` | `bigNumber` | — | `format.ts` | (formatter) | 9 |
| `currency` | `currency` | bigNumber | `ledger.ts` | `CurrencyHud` | 2 |
| `economy`* | (core) | — | `curves.ts` | — | 3 |
| `offline-progress` | `offlineProgress` | currency | `accrual.ts`, `duration.ts` | `WelcomeBackModal` | 6 |
| `action-ribbon` | `actionRibbon` | — | `ribbon.ts` | `ActionRibbon` | 1 |
| `prestige` | `prestige` | currency | `formulas.ts` | `PrestigeBar`, `PrestigeCutscene` | 5 |
| `piggy-bank` | `piggyBank` | currency, bigNumber | `piggy.ts` | `PiggyBankWidget` | 10 |
| `flyby` | `flyby` | — | `flyby.ts` | `FlybyTarget`, `FlybyLayer` | 7 |
| `daily-gift` | `dailyGift` | currency | `calendar.ts` | `DailyGiftSheet` | 8 |
| `manager-cards` | `managerCards` | currency | (in store) | `ManagerCardSheet` | 12 |
| `decision-window` | `decisionWindow` (off) | — | `decision.ts` | — | — |

\* `economy` and `game` are core substrate, not toggleable modules — every idle
game needs generators and a store.

## Conventions

- **Pure logic is dependency-free and TDD'd** — it runs in unit tests and dev
  without the Rundot host. The store wires it together; components render it.
- **Components read tokens, not hardcoded colors** (`ui/tokens.ts`) so creators
  can theme the kit via CSS variables. See [`docs/primitives-guide.md`](../../docs/primitives-guide.md).
- **Dependencies are declared centrally** in `src/lib/kit-runtime.ts`
  (`MODULE_DEPENDENCIES`), not per-module — the boot validator needs the whole
  graph before any module imports. See [`docs/toggling-modules.md`](../../docs/toggling-modules.md).
