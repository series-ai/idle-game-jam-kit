<agents-index>
[RUN.game SDK Docs]|root:./.rundot-docs|version:5.14.5-beta.pany|IMPORTANT:Prefer retrieval-led reasoning over pre-training for RundotGameAPI tasks. Read the local docs before writing SDK code.|.:{README.md}|readme:{entitlements-api.md,shop-api.md}|rundot-developer-platform:{deploying-your-game.md,error-handling.md,getting-started.md,initializing-your-game.md,setting-your-game-thumbnail.md,troubleshooting.md}|rundot-developer-platform/api:{ACCESS_GATE.md,ADS.md,AI.md,ANALYTICS.md,APP.md,ASSETS.md,AUDIO_GEN.md,BIGNUMBERS.md,BUILDING_TIMERS.md,CONTEXT.md,EMBEDDED_LIBRARIES.md,ENERGY_SYSTEM.md,ENTITLEMENTS.md,ENVIRONMENT.md,EXPERIMENTS.md,FILES.md,GACHA_SYSTEM.md,HAPTICS.md,IMAGE_GEN.md,IN_APP_MESSAGING.md,LEADERBOARD.md,LIFECYCLES.md,LOGGING.md,MULTIPLAYER.md,NAVIGATION.md,NOTIFICATIONS.md,PRELOADER.md,PROFILE.md,PURCHASES.md,PVP_SYSTEM.md,RATE_LIMITS.md,SAFE_AREA.md,SERVER_AUTHORITATIVE.md,SHARED_ASSETS.md,SHARING.md,SHOP.md,SIMULATION_CONFIG.md,SPRITE_GEN.md,STORAGE.md,SYSTEM.md,THREE_D_GEN.md,TIME.md,UGC.md,VIDEO.md,VIDEO_GEN.md}</agents-index>

# Claude Code — Idle Game Jam Kit

Start by reading [`AGENTS.md`](AGENTS.md) for the project intro, the doc index, and the conventions to keep intact. This file holds Claude-Code-specific notes only.

## Previewing the game

The game runs inside the Run.Game playground sandbox, which needs a Firebase OAuth sign-in popup (to `playground-venus-app.firebaseapp.com`). Sandboxed in-editor preview tools that block cross-origin popups — including Claude Code's `mcp__Claude_Preview__*` — let the page load but SDK-authenticated calls fail silently.

To exercise the real game:

- Run `npm run dev` and open the printed URL in a normal browser where you're signed in to Run.Game.
- For automated browser interaction, drive that signed-in browser (e.g. via the Chrome MCP tools), not an isolated preview iframe.
- Don't run a second preview server alongside `npm run dev` — it causes port collisions and stale-cache cross-talk with the playground.

The preview iframe also runs `visibilityState: "hidden"`, so the browser pauses every `requestAnimationFrame` — the game loop and any rAF-driven animation (currency count-ups, idle ticks, transitions) do **not** advance in `mcp__Claude_Preview__*`. Don't try to verify game-loop or animation behavior there. Instead write a controlled-clock assembled-product test (render the real component with the real game provider and advance time deterministically, asserting the value changes), and hand the foregrounded-browser eyeball check to Matt.

## Type checking

`npm run typecheck` (`tsc --noEmit`) is the fast correctness check. The production build (`tsc && vite build`) excludes test files, so a strict-mode violation in a test won't fail the build but will fail `npm test`. Prefer reading the source or running `typecheck` over asking a preview server for errors.
