# Spec: Reposition the Idle Game Jam Kit

## Why

We got feedback from a senior engineer and a product person, independently. They land in the same place: the kit is too opinionated and too prescriptive, the docs read like AI wrote them, and the "ship a complete game, reskin it" framing pushes everyone toward subtle variations of one sample game. The senior engineer's blunt version: "if I saw this when I went to start a game jam, I would not bother entering."

The complaint isn't the engineering. The SDK wrappers in `src/services/*` are the kit's actual value — they do the hard, proprietary Run.Game plumbing (storage, server-time offline accrual, IAP, rewarded ads) that a creator can't get right by guessing and that AI models don't know. The complaint is everything wrapped around that: a polished themed demo positioned as a template, a 12-rule design "canon" with absolutes like "Three currencies, no more," and marketing-cadence prose throughout.

The product person named the target precisely: thread the needle between helping people not make crappy games and being so prescriptive that everyone makes the same game. She also noted she broke half the canonical idle rules on a shipped game and it worked.

## What the kit becomes

It stops being "a complete idle game you reskin." It becomes "we did the hard Run.Game SDK plumbing for an idle game — here's proof it works, now go build your own." The moat is the SDK wiring. The theme, the design rules, and the sample game are not the product, and we stop presenting them as if they are.

## Scope of change

This is a repositioning, not a copyedit. It touches code and docs. It does not touch the SDK wrappers themselves.

### 1. Replace the demo with a two-screen skeleton

Strip the Slow Pour coffee-roastery demo (`src/demo/*`: themed content, screens, theme CSS). Replace it with a deliberately plain skeleton that does two jobs and looks like scaffolding, not a shippable game.

- **Clicker screen.** The minimum idle loop, built from the kept parts bin: one generator through `useGeneratorCard`, the currency ledger, big-number formatting, offline accrual on resume. Placeholder names ("Generator", "Coins") that read as "replace me." This proves the loop works.
- **SDK smoke-test panel.** A row per SDK surface showing it actually working: storage save/load, server time vs device time, buy a test IAP, show a rewarded ad. This makes the moat visible and inspectable — the screen that says "look what the kit already did for you." It exercises `src/services/*` directly.

New home: a `src/skeleton/` directory (final name decided in the plan). `src/App.tsx` points there instead of at the demo. The skeleton reuses the kept primitives — it is the minimal worked example of the parts bin, not a parallel implementation.

Decision: two screens, not one. Rationale: the clicker shows *what idle is*, the panel shows *what the kit did for you* — the two halves of the value prop. Trade-off: slightly more skeleton code than a single screen, but each screen stays minimal.

### 2. Keep `src/idle/*` as an optional parts bin

All 64 files stay as tested, SDK-correct reference implementations. We do not delete working code.

What changes is framing, not the code. The opinionated modules (`piggy-bank`, `prestige`, `flyby`, `daily-gift`, `manager-cards`, `action-ribbon`, `decision-window`) are no longer wired into the shipped example and are no longer described as rules the creator should follow. They become a parts bin: pull in what your game wants, ignore the rest. The neutral infrastructure (`big-number`, `currency`/`economy` math, the headless store and `useGeneratorCard` hook, `offline-progress`, `juice`, the tune console) is what the skeleton is built from.

`kit.config.ts` flags keep working for the kept modules. "Flip feature flags to make your game" is killed as a headline build path — the senior engineer specifically flagged it as not useful. The flag system survives as a technical detail, not a pitch.

### 3. Replace the 12-rule canon

`docs/idle-design.md`'s twelve rules, source citations, and antipattern table are deleted. They are replaced by a short (about one page), human, clearly-optional note. Contents:

- One sentence on what an idle game is.
- The go-play-these links (see below). The links do most of the teaching — go play these, learn the genre yourself.
- A handful of genuinely-useful, platform-relevant observations framed as ideas and stories, not numbered rules. Candidates: forced ads tanked a long-beloved idle game's rating; offline accrual is the hook that brings people back. Each carries a loud "break all of these freely."

The absolutes are gone. No "Three currencies, no more." No "First manager hires at minute three." The note exists to keep people from a few known traps, not to hand them a game design.

### 4. Docs information architecture

| Doc | Fate |
|---|---|
| `README.md` | Rewritten as the front door, human voice |
| `docs/idle-design.md` | Becomes the short optional note (rename decided in plan) |
| `docs/sdk-wiring.md` | Keep and elevate — this is the moat doc |
| `docs/getting-started.md` | Keep, trim |
| `docs/primitives-guide.md` | Reframe as the parts-bin catalog (drop the "delete the demo first" framing and the "twelve rules still apply" prescription) |
| `docs/reskin-guide.md` | Delete — there is no demo to reskin |
| `docs/toggling-modules.md` | Keep as a short technical reference; fix its stale `idle-design.md` cross-link; demote from "build path" |

### 5. Example games linked

A spectrum, classic to genre-pushing, to signal range and push against sameness. Proposed set (Matt trims on review):

- Cookie Clicker — the 2013 archetype, browser.
- AdVenture Capitalist — defined the mobile manager/automation loop.
- A Dark Room — idle as narrative, minimalist, browser.
- Idle Miner Tycoon — mainstream mobile commercial idle.
- Universal Paperclips — conceptual and critically acclaimed; idle as art.
- Melvor Idle — modern idle-RPG depth, browser to commercial.

Real game names appear only as go-play links and citations, never in shipped code or copy. The no-copyrighted-names convention stays intact.

### 6. Voice

The senior engineer's literal complaint: it reads like AI wrote it. Every rewritten doc gets a plain, direct voice — a developer who built a useful thing telling you how to use it. We kill the AI tells: em-dash-itis, "hard-won," marketing cadence ("Two presentations, one brain"), jargon flexing ("Generators accrue in a rAF tick"), triplet-rhythm sentences. Matt drafts with Claude and edits to taste.

### 7. Code ripple effects

`src/App.tsx`, `src/kit.config.ts` defaults, and the agent-orientation files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`) all reference Slow Pour, "the canon," and "read idle-design.md before changing any mechanic." These references get updated to the new framing. `src/main.tsx` imports `kit.config` for the boot validator — that stays; only the demo-pointing changes.

## Out of scope

- Rewriting the SDK wrappers. They are the value; they stay.
- Adding new SDK surfaces.
- Visual or art polish on the skeleton. It is deliberately plain.
- Touching the `src/idle/*` module logic. Only their framing in docs changes.

## Open questions for the plan

- Skeleton directory name (`src/skeleton/` vs other) and whether the SDK smoke-test panel and clicker are two routes/tabs or one screen with two sections.
- Whether the existing `IdleDebugConsole` (tune + offline-sim tabs) stays meaningful against a single-generator skeleton, gets simplified, or absorbs the smoke-test panel. Current lean: keep the smoke-test panel as a visible skeleton screen (the point is to surface the SDK to everyone), leave the debug console as-is or lightly trimmed.
- Final filename for the design note replacing `idle-design.md`.

## Success criteria

- `npm run dev` boots into the two-screen skeleton, not a themed game.
- A creator reading the README understands in under a minute: what the kit does for them (SDK plumbing), what an idle game is, where to go play examples, and that the design is theirs to invent.
- No doc reads as a rulebook. No absolute design rules survive.
- The SDK wrappers and the parts bin are intact and tested. `npm run typecheck` and `npm test` pass.
- Nothing in the prose reads as obviously AI-generated to the engineer who raised the complaint.
