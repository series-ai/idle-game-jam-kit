# Rundot SDK Wiring

Opinionated default contract for each Rundot SDK surface the kit touches — which are wired into the demo, which are pre-built wrappers you can drop in, and which are extension points you'd add yourself.

**Audience:** anyone building idle modules on top of this kit. It tells you which SDK surfaces are pre-wired, what defaults the wrappers ship, what's configurable, and where the kit's stance differs from a naive SDK call.

**Source of truth for the SDK API itself:** [`.rundot-docs/rundot-developer-platform/api/`](../.rundot-docs/rundot-developer-platform/api/). The docs are regenerated on `npm install`; treat them as canonical when there's a mismatch between this file and the SDK.

---

## Wiring status at a glance

The kit pre-wires the core loop and ships ready-to-use wrappers for the rest. Every surface is in one of three states:

- **Live** — wired into the demo and exercised by the core loop. Works out of the box.
- **Ready to wire** — the wrapper is built and SDK-ready, but the demo doesn't call it. Add the trigger (usually one call site) to switch it on. These are the recommended surfaces for expanding your build.
- **Extension point** — no wrapper yet; add one (see [Adding a new SDK surface](#adding-a-new-sdk-surface)) to use it.

| Surface | Service | Status |
|---|---|---|
| Storage | `storage.ts` | **Live** — save / load |
| Time | `time.ts` | **Live** — server-time anchor |
| Lifecycles | `lifecycles.ts` | **Live** — pause / resume / save hooks |
| Environment | `environment.ts` | **Live** — debug-console gate + safe-area insets on the skeleton root |
| Analytics | `analytics.ts` | **Live** — service always on; events emit where a moment is wired |
| Purchases (IAP) | `iap.ts` | **Live** — shop: RunBucks→premium converter, piggy break, premium-priced goods |
| Ads (rewarded) | `ads.ts` | **Live (partial)** — the offline 2× boost placement is wired; the other four are defined but not triggered |
| Big numbers | `idle/big-number` · `bignumbers.ts` | **Live** (float64 formatter) · **Ready to wire** (SDK Decimal arithmetic) |
| Leaderboard | `leaderboard.ts` | **Ready to wire** — submit / query helpers built; nothing calls them yet |
| Notifications | `notifications.ts` | **Ready to wire** — trigger templates built; the demo schedules none |
| Sharing | `sharing.ts` | **Ready to wire** — payload / metadata built; no CTA invokes it yet |
| Server-authoritative economy | — | **Extension point** — no `simulation.ts`; v1 is client-side (see ECONOMY STATE) |

If you're expanding the kit, the **Ready to wire** rows are the low-effort wins: the hard part — the SDK contract, error handling, and types — is already done. You just decide when to call it.

---

## Two load-bearing rules

### 1. SDK calls only via `src/services/<surface>.ts`

App code (`src/App.tsx`, `src/skeleton/*`) and idle modules (`src/idle/*`) must **never** call `RundotGameAPI.*` directly. Every call goes through a service wrapper at `src/services/<surface>.ts`.

**Why.** Centralizes the error-handling pattern, the test-mock seam, the dev-vs-prod gates, and the kit's opinions. If the SDK ever changes shape (it's beta in several surfaces), one file changes per surface — not the whole codebase.

**How to enforce.** Add an ESLint rule disallowing `RundotGameAPI` imports outside `src/services/*`, so a stray direct call gets caught in review.

### 2. Fail loud — but distinguish "best-effort" from "load-bearing"

Every SDK call returns a promise that can reject. The SDK's official guidance: **unhandled rejections crash the host app back to the RUN catalog** (see [`.rundot-docs/.../error-handling.md`](../.rundot-docs/rundot-developer-platform/error-handling.md)). The kit's services must wrap every call.

The kit splits SDK calls into two categories:

- **Load-bearing.** Storage reads, IAP purchases, simulation state, rewarded-ad results — anything the user-visible UX depends on. These wrap in `try/catch`; on failure they throw a *typed* error the caller handles explicitly (welcome-back modal toast, retry queue, etc.). Never silent-default substitute.
- **Best-effort.** Analytics events, log calls, haptics, fire-and-forget notifications. These attach `.catch(() => {})` (or the `catchVoid` helper from [`.rundot-docs/.../error-handling.md`](../.rundot-docs/rundot-developer-platform/error-handling.md)). Failure does not affect the user-visible UX.

The kit also ships a global `unhandledrejection` handler as a safety net (`src/services/_runtime.ts`) — but it's not a substitute for per-call wrapping. The safety net exists to keep an unforeseen unhandled rejection from crashing a creator's game; the per-call wrapping exists to make every SDK call's failure mode explicit.

---

## Wrapper pattern

```typescript
// src/services/storage.ts (shape)
import RundotGameAPI from '@series-inc/rundot-game-sdk/api'

const SAVE_KEY = 'kit_save_v1'

export class KitStorageError extends Error {
  constructor(public readonly code: 'CORRUPT' | 'QUOTA' | 'OFFLINE' | 'UNKNOWN', message: string) {
    super(message)
    this.name = 'KitStorageError'
  }
}

export async function loadSave(): Promise<KitSaveState> {
  try {
    const raw = await RundotGameAPI.appStorage.getItem(SAVE_KEY)
    if (!raw) return defaultSaveState()
    return parseKitSaveState(raw)  // throws KitStorageError('CORRUPT', ...) on schema mismatch — fail loud
  } catch (err) {
    if (err instanceof KitStorageError) throw err
    throw new KitStorageError('UNKNOWN', `loadSave failed: ${err}`)
  }
}

// Best-effort analytics — annotated as such so a reviewer can tell:
// best-effort: analytics flushes don't gate the user-visible UX
RundotGameAPI.analytics.recordCustomEvent('first_manager_hired', { ... }).catch(() => {})
```

Every per-surface wrapper exports the SDK API surface as **typed functions on the kit's terms**, not as 1:1 re-exports. The wrapper is a contract, not a passthrough.

---

## Per-surface contracts

### STORAGE — `src/services/storage.ts`

**Wraps:** [`RundotGameAPI.appStorage`](../.rundot-docs/rundot-developer-platform/api/STORAGE.md) for local-first save state.

**Status: Live** — the game saves and loads through this wrapper (`src/idle/game/useGameRuntime.ts`).

**What's wired.**
- One canonical save key: `kit_save_v1`. Single-blob save state. Schema version embedded in the key suffix so migrations can run.
- Save cadence: every **30 seconds** during active play, plus on every `lifecycles.onPause` / `onSleep` / `onQuit` (see the `lifecycles` section below).
- Read on `lifecycles.onResume`. If absent, treat as first launch.
- Big numbers serialized as strings (the SDK's `BE:` prefix convention).
- Schema migrations run sequentially on load. The migration chain lives in `src/services/storage.ts` (empty at v1; each entry is a pure `(prev) => next` transform).

**What's configurable.**
- Save key prefix (creator can change `kit` to their game's slug if they want multiple-game-per-kit support, but this is rare).
- Save throttle interval (default 30s).

**Fail-loud rules.**
- Schema mismatch (corrupt save, unsupported version) → throw `KitStorageError('CORRUPT', ...)`. No silent default substitution. The welcome-back modal catches and presents a "couldn't load save — start fresh?" recovery flow.
- Quota exceeded → throw `KitStorageError('QUOTA', ...)`. Idle save state is well under the 128 KiB bucket cap, but the kit fails loud if a creator's content packs push past it.
- Rate limited (429) → exponential-backoff retry in the wrapper, then throw `KitStorageError('OFFLINE', ...)` after 3 attempts.

**Storage budget reference.** Per [`STORAGE.md`](../.rundot-docs/rundot-developer-platform/api/STORAGE.md): 128 items per bucket, 8 KiB per value, **128 KiB per bucket total**, 256-byte keys, no `__` prefix. The kit's save schema is engineered to stay under 8 KiB even with full progression. If a creator adds many generators or large content packs, monitor.

**Dev/prod differences.** None — both modes hit the same `appStorage` bucket. The dev playground sandbox provides isolated buckets per game so there's no cross-talk with production saves.

**Why `appStorage` and not `ownerStorage`.** Save state is per-title. `ownerStorage` is for cross-title creator profile state, which the kit doesn't need. `deviceCache` is per-device and not cloud-synced — wrong scope for save state.

---

### ECONOMY STATE — client-authoritative in v1

**Status: Extension point** — no `simulation.ts` ships; the steps below are how you'd add it.

**Not wrapped.** The kit does **not** ship a `simulation.ts` service. In v1, all economy state — soft / premium / prestige currency, generator levels, prestige count — lives in the client-side game store (`src/idle/game/store.ts`) and is persisted through `src/services/storage.ts`. Production accrues client-side: a `requestAnimationFrame` tick while the game is open, and timestamp math (against server time — see TIME below) while it's away.

**What that means for you.** This is the right default for a jam: no server round-trips, instant buys, simple to reason about. The trade-off is that progression is editable by a determined player who tampers with the local save. For fun-or-vibes voting that's fine; for a competition with real stakes it isn't.

**The extension point.** Run.Game's server-authoritative economy lives behind [`RundotGameAPI.simulation`](../.rundot-docs/rundot-developer-platform/api/SERVER_AUTHORITATIVE.md) — which also covers the [building-timers patterns](../.rundot-docs/rundot-developer-platform/api/BUILDING_TIMERS.md); they're one API, not two. To harden a competitive game, the highest-value move is to make **prestige currency** server-authoritative:

1. Add `src/services/simulation.ts` following the [wrapper pattern](#wrapper-pattern).
2. Model prestige currency as a simulation entity; keep fast-moving active-run state (soft currency, generator levels) client-side for responsiveness.
3. Read it on resume via `getStateAsync` / `subscribeAsync` and reconcile against the local store.

Local-only prestige currency is trivially exploitable: rewrite the save, claim an infinite multiplier. Server-authoritative makes it a real progression axis. Wire this before running anything with stakes.

---

### TIME — `src/services/time.ts`

**Wraps:** [`RundotGameAPI.time`](../.rundot-docs/rundot-developer-platform/api/TIME.md).

**Status: Live** — used by offline accrual, the daily gift, and the lifecycle save path.

**What's wired.**
- Single canonical "now" source: `getServerNow(): Promise<number>` — calls `RundotGameAPI.requestTimeAsync()` and returns `serverTime` as a Unix-ms timestamp. (The installed SDK `.d.ts` surfaces the time method **flat on the root object**, not under a `.time` namespace as the platform docs show — verified against the real types.)
- 5-minute in-memory cache. First call hits the network; subsequent calls within 5min return cached value plus client-clock-delta. Refreshes on `lifecycles.onAwake`.
- Used by `src/idle/offline-progress/`, `src/idle/daily-gift/`, and the lifecycle save path (for `last_session_end` writes).

**What's configurable.**
- Cache TTL (default 5 minutes per the SDK's `Time API` best-practice guidance).

**Fail-loud rules.**
- First fetch reject → throw `KitTimeError`. The kit treats server time as load-bearing for offline accrual; if we can't get it, we can't safely compute offline gains. Welcome-back modal surfaces "Couldn't reach Rundot — playing offline" recovery.
- Subsequent fetch reject (network blip during play) → silently continue with last-good cached value + delta. Best-effort.

**Why server time, not `Date.now()`.** Client clocks lie. A player who rolls their device clock forward 24 hours could otherwise mint infinite offline accrual. Anchoring against `RundotGameAPI.time.requestTimeAsync()` makes this exploit impossible. Offline progress is the hook that brings players back, so it's worth getting right — see the optional [`docs/idle-genre.md`](idle-genre.md) note.

**Dev/prod differences.** None.

---

### BIGNUMBERS — `src/services/bignumbers.ts` + `src/idle/big-number/`

**Wraps:** [`RundotGameAPI.numbers`](../.rundot-docs/rundot-developer-platform/api/BIGNUMBERS.md). Note the split — arithmetic lives in the service wrapper; the *presentation formatter* (K/M/B/T/Aa/Ab) lives in the idle module because it's a design call, not a wiring call.

**Status: Live** for the presentation formatter (`src/idle/big-number/`) — every UI number routes through it. **Ready to wire** for the SDK arithmetic wrapper (`bignumbers.ts`): v1 does its economy math in float64 directly, so the wrapper isn't called by default. Switch to it if you need arbitrary-precision Decimal math (extreme-scale or very long-running games).

**What the SDK arithmetic wrapper provides (drop-in).**
- `normalize(value: string | number): Decimal` — wraps `numbers.normalize`. Used to inflate stored strings back to Decimal.
- `format(value: Decimal): string` — wraps `numbers.format.incremental`. Returns the K/M/B/T/... string the UI renders. (Implementation lives in `src/idle/big-number/` so creators can customize the presentation; the service just re-exports it for SDK-consistency at SDK call sites.)
- `geometricSeriesCost(baseCost, multiplier, currentLevel, quantity): Decimal` — wraps `numbers.calculateGeometricSeriesCost`.
- `maxAffordable(playerCash, baseCost, multiplier, currentLevel): number` — wraps `numbers.calculateMaxAffordableDecimal`. Returns an integer quantity for bulk-buy controls.
- Persistence helper: `serialize(value: Decimal): string` returns the `BE:` prefix string the SDK expects in storage. `deserialize(raw)` is the inverse.

**What's configurable.** Nothing in the wrapper — the SDK's arithmetic is the source of truth. Presentation (K/M/B/T cutoffs, decimal precision) is configurable in `src/idle/big-number/`.

**Fail-loud rules.**
- Invalid input to `normalize` (malformed `BE:` string, NaN) → throw `KitNumberError`. The kit treats malformed numbers as corrupt save state (storage layer's job to recover).

**Dev/prod differences.** None — the math is the same.

---

### NOTIFICATIONS — `src/services/notifications.ts`

**Wraps:** [`RundotGameAPI.notifications`](../.rundot-docs/rundot-developer-platform/api/NOTIFICATIONS.md).

**Status: Ready to wire** — the wrapper and the trigger templates below are built, but the demo schedules **no** notifications. To switch one on, call the wrapper's schedule at the matching moment (e.g. on `lifecycles.onPause` for `offline_cap_full`).

**Trigger templates** (the wrapper defines these; you wire the `scheduleAsync` call):

| Notification ID | Schedule it when | Delay | Copy | Deep link |
|---|---|---|---|---|
| `offline_cap_full` | `onPause` / `onSleep` | `offlineCap` value (default 4h) | "Your factories are full!" / "Come collect what they made." | Play screen (auto-opens `WelcomeBackModal`) |
| `daily_gift_ready` | Player claims today's gift | 24h | "Daily gift ready!" / "Today's reward is waiting." | `ProfileScreen` → `DailyGiftSheet` |
| `prestige_unlock_predicted` | First run starts after first prestige | ~120 min (tunable) | "Prestige is close!" / "Trade your run for permanent power." | `PrestigeScreen` |

The notification type also reserves two IDs — `event_starting` and `simulation_recipe_complete` — for features the kit doesn't ship in v1 (themed events, server-side simulation recipes). The copy templates exist; they fire only once you wire those features.

Auto-cancel helper. The wrapper exposes a cancel pass that iterates `getAllScheduledLocalNotifications()` and clears everything in the kit's namespace — call it from `lifecycles.onResume` so players aren't woken by a notification they already actioned.

**What's configurable.**
- Per-trigger enable/disable in `kit.config.ts`.
- Per-trigger copy override (creator localizes per theme).
- Per-trigger delay override.

**Fail-loud rules.**
- The wrapper catches `scheduleAsync` rejects and logs — notifications are best-effort. A creator's game must not break if notification scheduling fails (e.g., player denied permission).
- Permission check via `isLocalNotificationsEnabled()` before scheduling. If false, skip scheduling silently. No nag, no permission prompt loop.
- `setLocalNotificationsEnabled(true)` only fires from the explicit Settings toggle, never automatically.

**Copy rule.** Positive framing only. Avoid loss framing like "you're losing earnings" or "factories will overflow." The wrapper does not enforce this in code (it accepts any copy), but the default templates are positive-framed.

**Dev/prod differences.** None — local notifications work the same in dev and prod.

**Server-scheduled notifications.** The simulation API has a `send_notification` effect (see [`SERVER_AUTHORITATIVE.md`](../.rundot-docs/rundot-developer-platform/api/SERVER_AUTHORITATIVE.md)) that schedules push via the platform's backend, so a notification fires even if the player never reopens the app. If you add the simulation service (see ECONOMY STATE above), route `simulation_recipe_complete` through this path.

---

### ADS — `src/services/ads.ts`

**Wraps:** [`RundotGameAPI.ads`](../.rundot-docs/rundot-developer-platform/api/ADS.md).

**Status: Live (partial)** — `presentRewardedAd('offline_boost_2x')` is wired into the welcome-back flow (`src/skeleton/SkeletonApp.tsx`). The other four placements (`flyby_10x`, `daily_gift_2x`, `speedup_skip`, `free_crate_skip`) are defined in the type but not yet triggered — wire each at its moment (a flyby tap, the daily-gift screen, etc.).

> **Kit stance:** the wrapper exports a **rewarded-only** primitive. `showInterstitialAd` exists in the SDK; the kit's wrapper deliberately does not re-export it. Forced ads damage player trust fast, so the kit makes you write code to opt into them.

**Exported surface.**

```typescript
// src/services/ads.ts — entire public API
export type KitRewardedPlacement =
  | 'offline_boost_2x'
  | 'flyby_10x'
  | 'daily_gift_2x'
  | 'speedup_skip'
  | 'free_crate_skip'

export async function isRewardedAdReady(placement: KitRewardedPlacement): Promise<boolean> { ... }

export async function presentRewardedAd(placement: KitRewardedPlacement): Promise<{ rewarded: boolean }> { ... }
```

That's it. No interstitial function. No banner. No "monetization service" with a hidden interstitial method.

**What's wired.**
- Internal call sequence: `isRewardedAdReadyAsync` → `showRewardedAdAsync`. Per the SDK guidance, the kit calls the readiness check first and **hides** the rewarded CTA when false (does not show a disabled state).
- Frequency cap: 5 rewarded views per UTC day across all placements (default; tunable). The cap is enforced client-side in the wrapper using an `appStorage` counter + `time.requestTimeAsync` for the UTC reset.
- Analytics events fired: `rewarded_ad_offered` (when CTA visible), `rewarded_ad_watched` (when `showRewardedAdAsync` resolves true), `rewarded_ad_dismissed` (when false).

**What's configurable.**
- Daily cap (default 5, per the `rewarded-video-ads` playbook).
- Per-placement enable/disable in `kit.config.ts` (e.g., `freeCrateSkip: false` for creators not shipping the free-crate feature).

**Fail-loud rules.**
- Ad load fail (`isRewardedAdReady` returns false) → hide CTA. Not an error.
- Ad show reject (network failure mid-ad, host rejection) → silently grant the base reward and log a warning. Don't punish the player for an ad-network outage. The wrapper logs `rewarded_ad_failed` analytics so creators can monitor the rate.
- Daily cap exceeded → return `{ rewarded: false }`, log `rewarded_ad_cap_hit` analytics. Wrapper does not block calls; UI hides CTAs when cap reached.

**Dev/prod differences.**
- Per [`ADS.md`](../.rundot-docs/rundot-developer-platform/api/ADS.md): **ads are not currently supported on Desktop.** Calling the Ads API on Desktop shows a universal link to the mobile app. The kit's wrapper detects desktop via `system.isWeb()` + `getDevice().deviceType === 'desktop'` and returns `isRewardedAdReady = false` instead, so CTAs hide cleanly.
- Dev sandbox: rewarded ads either show a test creative or resolve `true` immediately (host-controlled). Test against the playground before claiming the integration works.

**How to add a forced ad (don't).** A creator who really wants interstitials must:
1. Edit `src/services/ads.ts` to export a wrapper around `RundotGameAPI.ads.showInterstitialAd`. Visible code change.
2. Document the placement gating you'll add (new-player suppression, an IAP-buyer cooldown, etc.).
3. Accept the trade-off: forced interstitials trade short-term revenue for player trust.

The kit makes the antipattern visible by *not shipping the wrapper*. If you have to write code to enable forced ads, you have to think about it.

---

### PURCHASES — `src/services/iap.ts`

**Wraps:** [`RundotGameAPI.iap`](../.rundot-docs/rundot-developer-platform/api/PURCHASES.md).

**Status: Live** — the shop screen runs through this wrapper. The subscription helpers below are built and ready to wire if you add a subscription paywall.

**Two RunBucks transactions wired by default.** RunBucks buys premium; premium (the local ledger) buys the shop goods. Both RunBucks spends are dynamic-amount.

| Product ID | Display name | Price (Runbucks) | Contents |
|---|---|---|---|
| `premium_convert` | Convert RunBucks → Premium | player-chosen | Premium currency, 1:1 |
| `piggy_bank_break` | Break Piggy Bank | `ceil(premium / 10)` | Accumulated premium currency (10 premium per RunBuck) |

Premium-priced shop goods — Time Skip (150 premium) and Multiplier Permit (299 premium) — are local ledger spends and never touch the SDK.

**What's wired.**
- `getRunbucksBalance()` wraps `iap.getHardCurrencyBalance()`.
- `purchaseProduct(productId, amount)` wraps `iap.spendCurrency(productId, amount)`. The SDK resolves `{ success, error? }` with **no `newBalance`**, so the wrapper refetches the balance after a successful spend and returns a typed `KitPurchaseResult` (`outcome: 'success' | 'user_cancelled' | 'insufficient_funds' | 'network_error' | 'failed'`).
- `getRunbucksIcon()` wraps `iap.getCurrencyIcon()`, which returns `{ base64Data }` (not a URL string); the wrapper returns the base64. Cached on app launch.
- `openPlatformStore()` wraps `iap.openStore()` for the "Get more Runbucks" CTA.
- `hasMadePurchase()` wraps `iap.hasUserMadePurchase()` — used by analytics + first-purchase conversion analysis. **Not** used to gate features or change pricing (the kit ships fixed pricing).
- Subscription tier check: `isSubscribed(tier)` wraps `iap.isUserSubscribed(tier)`. Respects the platform's tier hierarchy (CORE < PLUS < PRIME < ULTIMATE).
- Subscription paywall: `getSubscriptionPackages(tier?)` wraps `iap.getSubscriptions()`. Returns localized prices fetched at runtime — **never hardcoded**.
- Subscription purchase: `purchaseSubscription(tier, interval)` wraps `iap.purchaseSubscription(tier, interval)`. Intervals are **lowercase** per the SDK types: `'weekly' | 'monthly' | 'annual'`.

**What's configurable.**
- The premium-priced shop goods you define: names, premium prices, contents, and grant handlers. The two RunBucks rates — converter (1:1) and piggy break (`RUNBUCKS_PER_PREMIUM`) — are constants creators can retune.
- Per-tier subscription benefits (e.g. a CORE tier might grant 50 premium daily + no interstitials + a 6h offline cap).

**Fail-loud rules.**
- `purchaseProduct` reject → typed error with reason. UI surfaces "Purchase failed: [reason]" toast. Common reasons: `INSUFFICIENT_FUNDS` (caller redirects to platform store via `openPlatformStore`), `USER_CANCELLED` (silent — no toast), `NETWORK_ERROR` (retry CTA).
- Subscription purchase reject → typed error. UI surfaces "Subscription failed" toast with retry.
- `getRunbucksBalance` reject → throw `KitIapError`. The shop UI shows skeleton state and retries.

**Transparent pricing rule.** UI must show both price *and* contents — premium price + contents for goods, RunBucks cost for the converter/piggy break (e.g., "Break · 20" → ~200 premium). The wrapper doesn't enforce this — it's a UI contract — but it ships the data needed (`getCurrencyIcon` for the icon, product config for the contents).

**Dev/prod differences.**
- Per [`PURCHASES.md`](../.rundot-docs/rundot-developer-platform/api/PURCHASES.md): the SDK handles the platform billing flow. Dev sandbox grants Runbucks for testing.
- The `spendCurrency` call automatically opens the platform top-up flow if the player has insufficient Runbucks (per the SDK docs). The kit's wrapper exposes this behavior — creators don't write top-up logic themselves.

---

### LEADERBOARD — `src/services/leaderboard.ts`

**Wraps:** [`RundotGameAPI.leaderboard`](../.rundot-docs/rundot-developer-platform/api/LEADERBOARD.md) (BETA).

**Status: Ready to wire** — the submit and query helpers are built and SDK-ready, but nothing in the demo submits a score or reads a rank yet. Add a submit call on prestige and render the query helpers on a leaderboard screen to switch it on.

**What the wrapper provides.**
- **Simple mode** (lifetime score), by default. No token, no score sealing. The 60-second per-player rate limit and anti-cheat trust-score system from the SDK apply automatically.
- Default metric: lifetime `prestige_count`. Period: `alltime`.
- Intended trigger: submit once per prestige action (debounced — one submit per prestige, not per increment). Wire this call; it isn't invoked yet.
- Query helpers: `getTopN(n: number)`, `getPodiumWithContext(top, ahead, behind)`, `getMyRank()`.
- Recommended config: Simple mode (`requiresToken: false`), default periods, no overrides.

**What's configurable.**
- Score key (creator changes from `prestige_count` to `lifetime_earnings` or theme-specific metric).
- Score ordering (`highest` default; `lowest` for time-trial-style themes).
- Anti-cheat thresholds via `config.json` — see [`LEADERBOARD.md`](../.rundot-docs/rundot-developer-platform/api/LEADERBOARD.md) full config.
- Seed entries via `config.json` so a brand-new game's leaderboard isn't empty at launch.
- Multiple modes / periods (e.g., a themed-event leaderboard slice) — opt-in for creators who need it.

**Fail-loud rules.**
- Submit reject → log + retry once. Persistent failure logs `leaderboard_submit_failed` analytics; doesn't block prestige progression.
- Query reject → UI surfaces "Couldn't load leaderboard. Retrying..." toast with auto-retry loop.

**Why Simple mode and not Token / Score Sealing.** Simple mode is the right default for a jam. But note: v1's prestige count is **client-side** (see ECONOMY STATE), so a determined player could fake a score. For competitive idle games with cash prizes or high stakes, make prestige server-authoritative first, then upgrade the board to Token or Score Sealing per the [`LEADERBOARD.md`](../.rundot-docs/rundot-developer-platform/api/LEADERBOARD.md) escalation guide.

**Dev/prod differences.** Dev sandbox provides isolated leaderboards per game-build. Production uses live boards.

---

### ANALYTICS — `src/services/analytics.ts`

**Wraps:** [`RundotGameAPI.analytics`](../.rundot-docs/rundot-developer-platform/api/ANALYTICS.md).

**Status: Live** — the service is wired (used in `useGameRuntime` and the shop). Events fire where their moment is wired; the rest are pre-defined names you emit as you build those moments.

**Kit-defined events** (the analytics service itself is always on — it can't be disabled, since the kit relies on it for observability — and these are the event names the kit defines; the wrappers emit the ones tied to a wired moment):

- `game_opened`, `session_end`, `screen_viewed`
- `ftue_started`, `ftue_completed`
- `run_started`, `run_completed`
- `first_manager_hired`, `first_prestige`, `prestige_executed`
- `offline_cap_overflow`, `flyby_tapped`, `piggy_bank_filled`
- `store_opened`, `iap_purchase_started`, `iap_purchase_complete`, `iap_purchase_failed`, `first_purchase`
- `rewarded_ad_offered`, `rewarded_ad_watched`, `rewarded_ad_dismissed`
- `currency_earned`, `currency_spent`
- `subscription_status_checked`, `subscription_purchase_started`, `subscription_purchase_complete`
- `iap_funnel_piggy_bank_full` — the kit's primary first-purchase conversion trigger

See [`ANALYTICS.md`](../.rundot-docs/rundot-developer-platform/api/ANALYTICS.md) for the event and parameter schema the SDK expects.

**Funnel tracking.** A suggested onboarding-to-first-prestige funnel via `trackFunnelStep` — emit each step from the matching moment in your game (the kit pre-defines the event names; the moments are yours to wire):

```
1 ftue_started → 2 first_generator_purchased → 3 first_manager_hired → 4 first_prestige
```

`funnelOrder: 1` for this funnel; creators add their own funnels at `funnelOrder: 2+`.

**Wrapper API.**
- `track(event: KitAnalyticsEvent, params: KitAnalyticsParams[event])` — typed, snake_case keys, fire-and-forget.
- `funnel(step: number, name: string, funnelName: string, funnelOrder: number)` — typed funnel call.
- Internal: every call attaches `.catch(() => {})` per the SDK's error-handling guidance. Analytics never crashes the app.

**What's configurable.**
- Creators add their own custom events via `track('custom_<name>', params)` — the wrapper accepts the call, but the event has to be registered with the RUN Operators team for dashboard visibility per [`ANALYTICS.md`](../.rundot-docs/rundot-developer-platform/api/ANALYTICS.md).
- Best-effort batching on `lifecycles.onPause` to avoid mid-gameplay network churn (per SDK best-practice).

**Fail-loud rules.** None — analytics is best-effort throughout. A creator's game must not break if the analytics pipeline is down.

**Dev/prod differences.** Both modes fire events. Dev events are tagged with `isDevelopment: true` so they can be filtered out of production dashboards.

---

### SHARING — `src/services/sharing.ts`

**Wraps:** [`RundotGameAPI.social`](../.rundot-docs/rundot-developer-platform/api/SHARING.md).

**Status: Ready to wire** — the wrapper builds the share payload and metadata, but no CTA in the demo invokes it and the receiver path isn't hooked up. Add a share button (e.g. in the prestige cutscene) and a `shareParams` read on launch to switch it on.

> **Note:** the SDK names it `social.shareLinkAsync`, not `sharing.*`. The kit's wrapper preserves the kit-side naming (`sharing.ts`) for readability but internally calls the `social` namespace.

**What the wrapper provides / the intended wiring.**
- Suggested trigger: **prestige milestone**. Every Nth prestige (default N=1; tunable) shows a share prompt — wire the CTA into the `PrestigeCutscene` footer.
- Share params payload: `{ kit: 'idle-jam', milestone: <prestige_count>, multiplier: <multiplier_value>, challengerId: <profileId> }`.
- Share metadata: `{ title: "I just hit prestige #N!", description: "Multiplier now ×<value>", imageUrl: <creator-provided> }`.
- Receiver side (to wire): on launch, read `RundotGameAPI.context.shareParams`; if `milestone` is set, swap the `WelcomeBackModal` for a "Challenge accepted" variant ("Beat my prestige #N").

**What's configurable.**
- Milestone cadence (every prestige vs every Nth).
- Share copy templates (creator localizes).
- Share image (creator provides per theme).
- QR-code variant (`createQRCodeAsync`) for in-person sharing — kit ships a default CTA on the `PrestigeCutscene` footer, default-off.

**Fail-loud rules.**
- `shareLinkAsync` reject → silently dismiss the share UI. Not user-actionable; log warning.
- Desktop browsers without `navigator.share` → fall back to clipboard copy (the SDK handles this automatically per [`SHARING.md`](../.rundot-docs/rundot-developer-platform/api/SHARING.md)).

**Dev/prod differences.** None.

---

### LIFECYCLES — `src/services/lifecycles.ts`

**Wraps:** [`RundotGameAPI.lifecycles`](../.rundot-docs/rundot-developer-platform/api/LIFECYCLES.md) (plural — the SDK exposes `lifecycles`, not `lifecycle`).

**Status: Live** — wired in `src/idle/game/useGameRuntime.ts` for save cadence, server-time refresh, and the welcome-back flow.

**Hooks the kit wires.**

| Hook | What the kit does |
|---|---|
| `onPause` | Persist save state. (Schedule the offline-cap notification here too, once you wire notifications.) |
| `onResume` | Reload save state; refresh server time; mount `WelcomeBackModal` if offline gains > 0. |
| `onSleep` | Same as `onPause` (long background). Flush analytics and persist save to stop network churn. |
| `onAwake` | Refresh server time cache. |
| `onQuit` | Final flush — save state + analytics. Treat as best-effort; `onSleep` is the load-bearing persistence hook. |

**Why `onSleep` is load-bearing, not `onQuit`.** Per SDK best-practice ([`LIFECYCLES.md`](../.rundot-docs/rundot-developer-platform/api/LIFECYCLES.md)): "Persist aggressively on `onSleep`: do not rely on `onQuit` always firing." Forced quits and OOM kills skip `onQuit`. The kit's storage cadence (30s + `onPause` + `onSleep`) is engineered to make `onQuit` unimportant.

**What's configurable.** Nothing meaningful — these hooks are infrastructure.

**Fail-loud rules.**
- Disposer leaks would prevent hot-reload from working in dev. The wrapper stores disposers on a module-level array; `disposeKitLifecycles()` is exported and called on HMR teardown.
- Hook callback exceptions are caught and logged. They don't propagate to the SDK or crash the host.

---

### ENVIRONMENT — `src/services/environment.ts`

**Wraps:** [`RundotGameAPI.system`](../.rundot-docs/rundot-developer-platform/api/ENVIRONMENT.md).

**Status: Live** — gates the debug console on `ProfileScreen`.

> **Note.** The SDK path is `RundotGameAPI.system.getEnvironment().isDevelopment`. The kit's wrapper exposes this as `isDev()` so callers don't depend on the SDK structure.

**What's wired.**
- `isDev(): boolean` — wraps `system.getEnvironment().isDevelopment`. Used to gate the debug console.
- `isMobile()`, `isWeb()` — pass-throughs.
- `getDevice(): DeviceInfo` — pass-through, cached on app launch (the SDK guidance: device info doesn't change during a session).
- `getSafeArea(): SafeAreaInsets` — wraps `system.getSafeArea()` ([`SAFE_AREA.md`](../.rundot-docs/rundot-developer-platform/api/SAFE_AREA.md)). Returns the host-chrome + notch insets. The skeleton root (`src/skeleton/SkeletonApp.tsx`) pads its scroll area by `top` and its tab bar by `bottom` so bottom UI clears the host chrome. Safe default: all-zero insets on a failed read.
- `getMyRole(): Promise<'owner' | 'editor' | 'none'>` — wraps `RundotGameAPI.app.getMyRole()`. Used as a **secondary** debug-console gate so creators can access the debug tools in production builds without exposing them to players.

**Debug console gating.** Two-stage:
1. **In dev**: `isDev() === true` → debug console row visible on `ProfileScreen`.
2. **In production**: `isDev() === false` AND `getMyRole() ∈ ['owner', 'editor']` → debug console row visible. This lets a creator inspect a live production game from their own device without players seeing the controls.

For all other players in production: debug console is invisible and unmountable.

**What's configurable.** Nothing — these are SDK pass-throughs.

**Fail-loud rules.** None — environment calls are pre-flight checks and the wrapper returns safe defaults if a call fails.

---

## Out of scope for v1

The kit deliberately does not pre-wire these surfaces. Creators can add them by following the [Adding a new SDK surface](#adding-a-new-sdk-surface) process below.

| Surface | Why deferred / never |
|---|---|
| `ENERGY_SYSTEM` | **Default off.** Energy-gating caps how much a player can do per session, which works against the offline accrual an idle game is built around. Creators who want energy should document why in their repo. |
| `ACCESS_GATE` | Touchpoint surface most idle games don't need. Creators with age-gates or region restrictions add as needed. |
| `EXPERIMENTS` | Adjacent to the kit's `isDev()` gate but distinct — A/B testing infrastructure. Creators add when they're running tests. |
| `AI` | Not needed for the core idle loop. Creators add for procedural content or generative features. |
| `GACHA_SYSTEM` | Extractable, randomized-pull collection is a different genre from idle. If a creator wants gacha, they're building something else on top of the kit. |
| `MULTIPLAYER` | Co-op contracts (the *Egg, Inc.* Contracts analog) aren't shipped. Add the SDK surface if your game needs real-time or async multiplayer. |
| `UGC` | User-generated content isn't part of the core idle loop. Creators add for level-editor or custom-content features. |
| `VIDEO`, `HAPTICS`, `IN_APP_MESSAGING` | Creator-elective. Wire as needed; not load-bearing for the genre. |
| `ASSETS`, `SHARED_ASSETS`, `EMBEDDED_LIBRARIES` | Asset / library plumbing — handled by the kit's Vite build, not via SDK calls. |
| `PRELOADER`, `NAVIGATION` | Platform / UI infrastructure — the kit's scaffold handles these via component patterns, not via service wrappers. (`SAFE_AREA` is wired — see ENVIRONMENT's `getSafeArea()`.) |
| `PROFILE` | Read via `RundotGameAPI.getProfile()` directly in `ProfileScreen` — single call, no wrapper needed. The kit does not mirror player identity into game state. |
| `CONTEXT` | Read via `RundotGameAPI.context.{launchParams, shareParams, notificationParams}` directly in `App.tsx` boot path. Single call site, no wrapper needed. |
| `LOGGING` | Use `RundotGameAPI.log()` directly — the kit's wrapper would add no value. (Wrap with `.catch(() => {})` per the SDK guidance.) |

---

## Adding a new SDK surface

When you need a Rundot surface the kit doesn't wrap:

1. **Read the matching SDK doc first.** `.rundot-docs/rundot-developer-platform/api/<NAME>.md` is the canonical reference.
2. **Create `src/services/<surface>.ts`** following the [wrapper pattern](#wrapper-pattern) above.
3. **Document the contract in this file** — add a section like the ones above covering: what's wired, what's configurable, fail-loud rules, dev/prod differences.
4. **Add tests in `src/services/__tests__/<surface>.test.ts`.** Mock the SDK; test the wrapper's contract, not the SDK.
5. **Add a flag in `src/kit.config.ts`** if the service should be toggleable.
6. **Update `docs/toggling-modules.md`** if the new service has dependencies.

---

## Test strategy

Per surface:

1. **Unit test against a mocked SDK.** Test the wrapper's contract — fail-loud cases, default behavior, configurable knobs. The mock lives in `src/services/__mocks__/rundot-game-sdk.ts`.
2. **Integration test against the dev sandbox.** `npm run dev` boots the playground; walk the real flows (save/load, offline accrual, a purchase, a rewarded ad) against the live SDK.
3. **Manual smoke before shipping.** The walkthrough in [`docs/getting-started.md`](getting-started.md) exercises every surface end-to-end.

The principle: **unit tests passing is necessary, never sufficient.** A mocked SDK can't tell you the assembled game works inside the host — so give every surface an end-to-end smoke against the real SDK in the dev sandbox before you ship.
