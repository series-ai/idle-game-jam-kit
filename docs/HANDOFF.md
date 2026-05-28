# Handoff — Idle Game Jam Kit

Self-contained brief for picking the kit build up in a fresh session. Read this first if you're a new agent (any harness) coming into this repo.

---

## Where to start (TL;DR)

1. You're in `~/idle-game-jam-kit/` (clone of `series-ai/idle-game-jam-kit`).
2. Read [`AGENTS.md`](../AGENTS.md), then [`docs/PLAN.md`](PLAN.md), then [`docs/prd.md`](prd.md).
3. **Status: v1 complete (all phases 1–8).** The kit builds, 258 tests pass, and the demo was verified live in a browser. Read [`docs/PLAN.md`](PLAN.md) — especially its **"Deviations & known gaps"** section — for exactly what's built vs. deferred.
4. Working mode is **collaborative by default** unless Matt invokes autonomous.

---

## What this project is

A Run.Game Studio starter kit so 3P creators can ship a playable idle game in a weekend game-jam timebox. **Standalone repo, harness-portable.** Same lineage as `cozy-ai-village` (built on `run-template-2d-react`).

Three layers compose the kit (full detail in `docs/prd.md`):

1. **Idle runtime systems** (`src/idle/*`) — prestige loop, action ribbon, currency, offline progress, piggy bank, flyby microevent, daily gift, manager cards, decision window, big-number formatter.
2. **Rundot SDK pre-wiring** (`src/services/*`) — opinionated defaults for STORAGE, NOTIFICATIONS, LEADERBOARD, ADS (rewarded-only), SHOP/PURCHASES, SHARING, ANALYTICS, BIGNUMBERS, BUILDING_TIMERS.
3. **Creator tools** (`src/dev/*`) — `IdleDebugConsole`, a live **tuning** console: edit generator costs/rates/multipliers and global balance knobs and feel the change in the running game, plus offline fast-forward, prestige preview, save inspector, big-number plot, and Export-tuned-config. Reachable in dev or via `?debug` URL param.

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

**All phases (1–8).** Full breakdown in [`docs/PLAN.md`](PLAN.md). In short:
- Phase 2/2.5: design canon + SDK-wiring + getting-started/reskin/primitives docs; `kit.config.ts` + boot validator (`src/lib/kit-runtime.ts`).
- Phase 3: all idle modules under `src/idle/*` (big-number, currency, economy, offline, action-ribbon, prestige, piggy-bank, flyby, daily-gift, manager-cards, decision-window) + the Zustand game store + React layer.
- Phase 4: SDK service wrappers under `src/services/*` (storage, time, bignumbers, notifications, ads, iap, leaderboard, analytics, sharing, lifecycles, environment) + runtime integration.
- Phase 5: `src/dev/IdleDebugConsole.tsx` (5 creator tools).
- Phase 6: Slow Pour demo (`src/demo/*`) — 4-tab shell, generators, IAP, theme, prestige.
- Phase 7: docs polish. Phase 8: smoke tests + browser e2e.

258 tests pass, `npm run build` is green, the demo was verified live in a browser. **Read PLAN.md's "Deviations & known gaps" for what's deferred (notably: server-authoritative prestige is not wired in v1 — production is client-side).**

## First-run setup (already done in Phase 1.5)

- `rundot init` has been run — game ID `HdVhZ0Zcrbz6YOSYBIPd`, config committed as `game.config.prod.json`.
- `npm install` has been run — `.rundot-docs/` is populated locally (it's `.gitignore`d; the SDK's postinstall script regenerates it on every fresh clone after `npm install`).

For a fresh clone in a new environment:

```bash
cd ~/idle-game-jam-kit
npm install    # populates node_modules + regenerates .rundot-docs/
npm run dev    # boots the Rundot sandbox
```

No additional Rundot CLI setup is needed unless you're deploying.

## What's next (hardening, not v1 blockers)

v1 is functionally complete. The highest-value follow-ups, roughly in order:

1. **Host-mode verification.** Run `npm run dev` in the live Rundot sandbox (signed-in Chrome) and walk the loop with real SDK storage/ads/iap/notifications. The automated tests + a `preview` browser pass cover the assembled UI; the host-mode pass is the one thing only Matt's environment can do.
2. **Server-authoritative prestige.** Move prestige currency from the local store into `RundotGameAPI.simulation` so it can't be tampered with — required before any competition with stakes. See PLAN "Deviations & known gaps".
3. **Pacing tune.** Verify first-manager ≈ min 3 and first-prestige timing with the debug console; adjust `src/demo/content/generators.ts`.
4. **Polish:** real SVG/art assets, screenshots in `getting-started.md`, a `.gitattributes` to normalize line endings (commits currently warn LF→CRLF).

Full phase list + deviations in [`docs/PLAN.md`](PLAN.md).

## How to pick up

Recommended kickoff prompt for the new session (paste this into a fresh Claude/Codex/Gemini conversation, running with CWD = `~/idle-game-jam-kit/`):

> I'm picking up the Idle Game Jam Kit build. CWD is `~/idle-game-jam-kit/`. Read `docs/HANDOFF.md`, then `docs/PLAN.md`, then the relevant sections of `docs/prd.md`. We just finished Phase 1 (template scaffold + harness surface). Next is Phase 2 — flesh out `docs/idle-design.md`, `docs/sdk-wiring.md`, and `docs/getting-started.md`. Recommend an order and start with the highest-leverage one.

Brainstorming rules still apply — recommend an answer with every question, one question per message.
