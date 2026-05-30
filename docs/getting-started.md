# Getting Started

A working onramp into the Idle Game Jam Kit: clone it, boot the demo, and turn it into your own idle game.

The kit is built and playable. `npm run dev` boots **Slow Pour** — a full coffee-roastery idle with businesses on a map, managers, prestige, offline accrual, a piggy bank, a daily gift, and a 4-tab shell. From there you reskin it, rebuild from primitives, or toggle modules off.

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

Step 4 opens a URL the CLI prints. You'll see the Run.Game playground sandbox hosting the kit — a playable Slow Pour coffee-roastery idle: buy businesses, hire managers, prestige, claim offline gains, break the piggy bank.

### Game-jam entry

`game.config.prod.json` ships `"kitId": "idle-hands"`. `rundot init` reads it and stamps your new game with that kit id, which is how a published game auto-enters the matching Game Jam leaderboard while the jam's submission window is open. Leave it in place to compete; remove the line if you don't want the game tied to the jam.

---

## Make it yours — three paths

- **Reskin (fast path)** — rename the businesses, repaint the theme, retune the numbers. Everything you touch is in `src/demo/*`; mechanics stay untouched. Step-by-step in [`reskin-guide.md`](reskin-guide.md).
- **Primitives (clean slate)** — delete `src/demo/`, repoint `src/App.tsx`, and compose your own game from `src/idle/*`. Step-by-step in [`primitives-guide.md`](primitives-guide.md).
- **Toggle modules** — flip flags in [`src/kit.config.ts`](../src/kit.config.ts) to turn any module off. See [`toggling-modules.md`](toggling-modules.md).

**Tune without guessing.** In dev (or any build opened with `?debug` in the URL), go to Profile → "Open Debug Console" → the **Tune** tab. Edit each business's cost/rate/multiplier and the global balance knobs and the running game reflects it instantly. When it feels right, hit **Export tuned config** and paste the result back into your content files.

To understand the kit before changing it:

1. [`idle-design.md`](idle-design.md) — the genre canon: twelve rules and twelve antipatterns. Read this before deviating from the kit's defaults.
2. [`sdk-wiring.md`](sdk-wiring.md) — what's pre-wired and where to extend.
3. [`toggling-modules.md`](toggling-modules.md) — how to enable, disable, or replace any kit module.
4. [`../src/idle/README.md`](../src/idle/README.md) — the module implementation index.

---

## Deploying

```bash
rundot deploy
```

Builds and uploads to your Rundot project. The CLI prints a share URL when done. Full deploy guide in [`.rundot-docs/rundot-developer-platform/deploying-your-game.md`](../.rundot-docs/rundot-developer-platform/deploying-your-game.md).

---

## Building with an AI assistant

If you're coding with Claude Code, Cursor, Gemini, or another agent, the repo ships orientation files — [`../AGENTS.md`](../AGENTS.md), [`../CLAUDE.md`](../CLAUDE.md), [`../GEMINI.md`](../GEMINI.md) — that point your assistant at the architecture, the SDK doc index, and the design playbook. Start your assistant by having it read `AGENTS.md`; it'll then know the three-layer rule, the feature-flag pattern, and where the SDK reference lives, so it builds *your* game instead of fighting the kit's conventions.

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
