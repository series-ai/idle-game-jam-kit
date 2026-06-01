---
task: 04
status: accepted
closed_at: 2026-06-01T18:45:20Z
---

## Iteration 1 — Generator handoff (11:41:25)

### What was built

`src/skeleton/SkeletonApp.tsx` — the kit's new default app root. It builds the game store once from `SKELETON_GENERATOR` (stored in a `useRef` so it survives re-renders), wires `useGameRuntime(store)` for save/offline accrual, renders a two-tab shell (Game / SDK) using the inline bottom-nav pattern, and conditionally mounts `WelcomeBackModal` when `offline` gains exist (with a rewarded-ad "watch for 2×" path via `presentRewardedAd`). `src/App.tsx` now re-exports `SkeletonApp as default` (replacing the demo re-export). Wrote `src/skeleton/SkeletonApp.test.tsx` first (TDD), mocking `useGameRuntime` so no SDK is hit in the unit test.

### How to verify

- `npm test -- src/skeleton/SkeletonApp.test.tsx` → PASS (1 test, 75ms). Asserts the default render shows the Game tab (`getByText('Generator')`) and that clicking the SDK nav button reveals the panel (`getByText(/^Server time$/i)`).
- `npm run typecheck` → PASS, exit 0 (no output from `tsc --noEmit`). Confirms the `App.tsx` repoint and `SkeletonApp` typecheck clean against the accepted Task 2/3 components and the `useGameRuntime`/`createGameStore`/`WelcomeBackModal` signatures.
- TDD red step recorded before implementation: `npm test -- src/skeleton/SkeletonApp.test.tsx` → FAIL with `Failed to resolve import "./SkeletonApp"` (module did not yet exist).
- Scope check: `git status --short` shows exactly `src/App.tsx` (M), `src/skeleton/SkeletonApp.tsx` (??), `src/skeleton/SkeletonApp.test.tsx` (??) — all within Owns paths, no overreach.

### Live verification guidance

- Preview URL: per `.claude/launch.json` (`npm run dev`, port 5173).
- Paths to exercise: default render (Game tab), Game↔SDK tab switch (pure React, SDK-free).
- Key interactions:
  - Default render is the **Game** tab: coin balance via `formatBigNumber` ("66.2K Coins" from a loaded save), the Generator card (name "Generator · Lv 0", "0/sec", Collect/Buy ×1—50/Hire Manager—200 controls), the scaffolding-replacement copy, and the two-tab bottom nav with **Game** highlighted in accent.
  - Clicking **SDK** swaps the content to `SdkPanelTab` (Environment/Server time/Rewarded ad/Storage rows) and moves the accent highlight to the SDK nav button. Environment row populated live: "dev true · web true · mobile false · role none · device phone".
  - Clicking **Game** swaps back to the clicker and re-highlights Game. Round-trip confirmed.
- Observed behavior: all three screenshots (default Game, SDK panel after switch, Game after switch-back) rendered correctly. The preview tool returns images inline rather than as savable files, so no PNG was written to `screenshots/`; the Evaluator should capture committed screenshots during its own live verification per the review-trail schema.
- Console (filtered to warn+error): **zero errors.** All entries are `[warn]` originating from the app shell's SDK wiring running in the playground sandbox mock — NOT from `SkeletonApp`/`GameTab`/tab-switch logic:
  - `[kit/sdk] lifecycles:register on{Pause,Sleep,Quit}: TypeError: ... reading '{pause,sleep,quit}Callbacks'` — fires from `src/services/lifecycles.ts:29` via `useGameRuntime.ts:68` (the accepted Task-3 wrapper + runtime); the SDK mock lacks the callback registries.
  - `[RUN:mock] app.getMyRole() returning 'none'` — the SDK mock's expected behavior; matches the Environment row showing "role none".
  - Per the project CLAUDE.md playground-auth note and the per-project rubric note, these sandbox SDK-mock warnings are expected, not defects, and originate from the accepted shell wiring, not this task's UI. The authoritative live SDK check is the manual signed-in-browser smoke at close-out (E2E gate).

### Acceptance criteria self-check

- "SkeletonApp creates the store from SKELETON_GENERATOR, wires useGameRuntime, renders a two-tab nav (Game / SDK), and mounts WelcomeBackModal when offline gains exist" — **met.** Store built via `createGameStore([SKELETON_GENERATOR])` in a ref; `useGameRuntime(store)` wired; two-tab nav rendered; `WelcomeBackModal` conditionally mounted on `offline`.
- "src/App.tsx re-exports SkeletonApp as default (replacing the demo re-export)" — **met.** `export { SkeletonApp as default } from './skeleton/SkeletonApp';` (demo import gone). Demo NOT deleted (that is Task 5, correctly out of scope).
- "SkeletonApp.test.tsx (written first, with useGameRuntime mocked) passes: default Game tab renders the generator; clicking the SDK tab reveals the panel" — **met.** Test written first (red confirmed), runtime mocked, passes.

### Deviations from the plan

- The plan's test asserted `getByText(/Server time/i)` after switching tabs. Run against the accepted Task-3 `SdkPanelTab`, that matcher matches **two** elements — the "Server time" row title AND the "Fetch server time" button — so `getByText` throws "Found multiple elements." I tightened the matcher to the anchored `getByText(/^Server time$/i)`, which uniquely matches the row title and preserves the assertion's intent (the SDK panel rendered after the tab switch). This is a minimal fix to a plan-test defect; the production code (`SkeletonApp.tsx`) and `App.tsx` are verbatim per the plan. An inline comment documents the reason in the test.

### Notes for the Evaluator

- Benign `act()` warning in the unit test: after the synchronous `fireEvent.click` mounts `SdkPanelTab`, that component's `useEffect` (`getMyRole().then(setRole)`) resolves asynchronously, producing a "not wrapped in act(...)" warning. The assertion is satisfied synchronously (the row title renders on mount, not on the async resolve), so the test passes cleanly. The async effect lives in Task 3's accepted `SdkPanelTab`, which is out of this task's Owns paths; wrapping it would require touching that component or over-engineering the test with `waitFor`. Left as-is per the plan's verbatim spec; flagging for transparency.
- The live coin balance ("66.2K Coins") comes from `useGameRuntime` rehydrating a save left in the sandbox's mock storage by prior task verification runs — expected behavior, not a defect. The unit test mocks the runtime so it always starts from the deterministic 50-soft baseline.

## Iteration 1 — Evaluator feedback (18:45:20)

Overall: accepted

### Scores

| Criterion             | Score | Notes                                                                                                  |
| --------------------- | ----- | ------------------------------------------------------------------------------------------------------ |
| Requirements fidelity | 3     | All 3 acceptance bullets met; `SkeletonApp.tsx`/`App.tsx` verbatim per plan; scope clean (no out-of-scope files). |
| Test discipline       | 3     | TDD red step recorded; test exercises the real `SkeletonApp` render + tab-switch + child mounting. Runtime mock is plan-mandated and justified. |
| Verification evidence | 3     | `npm test` (1 test, 75ms PASS) and `npm run typecheck` (exit 0) re-run fresh and confirmed; live guidance provided. |
| Simplicity / YAGNI    | 3     | Minimal, verbatim-to-plan; no dead code, TODOs, or speculative abstraction.                            |
| Security              | 3     | (weight 1 — no boundary code) UI shell only; SDK access via `src/services/*` wrappers; no secrets/injection. |
| Code quality          | 3     | Identifiers read clearly; comments explain WHY; `watchAdForBoost` try/catch falls back to `dismissOffline(false)`. |
| Live verification     | 3     | (weight 3) Preview started; default Game render + Game↔SDK↔Game round-trip exercised; zero console errors. |

### Findings

None — overall accepted.

### Live verification

- Preview started: `preview_start` (`dev` config, `npm run dev`, port 5173); served 200 after ~7s poll. serverId `f9ea79ee`.
- Paths exercised:
  - Default render: confirmed Game tab is the default (`tab` initial state `'game'`) — coin balance "66.2K Coins" (rehydrated mock save), Generator card ("Generator · Lv 0", "0/sec", Collect 0 / Buy ×1—50 / Hire Manager—200), scaffolding-replacement copy, two-tab bottom nav with **Game** highlighted (font-weight 700, accent `rgb(91,140,255)`).
  - Game → SDK: clicked the SDK nav button; content swapped to `SdkPanelTab` (Environment / Server time / Rewarded ad / Storage rows), Environment row populated live ("dev true · web true · mobile false · role none · device phone"), accent moved to the SDK button.
  - SDK → Game: clicked the Game nav button; verified settled DOM via `preview_eval` — `scaffoldingVisible: true`, `plumbingVisible: false`, Game button active (weight 700, accent), SDK dimmed (weight 400). Round-trip confirmed. (An initial `preview_eval` read returned stale `false/false` because it read state in the same synchronous tick as the click-triggered `setState`; the settled re-read and the back-to-Game screenshot both confirm the round-trip works.)
- Screenshots: returned inline by Claude Preview (JPEG, not file-writable) — 3 captures recorded inline this turn: default Game tab, SDK panel after switch, Game tab after switch-back. No PNGs written to `screenshots/` (the preview tool does not expose savable files).
- Console: 0 errors. All `[warn]` entries fall in the project rubric's expected-sandbox carve-out: `[kit/sdk] lifecycles:register on{Pause,Sleep,Quit}: TypeError ... reading '{pause,sleep,quit}Callbacks'` (originates from `src/services/lifecycles.ts:29` via `useGameRuntime.ts:68` — the accepted Task-3 runtime layer, not this task's code) and `[RUN:mock] app.getMyRole() returning 'none'` (SDK mock's expected behavior, matches the "role none" Environment row).
- Network: no failures observed (no errors logged).
- Observations:
  - The changed UI (`SkeletonApp` shell) renders and its SDK-free interactions (default render + Game/SDK tab switch) work end to end.
  - Tab-switch is pure React state (`{tab === 'game' ? <GameTab/> : <SdkPanelTab/>}`); accent-on-active-tab tracks correctly in both directions.
  - No warning or error originates from `SkeletonApp.tsx` or `App.tsx`; all warnings trace to the accepted shell/runtime wiring and the playground SDK mock.
- Subagent dispatched: no — inline sufficed (single 2-state interaction path).

### Notes

- Test-matcher deviation accepted: the plan's `getByText(/Server time/i)` matches two elements in the accepted Task-3 `SdkPanelTab` (the "Server time" row title at line 59 and the "Fetch server time" button at line 60), so `getByText` throws "Found multiple elements." The Generator's anchored `getByText(/^Server time$/i)` is a minimal, documented fix to a genuine plan-test defect and preserves the assertion's intent (SDK panel rendered after the switch). Confirmed against source.
- The benign `act()` warning in the unit test originates from Task-3's `SdkPanelTab` async `useEffect` (`getMyRole().then(setRole)`), which is out of this task's Owns paths; the assertion resolves synchronously and the test passes cleanly. Not scored against this task.

## Acceptance (18:45:20)

### Summary

`SkeletonApp` (new default app root) builds the game store from `SKELETON_GENERATOR` in a `useRef`, wires `useGameRuntime` for save/offline accrual, renders a two-tab Game/SDK shell with the inline bottom-nav pattern, and conditionally mounts `WelcomeBackModal` on offline gains with a rewarded-ad "watch for 2×" path. `src/App.tsx` now re-exports `SkeletonApp as default` (demo re-export gone; the demo itself is left for Task 5). Accepted in 1 iteration — production code verbatim per plan; the only deviation is a tightened test matcher correcting a plan-test defect.

### Final scores

| Criterion             | Score | Notes                                                                 |
| --------------------- | ----- | --------------------------------------------------------------------- |
| Requirements fidelity | 3     | All acceptance bullets met; scope clean.                              |
| Test discipline       | 3     | TDD; real render + tab-switch exercised.                              |
| Verification evidence | 3     | `npm test` + `npm run typecheck` re-run fresh, both PASS.             |
| Simplicity / YAGNI    | 3     | Minimal, verbatim to plan.                                            |
| Security              | 3     | (weight 1 — no boundary code)                                         |
| Code quality          | 3     | Clean naming; WHY-comments; graceful ad-path fallback.                |
| Live verification     | 3     | (weight 3) Default render + Game↔SDK round-trip verified; 0 errors.   |

### Live verification

- Preview started: `preview_start` (`dev`, port 5173), 200 after ~7s. serverId `f9ea79ee`.
- Paths exercised: default Game render; Game→SDK→Game tab round-trip with accent-highlight tracking verified via computed styles.
- Screenshots: inline (Claude Preview returns JPEG, not file-writable) — default Game, SDK panel, Game-after-switchback.
- Console: 0 errors; warnings only the rubric's expected sandbox SDK-mock set (lifecycles register + `getMyRole` mock).
- Observations: changed UI renders; SDK-free tab switch works both directions; no warning/error traces to this task's files.
- Subagent dispatched: no.

### Notable tradeoffs

The default Game tab showed "66.2K Coins" rather than the 50-soft baseline — this is `useGameRuntime` rehydrating a mock save left in sandbox storage by prior verification runs, not a defect. The deterministic baseline is asserted in the unit test (which mocks the runtime). The authoritative real-SDK interactive check (server-time delta, save round-trip, welcome-back modal) is the manual signed-in-browser smoke in the plan's `## E2E gate`, run by the Lead at close-out — the sandbox cannot complete the Firebase OAuth popup.
