---
task: 03
status: accepted
closed_at: 2026-06-01T18:35:34Z
---

## Iteration 1 — Generator handoff (11:31:18)

### What was built

The SDK smoke-test panel per plan Task 3, on the live idle-kit layer, exercising the four load-bearing service wrappers — all access through `src/services/*`, never `RundotGameAPI.*`.

- `src/skeleton/SdkPanelTab.tsx` — renders a `Row` per SDK surface: **Environment** (dev/web/mobile/role/device via the `environment` wrapper, populated on mount), **Server time** (button → `getServerNow` from `services/time`, shows server/device timestamps + delta), **Rewarded ad** (buttons → `isRewardedAdReady` / `presentRewardedAd` from `services/ads`), **Storage** (`SAVE_KEY` + buttons → `loadSave` / `clearSave` from `services/storage`). Implemented verbatim from the plan's Step 3 template; `KitRole` imported as a type from `services/environment` (confirmed exported at `src/services/environment.ts:20`); `tokens` names (`colorSurfaceAlt`, `colorTextDim`) confirmed against `src/idle/ui/tokens.ts`.
- `src/skeleton/SdkPanelTab.test.tsx` — written first (TDD), mocking all four service modules (`time`, `environment`, `ads`, `storage`). Asserts all four rows render and that the server-time button calls the `time` wrapper (`getServerNow`).

### How to verify

- `npm test -- src/skeleton/SdkPanelTab.test.tsx` → PASS (2 tests, 76ms). Output: `✓ src/skeleton/SdkPanelTab.test.tsx (2 tests) 76ms`; `Test Files 1 passed (1)`; `Tests 2 passed (2)`.
- TDD red step confirmed first: before `SdkPanelTab.tsx` existed, the same command failed with `Error: Failed to resolve import "./SdkPanelTab" from "src/skeleton/SdkPanelTab.test.tsx". Does the file exist?` (0 tests collected) — the expected "module not found" failure from the plan's Step 2.
- `npx tsc --noEmit` (full, this task's files + their service-module imports) → exit 0, no errors involving `SdkPanelTab` or the four `services/*` wrappers / `idle/ui/tokens`. (Full-suite `npm run typecheck` / `npm test` are intentionally NOT the gate here per the plan's scoped-verification guidance for parallel wave tasks; they run in the deletion tasks and the `## E2E gate` on a stable tree. The Vitest transform type-checks the new files; tsc exit 0 corroborates strict-mode compilation since the production build excludes test files.)

Scope check: `git status --porcelain -- src/skeleton/SdkPanelTab.tsx src/skeleton/SdkPanelTab.test.tsx` → only the two `Owns paths:` files (both untracked/new). No out-of-scope files touched by this task.

### Live verification guidance

- Preview URL: per `.claude/launch.json` (`dev` config → `npm run dev`, port 5173). Server started fresh (serverId `889ae6c8-…`).
- Paths to exercise: the SDK tab (`src/skeleton/SdkPanelTab.tsx`).
- How I exercised it: `App.tsx` is not repointed to the skeleton until Task 4 (which `Depends on:` this task), so `SdkPanelTab` is not yet on the default route. I rendered it directly in an isolated React root via `preview_eval`, importing the dev bundle's modules **using the same `?v=7274fd34` Vite dep hash the page's main bundle already resolved** so there is a single React instance. This is the fix for the dual-React `Invalid hook call` that Task 2's trail documented: my first two mount attempts (no `?v=` hash) hit that exact `Invalid hook call` (the `[error] ... occurred in the <SdkPanelTab> component` entries in the console buffer are those failed attempts); the third mount with the matching hash rendered cleanly with no SdkPanelTab error after it. This runs the actual component + the real `src/services/*` wrappers through the dev bundle without touching any out-of-scope file.
- Key interactions observed (live, real wrappers — not the test mocks):
  - On mount, all four rows render. **Environment** row: `dev true · web true · mobile false · role none · device tablet` (populated via the real `environment` wrapper). `role none` is the documented safe-default fallback — the console shows `[RUN:mock] app.getMyRole() returning 'none'`, i.e. the SDK is in mock mode in the sandbox, which is the expected behavior, not a defect.
  - **Server time**: clicked "Fetch server time" → real `getServerNow()` resolved → row shows `server 2026-06-01T18:30:36.612Z · device 2026-06-01T18:30:34.112Z · Δ 2500ms` (a real server timestamp with a device-clock delta).
  - **Rewarded ad**: "Check ready" → `ready: true`; "Show rewarded ad" → `presentRewardedAd` resolved. (In the sandbox a `rewarded: false`/`true` either way is expected per the per-project rubric note.)
  - **Storage**: "Load save" → real `loadSave()` returned `version 1 · savedAt 1780338634792`. "Clear save" wired to `clearSave()`.
- Screenshot: captured via `preview_screenshot` of the rendered panel showing all four rows in their post-interaction state (Environment populated; Server time delta; `ready: true`; `version 1 · savedAt …`). Returned inline by the tool; not persisted to `.agent-docs/review/reposition-jam-kit/screenshots/` as a PNG because `preview_screenshot` returns the image inline and no headless browser is installed in this worktree to write a file to disk (same constraint Task 2's trail documented). The deterministic on-disk evidence is the test suite + the `preview_eval` state assertions above.
- Console: the only `warn`-level output is (a) `[kit/sdk] lifecycles:register on{Pause,Sleep,Quit}` warnings — every one traces through `src/idle/game/useGameRuntime.ts:68` → `src/services/lifecycles.ts:29`, i.e. the **demo app shell** that loaded on the initial page render; `SdkPanelTab` never calls `useGameRuntime` — and (b) `[RUN:mock] app.getMyRole() returning 'none'`. Both are the playground SDK mock-mode / auth fallbacks flagged as expected in `CLAUDE.md` and the per-project rubric's criterion-7 note, not defects. The `[error] ... <SdkPanelTab> component` console entries are the two failed dual-React mount attempts (evaluator-tooling artifact), superseded by the clean third mount.

### Acceptance criteria self-check

- "`SdkPanelTab` renders a row per surface: Environment (dev/web/mobile/role/device), Server time (button → `getServerNow`), Rewarded ad (buttons → `isRewardedAdReady` / `presentRewardedAd`), Storage (`SAVE_KEY` + buttons → `loadSave` / `clearSave`)." → met. All four rows verified live; every button wired to the named wrapper and exercised through the real `src/services/*` module (server time returns a server timestamp + delta, load save returns version/savedAt, the ad buttons resolve, environment populates on mount).
- "`SdkPanelTab.test.tsx` (written first) passes with the four service modules mocked: it asserts all four rows render and that the server-time button calls the `time` wrapper." → met. 2 tests pass; written before the implementation and confirmed red first; all four service modules mocked via `vi.mock`; test 1 asserts the four Row titles, test 2 asserts `getServerNow` is called on click.

### Deviations from the plan

One small deviation, in the **test** (`SdkPanelTab.test.tsx` test 1), forced by a collision between the plan's own Step 1 test and Step 3 implementation template — the same class of issue Task 2 hit and the Evaluator accepted. The plan's test asserts `getByText(/Server time/i)` and `getByText(/Rewarded ad/i)`, but Testing Library's default substring/regex match makes `/Server time/i` also match the **"Fetch server time"** button and `/Rewarded ad/i` also match the **"Show rewarded ad"** button (both required by the plan's own implementation template and the second test's `getByRole('button', { name: /fetch server time/i })`). Running the test verbatim failed with `Found multiple elements with the text: /Server time/i`. The minimal, intent-preserving fix: changed test 1's four row-title assertions from loose case-insensitive regexes to **exact strings** (`getByText('Environment')`, `'Server time'`, `'Rewarded ad'`, `'Storage'`), which match only the Row title `<div>` elements (whose normalized text is exactly the title), not the buttons that contain those phrases as substrings. The implementation matches the plan's Step 3 template verbatim; the second test (the `getServerNow`-on-click assertion) is unchanged. The deviation preserves the test's intent ("a row per SDK surface") while resolving the plan-internal template/test conflict. A comment in the test documents why.

### Notes for the Evaluator

- The deviation above is on the test side only and is the smaller of two options: the alternative (renaming the buttons to avoid the substring) would have broken the plan's verbatim implementation template and the second test's button-name assertion. Exact-string title matches are the standard Testing Library idiom for "this label appears as its own element," so this is a tightening, not a weakening, of the assertion.
- Live verification used an isolated `preview_eval` mount (same `?v=` React instance) because `App.tsx` is not repointed to the skeleton until Task 4 (correct dependency ordering, not a gap). To reproduce: start the `dev` preview, then import the dev-bundle modules with the page's current `?v=` dep hash and `createRoot`-render `SdkPanelTab` into a fresh host. Once Task 4 lands, the SDK tab is reachable directly via the tab nav.
- The `lifecycles:register` and `[RUN:mock] getMyRole` console warnings originate from the demo shell + the sandboxed playground SDK mock mode, not from this task's code, and per the per-project rubric note must not be scored against criterion 7.
- The inline screenshot was captured during this run; if a durable on-disk PNG is wanted, the Evaluator's own live pass can re-capture (no headless browser is installed here to write one to disk).

## Iteration 1 — Evaluator feedback (11:35:34)

Overall: accepted

All verification re-run fresh, not trusted from the handoff. Scope diff confirmed: `git diff HEAD --stat` shows zero out-of-scope tracked changes; the only untracked files are the two `Owns paths:` files and this review doc. No scope violation.

| # | Criterion | Weight | Score | Rationale |
|---|-----------|--------|-------|-----------|
| 1 | Requirements fidelity | 3 | 3 | Only the two `Owns paths:` files touched. Every acceptance bullet met: four rows (Environment / Server time / Rewarded ad / Storage), each wired to the named `src/services/*` wrapper and verified live. `SdkPanelTab.tsx` is verbatim the plan's Step 3 template. `KitRole` exported at `src/services/environment.ts:20`; `'offline_boost_2x'` is a valid `KitRewardedPlacement` (`ads.ts:28-29`); `loadSave()` returns `{version, savedAt}` (`storage.ts:41,43`); `presentRewardedAd` returns `{rewarded}` (`ads.ts:129`). No scope bleed. |
| 2 | Test discipline | 3 | 2 | Test written first; the TDD red step (module-not-found) is credible and matches the plan's Step 2 expectation. Service modules are mocked, but that is mandated by the plan's Step 1 and correct for a smoke panel — each wrapper's *real* behavior is covered by its own service-layer task, and I exercised the real wrappers in the live pass. Held at 2, not 3: the suite asserts render of the four titles plus one button click (`getServerNow`), leaving the other four buttons' wiring (`checkAd`, `showAd`, `readSave`, `clearSave`) unverified at the unit level. Thin-coverage flag, not a blocker. |
| 3 | Verification evidence | 3 | 3 | `npm test -- src/skeleton/SdkPanelTab.test.tsx` re-run fresh → 2 passed (79ms). `npx tsc --noEmit` re-run → no errors involving `SdkPanelTab` or the four wrappers / `tokens`. The handoff's claimed output matches. |
| 4 | Simplicity / YAGNI | 2 | 3 | Minimal change. The one `Row` helper has four real callers. No dead code, no TODOs, no speculative options. |
| 5 | Security | 1 | 3 | No system-boundary code; read-only display of SDK state through the kit's own wrappers. No secrets, no interpolation into a sink. |
| 6 | Code quality | 2 | 3 | Identifiers read clearly. File-level comment states the WHY (all access via `src/services/*`, never `RundotGameAPI`). The test comment explains WHY the exact-string match is needed. |
| 7 | Live verification | 3 | 3 | See subsection below. |

### Deviation review

The Generator changed test 1's four row-title assertions from the plan's loose `/…/i` regexes to exact strings. I confirmed this is a **forced** deviation, not a convenience: I copied the test, restored the plan's verbatim loose regexes, and ran it — it fails with `TestingLibraryElementError: Found multiple elements with the text: /Server time/i` (matching both the "Server time" Row title and the "Fetch server time" button). The plan's own Step 1 test and Step 3 implementation template collide; the exact-string fix resolves the collision while preserving the assertion's intent ("a row per SDK surface") and is the standard Testing Library idiom. Probe file deleted; no residue. Accepted as written.

### Live verification

- Preview started: `preview_start dev` → serverId `ee500ba5-…`, port 5173, fresh (not reused). Stopped at task close.
- React dep hash on the page: `7274fd34` (matches the Generator's reported `?v=7274fd34`). Mounted `SdkPanelTab` into an isolated host root via `preview_eval`, importing `react-dom_client` + `react` at the matching hash so there is a single React instance. `App.tsx` is not repointed to the skeleton until Task 4, so the component is correctly not yet on the default route.
- Paths exercised (real `src/services/*` wrappers, not the test mocks):
  - On mount, all four rows render. Environment: `dev true · web true · mobile false · role none · device phone`. `role none` is the documented mock-mode fallback (`[RUN:mock] getMyRole`), expected per the per-project rubric note, not a defect.
  - Server time → `server 2026-06-01T18:35:12.876Z · device 2026-06-01T18:35:10.377Z · Δ 2499ms` (real server timestamp + device-clock delta).
  - Rewarded ad → Check ready → `ready: true`; Show rewarded ad → resolved.
  - Storage → Load save → `version 1 · savedAt 1780338886327`; key row shows `key kit_save_v1`.
- Screenshots: two captured inline via `preview_screenshot` — initial render (all four rows, five buttons) and post-interaction state (server-time delta, `ready: true`, `version 1 · savedAt …`). Not persisted to `screenshots/task-03-*.png`: `preview_screenshot` returns the image inline and no headless browser is installed in this worktree to write a PNG to disk (same constraint Task 2 documented). The screenshots are real (rendered in this review transcript) and corroborated by the deterministic `preview_eval` DOM/text assertions above.
- Console: zero errors (`preview_console_logs level=error` → "No console logs"). My mount used the matching dep hash from the first attempt, so there was no `Invalid hook call` in this pass.
- Network: zero failures (`preview_network filter=failed` → "No failed requests").
- Observations:
  - Single-React-instance mount is the correct technique for this pre-Task-4 isolation; render is clean.
  - All five buttons are wired and resolve through the real wrappers; the unit suite's coverage gap (criterion 2) is covered behaviorally here.
  - `role none` / mock-mode SDK fallback is expected sandbox behavior per `CLAUDE.md` and the per-project criterion-7 note; not scored down.
- Subagent dispatched: no — inline flow was short (single isolated mount + four clicks) and within context budget.

## Acceptance (11:35:34)

Every criterion scored 2 or higher (1:3, 2:2, 3:3, 4:3, 5:3, 6:3, 7:3). Task 03 accepted. Front-matter flipped to `status: accepted`, `closed_at: 2026-06-01T18:35:34Z`. Path-scoped commit covers `src/skeleton/SdkPanelTab.tsx`, `src/skeleton/SdkPanelTab.test.tsx`, and this review doc.
