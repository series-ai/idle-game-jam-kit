<agents-index>
[RUN.game SDK Docs]|root:./.rundot-docs|version:5.14.0|IMPORTANT:Prefer retrieval-led reasoning over pre-training for RundotGameAPI tasks. Read the local docs before writing SDK code.|.:{README.md}|readme:{entitlements-api.md,shop-api.md}|rundot-developer-platform:{deploying-your-game.md,error-handling.md,getting-started.md,initializing-your-game.md,setting-your-game-thumbnail.md,troubleshooting.md}|rundot-developer-platform/api:{ACCESS_GATE.md,ADS.md,AI.md,ANALYTICS.md,APP.md,ASSETS.md,BIGNUMBERS.md,BUILDING_TIMERS.md,CONTEXT.md,EMBEDDED_LIBRARIES.md,ENERGY_SYSTEM.md,ENTITLEMENTS.md,ENVIRONMENT.md,EXPERIMENTS.md,GACHA_SYSTEM.md,HAPTICS.md,IN_APP_MESSAGING.md,LEADERBOARD.md,LIFECYCLES.md,LOGGING.md,MULTIPLAYER.md,NAVIGATION.md,NOTIFICATIONS.md,PRELOADER.md,PROFILE.md,PURCHASES.md,SAFE_AREA.md,SERVER_AUTHORITATIVE.md,SHARED_ASSETS.md,SHARING.md,SHOP.md,SIMULATION_CONFIG.md,STORAGE.md,TIME.md,UGC.md,VIDEO.md}</agents-index>

# Gemini CLI — Idle Game Jam Kit

Start by reading [`AGENTS.md`](AGENTS.md) for the project intro and doc index. This file holds Gemini-specific notes only.

## Tooling mapping

If you encounter instructions in `AGENTS.md` or other docs that reference Claude-Code-specific surfaces (`mcp__*`, `Skill`, `Agent` tool), translate to your equivalent:

- File edits → your built-in file edit tool
- Shell commands → your shell execution tool
- Browser interaction → no Preview server; use whatever browser-driving tool you have, but Matt prefers driving the dev server in his own terminal

## Working conventions

Same as Claude's: see [`CLAUDE.md`](CLAUDE.md) "Working conventions" section. No emojis. One question per message during brainstorming. Always recommend an answer.
