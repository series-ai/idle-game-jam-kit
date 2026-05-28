# Rundot SDK Wiring

Opinionated default contract for each Rundot SDK surface the kit pre-wires.

**Audience:** any agent harness or creator building idle modules on top of this kit. Tells you which SDK surfaces are pre-wired, what defaults the wrappers ship, what's configurable, and where the kit's stance differs from a naive SDK call.

**Source of truth for the SDK API itself:** [`.rundot-docs/rundot-developer-platform/api/`](../.rundot-docs/rundot-developer-platform/api/). The docs are regenerated on `npm install`; treat them as canonical when there's a mismatch between this file and the SDK.

---

## Two load-bearing rules

### 1. SDK calls only via `src/services/<surface>.ts`

App code (`src/App.tsx`, `src/demo/*`) and idle modules (`src/idle/*`) must **never** call `RundotGameAPI.*` directly. Every call goes through a service wrapper at `src/services/<surface>.ts`.

**Why.** Centralizes the error-handling pattern, the test-mock seam, the dev-vs-prod gates, and the kit's opinions. If the SDK ever changes shape (it's beta in several surfaces), one file changes per surface — not the whole codebase.

**How to enforce.** ESLint can be configured to disallow `RundotGameAPI` imports outside `src/services/*`. The kit ships this rule in Phase 4 alongside the service implementations.

### 2. Fail loud — but distinguish "best-effort" from "load-bearing"

Every SDK call returns a promise that can reject. The SDK's official guidance: **unhandled rejections crash the host app back to the RUN catalog** (see [`.rundot-docs/.../error-handling.md`](../.rundot-docs/rundot-developer-platform/error-handling.md)). The kit's services must wrap every call.

The kit splits SDK calls into two categories:

- **Load-bearing.** Storage reads, IAP purchases, simulation state, rewarded-ad results — anything the user-visible UX depends on. These wrap in `try/catch`; on failure they throw a *typed* error the caller handles explicitly (welcome-back modal toast, retry queue, etc.). Never silent-default substitute.
- **Best-effort.** Analytics events, log calls, haptics, fire-and-forget notifications. These attach `.catch(() => {})` (or the `catchVoid` helper from [`.rundot-docs/.../error-handling.md`](../.rundot-docs/rundot-developer-platform/error-handling.md)). Failure does not affect the user-visible UX.

The kit also ships a global `unhandledrejection` handler as a safety net (`src/services/_runtime.ts`, Phase 4) — but it's not a substitute for per-call wrapping. The safety net exists to keep an unforeseen unhandled rejection from crashing a creator's game; the per-call wrapping exists to make every SDK call's failure mode explicit.

---

## Wrapper pattern

```typescript
// src/services/storage.ts (target shape — Phase 4)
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

**What's wired.**
- One canonical save key: `kit_save_v1`. Single-blob save state. Schema version embedded in the key suffix so migrations can run.
- Save cadence: every **30 seconds** during active play, plus on every `lifecycles.onPause` / `onSleep` / `onQuit` (rule 6 in `lifecycles` section below).
- Read on `lifecycles.onResume`. If absent, treat as first launch and run FTUE.
- Big numbers serialized as strings (the SDK's `BE:` prefix convention).
- Schema migrations live in `src/services/storage-migrations/`. Each migration is a pure `(prevSchema) => nextSchema` function, run sequentially on load.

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

### SIMULATION — `src/services/simulation.ts`

**Wraps:** [`RundotGameAPI.simulation`](../.rundot-docs/rundot-developer-platform/api/SERVER_AUTHORITATIVE.md), including the [building-timers patterns](../.rundot-docs/rundot-developer-platform/api/BUILDING_TIMERS.md).

> **Important correction vs PRD.** The PRD references `SERVER_AUTHORITATIVE` and `BUILDING_TIMERS` as separate surfaces. In the actual SDK, both are the *simulation API*. The kit treats them as one service.

**What's wired.**
- Server-authoritative state for **prestige currency** (`currency_prestige` simulation entity). The PRD's "active-run state local-first, prestige currency server-authoritative" rule is enforced by what's modeled in the simulation config vs `appStorage`.
- Generator production cycles configured as auto-restart recipes per the building-timers pattern (`brick_generation` style — see [`BUILDING_TIMERS.md`](../.rundot-docs/rundot-developer-platform/api/BUILDING_TIMERS.md) lines 165–245).
- Offline accrual: the `offline_accrual_reconcile` trigger recipe computes elapsed time from server-anchored `last_session_end` on resume. See [PRD § Simulation Economy](prd.md) for the entity catalog.
- `subscribeAsync` for real-time entity + active-run updates. Wrapper exposes a typed React hook `useSimulationState()` that auto-resubscribes on remount.
- Simulation config (`entities`, `recipes`) lives in `config.json` at the project root — **not** in `game.config.prod.json`. The kit ships a default `config.json` with the idle entity catalog; creators extend it.

**What's configurable.**
- Per-generator `baseRate`, `ratePerLevel`, `baseDuration`, `baseCost`, `costMultiplier` — all in entity `metadata`.
- Bulk-buy concurrency policy. Default: `concurrency: "global:generator_upgrade"` with `maxConcurrency: 100` (effectively no queue, instant buys). Creators wanting timed upgrades change `maxConcurrency: 1` and add a `duration` formula.
- Storage caps (Vault entity). Default 10,000; creators tune.

**Fail-loud rules.**
- `getStateAsync` reject → throw typed error; welcome-back / generator-wall load states surface "Couldn't load — retrying" toast and the kit's `subscribeAsync` reconnect loop retries every 5s.
- Recipe execution reject → typed error includes `message` from the SDK. UI surfaces "Upgrade failed: [reason]" via Toaster. Don't silently no-op.
- Concurrency conflicts (`"Another upgrade is already running"`) → surfaced verbatim from the SDK message field; the wrapper doesn't try to be clever about it.

**Dev/prod differences.**
- Per [`SERVER_AUTHORITATIVE.md`](../.rundot-docs/rundot-developer-platform/api/SERVER_AUTHORITATIVE.md): **the simulation API only runs inside the Rundot host environment.** Mock harnesses throw helpful errors. The kit's tests use a mock simulation client; production traffic always hits the real API.
- Dev sandbox: simulation state is isolated per game-build. The debug console's "reset state" tool calls `simulation.resetStateAsync()` for fast iteration.

**Why simulation for prestige currency.** Local-only prestige currency would be trivially exploitable (rewrite localStorage, claim infinite multiplier). Server-authoritative makes prestige currency a real progression axis, which is the whole point of the prestige loop (`docs/idle-design.md` rule 5).

---

### TIME — `src/services/time.ts`

**Wraps:** [`RundotGameAPI.time`](../.rundot-docs/rundot-developer-platform/api/TIME.md).

**What's wired.**
- Single canonical "now" source: `getServerNow(): Promise<number>` — calls `RundotGameAPI.requestTimeAsync()` and returns `serverTime` as a Unix-ms timestamp. (The installed SDK `.d.ts` surfaces the time method **flat on the root object**, not under a `.time` namespace as the platform docs show — verified against the real types.)
- 5-minute in-memory cache. First call hits the network; subsequent calls within 5min return cached value plus client-clock-delta. Refreshes on `lifecycles.onAwake`.
- Used by `src/idle/offline-progress/`, `src/idle/daily-gift/`, `src/services/simulation.ts` (for `last_session_end` writes).

**What's configurable.**
- Cache TTL (default 5 minutes per the SDK's `Time API` best-practice guidance).

**Fail-loud rules.**
- First fetch reject → throw `KitTimeError`. The kit treats server time as load-bearing for offline accrual; if we can't get it, we can't safely compute offline gains. Welcome-back modal surfaces "Couldn't reach Rundot — playing offline" recovery.
- Subsequent fetch reject (network blip during play) → silently continue with last-good cached value + delta. Best-effort.

**Why server time, not `Date.now()`.** Client clocks lie. A player who rolls their device clock forward 24 hours could otherwise mint infinite offline accrual. Anchoring against `RundotGameAPI.time.requestTimeAsync()` makes this exploit impossible. This is rule 6 in [`docs/idle-design.md`](idle-design.md) (offline accrual) — implementation lives here.

**Dev/prod differences.** None.

---

### BIGNUMBERS — `src/services/bignumbers.ts` + `src/idle/big-number/`

**Wraps:** [`RundotGameAPI.numbers`](../.rundot-docs/rundot-developer-platform/api/BIGNUMBERS.md). Note the split — arithmetic lives in the service wrapper; the *presentation formatter* (K/M/B/T/Aa/Ab) lives in the idle module because it's a design call, not a wiring call.

**What's wired (service side).**
- `normalize(value: string | number): Decimal` — wraps `numbers.normalize`. Used to inflate stored strings back to Decimal.
- `format(value: Decimal): string` — wraps `numbers.format.incremental`. Returns the K/M/B/T/... string the UI renders. (Implementation lives in `src/idle/big-number/` so creators can customize the presentation; the service just re-exports it for SDK-consistency at SDK call sites.)
- `geometricSeriesCost(baseCost, multiplier, currentLevel, quantity): Decimal` — wraps `numbers.calculateGeometricSeriesCost`.
- `maxAffordable(playerCash, baseCost, multiplier, currentLevel): number` — wraps `numbers.calculateMaxAffordableDecimal`. Returns an integer quantity for bulk-buy controls.
- Persistence helper: `serialize(value: Decimal): string` returns the `BE:` prefix string the SDK expects in storage. `deserialize(raw)` is the inverse.

**What's configurable.** Nothing in the wrapper — the SDK's arithmetic is canonical. Presentation (K/M/B/T cutoffs, decimal precision) is configurable in `src/idle/big-number/` per [`docs/idle-design.md`](idle-design.md) rule 9.

**Fail-loud rules.**
- Invalid input to `normalize` (malformed `BE:` string, NaN) → throw `KitNumberError`. The kit treats malformed numbers as corrupt save state (storage layer's job to recover).

**Dev/prod differences.** None — the math is the same.

---

### NOTIFICATIONS — `src/services/notifications.ts`

**Wraps:** [`RundotGameAPI.notifications`](../.rundot-docs/rundot-developer-platform/api/NOTIFICATIONS.md).

**What's wired (5 default triggers).**

| Notification ID | Scheduled when | Delay | Copy | Deep link |
|---|---|---|---|---|
| `offline_cap_full` | `onPause` / `onSleep` | `offlineCap` value (default 4h) | "Your factories are full!" / "Come collect what they made." | `GeneratorWall` (auto-opens `WelcomeBackModal`) |
| `daily_gift_ready` | Player claims today's gift | 24h | "Daily gift ready!" / "Today's reward is waiting." | `ProfileScreen` → `DailyGiftSheet` |
| `prestige_unlock_predicted` | First run starts after first prestige | ~120 min (tunable) | "Prestige is close!" / "Trade your run for permanent power." | `PrestigeScreen` |
| `event_starting` | Themed-event window approaches (when module enabled) | Creator-defined | "[Event] starting soon!" / "Don't miss the rewards." | `GeneratorWall` (event tab) |
| `simulation_recipe_complete` | Long-running simulation recipe ≥ 1h scheduled | At recipe `expiresAt` | "[Recipe name] complete!" / "Tap to collect." | `GeneratorWall` |

Auto-cancel on app open. The wrapper iterates `getAllScheduledLocalNotifications()` and cancels everything in the kit's namespace when `lifecycles.onResume` fires — players aren't woken by a notification they already actioned.

**What's configurable.**
- Per-trigger enable/disable in `kit.config.ts`.
- Per-trigger copy override (creator localizes per theme).
- Per-trigger delay override.

**Fail-loud rules.**
- The wrapper catches `scheduleAsync` rejects and logs — notifications are best-effort. A creator's game must not break if notification scheduling fails (e.g., player denied permission).
- Permission check via `isLocalNotificationsEnabled()` before scheduling. If false, skip scheduling silently. No nag, no permission prompt loop.
- `setLocalNotificationsEnabled(true)` only fires from the explicit Settings toggle, never automatically.

**Copy rule (load-bearing per [`docs/idle-design.md`](idle-design.md) rule 6).** Positive framing only. Loss framing — "you're losing earnings" / "factories will overflow" — is documented as a violation. The wrapper does not enforce this in code (it accepts any copy), but the default templates are positive-framed and the kit's review checklist flags loss-framed copy.

**Dev/prod differences.** None — local notifications work the same in dev and prod.

**Server-scheduled notifications.** The simulation API has a `send_notification` effect (see [`SERVER_AUTHORITATIVE.md`](../.rundot-docs/rundot-developer-platform/api/SERVER_AUTHORITATIVE.md) lines 167–219) that schedules push via the platform's backend. The kit's `simulation_recipe_complete` notification (above) uses this path so completion notifications fire even if the player never reopened the app after scheduling.

---

### ADS — `src/services/ads.ts`

**Wraps:** [`RundotGameAPI.ads`](../.rundot-docs/rundot-developer-platform/api/ADS.md).

> **Load-bearing kit stance:** the wrapper exports a **rewarded-only** primitive. `showInterstitialAd` exists in the SDK; the kit's wrapper deliberately does not re-export it. See [`docs/idle-design.md`](idle-design.md) rule 10 for the *AdCap 2026* rationale.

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
- Frequency cap: 5 rewarded views per UTC day across all 5 placements ([`docs/prd.md` § Rewarded Ads](prd.md)). The cap is enforced client-side in the wrapper using `appStorage` counter + `time.requestTimeAsync` for the UTC reset.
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
2. Document the placement gating (new-player suppression, IAP-buyer 48h, etc. — see [PRD § Interstitial Ads](prd.md)).
3. Accept the trade-off documented in [`docs/idle-design.md`](idle-design.md) rule 10.

The kit makes the antipattern visible by *not shipping the wrapper*. If you have to write code to enable forced ads, you have to think about it.

---

### PURCHASES — `src/services/iap.ts`

**Wraps:** [`RundotGameAPI.iap`](../.rundot-docs/rundot-developer-platform/api/PURCHASES.md).

**Three IAP slots wired by default.**

| Product ID | Display name | Price (Runbucks) | Contents |
|---|---|---|---|
| `coin_pack_s` | Coin Pack S | 100 | 50,000 soft currency + 25 premium currency |
| `piggy_bank_break` | Break Piggy Bank | 199 | Accumulated premium currency (variable, ~500 at full fill) |
| `multiplier_permit` | Multiplier Permit (24h) | 299 | 24-hour 2× soft production multiplier |

Calibrated against the *AdCap* canonical 99/499/999 tier structure, pared to 3 for jam scope (see [`docs/idle-design.md`](idle-design.md) rule 10).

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
- The 3 IAP product IDs and contents (creator can rename, retune contents, change Runbucks pricing — the platform's product definitions are authored separately and the kit's config maps them).
- Per-tier subscription benefits ([PRD § Subscription Products](prd.md): CORE = 50 premium daily + no interstitials + 6h offline cap, etc.).

**Fail-loud rules.**
- `purchaseProduct` reject → typed error with reason. UI surfaces "Purchase failed: [reason]" toast. Common reasons: `INSUFFICIENT_FUNDS` (caller redirects to platform store via `openPlatformStore`), `USER_CANCELLED` (silent — no toast), `NETWORK_ERROR` (retry CTA).
- Subscription purchase reject → typed error. UI surfaces "Subscription failed" toast with retry.
- `getRunbucksBalance` reject → throw `KitIapError`. The shop UI shows skeleton state and retries.

**Transparent pricing rule.** UI must show both Runbucks amount *and* contents (e.g., "199 Runbucks → ~500 premium currency"). The wrapper doesn't enforce this — it's a UI contract — but it ships the data needed (`getCurrencyIcon` for the icon, product config for the contents).

**Dev/prod differences.**
- Per [`PURCHASES.md`](../.rundot-docs/rundot-developer-platform/api/PURCHASES.md): the SDK handles the platform billing flow. Dev sandbox grants Runbucks for testing.
- The `spendCurrency` call automatically opens the platform top-up flow if the player has insufficient Runbucks (per the SDK docs). The kit's wrapper exposes this behavior — creators don't write top-up logic themselves.

---

### LEADERBOARD — `src/services/leaderboard.ts`

**Wraps:** [`RundotGameAPI.leaderboard`](../.rundot-docs/rundot-developer-platform/api/LEADERBOARD.md) (BETA).

**What's wired.**
- **Simple mode** (per [PRD § Recommendations Applied](prd.md): "Simple mode (lifetime) by default"). No token, no score sealing. The 60-second per-player rate limit and anti-cheat trust-score system from the SDK apply automatically.
- Default leaderboard: lifetime `prestige_count`. Period: `alltime`.
- Score submit fires on every prestige action (debounced; one submit per prestige, not per increment).
- Query helpers: `getTopN(n: number)`, `getPodiumWithContext(top, ahead, behind)`, `getMyRank()`.
- Default `config.json` ships `{ "leaderboard": { "requiresToken": false } }` — Simple mode, default periods, no overrides.

**What's configurable.**
- Score key (creator changes from `prestige_count` to `lifetime_earnings` or theme-specific metric).
- Score ordering (`highest` default; `lowest` for time-trial-style themes).
- Anti-cheat thresholds via `config.json` — see [`LEADERBOARD.md`](../.rundot-docs/rundot-developer-platform/api/LEADERBOARD.md) full config.
- Seed entries via `config.json` so a brand-new game's leaderboard isn't empty at launch.
- Multiple modes / periods (e.g., a themed-event leaderboard slice) — opt-in for creators who need it.

**Fail-loud rules.**
- Submit reject → log + retry once. Persistent failure logs `leaderboard_submit_failed` analytics; doesn't block prestige progression.
- Query reject → UI surfaces "Couldn't load leaderboard. Retrying..." toast with auto-retry loop.

**Why Simple mode and not Token / Score Sealing.** The kit's leaderboard reports prestige count, which is hard to fake without also gaining the corresponding simulation state (prestige currency is server-authoritative — see `simulation` above). For competitive idle games with cash prizes or high stakes, creators upgrade to Token or Score Sealing per the [`LEADERBOARD.md`](../.rundot-docs/rundot-developer-platform/api/LEADERBOARD.md) escalation guide.

**Dev/prod differences.** Dev sandbox provides isolated leaderboards per game-build. Production uses live boards.

---

### ANALYTICS — `src/services/analytics.ts`

**Wraps:** [`RundotGameAPI.analytics`](../.rundot-docs/rundot-developer-platform/api/ANALYTICS.md).

**Kit-shipped events** (always-on; cannot be disabled — the kit needs these for its own observability):

- `game_opened`, `session_end`, `screen_viewed`
- `ftue_started`, `ftue_completed`
- `run_started`, `run_completed`
- `first_manager_hired`, `first_prestige`, `prestige_executed`
- `offline_cap_overflow`, `flyby_tapped`, `piggy_bank_filled`
- `store_opened`, `iap_purchase_started`, `iap_purchase_complete`, `iap_purchase_failed`, `first_purchase`
- `rewarded_ad_offered`, `rewarded_ad_watched`, `rewarded_ad_dismissed`
- `currency_earned`, `currency_spent`
- `subscription_status_checked`, `subscription_purchase_started`, `subscription_purchase_complete`
- `iap_funnel_piggy_bank_full` — the kit's primary first-purchase conversion trigger ([`docs/idle-design.md`](idle-design.md) rule 10)

Full schema in [PRD § Analytics Events](prd.md) and [PRD § Monetization Analytics](prd.md).

**Funnel tracking.** The kit's FTUE-to-first-prestige funnel uses `trackFunnelStep`:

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

> **Note:** the SDK names it `social.shareLinkAsync`, not `sharing.*`. The kit's wrapper preserves the kit-side naming (`sharing.ts`) for readability but internally calls the `social` namespace.

**What's wired.**
- Default trigger: **prestige milestone**. Every Nth prestige (default N=1; tunable) fires a share prompt. The trigger is opt-in per session — kit shows the share CTA in the `PrestigeCutscene` footer; player taps or dismisses.
- Share params payload: `{ kit: 'idle-jam', milestone: <prestige_count>, multiplier: <multiplier_value>, challengerId: <profileId> }`.
- Share metadata: `{ title: "I just hit prestige #N!", description: "Multiplier now ×<value>", imageUrl: <creator-provided> }`.
- Receiver side: on app launch, the kit reads `RundotGameAPI.context.shareParams`. If `milestone` is set, the `WelcomeBackModal` is replaced with a "Challenge accepted" variant ("Beat my prestige #N").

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

**Five hooks the kit wires.**

| Hook | What the kit does |
|---|---|
| `onPause` | Persist save state; schedule offline-cap notification (when the cap window starts). |
| `onResume` | Reload save state; refresh server time; check pending notifications; mount `WelcomeBackModal` if offline gains > 0. |
| `onSleep` | Same as `onPause` (long background). Stop network churn — flush analytics, persist save, close the simulation subscription. |
| `onAwake` | Refresh server time cache (rule 6); reconnect the simulation subscription. |
| `onQuit` | Final flush — save state + analytics. Treat as best-effort; `onSleep` is the load-bearing persistence hook. |

**Why `onSleep` is load-bearing, not `onQuit`.** Per SDK best-practice ([`LIFECYCLES.md`](../.rundot-docs/rundot-developer-platform/api/LIFECYCLES.md)): "Persist aggressively on `onSleep`: do not rely on `onQuit` always firing." Forced quits and OOM kills skip `onQuit`. The kit's storage cadence (30s + `onPause` + `onSleep`) is engineered to make `onQuit` unimportant.

**What's configurable.** Nothing meaningful — these hooks are infrastructure.

**Fail-loud rules.**
- Disposer leaks would prevent hot-reload from working in dev. The wrapper stores disposers on a module-level array; `disposeKitLifecycles()` is exported and called on HMR teardown.
- Hook callback exceptions are caught and logged. They don't propagate to the SDK or crash the host.

---

### ENVIRONMENT — `src/services/environment.ts`

**Wraps:** [`RundotGameAPI.system`](../.rundot-docs/rundot-developer-platform/api/ENVIRONMENT.md).

> **Important correction vs PRD.** The PRD writes `RundotAPI.environment.isDevelopment`. The actual SDK path is `RundotGameAPI.system.getEnvironment().isDevelopment`. The kit's wrapper exposes this as `isDev()` so callers don't depend on the SDK structure.

**What's wired.**
- `isDev(): boolean` — wraps `system.getEnvironment().isDevelopment`. Used to gate the debug console.
- `isMobile()`, `isWeb()` — pass-throughs.
- `getDevice(): DeviceInfo` — pass-through, cached on app launch (the SDK guidance: device info doesn't change during a session).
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
| `ENERGY_SYSTEM` | **Default off.** Per the *Egg, Inc.* subversion ([`docs/idle-design.md`](idle-design.md) rule 11 context): energy is the wrong gating model for idle. Personal action-gating contradicts the genre's offline-accrual promise. Creators who want energy should document why in their repo. |
| `ACCESS_GATE` | Touchpoint surface; not in the idle genre's canon. Creators with age-gates or region restrictions add as needed. |
| `EXPERIMENTS` | Adjacent to the kit's `isDev()` gate but distinct — A/B testing infrastructure. Creators add when they're running tests. |
| `AI` | Not part of the idle canon. Creators add for procedural content or generative features. |
| `GACHA_SYSTEM` | Conflicts with [`docs/idle-design.md`](idle-design.md) rule 12 (cosmetic, non-extractable collection). If a creator wants gacha, they're building a different genre. |
| `MULTIPLAYER` | Co-op contracts (the *Egg, Inc.* Contracts analog) deferred to v2 per PRD. Integration shape documented in [PRD § Game Modes](prd.md). |
| `UGC` | User-generated content not in the idle canon. Creators add for level-editor or custom-content features. |
| `VIDEO`, `HAPTICS`, `IN_APP_MESSAGING` | Creator-elective. Wire as needed; not load-bearing for the genre. |
| `ASSETS`, `SHARED_ASSETS`, `EMBEDDED_LIBRARIES` | Asset / library plumbing — handled by the kit's Vite build, not via SDK calls. |
| `PRELOADER`, `SAFE_AREA`, `NAVIGATION` | Platform / UI infrastructure — the kit's scaffold handles these via component patterns, not via service wrappers. |
| `PROFILE` | Read via `RundotGameAPI.getProfile()` directly in `ProfileScreen` — single call, no wrapper needed. The kit does not mirror player identity into game state ([PRD § Screen: ProfileScreen](prd.md)). |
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

## Mismatches between PRD and SDK

The PRD ([`docs/prd.md`](prd.md)) was authored upstream and uses slightly different API paths than the actual SDK. The kit's wrappers use the *actual* SDK paths and expose the kit's own API surface, so app/idle code reads the wrappers — not the SDK directly — and is insulated from these mismatches.

| PRD path | Actual SDK path | Kit wrapper |
|---|---|---|
| `RundotAPI.appStorage.*` | `RundotGameAPI.appStorage.*` | `src/services/storage.ts` |
| `RundotAPI.notifications.*` | `RundotGameAPI.notifications.*` | `src/services/notifications.ts` |
| `RundotAPI.ads.*` | `RundotGameAPI.ads.*` | `src/services/ads.ts` |
| `RundotAPI.iap.*` | `RundotGameAPI.iap.*` | `src/services/iap.ts` |
| `RundotAPI.simulation.*` | `RundotGameAPI.simulation.*` | `src/services/simulation.ts` |
| `RundotAPI.time.getServerTime()` | `RundotGameAPI.requestTimeAsync()` (flat on root — not under `.time`) | `src/services/time.ts` → `getServerNow()` |
| `iap.spendCurrency` → `{success, newBalance}` | `{ success, error? }` — no `newBalance` | `src/services/iap.ts` refetches balance |
| `purchaseSubscription(tier, 'MONTHLY')` | lowercase `'weekly' \| 'monthly' \| 'annual'` | `src/services/iap.ts` |
| `iap.getCurrencyIcon()` → URL string | `{ base64Data }` | `src/services/iap.ts` → returns base64 |
| `RundotAPI.numbers.*` | `RundotGameAPI.numbers.*` | `src/services/bignumbers.ts` |
| `RundotAPI.social.shareLinkAsync` | `RundotGameAPI.social.shareLinkAsync` | `src/services/sharing.ts` |
| `RundotAPI.lifecycle.onResume` | `RundotGameAPI.lifecycles.onResume` (plural) | `src/services/lifecycles.ts` |
| `RundotAPI.environment.isDevelopment` | `RundotGameAPI.system.getEnvironment().isDevelopment` | `src/services/environment.ts` → `isDev()` |
| `RundotAPI.analytics.recordCustomEvent` | `RundotGameAPI.analytics.recordCustomEvent` | `src/services/analytics.ts` |
| `RundotAPI.analytics.trackFunnelStep` | `RundotGameAPI.analytics.trackFunnelStep` | `src/services/analytics.ts` |
| `RundotAPI.leaderboard.*` | `RundotGameAPI.leaderboard.*` | `src/services/leaderboard.ts` |
| `RundotAPI.getProfile()` | `RundotGameAPI.getProfile()` | (direct call in `ProfileScreen`) |

If you spot another mismatch while implementing, fix it in the wrapper and add a row here. Treat the SDK as the source of truth on shape; treat the PRD as the source of truth on intent.

---

## Test strategy

Per surface:

1. **Unit test against a mocked SDK.** Test the wrapper's contract — fail-loud cases, default behavior, configurable knobs. The mock lives in `src/services/__mocks__/rundot-game-sdk.ts`.
2. **Integration test against the dev sandbox.** `npm run dev` boots the playground; the kit's `src/dev/IdleDebugConsole.tsx` provides smoke-test buttons for each surface (Phase 5).
3. **Manual smoke before merge.** The "clone-to-playable" walkthrough in [`docs/getting-started.md`](getting-started.md) exercises every surface end-to-end.

Per the kit's testing rule: **unit tests passing is necessary, never sufficient.** Every surface gets an end-to-end smoke against the real SDK in the dev sandbox before claiming done. See Matt's testing rules in his global dotfiles for the full mandate.
