<agents-index>
[RUN.game SDK Docs]|root:./.rundot-docs|version:5.14.0|IMPORTANT:Prefer retrieval-led reasoning over pre-training for RundotGameAPI tasks. Read the local docs before writing SDK code.|.:{README.md}|readme:{entitlements-api.md,shop-api.md}|rundot-developer-platform:{deploying-your-game.md,error-handling.md,getting-started.md,initializing-your-game.md,setting-your-game-thumbnail.md,troubleshooting.md}|rundot-developer-platform/api:{ACCESS_GATE.md,ADS.md,AI.md,ANALYTICS.md,APP.md,ASSETS.md,BIGNUMBERS.md,BUILDING_TIMERS.md,CONTEXT.md,EMBEDDED_LIBRARIES.md,ENERGY_SYSTEM.md,ENTITLEMENTS.md,ENVIRONMENT.md,EXPERIMENTS.md,GACHA_SYSTEM.md,HAPTICS.md,IN_APP_MESSAGING.md,LEADERBOARD.md,LIFECYCLES.md,LOGGING.md,MULTIPLAYER.md,NAVIGATION.md,NOTIFICATIONS.md,PRELOADER.md,PROFILE.md,PURCHASES.md,SAFE_AREA.md,SERVER_AUTHORITATIVE.md,SHARED_ASSETS.md,SHARING.md,SHOP.md,SIMULATION_CONFIG.md,STORAGE.md,TIME.md,UGC.md,VIDEO.md}</agents-index>

# Claude Code — Idle Game Jam Kit

Start by reading [`AGENTS.md`](AGENTS.md) for the project intro and doc index. This file holds Claude-specific overrides only.

## Browser tooling

**Do not use `mcp__Claude_Preview__*` tools in this project.** That includes the passive ones (`preview_start`, `preview_stop`, `preview_logs`, `preview_eval`, `preview_screenshot`).

Why: this project depends on the Run.Game playground sandbox, which requires a Firebase OAuth sign-in popup to `playground-venus-app.firebaseapp.com`. Claude Preview's iframe sandbox blocks that redirect, so SDK-authenticated calls fail silently. Running a Preview server alongside Matt's terminal `npm run dev` also creates port-collision and stale-cache cross-talk.

Use instead:

- **Browser interaction** (clicks, screenshots, JS eval against the page): Chrome MCP tools (`mcp__Claude_in_Chrome__*`). Matt is already signed into the playground in that browser.
- **Dev server:** Matt runs `npm run dev` in his own terminal. Don't start a Vite server. If a restart is needed (e.g. after `npm install`), tell him.
- **Compile / type checks:** `tsc --noEmit` or read the source. Don't ask Vite for errors via the Preview log tool.

If a future task genuinely seems to need Preview, ask first.

## Planning conventions

Matt uses two modes (per his global `CLAUDE.md`):

- **Collaborative (default):** brainstorm intent in-session, then plan together. Spec at `.agent-docs/planning/spec.md`, plan at `.agent-docs/planning/plan.md`. Use `superpowers:brainstorming` + `superpowers:writing-plans`.
- **Autonomous:** triggered by "run autonomously" / "plan and build X" / "build X end to end" / "set and forget". Spawn the `autobots-harness` planning team to write the spec and plan without him, then execute.

When in doubt, ask: "collaborative or autonomous?" Don't guess.

## Working conventions

- No emojis in output unless explicitly requested.
- Worktree-based feature work by default (`/start`). Don't auto-push after committing. No Co-Authored-By trailers.
- Be direct and opinionated. Always recommend an answer when asking a question.
- One question per message during brainstorming. See Matt's `~/.claude/rules/brainstorming.md` (in his dotfiles) for the full grilling protocol.
