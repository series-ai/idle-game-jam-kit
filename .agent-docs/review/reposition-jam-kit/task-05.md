---
task: 05
status: accepted
closed_at: 2026-06-01T18:51:08Z
---

## Iteration 1 — Generator handoff (11:48:55)

### What was built

Deleted the entire Slow Pour demo. Staged the removal of `src/demo/` (10 files: `DemoApp.tsx`, `DemoApp.test.tsx`, `__tests__/smoke.test.ts`, `content/generators.ts`, `content/iap.ts`, `screens/PrestigeScreen.tsx`, `screens/ProfileScreen.tsx`, `screens/ShopScreen.tsx`, `screens/ShopScreen.test.tsx`, `theme/slowPour.css`) via `git rm -r src/demo`. No code was written — this is a pure deletion task. The demo was already unreferenced by app code: `src/App.tsx` re-exports `SkeletonApp` (Task 4, committed `cb6c0b7`) and the demo-independent kit coverage lives in `src/__tests__/smoke.test.ts` (Task 1, committed). The deletion is staged only; not committed (the Evaluator makes the task commit).

### How to verify

Run from the worktree root. Commands in plan order:

- `npm run typecheck` → PASS, exit 0 (`tsc --noEmit`, no output).
- `git grep -n "demo/" -- src ":!src/skeleton"` → ONE match, exit 0:
  `src/dev/IdleDebugConsole.tsx:111:      \`// Paste into src/demo/content/generators.ts\n\` +`
  This is a comment string inside a file **outside this task's Owns paths** (`src/dev/*`, which the plan's locked decision line 26 holds unchanged). See `### Notes for the Evaluator` and `### Deviations from the plan`. The plan expected zero output; this single surviving dangling reference is a real (pre-existing) plan gap, not a deletion miss — every `demo/` reference inside `src/demo` itself was removed by the deletion.
- `git grep -n "SLOW_POUR" -- src` → no output, exit 1 (clean). All `SLOW_POUR` references lived inside `src/demo` and are gone.
- `npm test` → PASS, exit 0. **47 test files passed (47), 314 tests passed (314)**, 13.00s. (One pre-existing `act(...)` style warning surfaces from `src/skeleton/SkeletonApp.test.tsx`, authored under Task 4 and outside this task's scope; the test still passes.)

Pre-delete confirmation that the demo was self-contained (run before `git rm`): `git grep -n "demo/" -- src ":!src/skeleton"` returned only the `IdleDebugConsole.tsx:111` comment plus self-references inside `src/demo`; `git grep -n "SLOW_POUR" -- src` returned only matches inside `src/demo`. No app-code (non-demo, non-test) import of the demo existed.

### Acceptance criteria self-check

- "The entire `src/demo/` directory is removed." → **met.** `git rm -r src/demo` staged all 10 files; `test ! -e src/demo` confirms the directory is gone from the working tree.
- "`npm run typecheck` and `npm test` pass" → **met.** typecheck exit 0; test suite 314/314 passing, exit 0.
- "no remaining references to `src/demo/*` or `SLOW_POUR`" → **partially met.** `SLOW_POUR`: fully clean (no output). `src/demo/*`: one surviving reference, the `IdleDebugConsole.tsx:111` comment string, which is outside this task's `Owns paths:` and inside a file the plan explicitly locks unchanged (line 26). Flagged for the Evaluator rather than silently expanding scope.

### Deviations from the plan

The plan's Step 2 verification (line 624) expects `git grep -n "demo/" -- src ":!src/skeleton"` to produce no output after deletion. It produces one line: `src/dev/IdleDebugConsole.tsx:111` — a comment string `// Paste into src/demo/content/generators.ts` baked into the debug console's tuning-export feature. I did not touch it because (a) `src/dev` is outside this task's `Owns paths:` (`src/demo` only), and (b) the plan's locked decision (line 26) states "`IdleDebugConsole` (`src/dev/*`) stays unchanged." This is a genuine plan gap: the plan author did not anticipate this stale comment in the un-owned `src/dev` file. Surfacing it per the harness rule (flag scope problems for the Evaluator; do not silently expand scope).

### Notes for the Evaluator

- **Dangling `demo/` comment in an un-owned file.** `src/dev/IdleDebugConsole.tsx:111` hardcodes the export-target path `src/demo/content/generators.ts` in a `// Paste into ...` comment for its tuning-export feature. After this deletion that path no longer exists, so the comment is stale and the plan's "no output" expectation for the `demo/` grep is not met by exactly this one line. It is functionally harmless (a comment in copy-pasted export text, not an import), but it is a real dangling reference. Options for you:
  1. Accept this task as-is (the deletion is complete and correct within scope) and route the stale-comment fix to its owning context — note that no current plan task owns `src/dev/*`, so this would need a follow-up.
  2. Authorize a one-line scope extension to `src/dev/IdleDebugConsole.tsx` so I update the comment (e.g. to `src/skeleton/content.ts`, the new home of the skeleton generator) in iteration 2. I did not make this change unilaterally because the file is outside my declared `Owns paths:` and the plan locks it.
  The repo-wide `## E2E gate` sweep (plan line 888) greps `src/demo` across the whole tree and would also catch this line, so it is worth resolving before close-out either way.
- **Criterion 7 (Live verification) is N/A for this task.** This change renders no UI — it deletes files. No `preview_start`/`preview_screenshot` was run, by design (the task detail states "criterion 7 is N/A — no UI rendered").
- **Staged scope is clean.** `git status --short` shows exactly 10 `D` entries, all under `src/demo/`. Nothing outside `Owns paths:` is staged. The Evaluator's acceptance commit (`git commit -- src/demo .agent-docs/review/reposition-jam-kit/task-05.md`) will record the removal.

## Iteration 1 — Evaluator feedback (11:51:08)

Overall: accepted

All four verification commands re-run fresh from the worktree root; outputs match the handoff.

| # | Criterion | Weight | Score | Rationale |
|---|-----------|--------|-------|-----------|
| 1 | Requirements fidelity | 3 | 2 | All three acceptance bullets met within scope. `src/demo/` fully removed (10 files staged `D`); `git diff HEAD --stat` touches only `src/demo/*` — no scope violation. The lone surviving `demo/` grep match is a comment string at `src/dev/IdleDebugConsole.tsx:111`, a file outside this task's `Owns paths:` and locked-unchanged by the plan (line 26). The Generator correctly refused to touch it and flagged it in `### Notes for the Evaluator` per the harness rule. Minor rough edge (plan's literal "no output" expectation unmet by one un-owned stale comment) flagged, not blocking → 2. |
| 2 | Test discipline | 3 | 2 | N/A — pure deletion, no new behavior to test. Relocated kit coverage (Task 1) + skeleton tests (Task 4) keep the suite green at 314/314. |
| 3 | Verification evidence | 3 | 3 | Handoff cites every required command with observed output; all four reproduced fresh and match (typecheck exit 0; both greps as described; test 314/314 exit 0). |
| 4 | Simplicity / YAGNI | 2 | 3 | Minimal `git rm -r src/demo`; nothing added. |
| 5 | Security | 1 | 3 | Deletion only; no boundary code, no new attack surface. |
| 6 | Code quality | 2 | 3 | No code written. |
| 7 | Live verification | N/A | N/A | Deletion renders no UI; all touched paths are removals and the change mounts nothing. Does not block. |

### Verification re-run (fresh)

- `npm run typecheck` → exit 0, no output (PASS).
- `git grep -n "demo/" -- src ':!src/skeleton'` → one line: `src/dev/IdleDebugConsole.tsx:111` (comment string, un-owned, plan-locked file). Every `demo/` reference inside `src/demo` is gone.
- `git grep -n "SLOW_POUR" -- src` → exit 1, no output (clean).
- `npm test` → 47 test files, 314 tests passed, exit 0. The `act(...)` warning from `src/skeleton/SdkPanelTab.tsx` (via `SkeletonApp.test.tsx`) is pre-existing Task-4 work, outside this task's scope, and the test still passes — not a regression from this deletion.
- `git diff HEAD --stat` (unscoped) → only the 10 `src/demo/*` files. No file outside `Owns paths:` touched. No scope violation.

### Notes

The stale `demo/` comment at `src/dev/IdleDebugConsole.tsx:111` is a real dangling reference but not this task's to fix: no current plan task owns `src/dev/*`, and the plan locks the file unchanged. The repo-wide `## E2E gate` sweep (plan line 888) will re-surface it; it should be resolved at close-out via a follow-up or a plan-authorized scope extension to `src/dev`, not by widening this deletion task. Accepting the deletion as complete and correct within scope.

## Acceptance (11:51:08)

Every criterion scored 2 or higher. Task 05 accepted. Front-matter flipped to `status: accepted`, `closed_at: 2026-06-01T18:51:08Z`. Committing the staged `src/demo/` deletion (10 files) plus this review doc, path-scoped.
