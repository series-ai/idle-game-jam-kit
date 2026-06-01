---
task: 07
status: accepted
closed_at: 2026-06-01T18:18:31Z
---

## Iteration 1 — Generator handoff (11:16:42)

### What was built

Rewrote `README.md` end to end to match the kit's new framing: it ships the hard Run.Game SDK plumbing for an idle game plus an optional parts bin, and the creator builds their own game on top — not "reskin a complete demo." The opening pitch leads with the SDK wiring as the value (saving, server-time offline progress, IAP, rewarded ads). The Quickstart's boot line now describes the two-tab skeleton (minimal clicker + SDK smoke-test panel). "What's in the box" reorders to put `src/services/*` wrappers first (the value), `src/idle/*` as an optional parts bin second, and the tuning console third. The three-paths table is replaced with two on-ramps (start from the skeleton, or pull from the parts bin). The project-layout tree swaps `demo/` for `skeleton/`. The design-playbook section is replaced with a one-line optional pointer to `docs/idle-genre.md`. Stack keeps SDK 5.17. Voice is plain throughout per the Phase 2 voice rules.

### How to verify

- `git grep -niE "Slow Pour|reskin|twelve|rAF|three paths|three currencies" -- README.md` → no output (exit 1, no matches). This is the plan's Task 7 Step 2 acceptance check; no-output is the pass condition.
- `git status --porcelain -- README.md` → ` M README.md` — README.md is the only file touched within this task's `Owns paths:`. (Other working-tree entries — `AGENTS.md`, `docs/*`, `src/skeleton/` — are parallel wave-1 tasks' in-flight work, not this task's; the acceptance commit is path-scoped to `README.md`.)
- `grep -n "5\.17\|5\.14" README.md` → one hit, line 68: `@series-inc/rundot-game-sdk` 5.17. No `5.14` present — the synced version is preserved.
- `grep -niE "hard-won|load-bearing|signature|one brain|accrue in a|the genre's" README.md` → no output. The AI-tell phrases the senior engineer flagged are absent.

### Acceptance criteria self-check

- README reflects the new framing (SDK plumbing + parts bin + skeleton, not "reskin a complete game") → **met**. Opening paragraph: "does the hard Run.Game SDK plumbing for an idle game so you can spend your time building the game… The value here is the SDK wiring, not a theme or a set of rules." "What's in the box" leads with the wrappers as the point, calls `src/idle/*` "an optional parts bin," and "Build your own" offers two on-ramps with no reskin/flip-flags path.
- in a plain voice → **met**. Short declarative sentences; no marketing triplets, no "hard-won"/"load-bearing"/"the genre's signature", no "Two presentations, one brain", no "rAF tick" jargon (the production line is rewritten to "Generators produce while the game is open, and the kit fills in what you earned while away using timestamp math against server time. There are no per-building server timers.").
- with the example-game links → **met (via pointer, not duplication)**. Per the plan's point 2 ("link to the note … or carry the list here; do not duplicate it in both"), the README points to [`docs/idle-genre.md`](docs/idle-genre.md) for the go-play list in both the "What an idle game is" section and the "The idle genre" section, and does not re-list the games. The full list lives in `docs/idle-genre.md` (Task 8).
- contains none of: "Slow Pour", "reskin", "twelve", "rAF", "three paths", "three currencies" → **met**. The file-scoped grep returns no output (cited above).

Structure points 1–9 from Task 7 Step 1, each addressed:
1. One-paragraph pitch — **met** (SDK plumbing as the moat; no "ship a themed game/reskin the demo" line, no Slow Pour paragraph).
2. What an idle game is + go-play — **met** (one short paragraph, pointer to `docs/idle-genre.md`, not duplicated).
3. Quickstart — **met** (clone/install/`rundot init`/`npm run dev` block kept; boot line now describes the two-tab skeleton).
4. What's in the box — **met** ((a) `src/services/*` wrappers as the value, (b) `src/idle/*` optional parts bin, (c) live tuning console).
5. Build your own — **met** (no table; two on-ramps — skeleton, parts bin — linking `docs/primitives-guide.md` and `docs/sdk-wiring.md`).
6. Project layout — **met** (`skeleton/` not `demo/`; "reskinnable visual tokens" → "visual tokens").
7. What to expect (v1) — **met** (client-authoritative + float64 kept; rAF line rewritten plainly).
8. The design playbook — **met** (replaced with a one-line optional pointer to `docs/idle-genre.md`; no "twelve rules"/"hard-won design rules").
9. AI-assisted building + License — **met** (kept, light touch; the "design playbook" mention dropped from the AI-assisted paragraph).

### Deviations from the plan

None. For the example-game links (point 2), I chose the "link to the note" option the plan offers rather than carrying the list inline, to honor the plan's explicit "do not duplicate it in both" — the full go-play list is owned by Task 8 in `docs/idle-genre.md`.

### Notes for the Evaluator

- This is a docs task; the plan's task header states criterion 7 (Live verification) is N/A. README.md is not a UI surface — no preview/screenshot run.
- The link target `docs/idle-genre.md` is created by the parallel wave-1 Task 8 and already exists in the working tree (`?? docs/idle-genre.md` in `git status`), so the link is not dangling at the repo level. The repo-wide dangling-reference sweep runs at the `## E2E gate` close-out after all wave-1 tasks land.
- The remaining em-dashes are six single-dash inline annotations inside the project-layout code block (the standard `# label — note` code-comment style carried from the original tree) plus one parenthetical aside in the AI-assisted paragraph. None are the "em-dash-joined clause pile-up" the voice rule bans.
- Scope is strictly `README.md`. No other file in this task's `Owns paths:` exists; nothing outside it was touched by this task.

## Iteration 1 — Evaluator feedback (18:18:31)

Overall: accepted

| # | Criterion | Weight | Score |
|---|---|---|---|
| 1 | Requirements fidelity | 3 | 3 |
| 2 | Test discipline | 3 | 2 (N/A — docs) |
| 3 | Verification evidence | 3 | 3 |
| 4 | Simplicity / YAGNI | 2 | 3 |
| 5 | Security | 1 | 3 (N/A — no boundary code) |
| 6 | Code quality | 2 | 3 |
| 7 | Live verification | 0 | N/A — docs, README.md is not a UI surface |

### Rationale

- **Criterion 1 — Requirements fidelity (3).** Scope clean: `git diff HEAD -- README.md` touches only README.md. The unscoped `git diff HEAD --stat` shows AGENTS.md, docs/getting-started.md, docs/idle-design.md, docs/primitives-guide.md, docs/reskin-guide.md, docs/sdk-wiring.md, docs/toggling-modules.md, src/idle/README.md — each maps exactly to a disjoint parallel wave-1 task's `Owns paths:` (tasks 8, 9, 10, 11, 12, 13, 14, 15), which is the harness's expected shared-working-tree accumulation, not this task's overreach. No file this task should own is missing; README.md is the only file in `Owns paths:`. No scope violation. All four acceptance bullets and all nine Task-7-Step-1 structure points verified against the rendered file: (1) one-paragraph pitch leads with SDK plumbing as the value and drops the reskin/Slow Pour line (L3); (2) "What an idle game is" + go-play pointer, list not duplicated (L7-9), honoring the plan's "do not duplicate it in both"; (3) Quickstart clone/install/`rundot init`/`npm run dev` kept, boot line describes the two-tab skeleton (L31); (4) "What's in the box" leads with `src/services/*` wrappers, then parts bin, then tuning console (L45-49); (5) three-paths table replaced with two on-ramps, no reskin/flip-flags path (L53-60); (6) layout tree shows `skeleton/` not `demo/`, "reskinnable visual tokens" → "visual tokens" (L78-90); (7) client-authoritative + float64 kept, rAF line rewritten to plain language (L99-105); (8) design-playbook section replaced with a one-line optional `idle-genre.md` pointer (L109-111); (9) AI-assisted + License kept, "design playbook" dropped from the AI-assisted paragraph (L117). SDK version 5.17 preserved (L68), no 5.14.
- **Criterion 2 — Test discipline (2, N/A).** Docs task; no code, no test suite. Per rubric, non-code tasks score 2 when not applicable.
- **Criterion 3 — Verification evidence (3).** Re-ran the plan's Task 7 Step 2 check fresh: `git grep -niE "Slow Pour|reskin|twelve|rAF|three paths|three currencies" -- README.md` → no output (exit 1). Re-ran the version check: `git grep -nE "5\.17|5\.14" -- README.md` → single hit at L68 (5.17), no 5.14. Additional sweep `git grep -niE "reskinnable|reskin|slow pour|demo/|three currencies"` → no output, and the AI-tell sweep `git grep -niE "hard-won|load-bearing|the genre's signature|one brain|accrue in a rAF"` → no output. Handoff's claimed outputs match observed.
- **Criterion 4 — Simplicity / YAGNI (3).** Net 75-line diff, mostly content replacement; no speculative structure, no TODOs, no dead commentary.
- **Criterion 5 — Security (3, N/A weight 1).** No boundary code; documentation prose only.
- **Criterion 6 — Code quality (3).** Plain declarative prose throughout. Remaining em-dashes are the standard `# label — note` code-comment style inside the layout tree and a couple of inline label separators, not the banned em-dash-joined clause pile-ups. Voice rules satisfied: no marketing triplets, no "hard-won"/"load-bearing"/"the genre's signature", no "Two presentations, one brain", no rAF jargon.
- **Criterion 7 — Live verification (N/A).** Docs task. README.md is not a UI surface (extension `.md` is not in `ui-extensions:`, path is not under any `ui-paths:` prefix). No preview run. Does not block.

Every criterion >= 2. Accepted.

### Notes

- Link target `docs/idle-genre.md` (referenced at L9 and L111) is owned by parallel Task 8 and already present in the working tree, so the link is not dangling at the repo level. The repo-wide dangling-reference sweep runs at the `## E2E gate` close-out after all wave-1 tasks land — out of scope for this per-task review.
- Layout-tree references to `src/idle/scene/` and `src/idle/components/` (L81-82) remain accurate: Task 6 deletes only the dead starter shell (`src/components/{TabBar,Button,Card,Stack}`, `src/tabs`), not the `src/idle/*` parts-bin subdirectories. Not dangling.

## Acceptance (18:18:31)

All seven criteria scored >= 2 (criteria 2, 5 N/A-as-2; criterion 7 N/A non-blocking). README.md rewritten to the new framing (SDK plumbing + optional parts bin + skeleton, not "reskin a complete game"), in a plain voice, with the example-game link via `docs/idle-genre.md`, containing none of the banned strings. SDK version 5.17 preserved. Scope strictly `README.md`. Committing path-scoped to README.md + this review doc.
