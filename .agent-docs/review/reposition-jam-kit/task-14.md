---
task: 14
status: accepted
closed_at: 2026-06-01T18:19:25Z
---

## Iteration 1 — Generator handoff (11:17:16)

### What was built

Reoriented the agent-orientation prose in `AGENTS.md` around "the kit ships the Run.Game SDK plumbing + an optional parts bin; the creator builds their own game." Dropped the "complete, SDK-wired game / reskin it" framing, the three-build-paths line, and the `docs/idle-design.md` canon/tiebreaker/required-reading item (replaced with an optional pointer to `docs/idle-genre.md`). Repointed the `reskin-guide.md` read-list item to `primitives-guide.md` (the parts-bin catalog), updated the three-layer convention to name `src/skeleton/*` instead of the deleted `src/demo/*`, kept "original names only" with its citation clause now pointing to go-play links in `docs/idle-genre.md`, and rewrote the AI-voice "Two presentations, one brain" section into a plain "build your own UI on the headless hook" section (dropping the deleted `GameScene`/`GeneratorWall` renderers). The `<agents-index>` SDK header block (line 1–2) was left untouched. `CLAUDE.md` and `GEMINI.md` were confirmed (via `ls -la` and a string sweep) to carry none of the old framing in their prose — they are pure harness-specific notes that defer all kit-framing to `AGENTS.md` — so no edit was warranted there; touching them would be churn with no information gain (Phase 2 voice rule: cut any sentence that doesn't carry information).

### How to verify

- `ls -la AGENTS.md CLAUDE.md GEMINI.md` → all three present (5343 / 2373 / 1888 bytes); GEMINI.md confirmed to exist before editing.
- `git grep -niE "Slow Pour|idle-design|twelve|reskin|the canon|tiebreaker" -- AGENTS.md CLAUDE.md GEMINI.md` → no output (exit 1, no matches). This is the task's stated verification command and its expected "no output" result.
- `git grep -niE "src/demo|GameScene|GeneratorWall|complete, SDK-wired|build path|reskin-guide" -- AGENTS.md` → no output (exit 1). Confirms no residual demo-era / dead-renderer / reskin references survive in the rewritten prose.
- `git grep -niE "complete|reskin|demo|slow pour|playbook|canon|tiebreaker|build path" -- CLAUDE.md GEMINI.md` → no output. Confirms both files were already clean of the old framing, so leaving their prose unchanged is correct.
- `git diff -- AGENTS.md | grep -nE "agents-index"` → the only `agents-index` hit is the prose phrase "see the agents-index above" in the renumbered read-list item (7→6), not the `<agents-index>` header block. The header block on lines 1–2 is byte-for-byte unchanged.
- `git diff --stat -- AGENTS.md CLAUDE.md GEMINI.md` → `AGENTS.md | 26 +++ 13 insertions, 13 deletions`; CLAUDE.md and GEMINI.md show no changes (correctly — already clean).

### Acceptance criteria self-check

- "all three reorient around 'SDK plumbing + optional parts bin'" — **met** for AGENTS.md (line 6 pitch + read-list rewritten). CLAUDE.md/GEMINI.md carry no kit-framing prose to reorient; they point to AGENTS.md for it, which is now reoriented. Reorientation is fully expressed in the one file that holds the framing.
- "drop 'complete game / reskin it'" — **met**. Line 6 rewritten; "the three build paths (reskin / primitives / toggle)" removed from the README read-list item; `git grep` confirms no `reskin` / `complete, SDK-wired` strings remain.
- "drop idle-design as canon/tiebreaker/required-reading (optional docs/idle-genre.md pointer)" — **met**. The "genre playbook / twelve rules / read before changing any mechanic / tiebreaker" item is gone; an explicitly-optional `docs/idle-genre.md` pointer was added as read-list item 7 ("Background, not a rulebook"). The original-names citation clause and the tuning-pacing line no longer cite the playbook.
- "keep 'original names only' (citation clause -> go-play links in idle-genre.md)" — **met**. Convention bullet retained; citation now reads "Real game names appear only as go-play links in `docs/idle-genre.md`, never in shipped code or copy."
- "update the reskin/primitives references" — **met**. Read-list item 5 ("reskin-guide.md / primitives-guide.md — the two ways") collapsed to a single `primitives-guide.md` item described as the parts-bin catalog.
- "No `Slow Pour`, `idle-design`, `twelve`, `reskin`, `the canon`, or `tiebreaker` strings remain" — **met**. Verification grep returns no output.
- "Leave the `.rundot-docs` `<agents-index>` header alone" — **met**. The header block on lines 1–2 of AGENTS.md (and the untouched CLAUDE.md/GEMINI.md headers) is unchanged; the diff confirms only prose below it changed.
- Phase 2 voice rules applied — **met**. Removed the marketing-triplet section heading "Two presentations, one brain"; no em-dash clause pile-ups, no "load-bearing"/"hard-won"/jargon-flexing added; sentences are plain developer-to-developer prose.
- Criterion 7 (live verification) — **N/A** per the task: docs-only change, no UI surface touched.

### Deviations from the plan

CLAUDE.md and GEMINI.md were not edited. The plan's Step 2 says to "mirror the AGENTS.md scrubs … in whatever form each uses," but a read of both files plus two string sweeps showed their prose already carries none of the target framing (`Slow Pour`, `idle-design`, `twelve`, `reskin`, `complete game`, `playbook`, `canon`, `tiebreaker`, `build path`, `demo`). They are harness-specific notes (preview, typecheck, tooling mapping) that explicitly defer all kit-framing to AGENTS.md. There was nothing to scrub or reorient in them, so no edit was made — consistent with the Phase 2 voice rule "cut any sentence that doesn't carry information" (a forced reword would add churn, not information). Both files were confirmed present via `ls -la` before this decision. This is a no-op-by-correctness, not a skipped requirement: the acceptance grep over all three files passes.

### Notes for the Evaluator

- The working tree shows other modified/added files (README.md, docs/*, src/skeleton/, sibling task-NN.md review docs). Those are other wave-1 tasks running in parallel — not part of this task. My change set is `AGENTS.md` only; `git diff --stat -- AGENTS.md CLAUDE.md GEMINI.md` confirms I stayed strictly within Owns paths.
- The `docs/idle-genre.md` and `docs/primitives-guide.md` targets I point AGENTS.md at are owned by tasks 8 and 10 respectively. `docs/idle-genre.md` already exists in the tree (task 8 is in flight) and `docs/primitives-guide.md` is a pre-existing file being reframed by task 10; both will be present in the final accepted tree, so the AGENTS.md links resolve.
- The `<agents-index>` header in AGENTS.md/CLAUDE.md currently reads `version:5.14.5-beta.pany` and GEMINI.md reads `version:5.14.0` (not the "5.17 surfaces" the task description mentions). I left all three headers untouched per the explicit instruction; regenerating/aligning the index is out of scope for this task.

## Iteration 1 — Evaluator feedback (11:19:25)

Overall: accepted

Re-ran every cited verification command fresh; did not trust the handoff's claimed output.

### Scope check

- Scoped status (`git status --porcelain -- AGENTS.md CLAUDE.md GEMINI.md`): `M AGENTS.md` only. CLAUDE.md and GEMINI.md unmodified.
- Unscoped stat (`git diff HEAD --stat`): touches README.md, docs/{getting-started,idle-design,primitives-guide,reskin-guide,sdk-wiring,toggling-modules}.md, and task-09.md. None are in task 14's Owns paths; all are sibling wave-1 tasks' uncommitted work in the shared tree (tasks 7-13). Task 14's own footprint is AGENTS.md only — inside Owns paths. No criterion-1 scope violation.

### Verification (re-run fresh)

- `ls -la AGENTS.md CLAUDE.md GEMINI.md` → all three present (5446 / 2373 / 1888 bytes). GEMINI.md confirmed to exist.
- `git grep -niE "Slow Pour|idle-design|twelve|reskin|the canon|tiebreaker" -- AGENTS.md CLAUDE.md GEMINI.md` → no output, exit 1. Matches the task's stated expected result.
- agents-index header integrity: `diff` of HEAD:AGENTS.md lines 1-2 vs working-tree lines 1-2 → HEADER IDENTICAL. The two `agents-index` hits in the diff are the prose phrase "see the agents-index above" in the renumbered read-list item (7→6), not the header block. Postinstall-generated header left alone as instructed.
- `git grep -niE "complete|reskin|demo|slow pour|playbook|canon|tiebreaker|build path|twelve|idle-design" -- CLAUDE.md GEMINI.md` → no output, exit 1. The Generator's "no-op-by-correctness" decision on CLAUDE.md/GEMINI.md is verified, not just claimed: both files carry none of the target framing in their prose.
- `git grep -niE "src/demo|GameScene|GeneratorWall|complete, SDK-wired|build path|reskin-guide|def\.scene" -- AGENTS.md` → no output, exit 1. No residual demo-era or dead-renderer references survive.

### Scores

| # | Criterion | Weight | Score | Rationale |
|---|-----------|--------|-------|-----------|
| 1 | Requirements fidelity | 3 | 2 | Every acceptance bullet met; only AGENTS.md touched (within Owns paths); agents-index header byte-identical; CLAUDE/GEMINI no-op verified-correct. Minor staleness flagged (not blocking): "demo code" survives on AGENTS.md:22 — not a banned token, but stale once task 5 deletes the demo. |
| 2 | Test discipline | 3 | 2 | N/A — docs-only change, no code paths. |
| 3 | Verification evidence | 3 | 3 | Handoff cited the exact grep + expected no-output; re-ran fresh (exit 1) plus agents-index integrity diff. Evidence specific and accurate. |
| 4 | Simplicity / YAGNI | 2 | 3 | Minimal surgical prose rewrite; no churn. Declining to force-reword CLAUDE/GEMINI is the correct YAGNI call. |
| 5 | Security | 1 | 3 | Docs only, no boundary code. |
| 6 | Code quality | 2 | 3 | Plain developer-to-developer prose; dropped the marketing-triplet heading "Two presentations, one brain"; no jargon flexing. Phase 2 voice rules applied. |
| 7 | Live verification | N/A | N/A | No UI files touched (only `.md`). Weight 0. |

All criteria >= 2. Accepted.

### Note (non-blocking, for a later sweep)

AGENTS.md:22 still reads "App and demo code never call `RundotGameAPI.*` directly." "demo" is not in this task's banned-token set and the bullet is still accurate, so it does not block. Once task 5 deletes `src/demo/`, "demo code" reads stale; the repo-wide `## E2E gate` sweep does not catch it (its pattern is `src/demo`, not the bare word "demo"). Worth a one-word edit to "App code" in a future pass — out of scope for task 14.

## Acceptance (11:19:25)

Task 14 accepted at iteration 1. AGENTS.md reoriented around "SDK plumbing + optional parts bin"; complete-game/reskin framing dropped; idle-design demoted to an optional `docs/idle-genre.md` pointer; original-names rule kept with citation repointed to go-play links; agents-index header preserved byte-for-byte. CLAUDE.md and GEMINI.md verified already clean (no edit warranted). Path-scoped commit covering AGENTS.md + this review doc follows.
