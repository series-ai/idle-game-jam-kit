---
task: 11
status: accepted
closed_at: 2026-06-01T18:18:20Z
---

## Iteration 1 — Generator handoff (11:16:51)

### What was built

Fixed the cross-references in `docs/toggling-modules.md` and applied the Phase 2 voice rules. Five edits, all within the one owned file:

1. **Line 94 (the task's primary target):** Replaced the dead `idle-design.md` antipattern cross-reference. The old text was `(This rationale is rule-grade — see the "cascading silent feature disable" antipattern in [\`idle-design.md\`](idle-design.md).)`. Now the rationale stands on its own: "Failing loud makes the mismatch between what you declared and what would run visible right away, so you fix the config instead of shipping a game that's quietly missing a feature." No dangling link, no "rule-grade" jargon.
2. **Line 45:** `Remove any imports of \`src/idle/piggy-bank/*\` from \`src/demo/*\` (if you're keeping the demo).` → `... from your own code (if you wired the module into your game).` Drops the demo reference (the demo is removed in Task 5) and reframes around the creator's own game.
3. **Line 3 (intro):** `How to turn the kit's idle modules on and off.` → `How to turn off the parts of the idle parts bin you're not using.` Softens the "toggling is how you make your game" framing to the parts-bin framing per the task spec.
4. **Line 12 (voice):** dropped the banned "load-bearing" jargon from the code comment (`// load-bearing — most others depend on this` → `// most other modules depend on this`); the comment already stated the reason.
5. **Line 59 (voice):** broke a run-on em-dash clause pile-up ("...it holds wherever you mount that component, so it survives a reskin") into four plain sentences.

### How to verify

- `git grep -n "idle-design" -- docs/toggling-modules.md` → no output (exit code 1, no match). The stale link/antipattern reference is gone. This is the verification command named in the task's acceptance criteria; expected result is no output.
- `git grep -n "demo" -- docs/toggling-modules.md` → no output (exit code 1, no match). Confirms the line-45 demo reference was removed.
- `git diff --stat -- docs/toggling-modules.md` → `1 file changed, 5 insertions(+), 5 deletions(-)`. Confirms the change is scoped to the single owned file with no unrelated churn.
- `git status --porcelain` → the only entry attributable to this task is ` M docs/toggling-modules.md`. Other modified/deleted/untracked entries (`AGENTS.md`, `README.md`, `docs/getting-started.md`, `docs/idle-design.md`, `docs/reskin-guide.md`, `docs/primitives-guide.md`, `docs/sdk-wiring.md`, `src/idle/README.md`, `docs/idle-genre.md`, `src/skeleton/`, sibling `task-*.md`) are in-flight work from the other Wave 1 / skeleton tasks, not this task — none are in this task's `Owns paths:`.

### Acceptance criteria self-check

- "the stale `idle-design.md` link/antipattern reference (line ~94) is replaced with the rationale stated plainly" → **met**. The parenthetical and the `[\`idle-design.md\`](idle-design.md)` link are gone; the why-fail-loud rationale is now stated directly in plain language.
- "the 'if you're keeping the demo' phrasing (line ~46) is updated" → **met**. Now reads "(if you wired the module into your game)" and the `src/demo/*` path was swapped for "your own code".
- "no `idle-design` string remains" → **met**. `git grep -n "idle-design" -- docs/toggling-modules.md` returns no output.
- "Soften any 'toggling is how you make your game' framing to 'turn off parts of the parts bin you're not using'" (from the Step 1 detail) → **met**. The intro line now reads "How to turn off the parts of the idle parts bin you're not using."
- Phase 2 voice rules applied → **met**. Removed "load-bearing" (a banned tell) from line 12 and broke the line-59 em-dash clause pile-up into short plain sentences. Remaining single em-dashes (lines 25, 86) are legitimate single-clause separators carrying information, not pile-ups, so they were left intact.

### Deviations from the plan

None. All three plan-specified edits (line ~94 antipattern, line ~46 demo phrasing, parts-bin framing) plus the Phase 2 voice pass were applied, and the named verification command returns the expected empty output.

### Notes for the Evaluator

- Criterion 7 (Live verification) is **N/A** — this is a docs-only Markdown change with no UI surface, as flagged in the task brief. No preview run.
- Scope is strictly `docs/toggling-modules.md` (the sole `Owns paths:` entry). The many other dirty paths in `git status` are concurrent sibling-task work under the parallel execution model and must not be attributed to this task or swept into its commit.
- On "reskin": I removed the word "reskin" only as a side effect of un-tangling the line-59 run-on (the original "so it survives a reskin" was the tail of the pile-up). Task 11's verify does not test for "reskin", and the parts-bin framing made the simpler phrasing read better, so this is a clean win rather than a scope expansion.

## Iteration 1 — Evaluator feedback (18:18:20)

Overall: accepted

Re-ran every verification command fresh; did not trust the handoff's claimed output.

### Scope check

`git diff HEAD --stat` (unscoped) shows AGENTS.md, README.md, docs/getting-started.md, docs/idle-design.md, docs/primitives-guide.md, docs/reskin-guide.md, docs/sdk-wiring.md, and src/idle/README.md as dirty. All are concurrent Wave-1 sibling-task work (tasks 7, 8, 9, 10, 12, 13, 14, 15 per plan.md wave structure), none in this task's `Owns paths:`. The only file attributable to Task 11 is `docs/toggling-modules.md` — the sole `Owns paths:` entry. No criterion-1 scope violation. scopeViolation=false.

### Verification (re-run fresh)

- `git grep -n "idle-design" -- docs/toggling-modules.md` → exit 1, no output. The named acceptance command passes; the stale link/antipattern reference is gone.
- `git grep -n "demo" -- docs/toggling-modules.md` → exit 1, no output. The `src/demo/*` line-45 reference is gone.
- `git diff --stat -- docs/toggling-modules.md` → 1 file changed, 5 insertions(+), 5 deletions(-). Scoped to the single owned file.

### Scores

| # | Criterion | Weight | Score | Rationale |
|---|---|---|---|---|
| 1 | Requirements fidelity | 3 | 3 | All four acceptance bullets met (line-94 plain rationale replacing the dead idle-design link; line-45 demo phrasing reframed to "your own code (if you wired the module into your game)"; no `idle-design` string remains; intro softened to parts-bin framing). Every touched file attributable to this task is within `Owns paths:`. |
| 2 | Test discipline | 3 | 2 | N/A — documentation-only change, no code paths to test. |
| 3 | Verification evidence | 3 | 3 | Handoff cited the named `git grep` plus the demo grep and diff stat; all re-run fresh and match. |
| 4 | Simplicity / YAGNI | 2 | 3 | Five targeted edits, no scope creep, no dead or commented-out text. |
| 5 | Security | 1 | 3 | N/A — docs-only, no system boundary. |
| 6 | Code quality | 2 | 3 | Prose reads as one developer explaining to another; the fail-loud rationale stands on its own; the line-12 comment now states why, not what. |
| 7 | Live verification | 0 | N/A | Markdown file — no `ui-extensions:` extension and no `ui-paths:` prefix match in the effective rubric (per-project `public/`, `src/components/` unioned with user-level baseline). Weight 0; does not block. |

### Notes

Phase 2 voice rules verified applied: the banned "load-bearing" tell removed from the line-12 comment, and the line-59 em-dash clause pile-up broken into four plain sentences. Scanned the full file for remaining tells — no "hard-won", no marketing triplets, no jargon flexing. Surviving em-dashes (lines 20, 25, 61, 86, 109, 115) are single-clause information-carrying separators, not pile-ups, and are correctly left intact. The incidental removal of "reskin" from line 59 is within the owned file, improves the prose, and is not a scope expansion.

Every criterion >= 2. Accepted.

## Acceptance (18:18:20)

All criteria scored >= 2 with no blocking 1 or 0. Task 11 accepted at iteration 1. Front-matter flipped to `status: accepted`, `closed_at: 2026-06-01T18:18:20Z`. Committing the path-scoped change: `docs/toggling-modules.md` + this review doc (no screenshots for this task).
