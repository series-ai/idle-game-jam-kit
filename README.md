# Idle Game Jam Kit

Ship a playable, themed idle game on Run.Game in a weekend. Clone it, reskin the demo, deploy.

The kit gives you a complete idle game — generators, managers, prestige, offline accrual, a piggy bank, a daily gift, big-number formatting — already wired to the Rundot SDK and already following the genre's hard-won design rules. You bring the theme, the numbers, and the art.

---

## Quickstart

```bash
# 1. Clone the kit into your own project
git clone https://github.com/series-ai/idle-game-jam-kit.git my-idle-game
cd my-idle-game

# 2. Install. The SDK's postinstall regenerates the local SDK docs.
npm install

# 3. REQUIRED: create your Rundot game. The kit ships no game ID, so this
#    writes yours into game.config.prod.json. Run it before `npm run dev`.
rundot init

# 4. Boot the dev sandbox.
npm run dev
```

`npm run dev` opens the URL the CLI prints. You'll see **Slow Pour** — a full coffee-roastery idle game running in the Run.Game playground: buy businesses on the map, hire managers to automate them, collect offline earnings, prestige for a permanent multiplier, break the piggy bank.

When it's yours, ship it:

```bash
rundot deploy
```

Full walkthrough, prerequisites, and troubleshooting: [`docs/getting-started.md`](docs/getting-started.md).

---

## Make it yours — three paths

| Path | You do | Time | Guide |
|---|---|---|---|
| **Reskin** | Rename the businesses, repaint the theme, retune the numbers. Never touch mechanics. | Under an hour | [`docs/reskin-guide.md`](docs/reskin-guide.md) |
| **Primitives** | Delete the demo, compose your own game from `src/idle/*` against the headless hook. | A day | [`docs/primitives-guide.md`](docs/primitives-guide.md) |
| **Toggle** | Flip feature flags in `src/kit.config.ts` to turn modules off (or delete them entirely). | Minutes | [`docs/toggling-modules.md`](docs/toggling-modules.md) |

**Tune without guessing.** Open the game, go to Profile → "Open Debug Console" → the **Tune** tab. Edit any business's cost, rate, or multiplier and the global balance knobs, and the running game updates live. When it feels right, hit **Export tuned config** and paste the values back into your content files. (Available in dev, or in any build opened with `?debug` in the URL.)

---

## What's in the box

**A complete idle game**, split into three layers you can take or leave:

1. **Idle runtime systems** (`src/idle/*`) — theme-agnostic genre primitives:
   - **Generators + economy** — geometric cost curves, bulk-buy (×1 / ×10 / ×100 / Max), production cycles
   - **Managers** — automation grants with cosmetic star ratings
   - **Prestige** — permanent multiplier with a narrative-beat reset
   - **Offline progress** — server-time-anchored accrual + welcome-back modal
   - **Piggy bank** — passive premium-currency accumulator
   - **Daily gift** — streak-free 7-day rotating calendar
   - **Big numbers** — K/M/B/T/Aa/Ab… formatting that reads as velocity
   - **Action ribbon**, **flyby microevents**, **decision window** (off by default)

2. **Rundot SDK pre-wiring** (`src/services/*`) — opinionated, fail-loud wrappers for STORAGE, TIME, BIGNUMBERS, NOTIFICATIONS, ADS (rewarded-only), PURCHASES, LEADERBOARD, ANALYTICS, SHARING, LIFECYCLES, ENVIRONMENT. Your app code never touches `RundotGameAPI.*` directly — the wrappers own the SDK quirks. Some are **live** in the demo (storage, time, the ad boost, IAP, analytics); others are **ready-to-wire** wrappers you drop a trigger into to expand your build (leaderboard, notifications, sharing). The "Wiring status at a glance" table in [`docs/sdk-wiring.md`](docs/sdk-wiring.md) shows exactly what's live vs. ready to wire.

3. **A live tuning console** (`src/dev/*`) — `IdleDebugConsole`: tune balance live, fast-forward offline gains, preview prestige, inspect/edit save state, and sanity-check big-number formatting. Visible in dev, to the game's owner/editor in production, or via `?debug`.

**Two presentations, one brain.** The same game renders as either a **map of businesses** (`GameScene`, the default) or a **list of cards** (`GeneratorWall`). Both are thin renderers over one headless hook, `useGeneratorCard(def)` — so you can build a third presentation (your own canvas, sprites, whatever) without rewriting any economy math.

**A demo game** (`src/demo/*`, "Slow Pour" — a coffee roastery) proves it all composes. Reskin it or delete it.

---

## Stack

- **React 18 + TypeScript + Vite 6** on `@series-inc/rundot-game-sdk` v5.14
- **Build target:** HTML5, mobile-first, deployed via `rundot deploy`
- **State:** Zustand. **Tests:** Vitest + Testing Library.

---

## Project layout

```
src/
├── idle/                  # genre primitives — theme-agnostic, demo-agnostic
│   ├── game/              # core store (Zustand), types, runtime, useGeneratorCard hook
│   ├── economy/           # cost-curve + production math
│   ├── scene/             # map skin: GameScene + BusinessNode
│   ├── components/        # list skin: GeneratorWall + GeneratorCard
│   ├── juice/             # motion: ProductionBar, count-up
│   ├── ui/                # reskinnable visual tokens
│   └── <module>/          # one folder per toggleable module
├── services/              # Rundot SDK wrappers — fail-loud contracts
├── dev/                   # IdleDebugConsole — the live tuning console
├── demo/                  # the demo game (Slow Pour) — theme, content, screens
├── App.tsx                # one-line indirection — points at the demo by default
└── kit.config.ts          # feature flags — the source of truth for what's on
```

See [`src/idle/README.md`](src/idle/README.md) for the module-by-module implementation index.

---

## The design playbook

The kit's defaults aren't arbitrary — they encode the rules of the idle genre. Before you deviate (a steeper cost curve, a streak-based daily gift, a fourth currency), read [`docs/idle-design.md`](docs/idle-design.md): twelve rules and the antipatterns that kill idle games, each with what enforces it in the kit and what breaks if you ignore it.

---

## What to expect

This kit is built for **weekend jams and quick prototypes**, so a few deliberate v1 choices:

- **Client-authoritative.** Currency, prestige, and progression live in the local save (synced to `appStorage`). That's perfect for a jam and for fun-or-vibes voting. If you run a competition with real stakes, move prestige currency server-authoritative (`RundotGameAPI.simulation`) first — progression is otherwise editable by a determined player. See [`docs/sdk-wiring.md`](docs/sdk-wiring.md).
- **Continuous client-side production.** Generators accrue in a rAF tick while open and via timestamp math while away — no per-building server timers.
- **Numbers are float64**, not arbitrary-precision — plenty of headroom for a jam-length game.

Everything is yours to extend. The architecture is built so the swaps above are localized, not rewrites.

---

## AI-assisted building

Building with Claude Code, Cursor, Gemini, or another coding agent? The repo ships agent-orientation files — [`AGENTS.md`](AGENTS.md) (plus [`CLAUDE.md`](CLAUDE.md) and [`GEMINI.md`](GEMINI.md)) — that point your assistant at the architecture, the SDK doc index, and the design playbook so it helps you build *your* game instead of fighting the kit's conventions.

---

## License

See [`LICENSE.txt`](LICENSE.txt).
