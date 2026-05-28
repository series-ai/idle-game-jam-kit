# Handoff — Idle Game Jam Kit

Self-contained brief for picking the kit build up in a fresh session. Read this first if you're a new agent (any harness) coming into this repo.

---

## Where to start (TL;DR)

1. You're in `~/idle-game-jam-kit/` (clone of `series-ai/idle-game-jam-kit`).
2. Read [`AGENTS.md`](../AGENTS.md), then [`docs/PLAN.md`](PLAN.md), then [`docs/prd.md`](prd.md).
3. **Current phase: Phase 2** (flesh out the portable harness surface — `docs/idle-design.md`, `docs/sdk-wiring.md`, `docs/getting-started.md`).
4. Working mode is **collaborative by default** unless Matt invokes autonomous.

---

## What this project is

A Run.Game Studio starter kit so 3P creators can ship a playable idle game in a weekend game-jam timebox. **Standalone repo, harness-portable.** Same lineage as `cozy-ai-village` (built on `run-template-2d-react`).

Three layers compose the kit (full detail in `docs/prd.md`):

1. **Idle runtime systems** (`src/idle/*`) — prestige loop, action ribbon, currency, offline progress, piggy bank, flyby microevent, daily gift, manager cards, decision window, big-number formatter.
2. **Rundot SDK pre-wiring** (`src/services/*`) — opinionated defaults for STORAGE, NOTIFICATIONS, LEADERBOARD, ADS (rewarded-only), SHOP/PURCHASES, SHARING, ANALYTICS, BIGNUMBERS, BUILDING_TIMERS.
3. **Creator tools** (`src/dev/*`) — `idle-debug-console` with cost-curve sim, offline fast-forward, prestige preview, save inspector, big-number plot.

Plus a **demo idle game**, codename "Slow Pour" (coffee-roastery theme), living in `src/demo/*`. Demonstrates all primitives composing. Easy to reskin, easy to strip.

## How the kit was designed

A full PRD was authored upstream via the `game-bot` pipeline:

- 3 competitor teardowns: Idle Frontier, AdVenture Capitalist, Egg, Inc. (each scored ≥ 7/10 on every rubric criterion)
- Cross-comp synthesis surfaced the canon (offline accrual, exponential cost curves, prestige loops, manager onboarding, big-number presentation) and the antipatterns (forced ads, currency soup, anti-idle events, no-narrative-beat prestige, streak-penalty daily logins)
- Authored PRD scored 8.8/10 on critic, copied verbatim into [`docs/prd.md`](prd.md)
- `game-bot` is gone from this repo — the PRD is the source of truth, harness-agnostic

The PRD is dense. Read it; it has the canonical answer to most design questions.

## Architecture decisions already locked

- **Three-layer separation never crossed.** `src/idle/*` (primitives) ↔ `src/services/*` (SDK wrappers) ↔ `src/demo/*` (theme-specific). One-line indirection in `src/App.tsx`.
- **`src/kit.config.ts` is single source of truth for feature flags.** Every module reads its flag and self-disables. See [`docs/toggling-modules.md`](toggling-modules.md).
- **No silent cascade.** Flag conflicts (e.g. `currency: false` + `piggyBank: true`) throw at boot with named conflict.
- **No game-bot dependency.** This kit is harness-portable.
- **Rundot SDK calls only via `src/services/*`.** App and demo code must not call `RundotGameAPI.*` directly.
- **Fail loud.** When SDK or service calls fail, throw or surface a typed error.
- **No copyrighted names.** Comp games appear only in PRD research citations, never in code.

## Working with Matt

- Direct, opinionated, action-oriented. No emojis unless asked.
- **Collaborative mode is default:** brainstorm intent in-session, then plan together. Spec at `.agent-docs/planning/spec.md`, plan at `.agent-docs/planning/plan.md`.
- **Autonomous mode triggers:** "run autonomously" / "plan and build X" / "build X end to end" / "set and forget". Then the `autobots-harness` planning team produces spec + plan without him before execution.
- **Brainstorming rules:** one question per message, always recommend an answer, explore the codebase before asking ("can grep answer it?"), walk the decision tree upstream-first.
- **Git:** worktrees by default (`/start`). Don't auto-push. No Co-Authored-By trailers.
- He may walk away mid-session ("afk"). Set up work that can run unattended where possible.

## Where things are

```
idle-game-jam-kit/
├── AGENTS.md              # portable harness entry — read first
├── CLAUDE.md              # Claude-Code-specific overrides
├── GEMINI.md              # Gemini-specific
├── README.md              # user-facing intro
├── docs/
│   ├── prd.md             # source-of-truth product spec
│   ├── PLAN.md            # phase list + current status
│   ├── HANDOFF.md         # this file
│   ├── toggling-modules.md  # feature-flag pattern + dep graph
│   └── (more docs in Phase 2)
├── src/                   # template scaffold, no kit code yet
├── public/                # template assets
├── .rundot/               # CLI hooks
└── (vite/tsc/package config)
```

## What's done

Phase 1 (✅): template scaffold + identity rewrite + harness surface + architecture docs. First commit on `main`.

## One-time setup Matt needs to do himself

The template doesn't ship `.rundot-docs/`. It gets populated by `rundot init`. The kit's `AGENTS.md` indexes `.rundot-docs/` so harnesses can read SDK source-of-truth, but until `rundot init` runs that reference is dead. Steps Matt should run once:

```bash
cd ~/idle-game-jam-kit
rundot init    # generates game.config.prod.json + .rundot-docs/
git add .rundot-docs/ game.config.prod.json
git commit -m "rundot init: populate SDK docs and project config"
```

The `rundot` CLI installer requires admin/PowerShell — Matt's deny rules typically block agents from running it, so this is his job. If `rundot` is already on the path, an agent can run `rundot init` and commit the output.

## What's next

Phase 2 (⏳): flesh out the docs that any harness needs before designing or building:

- [`docs/idle-design.md`](idle-design.md) — full idle-genre playbook (research-backed best practices + antipatterns). Source material is [`docs/prd.md`](prd.md)'s Research Insights section and the cross-comp findings inline.
- [`docs/sdk-wiring.md`](sdk-wiring.md) — opinionated per-SDK-surface default contract.
- [`docs/getting-started.md`](getting-started.md) — < 60min clone-to-playable walkthrough (placeholder for now; real polish lands in Phase 7).

Then Phase 2.5: `src/kit.config.ts` + boot-time conflict validator.

Then Phase 3+: actually build the modules.

Full phase list in [`docs/PLAN.md`](PLAN.md).

## How to pick up

Recommended kickoff prompt for the new session (paste this into a fresh Claude/Codex/Gemini conversation, running with CWD = `~/idle-game-jam-kit/`):

> I'm picking up the Idle Game Jam Kit build. CWD is `~/idle-game-jam-kit/`. Read `docs/HANDOFF.md`, then `docs/PLAN.md`, then the relevant sections of `docs/prd.md`. We just finished Phase 1 (template scaffold + harness surface). Next is Phase 2 — flesh out `docs/idle-design.md`, `docs/sdk-wiring.md`, and `docs/getting-started.md`. Recommend an order and start with the highest-leverage one.

Brainstorming rules still apply — recommend an answer with every question, one question per message.
