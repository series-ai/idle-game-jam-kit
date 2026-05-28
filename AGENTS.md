<agents-index>
[RUN.game SDK Docs]|root:./.rundot-docs|version:5.14.0|IMPORTANT:Prefer retrieval-led reasoning over pre-training for RundotGameAPI tasks. Read the local docs before writing SDK code.|.:{README.md}|readme:{entitlements-api.md,shop-api.md}|rundot-developer-platform:{deploying-your-game.md,error-handling.md,getting-started.md,initializing-your-game.md,setting-your-game-thumbnail.md,troubleshooting.md}|rundot-developer-platform/api:{ACCESS_GATE.md,ADS.md,AI.md,ANALYTICS.md,APP.md,ASSETS.md,BIGNUMBERS.md,BUILDING_TIMERS.md,CONTEXT.md,EMBEDDED_LIBRARIES.md,ENERGY_SYSTEM.md,ENTITLEMENTS.md,ENVIRONMENT.md,EXPERIMENTS.md,GACHA_SYSTEM.md,HAPTICS.md,IN_APP_MESSAGING.md,LEADERBOARD.md,LIFECYCLES.md,LOGGING.md,MULTIPLAYER.md,NAVIGATION.md,NOTIFICATIONS.md,PRELOADER.md,PROFILE.md,PURCHASES.md,SAFE_AREA.md,SERVER_AUTHORITATIVE.md,SHARED_ASSETS.md,SHARING.md,SHOP.md,SIMULATION_CONFIG.md,STORAGE.md,TIME.md,UGC.md,VIDEO.md}</agents-index>

# Agent Onboarding — Idle Game Jam Kit

You are working in `idle-game-jam-kit`, a Run.Game Studio starter for shipping idle games in a weekend game-jam timebox. This kit has no dependency on `game-bot` or any other internal tool — it is a standalone, harness-portable starter that any AI agent harness (Claude Code, Codex, Cursor, Gemini, etc.) can operate on.

## Read these before touching code

1. **`docs/prd.md`** — the full product spec. What the kit ships, why, and how the three layers compose. Single source of truth for product intent.
2. **`docs/PLAN.md`** — the phase list. Tells you what's done, what's in progress, and what's next.
3. **`docs/idle-design.md`** — idle-genre playbook. Research-backed best practices and antipatterns. **Read before designing or critiquing idle-game mechanics**, currency systems, prestige loops, or monetization flows.
4. **`docs/toggling-modules.md`** — the feature-flag pattern. Every idle module must respect its flag in `src/kit.config.ts`.
5. **`docs/sdk-wiring.md`** — opinionated default contract for each Rundot SDK surface (STORAGE, NOTIFICATIONS, LEADERBOARD, ADS, etc.).
6. **`.rundot-docs/`** — Rundot SDK reference. Read before writing any SDK code (per the agents-index above).

## Project conventions

- **Three layers, never crossed.** `src/idle/*` (primitives) never imports from `src/demo/*` or `src/services/*` types it doesn't own. `src/services/*` wraps Rundot SDK. `src/demo/*` is the only place theme-specific code lives.
- **Feature flags are the source of truth.** Every module reads its flag from `src/kit.config.ts` at boot. Disabled modules return null UI, no-op their state, and don't register analytics. No silent-cascade auto-disable — flag conflicts (e.g. `currency: false` + `piggyBank: true`) are boot errors with named conflict.
- **Rundot SDK calls go through `src/services/*`.** App and demo code should never call `RundotGameAPI.*` directly. The service wrappers handle error contracts and SDK quirks once.
- **Fail loud.** When an SDK or kit service call fails, throw or surface a typed error. Do not paper over failures with fallback values. Best-effort fire-and-forget is allowed only when annotated with `// best-effort:` comments naming why.
- **No copyrighted names.** Every name in the kit (modules, demo theme, demo content, asset filenames) must be original. Comp names appear only in `docs/prd.md` and `docs/idle-design.md` research citations.
- **`.rundot-docs/` is retrieval source-of-truth.** Don't write SDK code from training memory — read the doc for the surface you're using.

## Harness instructions

- **Claude Code:** see `CLAUDE.md` for any Claude-specific overrides.
- **Gemini CLI:** see `GEMINI.md`.
- **Codex / Cursor / others:** this file is your entry point. Use the docs index above.

## Quickstart for an agent picking the build up

Read `docs/HANDOFF.md`. It is the self-contained brief — current phase, what just landed, what to do next, and the user's working conventions.
