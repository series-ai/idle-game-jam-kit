# Idle Game Jam Kit — Build Plan

Phase list with current status. Source of truth for what's done, what's in progress, and what's next.

**Current phase:** ✅ Phase 1 complete. **Next: Phase 2** (portable harness surface fleshed out + idle-design playbook docs).

---

## Phase 1 — runnable baseline ✅ DONE

- [x] Clone `series-ai/run-template-2d-react` into the empty repo
- [x] Rewrite identity (`package.json` name → `idle-game-jam-kit`, description, keywords; `index.html` title; `README.md`)
- [x] Add portable harness surface (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`)
- [x] Copy the source-of-truth PRD into `docs/prd.md`
- [x] Write the architecture docs the next session needs (`docs/PLAN.md` this file, `docs/HANDOFF.md`, `docs/toggling-modules.md` skeleton)
- [x] First commit on `main` — orphaned from template history

The repo at this point: clean React + Vite + Rundot SDK template, identity rewritten, kit-context docs in place, no idle systems yet.

---

## Phase 1.5 — `rundot init` ✅ DONE

- `rundot init` ran — Rundot game created (ID `HdVhZ0Zcrbz6YOSYBIPd`), config committed as `game.config.prod.json` (portrait orientation, `dist` build path).
- `npm install` ran — `.rundot-docs/` populated locally via the SDK's postinstall script. `.rundot-docs/` is gitignored and regenerates on every fresh clone, so it's never committed.
- `AGENTS.md` doc index now resolves correctly. Any harness coming into the repo can read `.rundot-docs/rundot-developer-platform/api/*.md` for SDK source-of-truth.

## Phase 2 — portable harness surface (flesh out) ⏳ NEXT

The skeletons exist; this phase fleshes them out so any agent harness arriving fresh has high-resolution context.

- [ ] **`docs/idle-design.md`** — full idle-genre playbook. Distilled from `docs/prd.md`'s Research Insights and the cross-comp summary. Sections: core-loop canon, currency-cap-of-three, prestige with narrative beat, manager-onboarding-at-min-3, anti-idle-events antipattern, forced-ad antipattern, big-number presentation, streak-free daily gift.
- [ ] **`docs/sdk-wiring.md`** — opinionated default contract for each Rundot SDK surface the kit pre-wires. Per-surface sections covering: what's wired, what's configurable, fail-loud rules, dev/prod differences.
- [ ] **`docs/getting-started.md`** — < 60min "clone-to-playable" walkthrough. Will need real polish once the demo lands.
- [ ] **`docs/toggling-modules.md`** — flesh out the dependency graph and the boot-time conflict detection contract.

Exit criteria: a brand-new agent harness can read `AGENTS.md` → `docs/PLAN.md` → all the docs above and have enough to build any phase below without asking clarifying questions about idle-genre design intent.

---

## Phase 2.5 — `kit.config.ts` skeleton + dependency-graph contract

- [ ] **`src/kit.config.ts`** — typed flags for every module, with explicit `requires:` declarations.
- [ ] **`src/lib/kit-runtime.ts`** — boot-time validator that throws on flag conflicts (e.g. `currency: false` + `piggyBank: true`).
- [ ] Tests for the validator (vitest is in the template).
- [ ] Documented in `docs/toggling-modules.md` final form.

Exit criteria: the kit boots, the validator runs, conflicts throw. No modules exist yet but the toggle infrastructure does.

---

## Phase 3 — idle runtime systems

Each module is a folder under `src/idle/`, self-contained, reads its flag from `src/kit.config.ts`, exposes a small typed API to consumers, and is independently testable.

- [ ] `src/idle/big-number/` — formatter (K/M/B/T/Aa/Ab...) + log-scale ribbon visualizer
- [ ] `src/idle/currency/` — three-currency ledger (soft / premium / prestige). Load-bearing — most other modules depend on it.
- [ ] `src/idle/offline-progress/` — accrual on resume + welcome-back modal
- [ ] `src/idle/action-ribbon/` — 3-slot CTA bar with embedded progress
- [ ] `src/idle/prestige/` — soft reset + permanent multiplier currency. Includes a required narrative-beat slot.
- [ ] `src/idle/piggy-bank/` — passive premium-currency accumulator (Egg Inc. pattern)
- [ ] `src/idle/flyby/` — drone/dove microevent
- [ ] `src/idle/daily-gift/` — streak-FREE rotating calendar
- [ ] `src/idle/manager-cards/` — non-extractable collection w/ star ratings + cosmetic unlocks
- [ ] `src/idle/decision-window/` — D7+ presence-rewarded mechanic (default-off in `kit.config.ts`)

Exit criteria: each module has unit tests, a README, and a "smoke" mount in the kit-debug-console.

---

## Phase 4 — Rundot SDK pre-wiring

Each surface in `src/services/<surface>.ts`. Wraps the SDK with opinionated defaults from `docs/sdk-wiring.md`.

- [ ] `src/services/storage.ts` — `appStorage` + `SERVER_AUTHORITATIVE` for prestige currency
- [ ] `src/services/notifications.ts` — 5 default scheduled trigger templates
- [ ] `src/services/leaderboard.ts` — Simple mode (lifetime)
- [ ] `src/services/ads.ts` — **rewarded-only** API surface (no forced-ad function exported)
- [ ] `src/services/iap.ts` — three default IAP slots, transparent dollar pricing
- [ ] `src/services/analytics.ts` — idle-specific events pre-wired (first_manager_hired_at, first_prestige_at, etc.)
- [ ] `src/services/sharing.ts` — prestige milestone share trigger
- [ ] `src/services/bignumbers.ts` — wrap `RundotGameAPI.bigNumbers`
- [ ] `src/services/building-timers.ts` — wrap `RundotGameAPI.buildingTimers`

Exit criteria: every service has a unit test mocking the SDK, plus a sandbox-mode integration check via `npm run dev`.

---

## Phase 5 — `idle-debug-console`

- [ ] `src/dev/IdleDebugConsole.tsx` — root shell, dev-flag-mounted
- [ ] Tab: cost-curve simulator (input: cost-growth constant; output: time-to-each-tier plot)
- [ ] Tab: offline fast-forward (N hours → see resulting state diff)
- [ ] Tab: prestige preview (before/after reset state diff)
- [ ] Tab: save state inspector / editor (peek + poke JSON)
- [ ] Tab: big-number plot visualizer (log-scale spiral / ribbon)
- [ ] Console respects `kit.config.ts` — tabs for disabled modules don't render

Exit criteria: every tool works end-to-end against a real save state. Dev console disappears in production build.

---

## Phase 6 — demo idle game ("Slow Pour")

Coffee-roastery themed idle game living entirely in `src/demo/*`. Demonstrates every kit primitive composing.

- [ ] `src/demo/content/generators.ts` — coffee equipment progression (kettle → french press → drip → espresso → roaster → micro-lot estate)
- [ ] `src/demo/content/managers.ts` — 8–12 manager cards with star ratings + outfit unlocks
- [ ] `src/demo/content/prestige.ts` — first-prestige narrative beat (the "Master Roaster" call-to-adventure)
- [ ] `src/demo/content/iap.ts` — three IAP slots themed to coffee
- [ ] `src/demo/content/analytics.ts` — demo-specific event taxonomy on top of kit's idle events
- [ ] `src/demo/theme/` — Slow Pour color palette + typography overrides
- [ ] `src/demo/assets/` — placeholder SVG assets (real art is a creator job; kit ships shippable placeholders)
- [ ] `src/demo/DemoApp.tsx` — the demo's root component
- [ ] `src/App.tsx` — one-line indirection: `export { DemoApp as default } from './demo/DemoApp'`

Exit criteria: clone-and-go works. `npm install && npm run dev` shows a playable Slow Pour session that hits a first prestige in 5–10 minutes.

---

## Phase 7 — onramp polish

- [ ] `docs/getting-started.md` — final walkthrough with real screenshots
- [ ] `docs/reskin-guide.md` — step-by-step "rename Slow Pour to your theme"
- [ ] `docs/primitives-guide.md` — step-by-step "delete the demo, build from scratch"
- [ ] `LICENSE.txt` reviewed against Series convention
- [ ] `.env.local.example` if any keys needed
- [ ] `.rundot/cli_hooks.json` reviewed

---

## Phase 8 — smoke tests

Three flows that must work:

- [ ] **Flow A — full demo:** fresh clone → `npm install && npm run dev` → walk to first prestige → walk to first IAP confirmation modal (no purchase)
- [ ] **Flow B — reskin path:** copy the repo, edit `src/demo/content/*` + `src/demo/theme/*`, deploy, verify the kit's UX is identical with a new theme
- [ ] **Flow C — primitives path:** copy the repo, delete `src/demo/`, write a new `src/App.tsx` that uses kit primitives directly, deploy, verify
- [ ] **Toggle test:** flip `currency: false` in `kit.config.ts`, boot should throw a conflict error naming `piggyBank` and other dependents

---

## Out of v1 scope (deferred)

- Co-op contracts (Egg, Inc. parallel-sandbox pattern). Integration shape documented in PRD; not built in v1.
- Real-time multiplayer idle.
- Themed-event live-ops module (scaffolded default-off; not the v1 demo's job).
- Battle pass.
- Endgame depth layer (artifacts, prophecy-eggs-equivalents).

Each of these has integration-shape notes in `docs/prd.md`'s "v2 deferments" section.
