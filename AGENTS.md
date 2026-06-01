<agents-index>
[RUN.game SDK Docs]|root:./.rundot-docs|version:5.14.5-beta.pany|IMPORTANT:Prefer retrieval-led reasoning over pre-training for RundotGameAPI tasks. Read the local docs before writing SDK code.|.:{README.md}|readme:{entitlements-api.md,shop-api.md}|rundot-developer-platform:{deploying-your-game.md,error-handling.md,getting-started.md,initializing-your-game.md,setting-your-game-thumbnail.md,troubleshooting.md}|rundot-developer-platform/api:{ACCESS_GATE.md,ADS.md,AI.md,ANALYTICS.md,APP.md,ASSETS.md,AUDIO_GEN.md,BIGNUMBERS.md,BUILDING_TIMERS.md,CONTEXT.md,EMBEDDED_LIBRARIES.md,ENERGY_SYSTEM.md,ENTITLEMENTS.md,ENVIRONMENT.md,EXPERIMENTS.md,FILES.md,GACHA_SYSTEM.md,HAPTICS.md,IMAGE_GEN.md,IN_APP_MESSAGING.md,LEADERBOARD.md,LIFECYCLES.md,LOGGING.md,MULTIPLAYER.md,NAVIGATION.md,NOTIFICATIONS.md,PRELOADER.md,PROFILE.md,PURCHASES.md,PVP_SYSTEM.md,RATE_LIMITS.md,SAFE_AREA.md,SERVER_AUTHORITATIVE.md,SHARED_ASSETS.md,SHARING.md,SHOP.md,SIMULATION_CONFIG.md,SPRITE_GEN.md,STORAGE.md,SYSTEM.md,THREE_D_GEN.md,TIME.md,UGC.md,VIDEO.md,VIDEO_GEN.md}</agents-index>

# Agent Orientation — Idle Game Jam Kit

You're helping a creator build an idle game on the **Idle Game Jam Kit**, a Run.Game Studio starter. The kit ships a complete, SDK-wired idle game; the creator's job (and yours) is to make it *their* game — reskin it, retune it, extend it, or compose a new one from its primitives. This kit is standalone and harness-portable: any coding agent (Claude Code, Codex, Cursor, Gemini, etc.) can operate on it.

## Read these before touching code

1. **[`README.md`](README.md)** — what the kit is, the three build paths (reskin / primitives / toggle), and what to expect from v1.
2. **[`docs/idle-design.md`](docs/idle-design.md)** — the genre playbook. Twelve rules and twelve antipatterns. **Read this before designing or changing any idle mechanic**, currency, prestige loop, or monetization flow. It's the tiebreaker when deciding whether to deviate from a default.
3. **[`docs/sdk-wiring.md`](docs/sdk-wiring.md)** — what each Rundot SDK surface wrapper does, what's configurable, and where to extend. Start with its "Wiring status at a glance" table: it marks each surface **Live** (wired into the demo), **Ready to wire** (wrapper built, no caller yet — the recommended surfaces to expand into), or **Extension point** (no wrapper). Don't assume a surface is invoked just because a wrapper exists — check the table.
4. **[`docs/toggling-modules.md`](docs/toggling-modules.md)** — the feature-flag pattern. Every idle module respects its flag in `src/kit.config.ts`.
5. **[`docs/reskin-guide.md`](docs/reskin-guide.md)** / **[`docs/primitives-guide.md`](docs/primitives-guide.md)** — the two ways to build on the kit.
6. **[`src/idle/README.md`](src/idle/README.md)** — module-by-module implementation index.
7. **`.rundot-docs/`** — the Rundot SDK reference, regenerated on `npm install`. Read the doc for any SDK surface before writing code against it (see the agents-index above).

## Project conventions (keep these intact)

- **Three layers, never crossed.** `src/idle/*` (theme-agnostic primitives) ↔ `src/services/*` (SDK wrappers) ↔ `src/demo/*` (the only place theme-specific code lives). `src/App.tsx` is a one-line indirection to the active root.
- **Feature flags are the source of truth.** Every module reads its flag from `src/kit.config.ts` at boot and self-disables. Flag conflicts (e.g. `currency: false` + `piggyBank: true`) throw at boot with a named conflict — no silent cascade.
- **Rundot SDK calls go through `src/services/*`.** App and demo code never call `RundotGameAPI.*` directly. The wrappers own the error contracts and SDK quirks.
- **Fail loud.** When an SDK or service call fails, throw or surface a typed error. Don't paper over failures with fallback values. Fire-and-forget is allowed only when annotated with a `// best-effort:` comment naming why.
- **Original names only.** Module names, theme, content, and asset filenames must be original. Real game names appear only as design citations in `docs/idle-design.md`, never in shipped code or copy.
- **Read the SDK docs, don't guess.** `.rundot-docs/` is the retrieval source of truth for the SDK surface you're using.

## Two presentations, one brain

`GameScene` (businesses on a map) and `GeneratorWall` (a list of cards) are both thin renderers over the headless `useGeneratorCard(def)` hook. To build a visually distinctive game, write your own component against that hook and place it with `def.scene` — you never re-derive the economy math. See [`docs/primitives-guide.md`](docs/primitives-guide.md).

## Helping the creator tune

Don't hand-balance numbers blind. The kit ships a live tuning console (`src/dev/IdleDebugConsole.tsx`): Profile → "Open Debug Console" → **Tune** tab edits every generator's cost/rate/multiplier and the global knobs against the running game, with an **Export tuned config** button. Point the creator there, and verify pacing (first manager ≈ minute 3, a reachable first prestige) against the design playbook's rules.

## Harness-specific notes

- **Claude Code:** [`CLAUDE.md`](CLAUDE.md).
- **Gemini CLI:** [`GEMINI.md`](GEMINI.md).
- **Codex / Cursor / others:** this file is your entry point; use the docs index above.
