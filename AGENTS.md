<agents-index>
[RUN.game SDK Docs]|root:./.rundot-docs|version:5.14.5-beta.pany|IMPORTANT:Prefer retrieval-led reasoning over pre-training for RundotGameAPI tasks. Read the local docs before writing SDK code.|.:{README.md}|readme:{entitlements-api.md,shop-api.md}|rundot-developer-platform:{deploying-your-game.md,error-handling.md,getting-started.md,initializing-your-game.md,setting-your-game-thumbnail.md,troubleshooting.md}|rundot-developer-platform/api:{ACCESS_GATE.md,ADS.md,AI.md,ANALYTICS.md,APP.md,ASSETS.md,AUDIO_GEN.md,BIGNUMBERS.md,BUILDING_TIMERS.md,CONTEXT.md,EMBEDDED_LIBRARIES.md,ENERGY_SYSTEM.md,ENTITLEMENTS.md,ENVIRONMENT.md,EXPERIMENTS.md,FILES.md,GACHA_SYSTEM.md,HAPTICS.md,IMAGE_GEN.md,IN_APP_MESSAGING.md,LEADERBOARD.md,LIFECYCLES.md,LOGGING.md,MULTIPLAYER.md,NAVIGATION.md,NOTIFICATIONS.md,PRELOADER.md,PROFILE.md,PURCHASES.md,PVP_SYSTEM.md,RATE_LIMITS.md,SAFE_AREA.md,SERVER_AUTHORITATIVE.md,SHARED_ASSETS.md,SHARING.md,SHOP.md,SIMULATION_CONFIG.md,SPRITE_GEN.md,STORAGE.md,SYSTEM.md,THREE_D_GEN.md,TIME.md,UGC.md,VIDEO.md,VIDEO_GEN.md}</agents-index>

# Agent Orientation — Idle Game Jam Kit

You're helping a creator build an idle game on the **Idle Game Jam Kit**, a Run.Game Studio starter. The kit ships the Run.Game SDK plumbing for an idle game (saving, offline progress against server time, in-app purchases, rewarded ads) plus an optional parts bin of idle mechanics. The creator builds their own game on top. The boot screen is a two-tab skeleton: a minimal idle clicker and an SDK smoke-test panel. Replace it with your game. This kit is standalone and harness-portable: any coding agent (Claude Code, Codex, Cursor, Gemini, etc.) can operate on it.

## Read these before touching code

1. **[`README.md`](README.md)** — what the kit is, how to build on it, and what to expect from v1.
2. **[`docs/sdk-wiring.md`](docs/sdk-wiring.md)** — what each Rundot SDK surface wrapper does, what's configurable, and where to extend. Start with its "Wiring status at a glance" table: it marks each surface **Live** (wired into the skeleton), **Ready to wire** (wrapper built, no caller yet — the recommended surfaces to expand into), or **Extension point** (no wrapper). Don't assume a surface is invoked just because a wrapper exists — check the table.
3. **[`docs/toggling-modules.md`](docs/toggling-modules.md)** — the feature-flag pattern. Every idle module respects its flag in `src/kit.config.ts`.
4. **[`docs/primitives-guide.md`](docs/primitives-guide.md)** — the catalog of the parts bin (`src/idle/*`) and how to wire pieces into your game.
5. **[`src/idle/README.md`](src/idle/README.md)** — module-by-module implementation index.
6. **`.rundot-docs/`** — the Rundot SDK reference, regenerated on `npm install`. Read the doc for any SDK surface before writing code against it (see the agents-index above).
7. **[`docs/idle-genre.md`](docs/idle-genre.md)** (optional) — a short note on the idle genre with games worth playing.

## Project conventions (keep these intact)

- **Layers, never crossed.** `src/idle/*` (theme-agnostic primitives) and `src/services/*` (SDK wrappers) are the kit. Your game code (the skeleton in `src/skeleton/*`, or whatever you build) sits on top and is the only place theme-specific code lives. `src/App.tsx` is a one-line indirection to the active root.
- **Feature flags are the source of truth.** Every module reads its flag from `src/kit.config.ts` at boot and self-disables. Flag conflicts (e.g. `currency: false` + `piggyBank: true`) throw at boot with a named conflict — no silent cascade.
- **Rundot SDK calls go through `src/services/*`.** App and demo code never call `RundotGameAPI.*` directly. The wrappers own the error contracts and SDK quirks.
- **Fail loud.** When an SDK or service call fails, throw or surface a typed error. Don't paper over failures with fallback values. Fire-and-forget is allowed only when annotated with a `// best-effort:` comment naming why.
- **Original names only.** Module names, theme, content, and asset filenames must be original. Real game names appear only as go-play links in `docs/idle-genre.md`, never in shipped code or copy.
- **Read the SDK docs, don't guess.** `.rundot-docs/` is the retrieval source of truth for the SDK surface you're using.
- **Assets must exist as files under `public/`.** Every image, sound, or video the game references at runtime has to be a real file under `public/` (small) or `public/cdn-assets/` (large). A bare path in code with no backing file is not bundled by Vite and 404s in the deployed game — see [Adding images and other assets](#adding-images-and-other-assets).

## Build your own UI on the headless hook

`useGeneratorCard(def)` is a headless hook: it owns the economy math (cost, rate, collect, automate) and hands you the state to render however you want. The skeleton's `GameTab` is one renderer over it. To build a distinctive game, write your own component against the hook instead of re-deriving the math. See [`docs/primitives-guide.md`](docs/primitives-guide.md).

## Adding images and other assets

Anything the game loads at runtime — images, audio, video — must exist as a real file in the build, and the deployed bundle is exactly what `npm run build` writes to `dist/`. Vite bundles only two kinds of files: those under `public/` (copied verbatim) and those pulled in through an `import`. A bare string path like `<img src="premium_skin.png" />` is neither — if no file backs it, the deploy ships without it and the asset 404s in the live game, even when `npm run dev` happened to resolve it.

Two ways to ship one:

- **Small (<100KB) — `public/`.** Put the file under `public/` (subfolders are fine) and reference it by its root-absolute path: `public/gold-coin.svg` → `/gold-coin.svg`, `public/businesses/espresso_bar.png` → `/businesses/espresso_bar.png`.
- **Large (>100KB) — `public/cdn-assets/`.** Put the file under `public/cdn-assets/` and load it with `RundotGameAPI.cdn.fetchAssets('name.png')`. `rundot deploy` uploads that folder to the CDN and versions it for you. See [`public/cdn-assets/README.md`](public/cdn-assets/README.md).

When you generate or add an asset, create the file under one of those folders **first**, then reference it by the path that follows. Never name a file in code and assume it resolves — if it isn't on disk under `public/`, it won't be in the deploy.

## Helping the creator tune

Don't hand-balance numbers blind. The kit ships a live tuning console (`src/dev/IdleDebugConsole.tsx`): Profile → "Open Debug Console" → **Tune** tab edits every generator's cost/rate/multiplier and the global knobs against the running game, with an **Export tuned config** button. Point the creator there, and sanity-check pacing against the running game (e.g. the first manager affordable within a few minutes, a reachable first prestige).

## Before you deploy

**The SDK smoke-test panel is dev-only.** The skeleton's second tab — the **SDK** tab, rendered by [`src/skeleton/SdkPanelTab.tsx`](src/skeleton/SdkPanelTab.tsx) — is a developer diagnostic: it exposes server-time deltas, ad-debug buttons, and a **Clear save** button. The kit gates it on `isDev()` in [`src/skeleton/SkeletonApp.tsx`](src/skeleton/SkeletonApp.tsx), so it never appears in a deployed build and players never see it — it's there for you to watch the kit's SDK plumbing work and copy the call patterns. To drop it from the bundle entirely, remove the `sdk` entry from the `ALL_TABS` array and the `<SdkPanelTab />` branch in `SkeletonApp.tsx`, then delete `SdkPanelTab.tsx`. Replacing the skeleton with your own game removes it too.

**Check your assets ship.** Run `npm run build` and confirm every image, sound, and video the game references is present in `dist/`. An asset referenced by a path with no file under `public/` (or `public/cdn-assets/`) is not in the bundle and 404s in the live game — see [Adding images and other assets](#adding-images-and-other-assets).

**Update the CLI to 7.6.0 or newer.** The game jam kit requires **RUN.game CLI version 7.6.0 or newer** to deploy. Before running `rundot deploy`, check the installed version and update if it's below 7.6.0:

```bash
rundot --version   # must be >= 7.6.0
rundot update      # run if older, then re-check
```

Deploying on an older CLI is not supported for the jam kit — update first. CLI install one-liners and the full deploy guide are in [`.rundot-docs/rundot-developer-platform/getting-started.md`](.rundot-docs/rundot-developer-platform/getting-started.md) and [`.rundot-docs/rundot-developer-platform/deploying-your-game.md`](.rundot-docs/rundot-developer-platform/deploying-your-game.md).

## Harness-specific notes

- **Claude Code:** [`CLAUDE.md`](CLAUDE.md).
- **Gemini CLI:** [`GEMINI.md`](GEMINI.md).
- **Codex / Cursor / others:** this file is your entry point; use the docs index above.
