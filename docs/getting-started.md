# Getting Started

A working onramp into the Idle Game Jam Kit. This doc has two modes:

- **If you're a creator** (a human about to build an idle game with this kit) — start at [Creator quickstart](#creator-quickstart).
- **If you're an agent harness** (Claude / Codex / Gemini / Copilot helping a creator build) — start at [Agent quickstart](#agent-quickstart).

> **Status.** The kit is built and playable. `npm run dev` boots the Slow Pour demo — a full coffee-roastery idle with generators, managers, prestige, offline accrual, piggy bank, flyby microevents, daily gift, and a 4-tab shell. Reskin and primitives walkthroughs are in [`reskin-guide.md`](reskin-guide.md) and [`primitives-guide.md`](primitives-guide.md). See [`docs/PLAN.md`](PLAN.md) for phase status.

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

Step 4 opens a URL the CLI prints. You'll see the Run.Game playground sandbox hosting the kit — a playable Slow Pour coffee-roastery idle: buy generators, hire managers, prestige, claim offline gains, break the piggy bank.

### Make it yours — two paths

- **Reskin (fast path)** — edit `src/demo/content/*` and `src/demo/theme/*` to turn Slow Pour into *your* game without touching mechanics. Step-by-step in [`reskin-guide.md`](reskin-guide.md).
- **Primitives (clean slate)** — delete `src/demo/`, repoint `src/App.tsx`, and compose your own game from `src/idle/*`. Step-by-step in [`primitives-guide.md`](primitives-guide.md).

To understand the kit before changing it:

1. [`AGENTS.md`](../AGENTS.md) — project intro + doc index.
2. [`docs/idle-design.md`](idle-design.md) — the genre canon. Twelve rules and twelve antipatterns. Read this before deviating from the kit's defaults.
3. [`docs/sdk-wiring.md`](sdk-wiring.md) — what's pre-wired and where to extend.
4. [`docs/toggling-modules.md`](toggling-modules.md) — how to enable, disable, or replace any kit module.
5. [`src/idle/README.md`](../src/idle/README.md) — the module implementation index.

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

Common failure modes:

| Symptom | Likely cause | Fix |
|---|---|---|
| `npm install` fails with peer-dep warnings about `@series-inc/rundot-game-sdk` | Node version too old | Upgrade to Node 20+ |
| `.rundot-docs/` is missing after `npm install` | SDK postinstall script didn't run (skipped via `--ignore-scripts` or pnpm strict mode) | Reinstall with `npm install` (no flags) or run the SDK's postinstall manually |
| `rundot init` prompts for Rundot login every time | CLI credential cache not persisted | See [`.rundot-docs/rundot-developer-platform/troubleshooting.md`](../.rundot-docs/rundot-developer-platform/troubleshooting.md) |
| `npm run dev` boots but the sandbox shows a blank page | `game.config.prod.json` missing or malformed (likely `rundot init` skipped) | Run `rundot init` |
| Port conflict on `npm run dev` | Another Vite or Rundot session already running on the default port | Stop the other session or set a different port via `vite.config.ts` |

SDK-side troubleshooting lives in [`.rundot-docs/rundot-developer-platform/troubleshooting.md`](../.rundot-docs/rundot-developer-platform/troubleshooting.md) and [`.rundot-docs/rundot-developer-platform/error-handling.md`](../.rundot-docs/rundot-developer-platform/error-handling.md).

---

## Still to add (nice-to-have, not blocking)

- Real screenshots at each step.
- Timing benchmarks for the Slow Pour walkthrough ("first manager around minute 3; if not, retune live in the debug console's Tune tab — Profile → Open Debug Console").
- A troubleshooting section expanded from real jam-participant friction reports.

The reskin and primitives walkthroughs are done: [`reskin-guide.md`](reskin-guide.md), [`primitives-guide.md`](primitives-guide.md).
