# Idle Game Jam Kit

A starter kit for Run.Game Studio creators to ship a playable idle game in a weekend game-jam timebox.

**Status:** Phase 1 — scaffold landed from `run-template-2d-react`. Idle systems, SDK wiring defaults, creator tools, and the demo game still to land. See [`docs/PLAN.md`](docs/PLAN.md) for the full phase list and current status.

---

## What's in the box (when complete)

Three coordinated layers:

1. **Idle runtime systems** (`src/idle/*`) — prestige loop, action ribbon, three-currency ledger, offline progress, piggy bank accumulator, flyby microevent, streak-free daily gift, manager cards, decision window, big-number formatter.
2. **Rundot SDK pre-wiring** (`src/services/*`) — opinionated defaults for STORAGE (server-authoritative for prestige), NOTIFICATIONS, LEADERBOARD, ADS (rewarded-only), SHOP / PURCHASES, SHARING, ANALYTICS, BIGNUMBERS, BUILDING_TIMERS.
3. **Creator tools** (`src/dev/*`) — `idle-debug-console` with five tabs: cost-curve simulator, offline fast-forward, prestige preview, save state inspector, big-number plot visualizer.

Plus a **demo idle game** (`src/demo/*` — codename "Slow Pour", a coffee-roastery theme) that proves all systems compose. Easy to reskin, easy to strip away entirely.

---

## Stack

- **React 18 + TypeScript + Vite 6** on `@series-inc/rundot-game-sdk` v5.14
- **Run.Game React 2D template** as the base (same lineage as `cozy-ai-village`)
- **Build target:** HTML5, mobile-first, deployed via `rundot deploy`

---

## Quickstart (target — not yet wired)

```bash
git clone https://github.com/series-ai/idle-game-jam-kit.git
cd idle-game-jam-kit
npm install
npm run dev
```

Open the Rundot sandbox URL the CLI prints. You should see Slow Pour, the demo coffee-roastery idle game, running.

From there:

- **Fork-and-reskin path:** edit `src/demo/content/*` and `src/demo/theme/*` — never touch `src/idle/*`. The fastest path to your themed idle.
- **Primitives path:** delete `src/demo/`, point `src/App.tsx` at your own component, compose from `src/idle/*` primitives directly.
- **Toggle modules off:** edit [`src/kit.config.ts`](src/kit.config.ts) — flip flags to disable any module you don't want. Each module reads its own flag and self-disables.

---

## Architecture

See [`docs/toggling-modules.md`](docs/toggling-modules.md) for the feature-flag pattern and module dependency graph.

```
src/
├── idle/                  # kit primitives — theme-agnostic, demo-agnostic
│   ├── prestige/
│   ├── action-ribbon/
│   ├── currency/
│   ├── offline-progress/
│   ├── piggy-bank/
│   ├── flyby/
│   ├── daily-gift/
│   ├── manager-cards/
│   ├── decision-window/
│   └── big-number/
├── services/              # Rundot SDK pre-wiring — fail-loud contracts
├── dev/                   # idle-debug-console (dev-only)
├── demo/                  # the demo idle game (Slow Pour)
│   ├── DemoApp.tsx
│   ├── theme/
│   ├── assets/
│   └── content/           # generator names, prestige narrative copy, IAP descriptions
├── App.tsx                # one-line indirection — points at DemoApp by default
└── kit.config.ts          # feature flags — source of truth for what's on
```

---

## Documentation

| File | Purpose |
|---|---|
| [`docs/prd.md`](docs/prd.md) | Full product spec — what the kit ships, why, and how the layers compose |
| [`docs/PLAN.md`](docs/PLAN.md) | Phase list with current status |
| [`docs/idle-design.md`](docs/idle-design.md) | Idle-genre playbook (research-backed best practices and antipatterns) |
| [`docs/toggling-modules.md`](docs/toggling-modules.md) | How to enable / disable modules; module dependency graph |
| [`docs/sdk-wiring.md`](docs/sdk-wiring.md) | Opinionated default contract for each Rundot SDK surface |
| [`docs/HANDOFF.md`](docs/HANDOFF.md) | Self-contained brief for picking the kit build up in a fresh session |
| `AGENTS.md` / `CLAUDE.md` / `GEMINI.md` | Portable agent-harness instructions — point any harness at the right docs |

---

## License

See [`LICENSE.txt`](LICENSE.txt).
