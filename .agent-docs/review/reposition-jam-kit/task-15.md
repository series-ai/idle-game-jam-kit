---
task: 15
status: accepted
closed_at: 2026-06-01T18:17:42Z
---

## Iteration 1 — Generator handoff (11:16:21)

### What was built

Updated the three stale references in `src/idle/README.md` per Task 15 and the Phase 2 voice rules:
- Lines 5-6: replaced the `docs/idle-design.md` "(the twelve rules)" intent line with a plainly-worded, explicitly-optional pointer to `docs/idle-genre.md`.
- Line 19: changed "reskinnable via CSS vars" to "themeable via CSS vars" in the architecture tree comment.
- Line 57: repointed the dead `docs/reskin-guide.md` link to `docs/primitives-guide.md` (the parts-bin catalog) and rephrased "reskin via CSS variables" to "theme the kit via CSS variables".

No other lines were touched. This is a docs-only task: no test suite applies (the verification is a file-scoped `git grep`), and criterion 7 (live verification) is N/A — `src/idle/README.md` is a markdown doc with no UI surface.

### How to verify

- `git grep -niE "idle-design|twelve|reskin-guide" -- src/idle/README.md` → no output (exit 1, no matches). This is the plan's specified verification.
- `git grep -niE "reskin" -- src/idle/README.md` → no output (exit 1). Confirms the "reskinnable" substring is also gone, not just the `reskin-guide` link token.
- `git status --short -- src/idle/README.md` → ` M src/idle/README.md` — the single owned path is the only file I touched. (Other modified/added files in the unscoped `git status` belong to the parallel Wave 1 tasks 7-14, not this task.)

### Acceptance criteria self-check

- "the idle-design 'twelve rules' intent line (lines 5-6) points instead to `docs/idle-genre.md` as optional" → met. New text: "For an optional look at the genre and a few games worth playing, see [`docs/idle-genre.md`](../../docs/idle-genre.md)."
- "'reskinnable via CSS vars' (line 19) → 'themeable via CSS vars'" → met.
- "the `reskin-guide.md` link (line 57) points to `primitives-guide.md` or is dropped" → met (repointed to `docs/primitives-guide.md`).
- "No `idle-design`, `twelve`, or `reskin-guide` strings remain" → met (verification grep returns no output).

### Deviations from the plan

None.

### Notes for the Evaluator

- Link-target reachability in the final tree: `docs/idle-genre.md` did not exist when this task started — it is created by Task 8 (same Wave 1). At handoff time it is present in the working tree (`git status` shows `?? docs/idle-genre.md`). `docs/reskin-guide.md` is deleted by Task 9 (also Wave 1) and shows as `D` in `git status`, so dropping its link here is correct. `docs/primitives-guide.md` exists and is the Task 10 parts-bin catalog. All three of my links resolve in the final assembled tree.
- I left line ~31's existing `docs/primitives-guide.md` link (in the "Two skins, one brain" paragraph) and the module table's "Rule" column untouched — they are outside this task's three named reference points and the plan did not scope them to Task 15. The module-table "Rule N" column is genre-mechanic numbering internal to the table, not an `idle-design.md`/"twelve" reference, so it does not trip the verification grep and is out of scope for this task.

## Iteration 1 — Evaluator feedback (11:17:41)

Overall: accepted

| # | Criterion | Score | Notes |
|---|-----------|-------|-------|
| 1 | Requirements fidelity | 3 | All three named reference points fixed exactly per the plan's acceptance criteria. Lines 5-6 now point to `docs/idle-genre.md` and explicitly call it optional ("For an optional look at the genre..."). Line 19: "reskinnable via CSS vars" → "themeable via CSS vars". Line 57: dead `docs/reskin-guide.md` link repointed to `docs/primitives-guide.md`, prose rephrased to "can theme the kit via CSS variables". No scope violation: scoped `git diff HEAD -- src/idle/README.md` shows only the three intended hunks; the broader `git diff HEAD --stat` files (AGENTS.md, README.md, docs/*, etc.) belong to parallel Wave 1 tasks 7-14, and `git status --short -- src/idle/README.md` confirms this task touched only its owned path. |
| 2 | Correctness / no regressions | 3 | Docs-only change. Link targets resolve in the final assembled tree: `docs/idle-genre.md` present (`??`, Task 8), `docs/primitives-guide.md` present (`M`, Task 10), `docs/reskin-guide.md` correctly no longer linked (`D`, Task 9). No dangling references introduced. |
| 3 | Code quality / conventions | 3 | Plain-voice prose consistent with surrounding doc. No banned voice tells introduced. Markdown link syntax and relative paths (`../../docs/...`) correct. |
| 4 | Test coverage | N/A | Doc task; plan specifies a file-scoped `git grep` as the verification, no test suite applies. |
| 5 | Verification evidence | 3 | Re-ran both greps fresh: `git grep -niE "idle-design\|twelve\|reskin-guide" -- src/idle/README.md` → exit 1, no output (plan-specified check). `git grep -niE "reskin" -- src/idle/README.md` → exit 1, no output (confirms the "reskinnable" substring is gone, not just the link token). Matches the handoff's claimed output. |
| 6 | Scope discipline | 3 | Stayed strictly within `Owns paths:` (`src/idle/README.md`). Left out-of-scope lines (the "Two skins, one brain" `primitives-guide` link, the module-table "Rule" column) untouched, correctly reasoned as outside the three named reference points. |
| 7 | Live verification | N/A | `src/idle/README.md` is a markdown doc. `.md` is not in the rubric's `ui-extensions` and the file is not under any `ui-paths` prefix (`public/`, `src/components/`). No UI surface to exercise. |

### Notes

The Phase 2 voice rules were applied correctly — the rewritten intent line and conventions bullet read as plain developer prose with no em-dash clause pile-ups, marketing triplets, or jargon flexing. Pre-existing "Two skins, one brain" phrasing was left in place; it is outside this task's three scoped reference points and not introduced by this diff.

## Acceptance (11:17:41)

All seven criteria scored 2 or higher (criteria 4 and 7 N/A; remainder scored 3). The three stale references in `src/idle/README.md` are corrected and the file-scoped verification grep returns no output. Accepted on iteration 1. Committing the owned path plus this review trail via the path-scoped retry-on-lock loop.
