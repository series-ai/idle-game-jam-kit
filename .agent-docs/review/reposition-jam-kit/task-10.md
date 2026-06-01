---
task: 10
status: accepted
closed_at: 2026-06-01T18:18:58Z
---

## Iteration 1 — Generator handoff (11:16:59)

### What was built

Reframed `docs/primitives-guide.md` from "the clean-slate path where you delete the Slow Pour demo" into the parts-bin catalog. The intro now states the doc catalogs `src/idle/*`, that the kit boots a two-tab skeleton, and that the skeleton (`src/skeleton/*`) is the starting point — no "delete the demo first". Removed the entire `## 1. Remove the demo` section (with its `rm -rf src/demo` block) and renumbered the remaining sections 1–5. Dropped the comp-game style labels (`Idle-Frontier style`, `AdCap style`) from the skin-import snippet. Replaced the closing "design canon in idle-design.md … read the twelve rules" block with a plain "all SDK access stays in `src/services/*`" note plus a one-line optional pointer to `docs/idle-genre.md`. Applied the Phase 2 voice rules: softened em-dash clause pile-ups in the headless-seam heading, the `BusinessNode` line, and the toggling line; removed the "visually distinctive game … the difference between fighting the kit and building on it" marketing phrasing.

### How to verify

- `git grep -niE "idle-design|twelve|rm -rf src/demo|AdCap|Idle-Frontier" -- docs/primitives-guide.md` → no output (exit 1, no matches) — the task's required file-scoped grep.
- `git grep -niE "Slow Pour|delete the .*demo|Remove the demo" -- docs/primitives-guide.md` → no output (supplementary; confirms the intro reframe scrubbed the demo-delete framing, which the repo-wide E2E "Slow Pour" sweep also checks).
- `git grep -nF "idle-genre.md" -- docs/primitives-guide.md` → `docs/primitives-guide.md:129:Optional: [\`idle-genre.md\`](idle-genre.md) has a few notes on the genre and some` — confirms the one-line optional pointer is present and the link target exists on disk (`docs/idle-genre.md` was created by Task 8, also in this working tree).
- `git diff HEAD --stat` → only `docs/primitives-guide.md` among this task's owned paths is changed (66 lines). Other modified/deleted files in `git status` are sibling wave-1 tasks' in-flight uncommitted work, not this task's.

### Acceptance criteria self-check

- "intro reframed as the parts-bin catalog (skeleton is the starting point, no 'delete the demo first')" — met. Title is now "Primitives Guide — the parts bin"; intro (lines 1–9) names the catalog, the two-tab skeleton, and `src/skeleton/*` as where you start; the demo-deletion section is gone.
- "comp-game style labels removed" — met. The `// businesses on a map (Idle-Frontier style)` and `// a list of cards (AdCap style)` comments are now `// buildings placed on a map` and `// a list of cards`.
- "the 'design canon / twelve rules' closer replaced with a one-line pointer to `idle-genre.md`" — met. Lines 124–130: SDK-access note plus a single optional `idle-genre.md` pointer.
- "No `idle-design`, `twelve`, `rm -rf src/demo`, `AdCap`, or `Idle-Frontier` strings remain" — met; the required grep returns no output.

### Deviations from the plan

None. The plan's Step 1 also said "fix the `idle-design.md` link" — that link lived only in the closer block, which was replaced wholesale by the `idle-genre.md` pointer, so it is fixed by removal rather than rewrite.

### Notes for the Evaluator

- Criterion 7 (Live verification) is N/A per the task spec — this is a docs-only change, no UI surface.
- TDD for a docs task: the verification artifact is the file-scoped `git grep` that must print nothing. I captured the baseline (5 forbidden-string hits across the intro, the remove-demo section, the skin labels, and the closer) before editing, then drove it to zero — the "red → green" loop for this task shape.
- The `git status` list shows many other touched/deleted docs and `src/skeleton/`. These are NOT my changes; they are the parallel in-flight work of sibling wave-1 tasks (7, 8, 9, 11, 12, 13, 14, 15) plus the code tasks. My change is confined to `docs/primitives-guide.md` (my sole `Owns paths:` entry).
- The forward pointer to `docs/idle-genre.md` resolves: that file already exists in the tree (Task 8). If Task 8's file were to land with a different name, this pointer would dangle — but the plan fixed `idle-genre.md` as the name, and the E2E gate's repo-wide sweep would catch any mismatch.

## Iteration 1 — Evaluator feedback (11:18:58)

Overall: accepted

All verification re-run fresh in the worktree, not trusted from the handoff.

| # | Criterion | Weight | Score | Rationale |
|---|---|---|---|---|
| 1 | Requirements fidelity | 3 | 3 | All four acceptance bullets met. Intro reframed to the parts-bin catalog with `src/skeleton/*` named as the starting point and no demo-delete framing (lines 1–9); the `## 1. Remove the demo` / `rm -rf src/demo` section removed and sections renumbered 1–5; comp-game labels gone (`Idle-Frontier style`/`AdCap style` → `buildings placed on a map`/`a list of cards`, lines 59–60); the design-canon/twelve-rules closer replaced with the SDK-access note plus a single optional `idle-genre.md` pointer (lines 124–130). The plan's "fix the idle-design.md link" is satisfied by removal — the link lived only in the replaced closer. Scope: `git diff HEAD -- docs/primitives-guide.md` is the only change attributable to this task; the other entries in unscoped `--stat` (AGENTS.md, README.md, getting-started.md, idle-design.md, reskin-guide.md, sdk-wiring.md, toggling-modules.md, src/idle/README.md) are sibling wave-1 tasks' in-flight uncommitted work, explicitly disclaimed in the handoff and not swept by the path-scoped commit. No criterion-1 scope violation. |
| 2 | Test discipline | 3 | 2 | N/A — docs-only change, no code paths or test suite. The verification artifact is the file-scoped grep, treated under criterion 3. |
| 3 | Verification evidence | 3 | 3 | Required grep re-run fresh: `git grep -niE "idle-design\|twelve\|rm -rf src/demo\|AdCap\|Idle-Frontier" -- docs/primitives-guide.md` → exit 1, no output. Supplementary `Slow Pour`/delete-demo grep → exit 1, no output. `idle-genre.md` pointer confirmed present at line 129 and the link target `docs/idle-genre.md` exists on disk. |
| 4 | Simplicity / YAGNI | 2 | 3 | Minimal edit: intro rewrite, one section removed, renumbering, label swaps, closer replacement. No speculative content, no leftover commented blocks, no half-finished prose. |
| 5 | Security | 1 | 3 | No security surface — documentation only. |
| 6 | Code quality | 2 | 3 | Phase 2 voice rules applied: em-dash clause pile-ups softened (`The headless seam —` → `:`; the "visually distinctive … fighting the kit" marketing beat removed; `~120` → `about 120`). Prose reads as a developer explaining a tool. Banned "Two presentations, one brain" triplet absent. "three-currency display" in the `CurrencyHud` table row (line 97) is a factual primitive descriptor and not in this task's scrub list. |
| 7 | Live verification | N/A | N/A | No UI file touched (only `docs/primitives-guide.md`; not matched by `ui-extensions:` or `ui-paths:`). Weight 0, does not block.

## Acceptance (11:18:58)

Every weighted criterion scored 2 or higher (1=3, 2=2 N/A, 3=3, 4=3, 5=3, 6=3, 7=N/A). Task accepted at iteration 1. Front-matter flipped to `status: accepted` with `closed_at: 2026-06-01T18:18:58Z`. Path-scoped commit sweeps `docs/primitives-guide.md` plus this review doc only; no screenshots for this docs task; sibling tasks' in-flight files left uncommitted.
