# Getting Started

A working onramp into the Idle Game Jam Kit. This doc has two modes:

- **If you're a creator** (a human about to build an idle game with this kit) — start at [Creator quickstart](#creator-quickstart).
- **If you're an agent harness** (Claude / Codex / Gemini / Copilot helping a creator build) — start at [Agent quickstart](#agent-quickstart).

> **Phase 2 status.** This doc is functional today but not polished. The 60-minute clone-to-playable walkthrough lands in Phase 7 once the Slow Pour demo ships. Today, `npm run dev` boots the template scaffold; the idle modules are not built yet. See [`docs/PLAN.md`](PLAN.md) for current phase.

---

## Creator quickstart

### Prereqs

- **Node 20 or newer.** The Vite scaffold and Rundot SDK both require modern Node.
- **A Rundot CLI install.** One-liner install scripts in [`.rundot-docs/rundot-developer-platform/getting-started.md`](../.rundot-docs/rundot-developer-platform/getting-started.md). On Windows: `irm https://github.com/series-ai/rundot-cli-releases/releases/latest/download/install.ps1 | iex`. macOS / Linux: equivalent in the same doc.
- **A Rundot account.** The CLI prompts on first run; sign in via the standard flow.
- **Optional: an agent harness configured for this project.** The repo ships harness-portable docs (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`) so any harness can pick up the codebase.

### Steps

```bash
# 1. Clone the kit into a new project
git clone https://github.com/series-ai/idle-game-jam-kit.git my-idle-game
cd my-idle-game

# 2. Install dependencies. The SDK's postinstall script regenerates .rundot-docs/ locally.
npm install

# 3. Initialize a Rundot game for your project. Pick a working title; you can rename later.
rundot init

# 4. Boot the dev sandbox.
npm run dev
```

Step 4 opens a URL the CLI prints. You'll see the Run.Game playground sandbox hosting the kit. At Phase 1 (today), this shows the template scaffold. At Phase 6+ (after the demo lands), it shows the Slow Pour coffee-roastery idle game.

### What you do next depends on what phase the kit is in

**Today (Phase 2):** the kit is the scaffold + the architecture docs. To start building, read:

1. [`AGENTS.md`](../AGENTS.md) — project intro + doc index.
2. [`docs/idle-design.md`](idle-design.md) — the genre canon. Twelve rules and twelve antipatterns. Read this before deviating from the kit's defaults.
3. [`docs/sdk-wiring.md`](sdk-wiring.md) — what's pre-wired and where to extend.
4. [`docs/toggling-modules.md`](toggling-modules.md) — how to enable, disable, or replace any kit module.
5. [`docs/prd.md`](prd.md) — the source-of-truth product spec. Dense; use as a reference, not cover-to-cover reading.

**After Phase 6 (when Slow Pour ships):**

- The dev sandbox will show a playable coffee-roastery idle game out of the box.
- You'll have two reskin paths documented:
  - **Fast path** — edit `src/demo/content/*` and `src/demo/theme/*` to make Slow Pour into *your* game. Cheapest delta to playable.
  - **Clean-slate path** — delete `src/demo/`, replace `src/App.tsx`, build directly on `src/idle/*` primitives. More work, more control.
- A reskin guide and a primitives guide will live at [`docs/reskin-guide.md`](reskin-guide.md) and [`docs/primitives-guide.md`](primitives-guide.md) (Phase 7).

### Deploying

```bash
rundot deploy
```

Builds and uploads to your Rundot project. The CLI prints a share URL when done. Full deploy guide in [`.rundot-docs/rundot-developer-platform/deploying-your-game.md`](../.rundot-docs/rundot-developer-platform/deploying-your-game.md).

---

## Agent quickstart

You are an agent harness picking up the Idle Game Jam Kit. The repo is harness-portable — `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` all point you to the same place. Same instructions for all harnesses.

### Read order

1. [`AGENTS.md`](../AGENTS.md) — orienting intro, working conventions, doc index.
2. [`docs/HANDOFF.md`](HANDOFF.md) — self-contained brief for a fresh session. Has "where to start", "what's done", "what's next", and the kickoff prompt.
3. [`docs/PLAN.md`](PLAN.md) — phase list with current status. Tells you what phase the kit is in and what's gated on what.
4. [`docs/idle-design.md`](idle-design.md) — genre canon. **Read this before designing any idle mechanic.** Twelve rules; agent decisions should be defensible against this doc.
5. [`docs/sdk-wiring.md`](sdk-wiring.md) — which SDK surfaces are pre-wired, how the kit wants you to use them, and the kit-vs-PRD API path differences (the PRD uses `RundotAPI.*` but the actual SDK is `RundotGameAPI.*` — the wrappers in `src/services/*` hide this).
6. [`docs/toggling-modules.md`](toggling-modules.md) — the kit's module dependency graph and boot-time conflict validator.
7. [`docs/prd.md`](prd.md) — full product spec. Treat as authoritative on implementation contracts; treat [`docs/idle-design.md`](idle-design.md) as authoritative on design intent.

The kit's reference docs for the SDK itself live at [`.rundot-docs/rundot-developer-platform/api/`](../.rundot-docs/). These are regenerated on `npm install`. When [`docs/sdk-wiring.md`](sdk-wiring.md) seems inconsistent with the SDK, the SDK is the truth and the wiring doc needs updating.

### Working mode

- **Default to collaborative mode.** Brainstorm intent with the creator in-session, then plan together. Specs at `.agent-docs/planning/spec.md`, plans at `.agent-docs/planning/plan.md`.
- **Switch to autonomous mode** only on explicit trigger ("run autonomously" / "plan and build X" / "set and forget"). Spawn the `autobots-harness` planning team to write the spec and plan without the creator, then execute.
- **Brainstorming rules:** one question per message, always recommend an answer, explore the codebase before asking ("can grep answer it?"), walk the decision tree upstream-first.

### Conventions

- No emojis in output unless explicitly requested.
- Worktree-based feature work by default (`/start`). Don't auto-push. No Co-Authored-By trailers.
- Be direct and opinionated. Always recommend an answer when asking a question.
- Three-layer architecture is sacred: `src/idle/*` (primitives) ↔ `src/services/*` (SDK wrappers) ↔ `src/demo/*` (theme). App and demo code never calls `RundotGameAPI.*` directly.
- No copyrighted names. Competitor games appear in PRD research citations only. Never in module names, demo content, or code copy.

---

## Troubleshooting

The full troubleshooting guide lands in Phase 7. Common failure modes seen so far:

| Symptom | Likely cause | Fix |
|---|---|---|
| `npm install` fails with peer-dep warnings about `@series-inc/rundot-game-sdk` | Node version too old | Upgrade to Node 20+ |
| `.rundot-docs/` is missing after `npm install` | SDK postinstall script didn't run (skipped via `--ignore-scripts` or pnpm strict mode) | Reinstall with `npm install` (no flags) or run the SDK's postinstall manually |
| `rundot init` prompts for Rundot login every time | CLI credential cache not persisted | See [`.rundot-docs/rundot-developer-platform/troubleshooting.md`](../.rundot-docs/rundot-developer-platform/troubleshooting.md) |
| `npm run dev` boots but the sandbox shows a blank page | `game.config.prod.json` missing or malformed (likely `rundot init` skipped) | Run `rundot init` |
| Port conflict on `npm run dev` | Another Vite or Rundot session already running on the default port | Stop the other session or set a different port via `vite.config.ts` |

SDK-side troubleshooting lives in [`.rundot-docs/rundot-developer-platform/troubleshooting.md`](../.rundot-docs/rundot-developer-platform/troubleshooting.md) and [`.rundot-docs/rundot-developer-platform/error-handling.md`](../.rundot-docs/rundot-developer-platform/error-handling.md).

---

## What lands in Phase 7

The polished version of this doc, with:

- Real screenshots at each step.
- A Slow Pour walkthrough from `git clone` to first prestige with timing benchmarks ("you should hit the first manager around minute 3; if you don't, the cost curve is mistuned — check the debug console").
- The reskin guide (`docs/reskin-guide.md`) with "edit X, see Y change" examples for the three most common reskin moves.
- The primitives guide (`docs/primitives-guide.md`) with a clean-slate build from `src/idle/*` end-to-end.
- A real troubleshooting section based on jam-participant friction reports.

For now, this doc is enough to clone the kit, boot the sandbox, and start reading the architecture docs.
