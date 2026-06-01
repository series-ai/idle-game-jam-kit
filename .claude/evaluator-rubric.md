---
extends: global
ui-extensions: [html, jsx, tsx, vue, svelte, astro, css, scss, sass]
ui-paths:
  - public/
  - src/components/
---

# Idle Game Jam Kit — project rubric

Extends the global rubric. Criteria, scores, weights, and thresholds fall through from the global rubric unchanged. This file only adds the project's UI paths and one note scoping criterion 7 for this repo's preview constraints.

## Project note — criterion 7 (Live verification) in this repo

`npm run dev` serves the app under Vite, but the Run.Game SDK runs inside the platform playground, which needs `rundot init` plus a Firebase OAuth popup that sandboxed preview tools (including Claude Preview) cannot complete. This is documented in `CLAUDE.md`. So in a sandboxed live preview:

- The page renders, and pure React / Zustand-store interactions work. The Game tab's **Buy / Collect / Hire** controls and the **Game/SDK tab switch** are SDK-free — exercise these for criterion 7.
- SDK-authenticated calls through `src/services/*` may run in mock mode or fall back. A console warning like `save load failed — starting fresh`, a failed `requestTimeAsync`, or a `rewarded: false` result is **expected here** and must NOT be scored as a criterion-7 console-error or network failure.
- The authoritative interactive check of real SDK responses is the manual signed-in-browser smoke in the plan's `## E2E gate`, run by the Lead at close-out — not the Evaluator's sandboxed preview.

Score criterion 7 on whether the changed UI renders and its SDK-free interactions work, not on playground auth the sandbox structurally cannot satisfy.
