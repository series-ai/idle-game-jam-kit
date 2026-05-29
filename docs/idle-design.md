# Idle Game Design Playbook

The opinionated rules of the idle genre, derived from teardowns of *AdVenture Capitalist*, *Idle Frontier*, and *Egg, Inc.*, reconciled against Series' platform playbooks, and committed into the kit's defaults.

**Audience:** anyone building an idle game on this kit — and especially anyone about to deviate from its defaults. If you forget everything else, remember these twelve rules and the antipatterns below.

**How to use this doc:**

- Each section states **the rule**, **why it exists**, **what enforces it in the kit**, and **what breaks if you violate it**.
- This doc is **self-contained and the canon**. It's the design intent behind every default the kit ships. When you're deciding whether to deviate, this is the tiebreaker — read the rule, weigh the violation mode, then decide. You don't need any other doc to make the call.
- For *implementation* detail (exact formulas, screen layouts, the full analytics taxonomy), each idle module ships its own `src/idle/<module>/README.md`. This doc is the why; the module READMEs are the how. The Slow Pour demo (`src/demo/*`) is the worked example.
- Comp game names appear in citations only. Never in module names, demo content, or copy. The no-copyrighted-names rule is load-bearing.

---

## The twelve rules

1. [The canonical core loop](#1-the-canonical-core-loop)
2. [Three currencies, no more](#2-three-currencies-no-more)
3. [Exponential cost curves with bulk-buy](#3-exponential-cost-curves-with-bulk-buy)
4. [First manager hires at minute three](#4-first-manager-hires-at-minute-three)
5. [Prestige needs a narrative beat](#5-prestige-needs-a-narrative-beat)
6. [Offline accrual is the daily-driver retention mechanic](#6-offline-accrual-is-the-daily-driver-retention-mechanic)
7. [Microevents are the cheapest re-engagement signal](#7-microevents-are-the-cheapest-re-engagement-signal)
8. [Daily gift is streak-FREE](#8-daily-gift-is-streak-free)
9. [Big numbers are read as velocity, not value](#9-big-numbers-are-read-as-velocity-not-value)
10. [Monetization is opt-in everywhere](#10-monetization-is-opt-in-everywhere)
11. [Events run in a parallel sandbox or not at all](#11-events-run-in-a-parallel-sandbox-or-not-at-all)
12. [Collection is cosmetic, non-extractable, and identity-signaling](#12-collection-is-cosmetic-non-extractable-and-identity-signaling)

Antipatterns and source citations are at the bottom.

---

## 1. The canonical core loop

**Rule.** Every idle game in this kit follows the same loop shape:

```
Open  →  claim offline accrual  →  scan Action Ribbon  →
buy / upgrade  →  (optional rewarded-ad boost)  →  close
```

Session length target: **90 seconds to 4 minutes**. Players run 5–15 sessions per day.

**Why.** All three teardowns converged on this loop. *AdCap* added managers and timing pressure on top; *Egg, Inc.* added research and contracts; *Idle Frontier* added card collection and themed events — but all three start every session by collecting offline gains and end every session by buying upgrades. The loop is the genre. Diverge from it and players don't recognize what they're playing.

**Why so short.** The genre's value proposition is presence-friction-free. Sessions that demand more than ~4 minutes of active attention contradict the promise that the game keeps playing without you. *Idle Frontier*'s anti-idle event mechanic (rule 11) is the cautionary case.

**Kit enforcement.**
- `src/idle/action-ribbon/` — 3-slot CTA ribbon at the top of `GeneratorWall` that surfaces highest-ROI next action. Reduces decision overhead so sessions stay under the 4-minute ceiling.
- `src/idle/offline-progress/` — `WelcomeBackModal` mounts on resume when offline gains > 0. Players cannot skip the "claim" step; it's the first beat of every session.
- `src/services/storage.ts` save cadence (30s + lifecycle hooks) — state is durable enough that closing the app mid-session is fine. The "close" beat is real.

**Violation mode.** Loops that require sustained attention (10+ minute active grinds, mandatory event windows, combo-streak mechanics) read as "an idle game with extra steps" to genre players and trigger uninstall. *AdCap 2026*'s post-update active-grind tasks correlate with its trailing-30d star drop (rule 10).

---

## 2. Three currencies, no more

**Rule.** The kit ships **three** currencies. No more.

| Currency | Default name | Purpose | Cap |
|---|---|---|---|
| Soft | Coins | Generator production output; primary spend on upgrades | Capped (Vault upgrades raise) |
| Premium | Premium | Spent on shop goods (Time Skip, Multiplier Permit); bought with RunBucks via the converter + Piggy Bank | Uncapped |
| Prestige | Prestige | Permanent multiplier substrate; spent passively | Uncapped, no sink in v1 |

Creators rename them per theme (Cash / Eggs / Souls / Bricks / Heirlooms) but do not add a fourth.

**Why.** *Idle Frontier* shipped six currencies (coins, pies, beans, gems, stars, outfits). Review clusters cite "shady transaction practices" and currency confusion as the leading complaint after forced ads. *AdCap* and *Egg, Inc.* (in their original v1 designs) both shipped three. Three currencies map cleanly to the three player intents: *now-spending*, *patient-spending*, *meta-progression*. A fourth currency competes with one of those intents and the player loses the mental map of what does what.

**Kit enforcement.**
- `src/idle/currency/` — three-currency ledger, typed. Adding a fourth requires editing the type.
- `src/kit.config.ts` — `modules.currency` flag is load-bearing for most other modules (see [`docs/toggling-modules.md`](toggling-modules.md) dependency graph).
- **Lint warning, not hard block.** A creator with a strong reason (e.g., a v2 endgame currency layered on top) can ignore the warning, but the warning fires at config-validation time. The kit's defaults stay at three.

**Violation mode.** Player confusion → drops in conversion at the IAP surface (which-currency-do-I-need-to-buy ambiguity) → reduced trust. Once trust is gone, even legitimate purchases get framed as "shady" in reviews.

---

## 3. Exponential cost curves with bulk-buy

**Rule.** Each generator's cost grows geometrically: `cost(L) = floor(baseCost × costMultiplier^L)`, where `costMultiplier` defaults to **1.15** and the per-generator override range is **1.07 to 1.15**. Bulk-buy controls are non-negotiable: `x1 / x10 / x100 / Max`.

**Why.** The exponential cost curve is the genre's pacing engine. It creates the wall the player runs into around hour 8 (the prestige unlock moment — see rule 5) and the satisfying compounding feel during a run rebuild. Linear or sub-exponential growth produces a flat pacing curve and players churn out of boredom; super-exponential growth (above ~1.2×) walls players before prestige is set up and breaks the loop.

Bulk-buy is table stakes. By mid-run, individual buys take 30+ taps to feel meaningful. `x10` / `x100` / `Max` collapse that into a single tap. Without it, the genre's "buy a lot, watch the rate jump" satisfaction beat doesn't fire.

**Kit defaults.**
- `costMultiplier: 1.15` per-generator (creator-tunable per generator).
- Bulk discount: 5% on `x10` / `x100`, 10% on `Max`. Discount makes bulk feel like a reward, not a tax.
- Edge case: if the player can't afford `x10`, the button shows `x[max-affordable]` (e.g., `x3`) rather than being disabled. Never punish ambition.

**Kit enforcement.**
- `src/idle/currency/` — `calculateGeometricSeriesCost` and `calculateMaxAffordableDecimal` exposed.
- The debug console's **Tune** tab (`src/dev/IdleDebugConsole.tsx`) — edit `costMultiplier` and the rest of each generator's curve against the running game, and read time-to-each-tier from the cost-curve readout. Tune before shipping.

**Violation mode.** Wrong cost curve = wrong wall timing = wrong prestige timing = wrong session feel. The whole loop slips out of alignment. Use the simulator.

---

## 4. First manager hires at minute three

**Rule.** In session 1, the first manager (automation grant) unlocks at **minute ~3**. Not earlier. Not later.

**Why.** This is the genre's most-cited single design choice in *AdCap*. Before minute 3, the player has spent enough manual clicks on generator collections to feel the friction. When the first manager arrives, automation feels like a *gift* — they earned it, and now the game starts playing itself. The "click to collect" → "manager hired" transition is the genre's first moment of delight.

Hire the first manager too early (minute 0) and the player never learns what's being automated. Hire it too late (minute 10+) and the player churns from click fatigue before the gift lands.

**Kit enforcement.**
- `src/idle/manager-cards/` — manager hire cost defaults scale with the generator tier, calibrated so the first manager is affordable around the 3-minute mark with the default cost curves.
- The debug console's **Tune** and **Offline Sim** tabs let you confirm the timing against your own numbers before shipping.

**Violation mode.** Move this beat and you move the entire session-1 funnel. The kit pre-wires a `first_manager_hired` analytics event (see [`docs/sdk-wiring.md`](sdk-wiring.md) § ANALYTICS) so you can verify your tuning against real player data.

---

## 5. Prestige needs a narrative beat

**Rule.** The **first prestige is a story moment, not a math moment.** The kit's `src/idle/prestige/` module declares a required `storyCardSlot` (character portrait + body copy + dismiss CTA). Subsequent prestiges replace the cutscene with a confirmation dialog.

**Why.** A numeric reset feels punitive. The player just spent 2–4 hours building a run, and now they're being asked to throw it away for a multiplier they cannot yet feel. *Idle Frontier* wraps this moment in a story-card with the Mr. Coleman antagonist setup; *AdCap* uses spectacle typography ("Holy Smokes!"); *Egg, Inc.* lets the math do the work (and the data suggests Egg, Inc. is the outlier — its retained players self-select for the *Egg, Inc.* math-forward sensibility). For a generalist kit, the story-card is the safer default.

> "Players who lose this moment never come back." — the single sharpest finding from the comp research. The first-prestige beat is where players either commit to the meta-loop or uninstall.

**Kit enforcement.**
- `PrestigeBar` takes a `storyCard` (character + title + body). The kit ships a default "Generic Mentor" card so prestige is never a bare numeric reset out of the box — you replace it with your own when you reskin (see [`reskin-guide.md`](reskin-guide.md)).
- Subsequent prestige uses `ui/confirmation-dialog` only — no repeat cutscene. The story-card moment is one-time-only by design; repeating it would dilute the beat.
- The `PrestigeCutscene` screen defines the layout; creators provide the asset + copy. Layout spec lives in `src/idle/prestige/README.md`.

**Defaults.**
- Prestige currency formula: `floor(sqrt(lifetime_soft_earned / 1000))` (the *AdCap* canon).
- Multiplier formula: `1 + (total_prestige_currency × 0.1)`. Each prestige currency point adds 10% to total production.
- Permanent keys preserved across reset: `prestige_count`, `lifetime_earnings`, `achievements`, daily gift state, leaderboard score.

**Violation mode.** Ship without a cutscene and your D1-of-prestige retention collapses. The first-prestige moment is the emotional anchor that decides whether the player commits to the meta-loop.

---

## 6. Offline accrual is the daily-driver retention mechanic

**Rule.** Default offline cap: **4 hours unboosted, 24 hours with a rewarded-ad boost**. On resume, the `WelcomeBackModal` shows accumulated soft currency with `Collect` and `Watch ad for 2× boost` CTAs.

**Why.** Offline accrual is the entire reason the genre exists. Players check in, see a counter that grew while they weren't playing, and feel like the game respected their time. The welcome-back modal is the most-fired moment in the genre per session count.

4 hours unboosted is the lower bracket of the industry-typical 4–8h range. We picked the lower bracket because the kit's audience is short-session jam players — a 4h cap means a player who checks in 2–3 times per day always hits the cap, which is the desired pattern. The rewarded-ad boost to 24h extends the window for overnight returns without breaking the "check in often" pattern for daytime sessions.

**Kit enforcement.**
- `src/idle/offline-progress/` — implements the accrual computation against server time (`src/services/time.ts`, which wraps `RundotGameAPI.requestTimeAsync()`), not `Date.now`, to prevent client-clock cheating.
- `src/services/storage.ts` — `last_session_end` is persisted to `appStorage` on `onPause`/`onSleep` lifecycle hooks.
- `src/services/notifications.ts` — schedules `offline_cap_full` notification at offline cap delay. Copy: `"Your factories are full!"` — **positive framing only**, never `"Your factories will overflow"` or `"You're losing earnings"`. Loss framing reads as nagging and damages trust.

**Edge cases the kit handles.**
- `last_session_end` is null → first launch or save corruption; skip the welcome-back modal.
- Elapsed < 60 seconds → background blip, skip modal entirely. Too short to feel like a return.
- Elapsed > cap → show "Capped at maximum offline window" sub-copy so the player understands why the number isn't bigger.

**Violation mode.** Wrong cap (too short → players feel cheated; too long → check-in frequency drops). Wrong copy (loss framing → trust damage). Wrong source of truth on `lastSessionEnd` (client clock → exploit cycle, anchor against server time).

---

## 7. Microevents are the cheapest re-engagement signal

**Rule.** A drifting on-screen reward target — drone, dove, coin, flyby — appears at random **every 1–5 minutes** during active sessions. Tap it for a `1×` reward; tap "Watch ad for 10×" for the multiplied reward. Untouched, it drifts off-screen after 4–8 seconds with no penalty.

**Why.** *Idle Frontier* (saloon coyote / dove) and *Egg, Inc.* (drone) both ship this pattern and it's the cheapest re-engagement signal in the genre. The mechanic delivers two things at once:

1. A reason to glance at the screen during active sessions even when there's no active decision to make.
2. A rewarded-ad surface that doesn't feel solicited — the player opted in by tapping the flyby.

**Kit enforcement.**
- `src/idle/flyby/` — random timer 1–5 min, drifts 4–8s, tap for 1×, optional ad for 10×.
- Reward calibration: 1× ≈ 5 seconds of the player's best generator's production; 10× ≈ 50 seconds. The reward is small enough that missing it doesn't matter; large enough that catching it feels satisfying.
- Edge case: if any sheet or modal is open when the timer fires, suppress the flyby until the next cycle. Prevents UI conflict and double-tap accidents.
- Edge case: if the rewarded ad fails to load, silently grant the 1× reward and log the error. Never punish the player for the ad network's outage.

**Violation mode.** Flybys that fire too often → harassment. Too rarely → no signal. Rewards that are too generous → players grind flybys instead of generators (anti-idle pattern). Rewards that are too stingy → why bother. Tune via the debug console's Offline Sim tab.

---

## 8. Daily gift is streak-FREE

**Rule.** Daily gift = **7-day rotating calendar**. Today's reward = `(daysSinceEpoch % 7)`. Missed days do not reset progress. There is no streak counter.

**Why.** This is the kit's most-flagged opinionated deviation from the genre default. Both *Idle Frontier* and *AdCap* run streak-penalty calendars — miss a day, your streak resets, lose the day-7 mega-reward. The kit explicitly does not.

Idle games' player base is **long-tail passive**. The genre attracts players who explicitly do not want a daily-active grind. A streak-penalty calendar punishes the exact playstyle the genre promises to reward. Series' `login-rewards` playbook recommends "1–2 days per month forgiveness"; we extend forgiveness to all missed days because the genre fit is more aggressive than the playbook's default.

The 7-day calendar rotation still gives variety. Players see different rewards over time. They just don't get punished for living their life.

**Kit enforcement.**
- `src/idle/daily-gift/` — pure modulo calendar. No streak state persisted.
- Rewards array: 7 entries in `kit.config.ts`. Two of the 7 days grant premium currency (25 or 50); the rest grant soft currency scaled by current prestige multiplier (`1000 × (1 + prestige_multiplier)`).
- Modal copy: `"Come back tomorrow for more!"` — never `"Don't lose your streak!"`.
- `src/services/time.ts` (server time) anchors "today" canonically. Player can't game the calendar by changing device clock.

**Violation mode.** Add a streak counter and you turn your idle game into a daily-active grind. Your long-tail passive players churn first.

**Escape hatch.** If a creator wants streaks (e.g., a hardcore-leaning theme), they can replace `src/idle/daily-gift/` with their own implementation. The kit ships streak-FREE because that's the *genre* default; creators with strong reasons can override at their own risk.

---

## 9. Big numbers are read as velocity, not value

**Rule.** Format all numbers ≥ 1000 with **K / M / B / T / Aa / Ab / Ac ...** notation. The double-letter tiers run all the way to `Zz`, so a player never sees scientific notation in normal play. The kit's `src/idle/big-number/` provides the presentation formatter; extreme-scale arithmetic can delegate to `RundotGameAPI.numbers` via the service wrapper.

**Why.** By session 5–10, players are looking at numbers in the trillions. They no longer read the digits — they read the *velocity*: is the rate of change accelerating? The letter notation (`14.2K → 14.8K → 15.4K`) makes velocity readable at a glance. Scientific notation (`1.42e4`) does not — the eye has to parse the exponent, which is cognitively expensive at the rate idle games update.

Letter notation also creates the genre's signature *progression spectacle* — watching your currency cross from `M` to `B` is a milestone moment. Scientific notation flattens that.

**Kit defaults.**
- Tiers: `K` (10³), `M` (10⁶), `B` (10⁹), `T` (10¹²), then double-letter `Aa` (10¹⁵), `Ab` (10¹⁸), `Ac` (10²¹), ... running through `Zz` — far beyond float64's ~10³⁰⁸ ceiling, so the letter scheme never runs out in practice.
- Two-decimal precision below 10x of a tier (`14.23M`), one-decimal between 10x–100x (`142.3M`), no-decimal above (`14,200M` flips to `14.2B`).
- The `juice` count-up animation ticks currency credits up over ~1500ms — players *see* the velocity.
- The debug console's **Numbers** tab renders the formatter across the full range so you can sanity-check the notation at extreme magnitudes.

**Kit enforcement.**
- `src/idle/big-number/` exposes `formatBigNumber(n: number): string`. All UI components route through it.
- The debug console's **Numbers** tab (`src/dev/IdleDebugConsole.tsx`) visualizes the formatter's output across the full range, so you can sanity-check before shipping.

**Violation mode.** Scientific notation → cognitive load spike → players bounce. Custom numeric names ("septillion", "quintillion") → players don't speak that language; they speak `K/M/B/T`. The kit ships only the K/M/B/T/Aa/Ab system. Themed renaming is *not* recommended (`Bunches → Bushels → Barrels` reads as cute the first time and frustrating by session 10).

**SDK reference:** [`.rundot-docs/.../api/BIGNUMBERS.md`](../.rundot-docs/rundot-developer-platform/api/BIGNUMBERS.md) for the arithmetic surface; [`docs/sdk-wiring.md`](sdk-wiring.md) § BIGNUMBERS for the wrapper contract.

---

## 10. Monetization is opt-in everywhere

**Rule.** Three monetization surfaces. All opt-in. No forced anything.

1. **Rewarded ads only.** `src/services/ads.ts` exposes `presentRewardedAd(placement)` and **nothing else**. No `showInterstitialAd`, no `showBannerAd`, no forced-ad function exists.
2. **Premium-priced shop goods + a RunBucks on-ramp.** RunBucks (the platform hard currency) buys premium; premium buys the goods. Two on-ramps: a flat 1:1 converter in the shop, and the Piggy Bank break at a 10× rate (10 premium per RunBuck). Shop goods — Time Skip 4h (150 premium) and Multiplier Permit 24h (299 premium) — spend the local premium ledger, no SDK round-trip.
3. **Subscriptions piggyback on Rundot platform tiers** (CORE / PLUS / PRIME / ULTIMATE). Prices fetched at runtime via `RundotGameAPI.iap.getSubscriptions()`; never hardcoded.

**Why — the AdCap 2026 cautionary tale.**

*AdVenture Capitalist* held a 4.72★ lifetime rating for roughly a decade with rewarded-ads-only. In 2026, an update inserted forced-ad surfaces on UI navigation taps. The trailing-30d rating collapsed to ~2.3★. Review clusters were unanimous about why: the forced ads broke a 10-year reputation overnight.

The lesson is unambiguous and the kit treats it as load-bearing: **no forced-ad API surface exists**. A creator who wants to add forced ads has to either (a) edit `src/services/ads.ts` to add the call (visible code change → caught in review) or (b) call `RundotGameAPI.ads.*` directly from app code (violates the kit's "SDK calls only via `src/services/*`" rule → caught in review). The kit makes the antipattern visible.

**The Piggy Bank is the conversion engine.**

Piggy Bank: passive premium-currency accumulator. Every generator purchase deposits `+2` premium currency. Break for `ceil(premium / 10)` Runbucks at ≥ 40% fill — 10 premium per RunBuck, the 10× on-ramp vs the shop's flat 1:1 converter. Player breaking their first piggy bank correlates with 2–4× lifetime value vs first-purchase-via-cold-shop.

The Piggy Bank works because it's a *loss-aversion* mechanic: by the time it's full, the player has already mentally claimed the premium currency inside. Buying the break is "claiming what's mine," not "spending money." This is the cleanest first-purchase converter pattern in the genre.

**Kit enforcement.**
- `src/services/ads.ts` — single function exported. Period.
- `src/services/iap.ts` — two premium-priced goods plus two RunBucks on-ramps (1:1 converter + Piggy Bank break); price and contents shown transparently.
- `src/idle/piggy-bank/` — accumulator, capacity, deposit triggers, IAP integration.
- Subscription tiers map per-tier benefits (offline cap multiplier, daily reward, exclusive cosmetics). Full wiring contract in [`docs/sdk-wiring.md`](sdk-wiring.md) § PURCHASES.

**Violation mode.** Forced ads → trust collapse → trailing-30d rating collapse (the *AdCap 2026* case). Hidden currency rates → "shady" reviews (the *Idle Frontier* case). Two-tier subscriptions without clear differentiation → confusion → low conversion (the *Idle Frontier* VIP + Premium case).

**SDK reference:** [`docs/sdk-wiring.md`](sdk-wiring.md) § ADS and § PURCHASES for the full wiring contract, including how (not) to add forced ads.

---

## 11. Events run in a parallel sandbox or not at all

**Rule.** Themed events ship **default-off** in v1. When a creator enables them, the event module enforces **parallel-sandbox architecture** by API shape: event state cannot read or write main-run state.

**Why.** *Idle Frontier*'s events scale faster than the main run's card drops, which forces players into active play to keep pace. This breaks the genre promise — events become an anti-idle tax on the main loop. Players who don't participate fall behind on main-run progression; players who do participate burn out on active grinding. Either way, the main loop suffers.

*Egg, Inc.* Contracts solve this by running events as a **parallel sandbox**: a separate farm, separate progression, no read/write into the main farm. The main loop is unaffected. The player can engage the event or ignore it; either choice is fine.

**Kit enforcement.** The kit ships no themed-event module — and that's deliberate. If you add one, enforce the parallel sandbox *by API shape*: the event module should take only event-scoped state, with no parameter for reading main-run currency or writing the main-run multiplier. Make the rule impossible to break, not just discouraged.

**If you build events:**
- Convert event currency to a small, bounded main-run soft-currency bonus at event end. Keep the linkage one-way.
- Require explicit `start` and `end` timestamps — no "always-on" events that quietly become a permanent active-play tax.

**Violation mode.** Cross-sandbox events (event progress feeds main run, or vice versa) → anti-idle pressure → genre churn. *Idle Frontier* is the case study. The 2.x star ratings on event seasons correlate.

---

## 12. Collection is cosmetic, non-extractable, and identity-signaling

**Rule.** The kit ships a **manager-cards** collection axis (`src/idle/manager-cards/`). Cards have star ratings (1–5) and cosmetic outfit unlocks. Cards are **non-extractable** — there is no way to convert a card or outfit into currency, multiplier, or any other gameplay resource.

**Why.** Long-term idle players need a non-extractable identity axis — something to "have" that signals tenure without being convertible to power. *Idle Frontier*'s manager-card collection is the canonical example. The cards have stat effects but cannot be sold or fused, which means they accumulate over time as a visible record of how long the player has been playing.

When collection items *are* extractable (gacha-style fuse/sell mechanics), the collection becomes a resource pile. The "wow, look at my collection" moment is gone — every card is a future expenditure. Identity-signaling requires that the thing cannot be spent.

**Cosmetic > stat-modifying.** The kit's manager outfits are purely cosmetic. The temptation to give cards stat-modifying effects (a +10% multiplier per star) is strong, but it pulls the collection into the meta-progression layer (rule 5's territory), which means card RNG becomes a power axis — and that's gacha, not idle. Keep collection in the identity layer.

**Kit enforcement.**
- `src/idle/manager-cards/` — managers grant *automation* (binary: hired/not hired) but no stat modifiers from rarity. The 5-star rating is cosmetic.
- Outfits: cosmetic only, unlocked via prestige milestones or premium currency. Never affects production.
- No fuse, no sell, no extract mechanic exists in the module. There is no escape hatch into the gacha pattern.

**Violation mode.** Stat-modifying cards → players optimize-or-die on collection → genre becomes gacha. Fusion/extraction → collection becomes resource pile → identity signal disappears.

---

## Antipatterns

Call these out in design reviews, plan reviews, and code review. Each maps to a kit module or service that exists specifically to prevent it.

| Antipattern | Why it kills the genre | What the kit does |
|---|---|---|
| **Forced ads injected into UI navigation.** | The *AdCap 2026* cautionary tale. Lifetime 4.72★ collapsed to trailing-30d ~2.3★ in months. | `src/services/ads.ts` exports rewarded primitives only. No forced-ad function exists in the wrapper. |
| **Four or more visible currencies.** | *Idle Frontier* 6-currency soup → "shady transaction practices" review cluster. Player loses the mental map of what does what. | `src/idle/currency/` is typed to three. `kit.config.ts` boot validator flags 4+. |
| **Anti-idle events.** | Events that scale faster than passive accrual force active play. Breaks the genre promise. *Idle Frontier* event seasons rated 2.x stars. | The kit ships no themed-event module; if you add one, enforce parallel-sandbox architecture by API shape (rule 11). |
| **No first-prestige narrative beat.** | Pure numeric reset feels punitive. Player doesn't recommit to the meta-loop. D1-of-prestige retention collapses. | `src/idle/prestige/` declares `storyCardSlot` as required; throws at boot if empty. |
| **Streak-penalty daily logins.** | Wrong audience. Long-tail passive players want patient ownership, not daily-active grinding. | `src/idle/daily-gift/` is streak-FREE by design. No streak state persisted. |
| **Hidden currency conversion rates.** | Trust kills conversion more than price. *Idle Frontier* review cluster. | All IAP products display both Runbucks-amount and contents transparently. No converter rates obscured. |
| **Auto-renewing two-tier subscription without clear differentiation.** | *Idle Frontier* VIP + Premium daily review cluster. Player confusion between tiers → low conversion. | Kit's subscription wiring uses the platform's four-tier hierarchy with explicit per-tier benefits documented. |
| **Scientific notation in normal play.** | Cognitive load spike vs K/M/B/T notation. Players read numbers as velocity, not value. | `src/idle/big-number/` formatter uses K/M/B/T/Aa/Ab notation; the letter tiers run past float64's ceiling, so players never see scientific notation in normal play. |
| **Loss framing in offline-cap notifications.** | "Your factories will overflow!" reads as nagging. "Your factories are full!" reads as a reward waiting. | Kit's notification copy is positive-framed; loss-framed copy is documented as a violation. |
| **Stat-modifying collection items (gacha drift).** | Collection becomes resource pile → identity signal disappears → genre becomes gacha. | Manager cards grant automation (binary). Star ratings and outfits are cosmetic. No fusion or extraction mechanic. |
| **Cross-sandbox event linkage.** | Event progress feeds main run (or vice versa) → anti-idle pressure on the main loop. | Themed-event module API takes only event-scoped state. Linkage to main run is one-way at event end. |
| **Cascading silent feature disable.** | Flag conflicts that auto-disable dependents hide what the creator actually got. Boot looks fine; behavior is wrong. | `src/kit.config.ts` validator **throws** on flag conflicts. Fail loud, never cascade. |

---

## Source citations

Each rule traces to one or more of three landmark idle games. When you apply a rule — or argue for deviating from it — name the source so the reasoning is auditable. Format:

> **Manager hire at minute ~3** — *AdVenture Capitalist*. The genius is putting the moment late enough that the player has earned manual-click friction; removing friction is then a *gift*, not a default.

### Primary source mapping

| Rule | Primary source | What the comp showed |
|---|---|---|
| 1. Core loop | All three | The open → collect → upgrade → close loop is what all three share under their theme skins |
| 2. Three currencies | *Idle Frontier* (negative); *AdVenture Capitalist* (positive) | Idle Frontier's 6-currency soup drew "shady" reviews; AdCap's 3 stayed legible |
| 3. Cost curves | All three; *AdVenture Capitalist* explicit | ~1.07×–1.15× per-unit growth is the genre's pacing engine |
| 4. First manager at min 3 | *AdVenture Capitalist* | Automation lands as a gift only after the player has felt manual-click friction |
| 5. Prestige narrative beat | *Idle Frontier* (positive); *AdVenture Capitalist* (positive variant) | Story-card / spectacle framing carries the first reset; a bare numeric reset reads punitive |
| 6. Offline accrual | All three | The welcome-back counter is the most-fired moment in the genre per session |
| 7. Microevents | *Idle Frontier* + *Egg, Inc.* | Saloon/dove and drone flybys are the cheapest re-engagement signal |
| 8. Streak-free daily gift | All three (negative, on streak penalty) | Streak resets punish the long-tail passive audience the genre attracts |
| 9. Big numbers as velocity | All three | Players read K/M/B/T velocity, not digits; scientific notation flattens the spectacle |
| 10. Opt-in monetization | *AdVenture Capitalist 2026* (negative cautionary) | Forced ads on UI taps collapsed a decade-long 4.72★ to ~2.3★ trailing-30d |
| 11. Parallel-sandbox events | *Egg, Inc.* (positive); *Idle Frontier* (negative) | Egg Inc. Contracts run a separate farm; Idle Frontier's events taxed the main loop |
| 12. Cosmetic collection | *Idle Frontier* (positive); *Egg, Inc.* (Soul Eggs as proto-pattern) | Non-extractable collection signals tenure; extractable collection becomes a resource pile |

### Provenance

These rules were distilled from close teardowns of three landmark idle games. The teardowns themselves aren't shipped with the kit; if you want to extend a rule or check a claim, the game's own store page and play experience are your reference. **This doc is the durable record of the canon** — the reasoning lives here, in the rule bodies.

---

## Extending the canon

This doc is the canon and it's meant to grow. When you add a module or mechanic the twelve rules don't cover:

1. Find the genre precedent — how a shipped idle game handles it, or research it fresh if it's genuinely novel.
2. Add a section here in the same shape as the twelve rules: **the rule**, **why it exists**, **what enforces it in the kit**, **what breaks if you violate it**.
3. If the mechanic is one a creator might reasonably want to turn off or swap, note the escape hatch (as rules 8 and 11 do).
4. Add the antipattern row if the mechanic has a known failure mode.

The bar for a new rule: it has to be defensible against the genre's evidence, not just a preference. If you can't name what breaks when it's violated, it's a default, not a rule — put it in the module README instead.
