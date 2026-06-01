---
task: 13
status: accepted
closed_at: 2026-06-01T18:18:09Z
---

## Iteration 1 — Generator handoff (11:16:09)

### What was built

Reworked `docs/getting-started.md` to match the kit's new framing (SDK plumbing + parts bin + skeleton, not "reskin a complete game"). The intro and the post-boot description (old line 3 / line 35) now describe the two-tab skeleton — a one-generator clicker on the **Game** tab and an SDK smoke-test panel on the **SDK** tab — instead of Slow Pour. The "Make it yours — three paths" section is replaced by a "Make it yours" section with the two on-ramps (start from the skeleton in `src/skeleton/*`, or pull from the parts bin in `src/idle/*`). The idle-design "twelve rules" canon item was dropped from the understand-the-kit list and replaced with an optional pointer to `docs/idle-genre.md`. Prerequisites, install, `rundot init`, the Game-jam entry note, Deploying, and Troubleshooting are all kept. The tuning-console note was reframed from "edit each business's…" to "edit the generator's cost/rate/multiplier," and the AI-assistant section's "design playbook" wording now points to the SDK doc index and the optional genre note.

### How to verify

- `git grep -niE "Slow Pour|reskin|twelve|idle-design|three paths" -- docs/getting-started.md` → no output (exit 1 = no matches). This is the plan's specified verification for Task 13.
- `git grep -niE "Slow Pour|reskin|twelve|idle-design|three paths|three currencies|rAF|hard-won|load-bearing" -- docs/getting-started.md` → no output (exit 1). Broader sweep covering the Phase 2 voice tells and adjacent banned strings; clean.
- `git status --short -- docs/getting-started.md` → ` M docs/getting-started.md` (modified, uncommitted, as required).

### Acceptance criteria self-check

- **Intro + line-35 describe the two-tab skeleton, not Slow Pour** — met. Intro paragraph and the post-`npm run dev` paragraph both describe the Game tab (one-generator clicker: buy/collect/hire manager) and the SDK tab (service wrappers: server time, environment, rewarded ads, storage). No Slow Pour reference.
- **"Three paths" section becomes the two on-ramps** — met. New "Make it yours" section has exactly two bullets: start from the skeleton (`src/skeleton/*`), and pull from the parts bin (`src/idle/*` → `primitives-guide.md`). Added the `src/services/*`-only SDK rule, consistent with the plan's conventions.
- **idle-design canon / twelve-rules understand-the-kit item dropped, replaced by optional idle-genre.md pointer** — met. The numbered understand-the-kit list now reads `sdk-wiring.md`, `toggling-modules.md`, `src/idle/README.md`, and `idle-genre.md` (explicitly marked optional). The idle-design entry is gone.
- **Prerequisites / install / `rundot init` / Deploying / Troubleshooting kept** — met. All retained verbatim except where framing required updates; the Game-jam entry note is also kept.
- **No `Slow Pour`, `reskin`, `twelve`, `idle-design`, or `three paths` strings remain** — met. The plan's grep returns no output.

### Deviations from the plan

None. The plan also called to reframe the tuning-console "edit each business's…" line (done → "edit the generator's cost/rate/multiplier") and the line-72 "design playbook" wording (done → "the SDK doc index and the optional genre note"); both are implemented.

### Notes for the Evaluator

- This is a docs-only task. Criterion 7 (live verification) is N/A per the task brief — the change touches a Markdown doc, not a UI surface, so no `preview_start`/`preview_screenshot` was run. There is no `### Live verification guidance` subsection for this task.
- No test suite applies to a prose rewrite; the plan's verification approach is the file-scoped `git grep`, cited above.
- `docs/idle-genre.md` (the linked optional note) is created by Task 13's sibling Task 8 in the same wave. The link target is intentional per the plan; if Task 8 has not yet landed at review time, the link points to a file that arrives in the same feature.
- The new "Make it yours" section adds one sentence enforcing the `src/services/*`-only SDK rule. This mirrors the plan's stated conventions and the parallel doc tasks (10, 12); flagging it as a small addition beyond the literal bullet list in case it reads as scope.

## Iteration 1 — Evaluator feedback (18:18:09)

Overall: accepted

| # | Criterion | Weight | Score | Rationale |
|---|-----------|--------|-------|-----------|
| 1 | Requirements fidelity | 3 | 3 | Every acceptance bullet met and every plan step-1 edit landed. Intro (line 5) and the post-`npm run dev` paragraph (line 35) describe the two-tab skeleton — Game tab one-generator clicker (buy/collect/hire manager), SDK tab service wrappers (server time, environment, rewarded ads, save storage) — with no Slow Pour reference. "Make it yours" (lines 43-50) replaces the three-paths block with exactly two on-ramps (skeleton `src/skeleton/*`, parts bin `src/idle/*` → `primitives-guide.md`). The idle-design canon item is dropped from the understand-the-kit list (lines 56-59); `sdk-wiring.md`, `toggling-modules.md`, `src/idle/README.md` are kept and `idle-genre.md` is added as optional, exactly per plan step 1. Tuning-console line reframed to "edit the generator's cost/rate/multiplier" (line 52); line-75 "design playbook" → "the SDK doc index and the optional genre note." Prerequisites / Steps / `rundot init` / Game-jam entry / Deploying / Troubleshooting all retained. Scope: `git diff HEAD -- docs/getting-started.md` is the only file this task touched; the other entries in `git diff HEAD --stat` (AGENTS.md, README.md, idle-design.md, primitives-guide.md, reskin-guide.md, sdk-wiring.md, toggling-modules.md, src/idle/README.md) belong to sibling tasks' `Owns paths:` in the same wave, not Task 13. No scope violation. |
| 2 | Test discipline | 3 | 2 | N/A — docs-only prose rewrite; no function or behavior change, no test suite applies. |
| 3 | Verification evidence | 3 | 3 | Re-ran the plan's command fresh: `git grep -niE "Slow Pour\|reskin\|twelve\|idle-design\|three paths" -- docs/getting-started.md` → no output (exit 1). Also re-ran a broader voice sweep (`hard-won\|load-bearing\|signature\|rAF\|three currencies\|Two presentations`) → no output (exit 1). Handoff cited the same commands with observed output; verified, not trusted. |
| 4 | Simplicity / YAGNI | 2 | 3 | Minimal, on-target edits. The one-sentence `src/services/*`-only rule the Generator flagged in its notes carries information and matches the plan's stated SDK-access convention and the parallel doc tasks; not speculative abstraction. No dead prose or TODOs. |
| 5 | Security | 1 | 3 | N/A in substance — prose Markdown, no boundary code, no secrets, no injection surface. |
| 6 | Code quality | 2 | 3 | Plain developer-to-developer voice, no em-dash clause pile-ups, no banned AI-tells. Links resolve to in-feature targets; relative paths correct. |
| 7 | Live verification | N/A | N/A | No UI surface touched. `docs/getting-started.md` is `.md` (not in `ui-extensions`) under `docs/` (not a `ui-paths` prefix in the effective per-project-extends-global rubric). Criterion does not block. |

### Note on the `idle-genre.md` link target

Line 59 links `[`idle-genre.md`](idle-genre.md)` and line 75 references "the optional genre note." That file is created by sibling Task 8 in the same wave. The link is intentional per the plan; the repo-wide dangling-reference sweep runs at the Lead's close-out after all wave-1 tasks land, not at per-task review. Not a Task 13 defect.

## Acceptance (18:18:09)

All criteria scored 2 or higher (1:3, 2:2-N/A, 3:3, 4:3, 5:3-N/A, 6:3, 7:N/A). Task 13 accepted at iteration 1. Front-matter flipped to `status: accepted` with `closed_at: 2026-06-01T18:18:09Z`. Path-scoped commit covers `docs/getting-started.md` plus this review doc.
