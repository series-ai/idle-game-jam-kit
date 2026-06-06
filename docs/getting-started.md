# Getting Started

Clone the kit, boot it, and build your own idle game on top of it.

The kit wires up the Run.Game SDK for you: saving, offline progress against server time, in-app purchases, and rewarded ads. `npm run dev` boots a two-tab skeleton: a minimal idle clicker (one generator you can buy, collect, and automate) and an SDK panel that exercises the service wrappers so you can see them working. The skeleton is a starting point to replace with your own game.

---

## Prerequisites

- **Node 20 or newer.** The Vite scaffold and Rundot SDK both require modern Node.
- **The Rundot CLI.** Install one-liners are in [`.rundot-docs/rundot-developer-platform/getting-started.md`](../.rundot-docs/rundot-developer-platform/getting-started.md). On Windows: `irm https://github.com/series-ai/rundot-cli-releases/releases/latest/download/install.ps1 | iex`. macOS / Linux: the equivalent in the same doc.
- **A Rundot account.** The CLI prompts on first run; sign in via the standard flow.

---

## Steps

```bash
# 1. Clone the kit into a new project
git clone https://github.com/series-ai/idle-game-jam-kit.git my-idle-game
cd my-idle-game

# 2. Install dependencies. The SDK's postinstall script regenerates .rundot-docs/ locally.
npm install

# 3. REQUIRED. The kit ships no game ID, so this creates yours and writes it
#    to game.config.prod.json. Must run before `npm run dev`. Rename later anytime.
rundot init

# 4. Boot the dev sandbox.
npm run dev
```

Step 4 opens a URL the CLI prints. You'll see the Run.Game playground sandbox hosting the kit's two-tab skeleton. The **Game** tab is a one-generator clicker: buy a level, collect what it produces, hire a manager to automate it. The **SDK** tab shows the service wrappers running: server time, environment, rewarded ads, and save storage.

### Game-jam entry

`game.config.prod.json` ships `"kitId": "idle-hands"`. `rundot init` reads it and stamps your new game with that kit id, which is how a published game auto-enters the matching Game Jam leaderboard while the jam's submission window is open. Leave it in place to compete; remove the line if you don't want the game tied to the jam.

---

## Make it yours

There are two ways in.

- **Start from the skeleton** — edit `src/skeleton/*`. It already wires one generator into the store, formats numbers, and mounts the welcome-back modal. Add generators, rename things, and grow it into your game.
- **Pull from the parts bin** — `src/idle/*` holds the idle mechanics (managers, prestige, piggy bank, daily gift, and more). Take what you want and compose your own game against them. The catalog is in [`primitives-guide.md`](primitives-guide.md).

Either way, all SDK access goes through `src/services/*`. Don't call `RundotGameAPI.*` from your app code.

**Tune without guessing.** In dev (or any build opened with `?debug` in the URL), go to Profile → "Open Debug Console" → the **Tune** tab. Edit the generator's cost/rate/multiplier and the global balance knobs and the running game reflects it instantly. When it feels right, hit **Export tuned config** and paste the result back into your content files.

To understand the kit before changing it:

1. [`sdk-wiring.md`](sdk-wiring.md) — what's pre-wired and where to extend.
2. [`toggling-modules.md`](toggling-modules.md) — how to enable, disable, or replace any kit module.
3. [`../src/idle/README.md`](../src/idle/README.md) — the module implementation index.
4. [`idle-genre.md`](idle-genre.md) — optional. A short note on the idle genre with a few games worth playing.

---

## Deploying

The skeleton's **SDK** tab is a developer diagnostic, not a player-facing surface. The kit gates it on `isDev()`, so it never shows in a deployed build — you don't have to do anything to keep it away from players. To drop it from the bundle entirely, remove the `sdk` entry from the `ALL_TABS` array and the `<SdkPanelTab />` branch in [`../src/skeleton/SkeletonApp.tsx`](../src/skeleton/SkeletonApp.tsx), then delete `SdkPanelTab.tsx`. Replacing the skeleton with your own game removes it too.

```bash
rundot deploy
```

Builds and uploads to your Rundot project. The CLI prints a share URL when done. Full deploy guide in [`.rundot-docs/rundot-developer-platform/deploying-your-game.md`](../.rundot-docs/rundot-developer-platform/deploying-your-game.md).

---

## Building with an AI assistant

If you're coding with Claude Code, Cursor, Gemini, or another agent, the repo ships orientation files — [`../AGENTS.md`](../AGENTS.md), [`../CLAUDE.md`](../CLAUDE.md), [`../GEMINI.md`](../GEMINI.md) — that point your assistant at the architecture, the SDK doc index, and the optional genre note. Start your assistant by having it read `AGENTS.md`; it'll then know the three-layer rule, the feature-flag pattern, and where the SDK reference lives, so it can help you build *your* game.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `npm install` fails with peer-dep warnings about `@series-inc/rundot-game-sdk` | Node version too old | Upgrade to Node 20+ |
| `.rundot-docs/` is missing after `npm install` | SDK postinstall didn't run (skipped via `--ignore-scripts` or pnpm strict mode) | Reinstall with `npm install` (no flags) or run the SDK's postinstall manually |
| `rundot init` prompts for login every time | CLI credential cache not persisted | See [`.rundot-docs/rundot-developer-platform/troubleshooting.md`](../.rundot-docs/rundot-developer-platform/troubleshooting.md) |
| `npm run dev` boots but the sandbox shows a blank page | `game.config.prod.json` missing or malformed (likely `rundot init` skipped) | Run `rundot init` |
| Port conflict on `npm run dev` | Another Vite or Rundot session already on the default port | Stop the other session or set a different port via `vite.config.ts` |

SDK-side troubleshooting lives in [`.rundot-docs/rundot-developer-platform/troubleshooting.md`](../.rundot-docs/rundot-developer-platform/troubleshooting.md) and [`.rundot-docs/rundot-developer-platform/error-handling.md`](../.rundot-docs/rundot-developer-platform/error-handling.md).
