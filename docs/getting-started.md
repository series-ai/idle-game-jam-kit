# Getting Started

**Status:** Placeholder. Real walkthrough lands in Phase 7 once the demo game is shippable. This file exists so the doc index has no broken links and so the next session knows the slot.

---

## Target shape (the < 60-minute clone-to-playable walkthrough)

1. **Install prereqs** — Node 20+, the Rundot CLI (`irm https://github.com/series-ai/rundot-cli-releases/releases/latest/download/install.ps1 | iex` on Windows or the equivalent macOS/Linux script).
2. **Clone the kit** — `git clone https://github.com/series-ai/idle-game-jam-kit.git my-idle-game && cd my-idle-game`
3. **Install deps** — `npm install`
4. **`rundot init`** — generates `game.config.prod.json` with your project ID. Pick a working title.
5. **`npm run dev`** — boots Vite + the Rundot playground sandbox. Open the URL the CLI prints.
6. **See Slow Pour running** — the demo coffee-roastery idle. Walk it for ~5 minutes to first prestige.
7. **Reskin or reset** — either edit `src/demo/content/*` and `src/demo/theme/*` to make Slow Pour into *your* game (the fast path), or delete `src/demo/` and replace `src/App.tsx` with your own root component composed from `src/idle/*` primitives (the clean-slate path).
8. **`rundot deploy`** when ready to share.

Total target time: 60 minutes from `git clone` to a playable themed idle in the Rundot sandbox.

---

## What lands in Phase 7

- Screenshots at each step
- A real Slow Pour walkthrough with timing benchmarks
- The reskin walkthrough (edit X, see Y change) for the most common 3 reskin moves
- The primitives walkthrough (delete X, compose Y) end-to-end
- Troubleshooting section for the most common setup gaps (Rundot auth, port conflicts, npm install pnpm-workspace gotcha)
