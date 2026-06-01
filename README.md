# Idle Game Jam Kit

This kit does the hard Run.Game SDK plumbing for an idle game so you can spend your time building the game. Saving, offline progress measured against server time, in-app purchases, rewarded ads, and analytics are already wired through tested service wrappers. What you build on top is yours. The value here is the SDK wiring, not a theme or a set of rules.

---

## What an idle game is

In an idle game the numbers keep growing while you're away. You check in, spend what you earned, and watch the rate climb. If you haven't played many, [`docs/idle-genre.md`](docs/idle-genre.md) has a short list of good ones to go play first.

---

## Quickstart

```bash
# 1. Clone the kit into your own project
git clone https://github.com/series-ai/idle-game-jam-kit.git my-idle-game
cd my-idle-game

# 2. Install. The SDK's postinstall regenerates the local SDK docs.
npm install

# 3. REQUIRED: create your Rundot game. The kit ships no game ID, so this
#    writes yours into game.config.prod.json. Run it before `npm run dev`.
rundot init

# 4. Boot the dev sandbox.
npm run dev
```

`npm run dev` opens the URL the CLI prints. It boots a two-tab skeleton: a minimal idle clicker that runs the loop, and an SDK smoke-test panel that shows the service wrappers working. That skeleton is scaffolding to replace, not a finished game.

When your game is ready, ship it:

```bash
rundot deploy
```

Full walkthrough, prerequisites, and troubleshooting: [`docs/getting-started.md`](docs/getting-started.md).

---

## What's in the box

**SDK wrappers** (`src/services/*`) are the point of the kit. They are fail-loud wrappers for STORAGE, TIME, BIGNUMBERS, NOTIFICATIONS, ADS (rewarded-only), PURCHASES, LEADERBOARD, ANALYTICS, SHARING, LIFECYCLES, and ENVIRONMENT. Your app code never calls `RundotGameAPI.*` directly. The wrappers own the SDK quirks. Some are already wired into the skeleton (storage, time, ads); others are ready to wire when you need them (leaderboard, notifications, sharing). The "Wiring status at a glance" table in [`docs/sdk-wiring.md`](docs/sdk-wiring.md) shows what's live and what's ready.

**An optional parts bin** (`src/idle/*`) holds idle mechanics you can pull from: generators and the cost-curve economy, manager automation, prestige, offline progress with a welcome-back modal, a piggy bank, a daily gift, and big-number formatting. Take the parts you want and ignore the rest. The skeleton wires only one generator and the offline modal; everything else sits unused until you reach for it.

**A live tuning console** (`src/dev/*`) is `IdleDebugConsole`: tune balance live, fast-forward offline gains, preview prestige, and inspect or edit save state. It's visible in dev, to the game's owner or editor in production, or via `?debug` in the URL.

---

## Build your own

There are two on-ramps. Pick whichever fits how you want to start.

- **Start from the skeleton.** Edit `src/skeleton/*`. You already have a working loop and an SDK panel. Change the content, add screens, replace the visuals.
- **Pull from the parts bin.** Compose your own game from `src/idle/*` against the headless `useGeneratorCard(def)` hook, so you write your own UI without rewriting the economy math.

Both are documented. The parts-bin catalog is [`docs/primitives-guide.md`](docs/primitives-guide.md). The SDK wiring is [`docs/sdk-wiring.md`](docs/sdk-wiring.md).

**Tune without guessing.** Open the game, go to Profile → "Open Debug Console" → the **Tune** tab. Edit the generator's cost, rate, and multiplier and the global balance knobs, and the running game updates live. When it feels right, hit **Export tuned config** and paste the values back into your content files. (Available in dev, or in any build opened with `?debug` in the URL.)

---

## Stack

- **React 18 + TypeScript + Vite 6** on `@series-inc/rundot-game-sdk` 5.17
- **Build target:** HTML5, mobile-first, deployed via `rundot deploy`
- **State:** Zustand. **Tests:** Vitest + Testing Library.

---

## Project layout

```
src/
├── idle/                  # the parts bin — theme-agnostic idle mechanics
│   ├── game/              # core store (Zustand), types, runtime, useGeneratorCard hook
│   ├── economy/           # cost-curve + production math
│   ├── scene/             # map skin: GameScene + BusinessNode
│   ├── components/        # list skin: GeneratorWall + GeneratorCard
│   ├── juice/             # motion: ProductionBar, count-up
│   ├── ui/                # visual tokens
│   └── <module>/          # one folder per toggleable module
├── services/              # Rundot SDK wrappers — fail-loud contracts
├── dev/                   # IdleDebugConsole — the live tuning console
├── skeleton/              # the two-tab starting point — clicker + SDK panel
├── App.tsx                # one-line indirection — points at the skeleton by default
└── kit.config.ts          # feature flags — the source of truth for what's on
```

See [`src/idle/README.md`](src/idle/README.md) for the module-by-module implementation index.

---

## What to expect (v1)

This kit is built for weekend jams and quick prototypes, so a few choices are deliberate:

- **Client-authoritative.** Currency, prestige, and progression live in the local save, synced to `appStorage`. That's fine for a jam and for fun-or-vibes voting. If you run a competition with real stakes, move prestige currency server-authoritative (`RundotGameAPI.simulation`) first, because progression is otherwise editable by a determined player. See [`docs/sdk-wiring.md`](docs/sdk-wiring.md).
- **Production runs on the client.** Generators produce while the game is open, and the kit fills in what you earned while away using timestamp math against server time. There are no per-building server timers.
- **Numbers are float64**, not arbitrary-precision. That's plenty of headroom for a jam-length game.

Everything is yours to extend. The architecture keeps the swaps above localized, not rewrites.

---

## The idle genre

The kit's defaults follow a few common idle-game patterns, but they're conventions, not requirements. If you want a quick read on the genre and a list of games to go play, see [`docs/idle-genre.md`](docs/idle-genre.md). It's optional.

---

## AI-assisted building

Building with Claude Code, Cursor, Gemini, or another coding agent? The repo ships agent-orientation files — [`AGENTS.md`](AGENTS.md) (plus [`CLAUDE.md`](CLAUDE.md) and [`GEMINI.md`](GEMINI.md)) — that point your assistant at the architecture and the SDK doc index so it helps you build your game instead of fighting the kit's conventions.

---

## License

See [`LICENSE.txt`](LICENSE.txt).
