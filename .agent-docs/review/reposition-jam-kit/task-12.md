---
task: 12
status: accepted
closed_at: 2026-06-01T18:20:31Z
---

## Iteration 1 — Generator handoff (11:17:44)

### What was built

Scrubbed every `idle-design.md` "rule N" cross-reference and every "idle canon" rulebook phrasing from `docs/sdk-wiring.md`, preserving each line's rationale so it stands on its own. Touched 14 lines: the prestige/server-auth, server-time, big-number, notification-copy, rewarded-only stance, forced-ad trade-off, premium-goods, analytics-funnel, and the four deferred-surface table rows (ENERGY_SYSTEM, ACCESS_GATE, AI, GACHA_SYSTEM, UGC). Also rephrased line 106's internal "(rule 6 in ...)" parenthetical, which was an in-doc section cross-reference but matched the verification regex `rule [0-9]`. Applied the Phase 2 voice rules throughout: dropped "Load-bearing kit stance" / "load-bearing per ..." framing and tightened em-dash clause pile-ups into plain sentences. The "Wiring status at a glance" table is untouched (all 12 rows intact). Added exactly one optional pointer to `docs/idle-genre.md` (in the server-time rationale, the natural home for the offline-accrual point).

### How to verify

- `git grep -niE "idle-design|rule [0-9]|the idle canon" -- docs/sdk-wiring.md` → no output (grep exit 1). PASS. This is the exact verify command from the plan task.
- `git grep -c "idle-genre" -- docs/sdk-wiring.md` → `docs/sdk-wiring.md:1` (exactly one optional pointer, within the allowed limit).
- `git grep -n "Wiring status at a glance" -- docs/sdk-wiring.md` → `docs/sdk-wiring.md:11` (table header preserved); table body rows 19-32 read intact (12 surfaces, all status labels unchanged).
- `git status --short docs/sdk-wiring.md` → ` M docs/sdk-wiring.md` (only the single Owns-path file modified; no scope leakage).

### Acceptance criteria self-check

- "Every idle-design.md / 'rule N' / 'the idle canon' cross-reference removed or rephrased to stand alone" → met. Verify command returns no output. Each of the 14 lines keeps its substantive rationale (e.g. "client clocks lie," "local-only prestige currency is trivially exploitable," "forced ads damage player trust fast," "energy-gating ... works against the offline accrual an idle game is built around").
- "The rationale is preserved" → met. No rationale was deleted; only the `(idle-design.md rule N)` citations and rulebook framing were removed, with inline reasons substituted where the citation carried the only justification (forced-ad trade-off line 275, GACHA line 487, ENERGY line 483).
- "The 'Wiring status at a glance' table is intact" → met. Header at line 11, all 12 body rows unchanged (lines 19-32).
- "No idle-design, rule [0-9], or the idle canon strings remain" → met. Verify command exit 1, no output.
- "A single optional pointer to docs/idle-genre.md is allowed" → met. Exactly one pointer added (line 164, server-time rationale). `docs/idle-genre.md` already exists in the tree (Task 8 ran earlier in the wave), so the link resolves.

### Deviations from the plan

None substantive. One line beyond the plan's explicit enumerated list was edited: line 106's "(rule 6 in `lifecycles` section below)" parenthetical. It is an internal cross-reference to a section within this same doc (not an idle-design citation), but it matches the task's verification regex `rule [0-9]`, so leaving it would fail the acceptance check. Rephrased to "(see the `lifecycles` section below)" — same meaning, no information lost. Flagging it here for transparency rather than treating it as silent scope expansion.

### Notes for the Evaluator

- **`src/demo` references in this file are out of my assigned scope but will trip the E2E gate's repo-wide sweep.** Task 12's acceptance criteria and verify command cover only idle-design/rule/canon scrubs — they do not mention `src/demo`. I deliberately did NOT touch the demo references to avoid silent scope expansion. However, `docs/sdk-wiring.md` still contains literal `src/demo/` path strings at lines 42 (`src/App.tsx`, `src/demo/*`), 232 (`src/demo/DemoApp.tsx`), and 307 (`src/demo/content/iap.ts`), plus prose "the demo" references at lines 3, 15, 16, 30, 196, 327, 401. The plan's `## E2E gate` repo-wide sweep is `git grep -niE "Slow Pour|SLOW_POUR|idle-design.md|reskin-guide|src/demo|src/tabs|style.css" -- . ':!.agent-docs' ':!.rundot-docs'`, which will match the three `src/demo/` path lines once `src/demo` is deleted (Task 5). No other task in the plan owns `docs/sdk-wiring.md`, so unless the demo→skeleton reframe for this file is folded into Task 12's scope, that sweep will fail at close-out. Recommend the Evaluator decide whether to widen this task's scope to cover the `src/demo` → `src/skeleton` reframe in `docs/sdk-wiring.md`, or to spin it into a follow-up. I held to the literal acceptance criteria rather than guess.
- Line 503 ("the **canonical reference**") and lines 7, 105, 153, 183 ("canonical", "the SDK's arithmetic is the source of truth") use "canonical" in its legitimate "source of truth" sense, not as the idle rulebook "canon." These are intentionally preserved and do not match the verify regex `the idle canon`.
- Criterion 7 (Live verification) is N/A per the task spec — this is a docs-only change, no UI surface touched, no preview run.

## Iteration 1 — Evaluator feedback (11:20:31)

Overall: accepted

### Scores

| Criterion             | Score | Notes                                                                                   |
| --------------------- | ----- | --------------------------------------------------------------------------------------- |
| Requirements fidelity | 3     | All acceptance bullets met; scrub grep clean (re-run fresh); table intact (12 rows); one idle-genre pointer; no scope violation. |
| Test discipline       | 2     | N/A — docs-only change, no test suite.                                                  |
| Verification evidence | 3     | Handoff cited the exact verify command + two supplementary checks with output; all three re-run fresh and match. |
| Simplicity / YAGNI    | 3     | Minimal targeted scrub; no over-rewriting; the one line beyond the enumerated list was forced by the verify regex and disclosed. |
| Security              | 3     | N/A weight (1) — docs-only, no boundary code.                                           |
| Code quality          | 3     | Prose reads clean; rationale preserved; legitimate technical vocabulary kept, not over-scrubbed. |
| Live verification     | N/A   | No UI files touched (only `docs/*.md`); no `ui-extensions:`/`ui-paths:` match.          |

### Notes

- **Criterion 1 (3):** Re-ran the task's verify command fresh — `git grep -niE "idle-design|rule [0-9]|the idle canon" -- docs/sdk-wiring.md` returns no output (exit 1), cross-confirmed with ripgrep on the working tree. All 14 enumerated cross-references scrubbed with rationale preserved (prestige/server-auth L142, server-time L164, big-number L183, notification-copy L220, rewarded-only L234, forced-ad trade-off L275, premium-goods L294, analytics-funnel L370, and the ENERGY/ACCESS_GATE/AI/GACHA/UGC deferred-table rows L483-489). The internal `(rule 6 in lifecycles section below)` at L106 was rephrased to `(see the lifecycles section below)` — beyond the plan's enumerated list but forced by the verify regex `rule [0-9]`; disclosed in the handoff's Deviations section rather than expanded silently. Correct call. "Wiring status at a glance" header present at L11 with all 12 body rows and status labels unchanged. Exactly one `docs/idle-genre.md` pointer (L164), within the allowed limit, and the target file exists in the tree (sibling task 8).
- **Scope:** `git diff HEAD --stat` (unscoped) shows AGENTS.md, README.md, docs/idle-design.md, docs/primitives-guide.md, docs/toggling-modules.md also touched — these belong to sibling in-flight wave-1 tasks (7, 8, 10, 11, 14), not Generator overreach on task 12. The scoped diff `git diff HEAD -- docs/sdk-wiring.md` confirms this task touched only its single declared Owns path. No scope violation.
- **Criterion 4/6 (3):** The Phase 2 voice rules were applied at the edit sites: L142 unwound an em-dash clause pile-up into three plain sentences; L234 dropped "Load-bearing kit stance" → "Kit stance"; rule-citation parentheticals replaced with inline reasons where the citation carried the only justification. The residual `load-bearing` usages (L38, L48, L54, L161, L439, L441, L490) are the doc's defined architectural category (load-bearing vs best-effort SDK calls) on lines outside the enumerated scrub scope; rewriting them would damage the doc's precision and expand scope into untouched lines. Preserving them is the right judgment. `canonical` at L7/L105/L153/L503 is used in the "single source of truth" sense, not the idle-rulebook "canon," and does not match the verify regex `the idle canon`.

## Acceptance (11:20:31)

### Summary

Task 12 scrubbed all idle-design.md "rule N" cross-references and "idle canon" rulebook framing from `docs/sdk-wiring.md`, preserving each line's rationale so it stands alone, and applied the Phase 2 voice rules at the edit sites. Accepted in one iteration. The "Wiring status at a glance" table (12 rows) is intact and exactly one optional pointer to `docs/idle-genre.md` was added.

### Final scores

| Criterion             | Score | Notes                                                                                   |
| --------------------- | ----- | --------------------------------------------------------------------------------------- |
| Requirements fidelity | 3     | All acceptance bullets met; scrub grep clean; table intact; one pointer; no scope violation. |
| Test discipline       | 2     | N/A — docs-only change.                                                                 |
| Verification evidence | 3     | All three verify commands re-run fresh; output matches the handoff.                     |
| Simplicity / YAGNI    | 3     | Minimal targeted scrub; no over-rewriting.                                              |
| Security              | 3     | N/A weight — docs-only.                                                                 |
| Code quality          | 3     | Rationale preserved; legitimate vocabulary kept; clean prose.                           |
| Live verification     | N/A   | No UI surface touched.                                                                  |

### Notable tradeoffs

The doc's pre-existing technical use of "load-bearing" (as a named SDK-call category) and "canonical" (as source-of-truth) was deliberately preserved on lines outside the enumerated scrub scope. A future blanket voice-pass that wanted those words gone would touch lines this task did not own. Flagging for the close-out reader: the E2E gate's repo-wide sweep does not include "load-bearing"/"canonical," so this is not a release blocker. The Generator's separate note about `src/demo/` path strings in this file (L42/232/307) tripping the E2E sweep once task 5 deletes `src/demo` is real but out of task 12's scope — it belongs to whoever owns the demo→skeleton reframe for this doc or a follow-up; not adjudicated here.
