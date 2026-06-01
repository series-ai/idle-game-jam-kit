---
task: 01
status: accepted
closed_at: 2026-06-01T18:04:50Z
---

## Iteration 1 — Generator handoff (11:03:00)

### What was built

Created `src/__tests__/smoke.test.ts`, the kit-level relocation of the demo-independent coverage from `src/demo/__tests__/smoke.test.ts`. It holds three describe blocks (4 tests total): the store loop (buy → produce → collect → automate → prestige reset) and offline accrual driven by a local placeholder `GeneratorDef` (no `SLOW_POUR_GENERATORS` dependency), the store running standalone from a raw def set, and the `validateKitConfig` throw-on-conflict test that names the disabled `currency` dependents (`piggyBank`). This is the kit-level home `main.boot.test.ts`'s docstring points to for the config-validator throw proof, written so it survives the demo's removal in Task 5.

### How to verify

- `npm test -- src/__tests__/smoke.test.ts` → PASS — 1 file passed, 4 tests passed (`Test Files 1 passed (1)`, `Tests 4 passed (4)`, vitest v2.1.9). The three describe blocks are "store loop — buy, produce, automate, prestige" (2 tests), "store runs standalone from raw defs" (1 test), and "boot config validation throws a named conflict" (1 test).

### Acceptance criteria self-check

- `src/__tests__/smoke.test.ts` exists with store-loop coverage (buy/produce/automate/prestige) using a local generator (no demo content) → **met**. The `GEN` local def drives the buy → tick → collect → hireManager → prestige flow; `prestigeCount` reaches 1 and the generator level resets to 0.
- offline-accrual coverage → **met**. Second test sets an automated level-5 generator, computes `calculateOfflineProgress` over a 1h window, applies the gain, and asserts soft rises above the starting 50.
- a standalone-store test → **met**. Third describe drives a raw `{ id: 'x', ... }` def set and asserts `buyGenerator('x', 1).success` plus `piggyBank === 2` (the `PIGGY_DEPOSIT_PER_BUY` deposit).
- the `validateKitConfig` throw test → **met**. Fourth test builds an all-on `KitModuleConfig`, flips `currency` off, asserts the throw matches `/currency/`, and that the message contains `piggyBank`.
- `npm test -- src/__tests__/smoke.test.ts` passes → **met** (cited above).

### Deviations from the plan

None. The file is the verbatim source from the plan's Task 1, Step 1. Signatures were confirmed against the live, untouched source before writing: `createGameStore(defs, partialInitial)` returns the store with `buyGenerator → { success, levelsBought }`, `tick`, `collectGenerator`, `hireManager`, `prestige`, `applyOfflineGain`; `canPrestige` (default min 1, divisor 1000); `calculateOfflineProgress` + `DEFAULT_OFFLINE_CAP_SECONDS` from `src/idle/offline-progress/accrual.ts`; `productionPerSecond` from `src/idle/economy/curves.ts`; `validateKitConfig` + `KitModuleConfig` from `src/lib/kit-runtime.ts`. `PIGGY_DEPOSIT_PER_BUY` is 2, and `totalCostForLevels(10, 1.15, 0, 1)` is exactly 10, so the standalone test's starting soft of 10 affords the buy and `piggyBank` becomes 2 — the assertion is sound.

### Notes for the Evaluator

- This is a relocation, not new behavior: the assertions match the demo-independent groups (Flow B reskin, Flow C primitives, Toggle test) plus the store-loop and offline pieces from Flow A, rewritten to use a local `GEN`/raw def instead of `SLOW_POUR_GENERATORS`. The original `src/demo/__tests__/smoke.test.ts` is still present and untouched (it is deleted with the demo in Task 5, which depends on this task).
- Scope is strictly the single file `src/__tests__/smoke.test.ts`; the `src/__tests__/` directory did not exist before and was created by this write. No other files touched.
- Not UI-touching (a `.ts` test file), so criterion 7 (Live verification) is N/A — no preview run.

## Iteration 1 — Evaluator feedback (18:04:50)

**Overall: accepted**

Scope check: `git status --porcelain` shows only `src/__tests__/` (new, untracked — the new file does not appear in `git diff HEAD --stat` for that reason) and `.agent-docs/review/` (the review trail). No file touched outside the declared `Owns paths:` (`src/__tests__/smoke.test.ts`). No scope violation.

Verification re-run fresh (not trusting the handoff): `npm test -- src/__tests__/smoke.test.ts` → PASS, 1 file / 4 tests, vitest v2.1.9. Reproduces the cited output.

Imports confirmed against the live, untouched source: `createGameStore` (`src/idle/game/store.ts:125`), `validateKitConfig` (`src/lib/kit-runtime.ts:65`), `productionPerSecond` (`src/idle/economy/curves.ts:76`), `canPrestige` (`src/idle/prestige/formulas.ts:40`), `calculateOfflineProgress` + `DEFAULT_OFFLINE_CAP_SECONDS` (`src/idle/offline-progress/accrual.ts:53,14`), `PIGGY_DEPOSIT_PER_BUY === 2` (`src/idle/game/store.ts:43`). The `validateKitConfig` validator (`src/lib/kit-runtime.ts:65-89`) collects every dependency violation and throws a `KitConfigError` naming each enabled module and its disabled dependency; with `currency: false` and `piggyBank: true`, `MODULE_DEPENDENCIES['piggyBank']` includes `'currency'`, so the thrown message matches `/currency/` and contains `piggyBank` — both assertions are sound against real behavior, not invented. Original `src/demo/__tests__/smoke.test.ts` remains tracked and untouched (deleted later in Task 5).

| # | Criterion | Weight | Score | Rationale |
|---|-----------|--------|-------|-----------|
| 1 | Requirements fidelity | 3 | 3 | All acceptance bullets met (store-loop buy/produce/automate/prestige with a local `GEN` def, offline accrual, standalone-store test, `validateKitConfig` throw test); fresh test run passes; only `Owns paths:` touched; no scope violation. |
| 2 | Test discipline | 3 | 3 | Exercises real code paths against untouched `src/idle`/`src/lib` — zero mocks. Behavior-describing test names. Relocation passes against existing code per the task's TDD framing. |
| 3 | Verification evidence | 3 | 3 | Handoff cites the exact command + observed output; re-run reproduced it (4 tests, vitest v2.1.9). |
| 4 | Simplicity / YAGNI | 2 | 3 | Minimal single-file test. No speculative abstraction, dead code, or TODOs. |
| 5 | Security | 1 | 3 | Test-only file; no system boundary, untrusted input, or secrets. No issues. |
| 6 | Code quality | 2 | 3 | File docstring states WHY (relocation to survive demo removal). Readable identifiers; self-documenting assertions. |
| 7 | Live verification | 0 (N/A) | N/A | Only touched file is `src/__tests__/smoke.test.ts` (`.ts`, not in `ui-extensions:`, not under any `ui-paths:` prefix). Not UI-touching. |

Every weighted criterion scores 3. No findings.

## Acceptance (18:04:50)

All criteria >= 2 (all 3, criterion 7 N/A). Task accepted at iteration 1. Front-matter flipped to `status: accepted`, `closed_at: 2026-06-01T18:04:50Z`. Path-scoped commit follows (subject "task 01: relocate kit-level smoke coverage out of src/demo (1 iterations)").
