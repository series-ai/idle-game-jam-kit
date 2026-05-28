# Idle Jam Kit — Product Requirements

> **Important framing**: The Idle Jam Kit is a **starter kit**, not a game. The
> deliverable is the kit itself across three layers: (1) agent-harness
> knowledge — playbooks, agent/skill extensions, and modules that teach
> `game-bot` idle-genre best practices; (2) Rundot SDK wiring defaults; (3)
> creator tools (debug overlay, simulators, idle UI template modules, asset
> templates, a deterministic idle-PRD checklist). Throughout this PRD, every
> section describes the **canonical defaults the kit ships** — what a creator
> sees the moment they run `npx gb game-create --kit idle-jam` and `npm run
> dev`. The kit's purpose is to make those defaults shippable as a themed idle
> game in one weekend.

## Product Strategy

### Playbooks Consulted

| Playbook | Category | Key Takeaway Applied |
|---|---|---|
| `rundot-platform-pricing` | iap-monetization | All IAP prices in Runbucks; subscription tiers piggyback on Rundot platform tiers (CORE/PLUS/PRIME/ULTIMATE) with prices fetched via `RundotAPI.iap.getSubscriptions()` at runtime |
| `idle-return-rewards` | retention | Default offline accumulation cap of 2–4 hours unboosted, 18–24h after a rewarded-ad watch; never show "what you missed" with guilt framing; cap accumulation to prevent exploit cycles |
| `piggy-banks` | iap-monetization | Premium-currency Piggy Bank break cost set to 199 Runbucks (impulse tier); accumulation tied to upgrade purchases (+2 premium currency per buy); 5–7 day fill cycle for active play |
| `time-skips` | iap-monetization | Generator/upgrade speedup via premium currency; free 5-minute-or-less skip threshold to build goodwill; rewarded ad as the F2P speedup path with 3–5/day cap |
| `rewarded-video-ads` | ad-monetization | Opt-in only; primary placements are 2× offline boost, flyby microevent multiplier, free crate skip; `RundotAPI.ads.isRewardedAdReadyAsync()` gates the button |
| `interstitial-ads` | ad-monetization | Default-OFF in kit. If creator opts in: never on UI taps (the AdCap 2026 antipattern), only at natural breaks (post-prestige cutscene), capped 3/session, suppressed 48h post-IAP |
| `currency-stores` | iap-monetization | 3 IAP slots (small Runbucks pack / Piggy Bank break / Multiplier Permit) — pared down from the typical 5–7-tier currency store because the kit ships at a jam scope |
| `login-rewards` | retention | Streak-FREE daily gift (rotating 7-day calendar, missed days do not reset) — opinionated deviation from the streak-penalty industry default per research |
| `guided-progression` | retention | FTUE step structure: contextual unlocks, character + speech bubble mode (game-like), start in gameplay, max 15 words per step |
| `push-notifications` | retention | Three default scheduled local notifications: offline cap full (~4h), event start (creator-defined), prestige unlocked (~2-4h after session 1 start) |
| `subscription-systems` | retention | Wire all four Rundot platform tiers; daily-reward scaling 50/100/200/500 premium currency per tier; CORE removes interstitials baseline |
| `themed-events` | liveops | Default-off in v1 kit but ship the template; parallel-sandbox architecture per Egg, Inc. Contracts pattern — events never block main progression |

### Recommendations Applied

> **Runbucks display rule**: All prices below are in Runbucks. The platform
> provides the currency icon via `useRunbucksIcon`. Render as `{amount}
> {Runbucks icon}` in UI. Never abbreviate.

- **Offline accumulation cap**: 4 hours unboosted, 24 hours with rewarded ad (per `idle-return-rewards` playbook: "48–72 hours of offline earnings is a common sweet spot" — we picked the lower bracket because the kit's audience is short-session jam players)
- **Piggy Bank break cost**: 199 {Runbucks icon} for the base bank (per `piggy-banks` playbook: "199–499 Runbucks for the base tier... should feel like an impulse purchase")
- **Piggy Bank fill cycle**: ~5 days of active play to 100% (per `piggy-banks`: "Target a 3-7 day fill cycle for active players")
- **Premium currency deposit per purchase**: +2 premium currency per generator buy (per `piggy-banks`: "Action-Based Accumulation... each action creates a micro-reward moment", calibrated to Egg, Inc.'s observed +2/purchase rate from research)
- **First-purchase converter trigger**: Piggy Bank first-fill moment, not cold store entry (per `piggy-banks`: "Players who break their first piggy bank have 2-4x higher lifetime value")
- **Cost-curve growth rate**: 1.15× per unit default with per-generator override (per research cross-comp pattern #2: "~1.07× to ~1.15× per unit depending on the generator type")
- **Bulk-buy escalation**: x1 / x10 / x100 / Max with bulk discount baked in (per `currency-stores`: anchoring through pack hierarchy)
- **Daily gift cadence**: rotating 7-day calendar with NO streak penalty (per research differentiation D: "Streak-penalty daily logins" is a flagged antipattern; per `login-rewards`: "Consider a 'forgiveness' mechanic that allows players to miss 1–2 days per month without losing streak progress" — we extend forgiveness to all missed days for genre-fit)
- **Rewarded ad cap**: 5 placements per day across all sites (per `rewarded-video-ads`: "Set daily or per-action limits on rewarded-ad skips (3–5 per day)")
- **First manager unlock timing**: minute 3 (per research cross-comp pattern #3: "First manager unlocks at ~minute 3 of session 1, after enough manual clicking to make automation feel like a *gift*")
- **First-prestige timing**: 2–4 hours real-time in session 1 (per research cross-comp + `idle-return-rewards`: "post-prestige... rebuild takes 90 seconds instead of 90 minutes" creates the compounding hook)
- **Wall-arrival without prestige**: 8 hours (per research cross-comp pattern #4 and decision-log unsourced #1)
- **Currency count locked to 3**: soft / premium / prestige (per research differentiation B: "Four+ currencies is the failure mode")
- **Local notification copy: NO loss framing**: "Your factories are full!" not "Your factories will overflow" (per `idle-return-rewards`: "Use positive framing... not loss-framed messaging")
- **Subscription tier daily rewards**: CORE 50 / PLUS 100 / PRIME 200 / ULTIMATE 500 premium currency per day (per `subscription-systems` + agent contract: "CORE baseline, PLUS 2x, PRIME 4x, ULTIMATE 10x")
- **Renderer**: html/neutral-base (per decision-log Visual branch: theme-agnostic; creators reskin per their theme — kit is honest about its kit-ness)
- **No forced-ad API surface**: only `showRewardedAdAsync` and `showInterstitialAd` exposed via kit's `monetization/ads-service` wrapper; no custom forced-ad UI surface (per research differentiation E: AdCap 2026 cautionary tale)
- **Big-number formatter**: kit's `data/number-format` wraps `RundotAPI.numbers.format.incremental` so K/M/B/T/Aa/Ab is canonical (per `BIGNUMBERS.md` SDK doc; per research cross-comp pattern #10)
- **Server-authoritative scope**: prestige currency + contract progress only; active-run state local-first (per research SDK wiring implications)
- **Sharing trigger**: prestige milestones only (per research: "Prestige milestones are the canonical share trigger")

### Research ↔ Playbook Reconciliation

| Feature | Comp Observation | Playbook Guidance | Decision | Rationale |
|---|---|---|---|---|
| Daily login streak | Idle Frontier and AdCap both penalize missed days (streak resets) | `login-rewards` recommends "1–2 days per month forgiveness" | **Follow research, extend forgiveness** | Idle genre's audience is long-tail passive players, not daily-active grinders. Research differentiation D explicitly flags streak-penalty as an antipattern for the genre |
| Forced ads at UI taps | AdCap 2026 inserted forced ads on navigation taps; trailing-30d ~2.3★ from lifetime 4.72★ | `interstitial-ads` playbook permits interstitials at natural breaks | **Follow comp's lesson, NOT playbook's permissions** | Research differentiation E is unambiguous: kit's ads module exposes no forced-ad API. Playbook permits interstitials at natural breaks, which the kit allows as an opt-in creator-toggleable; the playbook does not endorse forced ads on UI navigation |
| Currency tier count | Idle Frontier shipped 6 currencies (coins, pies, beans, gems, stars, outfits); AdCap shipped 3 | `currency-stores` doesn't constrain count; piggy-banks doesn't constrain | **Compromise — lock to 3 as default with lint warning, not hard enforcement** | Research differentiation B is explicit: 4+ is the failure mode. But a creator with a strong concept may have valid reasons (e.g., 4th currency = endgame-only). Lint warning is the right pressure |
| Event scaling | Idle Frontier events scale faster than card drops, forcing active play | `themed-events` doesn't address anti-idle event mechanics | **Follow research wisdom, extend playbook** | Research differentiation C: parallel-sandbox is the Egg, Inc. wisdom. Kit's themed-event module enforces parallel-sandbox architecture (event state never reads/writes main-run state) by module API shape, not by docs |
| First-prestige UX | Idle Frontier wraps in story-card with Mr. Coleman antagonist; AdCap uses pure typography ("Holy Smokes!"); Egg, Inc. lets math do the work | No playbook covers prestige cutscene framing specifically | **Follow research — make story-card a required module slot** | Research differentiation A: "Players who lose this moment never come back." Kit's prestige module declares the cutscene slot as required; ships a default Generic Mentor scene so the 60-min playable target is reachable |
| Interstitial gating | AdCap 2026 added interstitials without IAP-buyer suppression | `interstitial-ads` playbook recommends 48h IAP suppression + new-player protection | **Follow playbook fully** | When the kit's creator opts interstitials on, all 4 gating dimensions (new-player, escalating cadence, IAP-buyer 48h suppression + 50% reduction for any buyer, subscriber exemption) are enforced by the `monetization/interstitial-gating` module API |
| Ad cadence cap | Idle Frontier ~3–5 rewarded views per session observed in player journey | `rewarded-video-ads`: 3–5/day cap recommended | **Follow playbook (3–5 per day, not per session)** | Per-session is too generous given the kit's audience may have many short sessions per day; daily cap is the right ceiling |

### Recommendations Deferred

| Playbook | Recommendation | Reason Deferred |
|---|---|---|
| `guild-systems` | Persistent guilds with shared progression | Co-op deferred to v2 per concept brief; would require significant room-management infrastructure beyond v1 scope |
| `social-chat-systems` | In-game chat for social retention | Same reason — no chat surface in v1 kit; rooms support `sendRoomMessageAsync` if creator opts into co-op v2 |
| `battle-passes` | Tiered seasonal progression with paid track | Out of scope for jam timebox; battle pass cadence (daily/weekly XP tracking, season UI, paid tier conversion) is multi-week design work |
| `advanced-leaderboards` | Tiered/seasonal leaderboards with cohort matching | Kit ships Simple-mode lifetime + per-event slice only; tiered leaderboards require server config and competitive cohort design |
| `gacha-types` | Gacha collection mechanics | Genre mismatch; idle's collection axis is manager cards / cosmetic outfits, not gacha pulls. Kit ships `idle-manager-cards` instead |
| `energy-systems` | Stamina/action-limiting mechanics | Default-off per decision log — idle genre's "energy" is offline-accrual cap, not personal action gating. Egg, Inc.'s subversion analysis suggests energy belongs only in social/cooperative contexts |
| `friend-guild-gifts` | Send/receive gifts between players | Co-op v2 deferred |
| `race-events` / `race-systems` | Time-bounded competitive race | Falls into the "anti-idle event" antipattern unless carefully scoped; deferred to v2 with parallel-sandbox architecture |
| `daily-goal-chests` | Daily progress chest pacing | Replaced by the simpler `idle-daily-gift` module — daily-goal-chests is too complex for jam scope |
| `paid-store-refreshes` | Refresh stores with premium currency | Kit's store is a fixed 3-product list; refresh patterns don't apply |

## UI Renderer Recommendation

- Recommended renderer variant ID: `neutral-base`
- Canonical renderer name: Flexible Baseline
- Design family: Baseline
- Match signals: `baseline`, `flexible`, `neutral`, `generalist`, `systems`, `prototype`
- Why it fits: The kit is intentionally theme-agnostic. Creators install the
  kit, then reskin to their chosen theme (Western frontier, business
  tycoon, egg farm, dark fantasy clicker, garden idle, etc.). A neutral
  Baseline renderer is honest about the kit's role as a *starting point*
  and lets creators apply their renderer of choice without fighting an
  opinionated default skin. The `selectionSummary` for `neutral-base`
  reads "Best default when the brief is broad, mixed-genre, or still
  evolving and the pipeline needs a reliable semantic starting point" —
  which is precisely the kit's brief.
- Why the other renderer variants are weaker fits:
  - `arcade-casual` would lock the visual to bright family-friendly even
    though some idle themes (dark sci-fi, gritty industrial) need
    different chrome
  - `cozy-casual` and `evergrove` lock to warmth/nature which excludes
    sci-fi and industrial idle themes
  - `ornate-fantasy` ceremonial chrome conflicts with modern mobile idle
    presentation patterns (Idle Frontier, AdCap, Egg, Inc. all read as
    casual or sci-fi, not ceremonial fantasy)
  - `neon-scifi` and `industrial-scifi` lock to one sub-theme
  - `pixel-world` and `aged-folio` lock to specific art styles
- Override plan: none

## Asset Packs

> Note: No asset pack specified in `status.json.assetIds`. The kit ships with
> placeholder visuals (currency badges, generator card frames, manager
> portrait frames, prestige glyphs). Creators are expected to swap to a
> themed asset pack (e.g., `polyperfect-animals` for an egg farm, a custom
> pack for a sci-fi factory) during the weekend reskin pass. The kit's
> `asset-shared/asset-idle-shared` module (new — see Modules to Install)
> provides the layout templates that consume whatever asset pack is wired
> in.

## Core Loop

The kit ships this canonical loop. Creators reskin the visuals and tune the
numbers — the loop shape is what makes it an idle game.

### Happy path (session N, returning player)

1. **App opens** (< 2s cold start). `RundotAPI.lifecycle` `onResume` fires.
   The kit calls `calculateOfflineGains(lastSessionEnd, config)` and reads
   `pending_*` entity quantities from the simulation backend.
2. **Welcome-back modal renders** (< 5s after open) showing "You earned X
   while you were away — [4h 23m offline]" with an animated counter ticking
   up. Two CTAs: `Collect` and `Watch ad for 2× boost`. Tapping `Collect`
   credits the soft currency and dismisses the modal.
3. **Action Ribbon scans** (5–15s): the 3-slot rotating CTA bar at the top of
   the screen surfaces the highest-ROI next actions with embedded progress
   bars. Slot 1: cheapest affordable upgrade. Slot 2: next unlock in
   progress. Slot 3: next milestone reward. Tap a slot → executes its
   action.
4. **Wall of generators** (15–60s active): the player scrolls a vertical list
   of generator cards. Each card shows: icon, name, level, production rate,
   "Buy x1 / x10 / x100 / Max" bulk-buy control, and an embedded production
   progress bar.
5. **First manager hires at minute ~3** in session 1 only. Spotlight FTUE
   step appears: "Hire a Manager to keep things running. You can put your
   phone down now." (12 words). Tapping the manager card completes the
   step and grants automation for that generator.
6. **Rewarded ad placements**: tappable buttons on (a) the welcome-back
   modal (2× offline boost), (b) the flyby microevent overlay (10×
   multiplier), (c) the free-crate timer screen (skip the timer).
7. **Wall hit at hour 2–4**: prestige unlock criterion met. A persistent
   Prestige Available indicator appears on the HUD. Tapping it opens the
   PrestigeScreen.
8. **First-prestige cutscene**: a story-card with character art, body copy,
   and dismiss CTA plays as a full-screen overlay before the soft reset.
   Default story-card is generic "Mentor" copy creators override.
9. **Soft reset**: prestige currency credited, all generators/upgrades reset
   to level 0, soft currency reset to starting amount. Permanent multiplier
   from prestige currency applies. Game returns to wall-of-generators
   screen.
10. **Second run rebuild**: previous content reachable in ~1/5 the time.

### Re-engagement path (player returns after offline window)

- Scheduled local notification "Your factories are full!" fires when offline
  cap reached (default 4h). Tap → deep-links to the WelcomeBack screen.
- Drone/flyby microevent fires randomly every 1–5 minutes during active
  session windows. Tap before it leaves the screen → small reward; tap +
  watch ad → 10× reward.

### Error / rejection paths

- **Ad not ready**: `isRewardedAdReadyAsync()` returns false → kit's
  `monetization/rewarded-ad-flow` hides the rewarded-ad button entirely
  (does not show a disabled state).
- **Insufficient soft currency on upgrade attempt**: bulk-buy max button
  shows the actual affordable quantity (1 instead of 10) via
  `calculateMaxAffordableDecimal`; if zero affordable, the button is
  disabled with no popup-on-tap.
- **Save corruption / first launch with no save**: `lastSessionEnd` is
  null → kit treats as first launch, skips welcome-back modal, runs FTUE.
- **Network error on prestige currency mutation**: kit shows toast "Saving
  prestige... retrying" and queues the mutation via `data/storage-service`
  optimistic write + `SERVER_AUTHORITATIVE` reconciliation.

### Game end

Idle games don't end. The kit ships no "you win" terminal state. The
prestige loop is the substitute. Creators authoring a "story idle" with
narrative completion override the prestige module's `maxPrestigeLevel`
config.

## Navigation Architecture

The kit ships a **tab bar** pattern for the main game loop, with full-
screen overlays for the welcome-back and prestige cutscene moments.

```
Tab Bar (bottom in portrait, side rail in landscape)
├── [Play] → GeneratorWall (root)
│   ├── → UpgradeDetailSheet (modal)
│   ├── → ManagerCardSheet (modal)
│   ├── → FlybyMicroeventOverlay (overlay, ephemeral)
│   └── → PrestigeAvailableHud (persistent component on GeneratorWall)
├── [Shop] → ShopScreen (root)
│   ├── → IapPurchaseConfirmSheet (modal)
│   └── → PiggyBankBreakSheet (modal)
├── [Prestige] → PrestigeScreen (root, shows current multiplier + reset CTA)
│   └── → PrestigeCutscene (full-screen overlay on first-prestige)
└── [Profile] → ProfileScreen (root — leaderboard + daily gift + settings)
    ├── → DailyGiftSheet (modal)
    ├── → LeaderboardSheet (modal)
    └── → SettingsSheet (modal — routes to platform settings for identity)

Full-Screen Overlays (no tab bar visible)
├── WelcomeBackModal (on app resume, when offline gains > 0)
├── PrestigeCutscene (on prestige action, before soft reset)
├── FtueOverlay (during first-session, character + speech bubble mode)
└── DebugConsoleOverlay (dev-only, gated by RundotAPI.environment)

Deep Links
├── notification:offline_cap_full → GeneratorWall (with WelcomeBackModal shown)
├── notification:event_start → GeneratorWall (if event surface enabled by creator)
├── notification:prestige_unlocked → PrestigeScreen
└── notification:daily_gift_ready → ProfileScreen → DailyGiftSheet
```

**Orientation behavior**: tab bar at bottom in portrait, side rail in
landscape per scaffold default. The kit's GeneratorWall in landscape
shows a 2-column grid (instead of single-column scroll) to use the wider
viewport; this is opt-in via the kit's `idle-action-ribbon` module
config flag `responsiveColumns: true` (default).

## Screen Inventory

| Screen Name | Type | Entry Point | Purpose |
|---|---|---|---|
| GeneratorWall | Root/Tab | App launch (post-FTUE), [Play] tab tap | Vertical list of generator cards with bulk-buy controls. The main idle surface |
| UpgradeDetailSheet | Modal | Tap generator card detail icon | Shows next 3 upgrade tiers, cost, ROI, current level, and manager-hire CTA |
| ManagerCardSheet | Modal | Tap manager slot on generator card | Manager portrait, star rating, outfit (cosmetic), automation toggle |
| FlybyMicroeventOverlay | Overlay | Random 1–5 min intervals during active session | Brief floating reward target. Tap for 1× or tap+watch-ad for 10× |
| WelcomeBackModal | Full-screen overlay | App resume with offline gains > 0 | Counter animation showing accumulated soft currency, two CTAs (Collect, Watch ad for 2× boost) |
| ShopScreen | Root/Tab | [Shop] tab tap | 3-product list: small Runbucks pack, Piggy Bank break, Multiplier Permit |
| IapPurchaseConfirmSheet | Modal | Tap any Shop product | Confirms Runbucks cost, calls `RundotAPI.iap.spendCurrency` |
| PiggyBankBreakSheet | Modal | Tap Piggy Bank widget on ShopScreen | Shows accumulated premium currency, equivalent store value, 199 {Runbucks icon} break CTA |
| PrestigeScreen | Root/Tab | [Prestige] tab tap | Current multiplier, prestige currency balance, projected post-prestige multiplier, reset CTA |
| PrestigeCutscene | Full-screen overlay | First-time tap of Prestige CTA | Story-card character art + dismiss CTA. Default Generic Mentor copy |
| ProfileScreen | Root/Tab | [Profile] tab tap | Leaderboard row, daily gift status, debug-console access (dev), platform settings link |
| DailyGiftSheet | Modal | Tap Daily Gift row on ProfileScreen | 7-day rotating calendar, today's reward CTA, no streak counter |
| LeaderboardSheet | Modal | Tap Leaderboard row on ProfileScreen | Lifetime prestige leaderboard (Simple mode, top 100 + your rank) |
| SettingsSheet | Modal | Tap Settings row on ProfileScreen | Audio toggle, notification toggle, link to platform profile (no game-side identity surface) |
| FtueOverlay | Full-screen overlay | First session, contextual unlocks | Character + speech bubble spotlight steps |
| DebugConsoleOverlay | Full-screen overlay | Debug-mode trigger (dev only) | Creator tools: cost-curve simulator, offline fast-forward, prestige preview, save inspector, big-number plot |

## Shared UI Widgets

| Widget | Owner Screen | Also rendered on | Component file | Purpose |
|---|---|---|---|---|
| ActionRibbon | GeneratorWall | (none — persistent on root only) | `src/components/widgets/ActionRibbon.tsx` | 3-slot rotating CTA bar with embedded progress bars (Idle Frontier pattern) |
| CurrencyHud | GeneratorWall | ShopScreen, PrestigeScreen, ProfileScreen | `src/components/widgets/CurrencyHud.tsx` | Three-currency display (soft / premium / prestige) using `data/number-format` formatting |
| GeneratorCard | GeneratorWall | (none) | `src/components/widgets/GeneratorCard.tsx` | Compound card: icon, name, level, production bar, bulk-buy controls, manager slot |
| BulkBuyControl | GeneratorCard | (none) | `src/components/widgets/BulkBuyControl.tsx` | x1 / x10 / x100 / Max selector with dynamic cost preview |
| ProductionBar | GeneratorCard | UpgradeDetailSheet | `src/components/widgets/ProductionBar.tsx` | Animated progress bar with cycle-completion pulse |
| FlybyTarget | FlybyMicroeventOverlay | (none) | `src/components/widgets/FlybyTarget.tsx` | Drifting reward icon with tap-to-claim + watch-ad multiplier |
| PiggyBankWidget | ShopScreen | GeneratorWall (HUD compact form) | `src/components/widgets/PiggyBankWidget.tsx` | Fill bar + tap-to-open accumulator |
| PrestigeMultiplierBadge | PrestigeScreen | GeneratorWall (HUD compact form) | `src/components/widgets/PrestigeMultiplierBadge.tsx` | Current multiplier display with prestige-currency icon |

## Screen Specifications

### Screen: GeneratorWall

**Layout**: Vertical scroll layout. Top: persistent CurrencyHud + ActionRibbon. Center: scrollable list of GeneratorCard widgets. Bottom: PrestigeMultiplierBadge compact form (left) and PiggyBankWidget compact form (right) when applicable. Tab bar at bottom (portrait) / side rail (landscape).

**UI Elements**:
- CurrencyHud (shared) — three-currency display in screen header
- ActionRibbon (shared) — 3-slot rotating CTA bar with embedded progress bars
- GeneratorCard (shared, repeated) — one per generator definition in kit config
- PrestigeMultiplierBadge (shared, conditional) — visible after first prestige
- PiggyBankWidget (shared, compact form) — visible after first generator purchase

**Interactions**:
- Tap an ActionRibbon slot → executes its proposed action (buy, upgrade, claim)
- Tap a GeneratorCard's bulk-buy control → opens BulkBuyControl
- Tap a GeneratorCard's manager slot → opens ManagerCardSheet
- Tap a GeneratorCard's detail icon → opens UpgradeDetailSheet
- Long-press a GeneratorCard → opens UpgradeDetailSheet (mobile parity)
- Tap PrestigeMultiplierBadge → routes to PrestigeScreen
- Tap PiggyBankWidget compact form → routes to ShopScreen → PiggyBankBreakSheet

**States**:
- Loading: skeleton GeneratorCards (3 visible) while `simulation.getStateAsync()` returns
- Error: full-screen toast "Couldn't load generators. Retrying..." with retry button; loop retries every 5s via `RundotAPI.simulation.subscribeAsync` reconnect
- Populated: list of GeneratorCards with current state
- (No Empty state — kit's seed config always provisions at least one generator at level 0 for FTUE step 1)

**Navigation**:
- Tab bar [Shop] → ShopScreen
- Tab bar [Prestige] → PrestigeScreen
- Tab bar [Profile] → ProfileScreen
- Deep link `notification:offline_cap_full` → GeneratorWall + WelcomeBackModal

**Orientation adaptation**:
- Portrait: single-column GeneratorCard list
- Landscape: two-column grid (per `idle-action-ribbon` module config flag `responsiveColumns: true`); ActionRibbon spans both columns

### Screen: UpgradeDetailSheet

**Layout**: Modal sheet (bottom-anchored portrait, side panel landscape). Header: generator name + level. Body: next 3 upgrade tiers as cards with cost / ROI / unlock-effect copy. Footer: bulk-buy CTA + manager-hire CTA (if manager not yet hired).

**UI Elements**:
- Generator name and current level (header)
- BulkBuyControl (shared)
- Three upgrade-tier cards (next 3 from formula)
- Manager-hire CTA (if applicable)
- Close button (top right)

**Interactions**:
- Tap a tier card → selects target tier; bulk-buy CTA updates
- Tap bulk-buy CTA → calls `useResourceGen.getState().purchase(generatorId, quantity)` via kit's wrapper
- Tap manager-hire CTA → opens ManagerCardSheet
- Tap close → dismisses sheet

**States**:
- Loading: skeleton tier cards
- Error: toast "Upgrade failed: insufficient funds" (typed error from kit's purchase wrapper)
- Populated: tier cards rendered with formula-computed cost
- Affordable: bulk-buy CTA highlighted
- Unaffordable: bulk-buy CTA disabled with cost shown

**Navigation**:
- Close → GeneratorWall

**Orientation adaptation**:
- Portrait: bottom sheet
- Landscape: right-side panel

### Screen: ManagerCardSheet

**Layout**: Modal sheet. Header: manager portrait + name + star rating. Body: outfit selector (cosmetic, default unlocked outfit only), automation status row. Footer: hire CTA (if not hired) or unequip CTA (if hired).

**UI Elements**:
- Manager portrait (asset-shared placeholder; creator-overridable)
- Star rating row (5-star, default 1-star)
- Outfit selector (single default outfit row)
- Automation status row ("Manages: Generator Name")
- Hire CTA / Unequip CTA

**Interactions**:
- Tap hire CTA → spends soft currency, sets manager `automation: true` on generator
- Tap unequip → manager retires, generator returns to manual
- Tap outfit row → preview (no purchase in v1)

**States**:
- Loading: skeleton portrait
- Empty: no managers unlocked yet (FTUE state before minute 3)
- Populated: manager portrait + automation row visible
- Affordable: hire CTA enabled
- Unaffordable: hire CTA disabled

**Navigation**:
- Close → GeneratorWall

**Orientation adaptation**:
- Portrait: bottom sheet
- Landscape: right-side panel

### Screen: FlybyMicroeventOverlay

**Layout**: Full-screen transparent overlay. FlybyTarget widget drifts across the screen on a random trajectory (entry from left or right, exit opposite side, 4–8 seconds total).

**UI Elements**:
- FlybyTarget (shared) — animated icon (default drone or coin sprite)
- "Watch ad for 10×" CTA (appears below FlybyTarget if `isRewardedAdReadyAsync` returns true)

**Interactions**:
- Tap FlybyTarget → instant 1× reward, overlay dismisses
- Tap "Watch ad for 10×" → triggers `RundotAPI.ads.showRewardedAdAsync`, on success 10× reward, overlay dismisses

**States**:
- Loading: not applicable (overlay is transient)
- Error: ad failed → silently grant 1× (per kit fail-loud rule, log error but don't block the reward)
- Active: FlybyTarget drifting
- Dismissed: overlay removed

**Navigation**: None — overlay only

**Orientation adaptation**:
- Portrait: vertical drift trajectory
- Landscape: horizontal drift trajectory

### Screen: WelcomeBackModal

**Layout**: Full-screen overlay. Header: "Welcome back!" copy + away-duration (e.g., "4h 23m"). Body: animated counter ticking up to the accumulated soft currency amount. Footer: two CTAs side-by-side: `Collect` (primary) and `Watch ad for 2× boost` (secondary, conditional on ad ready).

**UI Elements**:
- "Welcome back!" headline
- Away-duration sub-headline ("4h 23m")
- Animated counter (uses `juice/count-to` module)
- Generator-breakdown list (compact, scrollable if many generators)
- Collect CTA (primary)
- Watch-ad CTA (secondary, conditional)

**Interactions**:
- Tap Collect → soft currency credited; modal dismisses; CurrencyHud animates increment
- Tap Watch-ad CTA → triggers rewarded ad; on success multiply accumulated by 2× and credit; modal dismisses

**States**:
- Loading: counter starts at 0, ticks to target over ~1.5s
- Error: ad failed → toast "Couldn't load ad — claimed at 1×" + dismiss
- Populated: amount visible
- Capped: if offline > 4h unboosted (or 24h boosted), show "Capped at maximum offline window" sub-copy

**Navigation**:
- Dismiss → GeneratorWall

**Orientation adaptation**:
- Portrait: full-screen modal
- Landscape: full-screen modal (no layout shift — content is already centered)

### Screen: ShopScreen

**Layout**: Vertical scroll layout. Top: CurrencyHud (showing player's Runbucks balance via `RundotAPI.iap.getHardCurrencyBalance()`). Center: 3 product cards. Bottom: tab bar.

**UI Elements**:
- CurrencyHud (shared)
- Product card: Small Coin Pack
- Product card: Piggy Bank — break for 199 {Runbucks icon}
- Product card: Multiplier Permit (24h)
- "Get more Runbucks" CTA (opens platform top-up via `RundotAPI.iap.openStore`)

**Interactions**:
- Tap any product card → opens IapPurchaseConfirmSheet
- Tap PiggyBankWidget (compact form embedded in product card) → opens PiggyBankBreakSheet
- Tap "Get more Runbucks" → `RundotAPI.iap.openStore()`

**States**:
- Loading: skeleton product cards while shop config loads
- Empty: not applicable (kit's shop config always provisions 3 products)
- Populated: product cards rendered
- Error: "Couldn't load shop. Retrying..." toast

**Navigation**:
- Tab bar [Play] → GeneratorWall
- Tab bar [Prestige] → PrestigeScreen
- Tab bar [Profile] → ProfileScreen

**Orientation adaptation**:
- Portrait: single-column product list
- Landscape: 3-column product grid

### Screen: IapPurchaseConfirmSheet

**Layout**: Modal sheet. Header: product name + price ("199 {Runbucks icon}"). Body: product contents list. Footer: Confirm CTA + Cancel.

**UI Elements**:
- Product name + price
- Contents list (e.g., "100,000 coins + 50 premium currency")
- Confirm CTA
- Cancel CTA

**Interactions**:
- Tap Confirm → calls `RundotAPI.iap.spendCurrency(productId, amount)`; on success grant contents and dismiss; on insufficient Runbucks open platform top-up
- Tap Cancel → dismiss

**States**:
- Loading: confirm CTA spinner while purchase in flight
- Error: typed error from purchase service → toast "Purchase failed: [reason]"
- Success: dismiss + toast "Purchased: [Product Name]"

**Navigation**:
- Dismiss → ShopScreen

**Orientation adaptation**:
- Portrait: bottom sheet
- Landscape: centered modal

### Screen: PiggyBankBreakSheet

**Layout**: Modal sheet. Header: PiggyBankWidget large form (animated fill). Body: accumulated amount + equivalent store value. Footer: break CTA ("Break for 199 {Runbucks icon}") + Close.

**UI Elements**:
- PiggyBankWidget (shared, large form)
- "You have accumulated: X premium currency" label
- "Equivalent store value: Y {Runbucks icon}" label
- Break CTA
- Close button

**Interactions**:
- Tap Break CTA → calls `RundotAPI.iap.spendCurrency('piggy_bank_break', 199)`; on success credit accumulated premium currency to player, reset Piggy Bank to 0, dismiss
- Tap Close → dismiss

**States**:
- Loading: piggy bank fill animation while state loads
- Empty: piggy bank empty → break CTA shows "Earn more by upgrading generators!" guidance, max ~40 chars; CTA navigation target is GeneratorWall
- Populated: fill bar visible, break CTA enabled
- Threshold not met: if accumulated < 40% capacity, break CTA disabled with "Fill to 40% to break" sub-copy
- Error: purchase failed → toast

**Navigation**:
- Dismiss → ShopScreen

**Orientation adaptation**:
- Portrait: bottom sheet
- Landscape: centered modal

### Screen: PrestigeScreen

**Layout**: Vertical layout. Top: CurrencyHud + PrestigeMultiplierBadge (large). Center: prestige preview card showing current run earnings and projected prestige currency. Bottom: Prestige CTA (large, primary).

**UI Elements**:
- CurrencyHud (shared)
- PrestigeMultiplierBadge (shared, large form)
- Prestige preview card with "Earned this run", "Prestige currency at reset", "New multiplier"
- Prestige CTA ("Prestige — start fresh")

**Interactions**:
- Tap Prestige CTA → if first-prestige, opens PrestigeCutscene → soft reset; if subsequent-prestige, confirms via Skin dialog → soft reset
- Long-press Prestige CTA → no action (avoid accidental tap-and-hold reset)

**States**:
- Below threshold: prestige currency formula returns < `minimumCurrency` (default 1) → CTA disabled with "Earn more to unlock prestige" sub-copy
- At/above threshold: CTA enabled, preview card populated
- Cutscene: PrestigeCutscene overlay visible
- Post-reset: returns to GeneratorWall

**Navigation**:
- Tab bar [Play] → GeneratorWall
- Tab bar [Shop] → ShopScreen
- Tab bar [Profile] → ProfileScreen

**Orientation adaptation**:
- Portrait: vertical stack
- Landscape: preview card and CTA side-by-side

### Screen: PrestigeCutscene

**Layout**: Full-screen overlay. Header: character portrait. Center: story-card body copy. Footer: dismiss CTA ("Continue").

**UI Elements**:
- Character portrait (default Generic Mentor; creator-overridable)
- Story-card title
- Body copy (3–5 sentences; creator-overridable)
- Dismiss CTA

**Interactions**:
- Tap dismiss → soft reset executes, overlay dismisses, route to GeneratorWall

**States**:
- First-prestige (always plays full cutscene)
- Subsequent prestige (replaced by Skin confirmation dialog — cutscene only plays once)

**Navigation**:
- Dismiss → GeneratorWall (post-reset)

**Orientation adaptation**:
- Portrait: portrait orientation
- Landscape: landscape orientation (creator authors both)

### Screen: ProfileScreen

**Layout**: Vertical list. Header: read player profile from `RundotAPI.getProfile()` (avatar + username — no game-side mirror). Body: Leaderboard row, Daily Gift row, Settings row, Debug Console row (dev-only).

**UI Elements**:
- Profile header (avatar + username from `RundotAPI.getProfile()`)
- Leaderboard row (shows rank + CTA "View leaderboard")
- Daily Gift row (shows next reward + CTA "Claim today's gift")
- Settings row (CTA "Settings")
- Debug Console row (dev-only, gated by `RundotAPI.environment.isDevelopment`)

**Interactions**:
- Tap Leaderboard row → opens LeaderboardSheet
- Tap Daily Gift row → opens DailyGiftSheet
- Tap Settings row → opens SettingsSheet
- Tap Debug Console row (dev only) → opens DebugConsoleOverlay

**States**:
- Loading: skeleton rows
- Daily Gift available: row highlighted with "Available" badge
- Daily Gift claimed: row dimmed with "Tomorrow: [reward preview]"
- Empty: not applicable (kit always shows all rows)

**Navigation**:
- Tab bar [Play] → GeneratorWall
- Tab bar [Shop] → ShopScreen
- Tab bar [Prestige] → PrestigeScreen

**Orientation adaptation**:
- Portrait: vertical list
- Landscape: vertical list with avatar centered

### Screen: DailyGiftSheet

**Layout**: Modal sheet. Header: "Daily Gift" + today's date. Body: 7-day rotating calendar grid. Footer: Claim today CTA.

**UI Elements**:
- 7-day calendar grid (claimed days marked; today highlighted; future days previewed)
- Claim today CTA
- "Come back tomorrow for more!" sub-copy

**Interactions**:
- Tap Claim CTA → grants today's reward, marks today as claimed, dismisses
- (No streak counter — missed days do not reset progress; rotating calendar cycles forward regardless)

**States**:
- Available: today's reward unclaimed; CTA enabled
- Claimed today: CTA disabled with "Come back tomorrow" copy
- Empty: not applicable (kit always provisions all 7 days)
- Error: claim failed → toast

**Navigation**:
- Dismiss → ProfileScreen

**Orientation adaptation**:
- Portrait: bottom sheet
- Landscape: centered modal

### Screen: LeaderboardSheet

**Layout**: Modal sheet. Header: "Lifetime Prestige Leaderboard". Body: scrollable list of top 100 + your rank. Footer: Close button.

**UI Elements**:
- Leaderboard rows (rank + username from platform + score)
- Your rank highlighted
- Close button

**Interactions**:
- Tap close → dismiss
- Tap a row → no action in v1 (could open opponent profile in v2)

**States**:
- Loading: skeleton rows
- Empty: "No scores yet — be the first!" guidance (max ~40 chars), CTA "Play" → GeneratorWall
- Populated: top 100 + your rank visible
- Error: "Couldn't load leaderboard. Retrying..." toast

**Navigation**:
- Dismiss → ProfileScreen

**Orientation adaptation**:
- Portrait: bottom sheet
- Landscape: centered modal

### Screen: SettingsSheet

**Layout**: Modal sheet. Header: "Settings". Body: audio toggle, notification toggle, "Manage Account" row (links to platform settings — no game-side account editing).

**UI Elements**:
- Audio toggle row
- Notification toggle row (calls `RundotAPI.notifications.setLocalNotificationsEnabled`)
- "Manage Account" row (links to platform settings via `RundotAPI.navigation` or `RundotAPI.app`)
- Close button

**Interactions**:
- Toggle audio → persists to appStorage
- Toggle notifications → calls SDK
- Tap Manage Account → opens platform shell

**States**:
- Loading: not applicable (settings are local)
- Populated: toggles reflect current state

**Navigation**:
- Dismiss → ProfileScreen

**Orientation adaptation**:
- Portrait: bottom sheet
- Landscape: centered modal

### Screen: FtueOverlay

**Layout**: Full-screen overlay. Character avatar (bottom-left in portrait, side-anchored in landscape). Speech bubble pointing to the spotlight target. Spotlight cuts a hole through the dim mask around the target UI element.

**UI Elements**:
- Character avatar (default Generic Mentor)
- Speech bubble with prompt copy (max 15 words)
- Spotlight mask (uses `onboarding/ftue-engine` overlay)
- Skip button (for skippable steps only)

**Interactions**:
- Tap the spotlit target → completes the step (auto-detected by condition runner)
- Tap skip (where present) → advances FTUE
- Tap dim mask → no action (don't dismiss accidentally)

**States**:
- Active: a step is being shown
- Hidden: no active step (between steps)
- Force-quit recovery: ftue-engine resumes from persisted step

**Navigation**: Overlay — no nav of its own

**Orientation adaptation**:
- Portrait: character bottom-left
- Landscape: character side-anchored

### Screen: DebugConsoleOverlay

**Layout**: Full-screen overlay with tab bar inside. Tabs: Cost Curve / Offline Sim / Prestige Preview / Save Inspector / Big Number Plot.

**UI Elements**:
- Tab bar (5 tabs)
- Tab body (per-tab tool view)
- Close button

**Interactions**:
- Tap a tab → switches tab body
- Per-tab interactions documented in Creator Tools section below

**States**:
- Dev-only: gated by `RundotAPI.environment.isDevelopment`; in production builds the row in ProfileScreen is hidden entirely

**Navigation**:
- Close → ProfileScreen

**Orientation adaptation**:
- Portrait: vertical tabs
- Landscape: horizontal tabs

## Game Modes

The kit ships **one default mode** (Solo Idle). Themed Events and Co-op
Contracts are scaffolded but default-off; creators opt them on per
project.

### Mode: Solo Idle (default-on)

- **Name**: Solo Idle
- **Entry point**: app launch; default tab is [Play] → GeneratorWall
- **How it differs from primary flow**: this IS the primary flow
- **Unique mechanics**: offline accrual, manual + automated generators,
  bulk-buy, prestige loop with permanent multiplier, flyby microevents,
  Piggy Bank accumulator, daily gift
- **Shared vs distinct UI**: shared CurrencyHud, ActionRibbon, GeneratorCard;
  no distinct UI

### Mode: Themed Event (default-off, scaffolded)

- **Name**: Themed Event (creator names the event)
- **Entry point**: a new tab `[Event]` appears in the tab bar when the
  `idle-themed-event` module's event window is active
- **How it differs**: runs a **parallel sandbox** farm — separate generator
  list, separate currencies, separate prestige (or no prestige). The main
  Solo Idle run is unaffected
- **Unique mechanics**: time-bounded (creator sets start/end window via
  module config); event-specific reward currency that converts at event end
  to a small soft-currency bonus; per-event leaderboard slice
- **Shared vs distinct UI**: distinct GeneratorWall (event variant);
  separate CurrencyHud showing event currency

### Mode: Co-op Contracts (deferred to v2, integration shape documented)

- **Status**: NOT shipped in v1. Documented here so the kit's v2 surface
  is predictable
- **Integration shape**: a new tab `[Contracts]` opens a list of active
  contracts. Each contract is a `RundotAPI.rooms` room with up to N
  player slots and shared progression toward a team goal. Player's main
  Solo Idle progression is unaffected (parallel-sandbox per Egg, Inc.)
- **Unique mechanics**: shared production goal, individual contribution
  tracking, time-bounded contract window, contract-only rewards
- **Why deferred**: v2 — concept brief explicit; significant room-
  management infrastructure required beyond v1 scope

## Mechanics Detail

### Generator production loop

Each generator has fields: `id`, `name`, `level` (int, starts 0),
`baseProductionRate` (units/sec at level 1), `baseDuration` (seconds per
production cycle at level 1), `costMultiplier` (default 1.15), `baseCost`
(soft currency).

- Production rate per level = `baseProductionRate × level × (1 + manager_bonus_if_hired)`
- Cycle duration = `baseDuration` (does not scale with level; production
  per cycle is what scales)
- Cycle completion grants `productionRate × baseDuration` units of soft
  currency

**Edge case**: at level 0, generator does not produce. Visual is
"locked" state with the buy CTA prominently visible.

**Edge case**: when a manager is hired, generator auto-collects on cycle
completion (no tap needed). When no manager, cycle completion shows a
floating "TAP TO COLLECT" indicator above the card. Tapping collects;
ignoring leaves the production queued (capped at 1 stored cycle, the
"don't lose progress" idle convention).

### Bulk-buy

`x1` buys 1 upgrade level. `x10` buys 10 upgrade levels at the next 10
geometric-series costs. `x100` buys 100. `Max` buys
`calculateMaxAffordableDecimal(playerCash, baseCost, costMultiplier, currentLevel)`.

Bulk discount: applied as a **flat 5% reduction** on the total cost when
buying x10 or x100, 10% reduction on Max. (Per `currency-stores`
playbook anchoring guidance; this is the canonical pattern.)

**Edge case**: if the player cannot afford `x10`, `x10` button shows
"x[max-affordable]" (e.g., "x3") rather than being disabled. Same for
`x100` → falls back to actual quantity.

### Cost curve

Cost for level `L` = `floor(baseCost × costMultiplier^L)`.

Total cost for buying `Q` levels starting at level `L` = sum of geometric
series, computed via `numbers.calculateGeometricSeriesCost(baseCost,
costMultiplier, L, Q)`.

### Offline accrual

When app resumes after `lastSessionEnd` was recorded:

1. Compute elapsed seconds = `serverNow - lastSessionEnd` (server time
   via `data/server-time` to prevent client-clock cheating)
2. Cap elapsed at `offlineCap` (default 4 hours unboosted, 24h boosted)
3. For each automated generator, compute accrued cycles in elapsed time
4. Show WelcomeBackModal with breakdown
5. On Collect, credit soft currency
6. On Watch-ad-for-2x, multiply credited amount × 2 and credit

**Edge case**: if `lastSessionEnd` is null (first launch or save
corruption), skip offline computation and show GeneratorWall directly.

**Edge case**: if elapsed < 60 seconds (e.g., a brief background blip),
skip the modal — too short to feel like a return.

### Prestige loop

When player meets `minimumCurrency` threshold (default: prestige formula
output ≥ 1), Prestige Available indicator appears on HUD. Player taps
PrestigeMultiplierBadge → PrestigeScreen.

On Prestige action:

1. Compute prestige currency earned this run = `Math.floor(Math.sqrt(soft_currency_lifetime / 1000))` (AdCap-canon default; creator-tunable)
2. Add earned currency to prestige currency balance
3. Compute new multiplier = `1 + (total_prestige_currency × 0.1)` (creator-tunable)
4. Soft reset: zero out generator levels, zero out soft currency to
   starting amount, zero out manager hires
5. Preserve: prestige currency balance, daily gift state, leaderboard
   score, achievements (per `permanentKeys` config)
6. First time only: play PrestigeCutscene
7. Subsequent: skip cutscene, show Skin confirmation dialog

**Deltas from inspirations**:
- AdCap uses "angels" — kit calls it "prestige currency" generically;
  creators name it (Heirlooms / Soul Eggs / Ascensions / Echoes)
- Egg, Inc. has a separate Soul Egg + Prophecy Egg system — kit ships
  single prestige currency only; second tier is endgame v2
- Idle Frontier has narrative-card cutscene; kit ships generic Mentor as
  the required default

### Piggy Bank accumulator

Each soft-currency generator purchase deposits +2 premium currency into
the Piggy Bank (per Egg, Inc. canonical pattern; tunable via module
config).

Piggy Bank capacity = 500 premium currency (default; tunable). Display
shows fill % and equivalent store value.

Break cost = 199 {Runbucks icon} flat. Threshold to enable break = 40% fill (200 premium currency).

**Edge case**: at 100% fill, deposits continue beyond capacity — kit
shows an "Overflow! Break to claim full reward" warning. (This is the
overflow-pressure pattern from `piggy-banks` playbook A/B testing
section.)

**Edge case**: after break, Piggy Bank resets to 0 immediately;
accumulation begins fresh.

### Flyby microevent

A random timer fires every 1–5 minutes during an active session window.
When the timer fires, FlybyMicroeventOverlay mounts and animates a
FlybyTarget drifting across the screen for 4–8 seconds. If untouched, the
overlay dismisses with no reward.

Reward = random small amount of soft currency (default: 1× = 5 seconds of
the player's best generator's production; 10× = 50 seconds).

**Edge case**: if a sheet/modal is open when the timer fires, suppress the
flyby until next timer cycle (prevents UI conflict).

### Daily gift (streak-free)

7-day rotating calendar. Each day's reward is fixed by kit config
(creator-tunable). Today's day = `(daysSinceEpoch % 7)`. Player can claim
once per UTC day. Missed days do NOT reset progress — the calendar
rotates forward regardless.

**Edge case**: server clock drift > 4 hours from client — kit uses
`data/server-time` to determine "today" canonically.

## FTUE Specification

> Module: `onboarding/ftue-engine` — the ONLY FTUE module per game-bot policy.

**Tutorial mode**: **character** mode (game-like). Default character:
"Mentor" portrait + speech bubble. Creators override the character per
theme (e.g., Mr. Coleman antagonist for Western frontier, Egg Doctor for
egg farm).

### Subsection A: Core-loop FTUE

| Step | Phase | Type | Spotlight target | Prompt copy | Completion trigger | Reward |
|---|---|---|---|---|---|---|
| 1 | linear | spotlight | `[data-ftue="buy-first-generator"]` | "Tap to buy your first generator." | `{ type: 'generator_purchased', params: { level: 1 } }` | 50 soft currency |
| 2 | linear | spotlight | `[data-ftue="collect-cycle"]` | "Tap to collect what you earned." | `{ type: 'cycle_collected' }` | — |
| 3 | linear | spotlight | `[data-ftue="buy-second-generator"]` | "Buy your second generator." | `{ type: 'generator_purchased', params: { generatorIndex: 1 } }` | — |
| 4 | linear | spotlight | `[data-ftue="hire-first-manager"]` | "Hire a Manager. Put your phone down." | `{ type: 'manager_hired' }` | — |
| 5 | linear | spotlight | `[data-ftue="action-ribbon"]` | "Watch this bar — it tells you what to do next." | `{ type: 'action_ribbon_tapped' }` | — |
| 6 | linear | spotlight | `[data-ftue="welcome-back-collect"]` | "Welcome back. Tap to claim your idle earnings." | `{ type: 'welcome_back_collected' }` | — |

### Subsection B: Per-feature contextual tutorials

| featureKey | Unlock condition | Spotlight target | Prompt copy | Completion trigger |
|---|---|---|---|---|
| `shop` | core-loop step 4 complete AND player has earned 1000 soft currency | `[data-ftue="shop-tab"]` | "New: the Shop. Tap to browse." | manual dismiss |
| `piggy-bank` | piggy bank fill ≥ 40% | `[data-ftue="piggy-bank-widget"]` | "Your Piggy Bank is ready to break." | manual dismiss |
| `prestige` | prestige currency formula returns ≥ 1 | `[data-ftue="prestige-tab"]` | "Prestige unlocked. Trade progress for power." | manual dismiss |
| `daily-gift` | session 2 (player opens app a second time) | `[data-ftue="daily-gift-row"]` | "Daily gift waiting in Profile." | manual dismiss |
| `flyby-microevent` | first flyby fires | `[data-ftue="flyby-target"]` | "Quick! Tap before it leaves." | `{ type: 'flyby_tapped' }` or auto-dismiss on overlay end |

### Skippability and state

- Steps 1–5 are NOT skippable (foundational core-loop)
- Step 6 (welcome-back) is skippable via Collect tap, which is also its completion trigger
- All per-feature contextual tutorials are skippable via dismiss
- FTUE persisted state lives in `appStorage` under `ftue.progress.*`
  per `onboarding/ftue-engine` contract
- On force-quit mid-FTUE, ftue-engine resumes from the persisted step

### FTUE start state

Game state when FTUE begins: one Generator (default index 0) is
provisioned at level 0 with the buy CTA visible. No managers hired. Soft
currency starting balance = 50 (just enough for the first buy at default
cost of 50).

### FTUE completion fires

- Soft currency bonus: 200 (paired with step 6 completion)
- Toast: "You're ready. Have fun."
- Day-2 daily-gift contextual tutorial scheduled

### Gate definitions

- ShopScreen tab is **interactable** at session start but the shop's
  "first visit" contextual tutorial only fires after core-loop step 4
  AND player has accumulated 1000 soft currency
- PrestigeScreen tab is **disabled** (greyed) until prestige unlock
  condition met; tap shows toast "Earn more to unlock prestige"
- ProfileScreen tab is **always enabled**

## Push Notifications

The kit ships local notifications via `RundotAPI.notifications` (the
NOTIFICATIONS.md API). No game-controlled push is wired in v1 — the
platform's Braze-style push is reserved for v2 / SDK-managed recipes.

Local-notification triggers — covered fully in `## Local Notifications`
below. The push-notifications table here is the cross-game contract for
notifications the kit schedules:

| Trigger | Delay after trigger | Copy | Deep link destination |
|---|---|---|---|
| Offline cap will fill (set on session exit) | offlineCap = 4 hours | "Your factories are full!" / "Come collect what they made." | GeneratorWall + WelcomeBackModal |
| Prestige unlock predicted (set after first run starts) | ~2 hours | "Prestige is close!" / "Trade your run for permanent power." | PrestigeScreen |
| Daily gift available (set on claim) | 24 hours | "Daily gift waiting!" / "Open the app and claim today's reward." | ProfileScreen → DailyGiftSheet |
| Themed event start (if creator enables events) | creator-defined | "Event starting soon!" / "Come check out [event name]." | GeneratorWall (event tab if active) |

## Economy

> **Research monetization data**: research/idle-frontier, /adventure-capitalist, and /egg-inc all scored ≥ 7 on monetization_triggers per per-slug eval. Spend triggers referenced: (a) offline-cap-rewarded-ad-boost, (b) Piggy Bank break, (c) speed-up timer skip, (d) ad-free subscription, (e) prestige multiplier permit, (f) daily gift premium tier. Comp price calibration reference: AdCap canonical 99/499/999 Runbucks pack tiers; we deviate to 3 product slots for jam scope.

### Currencies

The kit locks the count to **three** — soft currency, premium currency, prestige currency. A creator who adds a fourth currency triggers a lint warning at PRD generation time (per `idle-currency-cap-of-three` playbook).

**Soft currency** ("Coins" by default; creator renames per theme — e.g., Cash, Eggs, Bricks, Souls)

| Source | Amount | Frequency / Condition |
|---|---|---|
| Generator production | Per generator config × level × multiplier | Continuous (online + capped offline) |
| Daily gift (5 of 7 days) | 1000 × (1 + prestige_multiplier) | Once per UTC day |
| Action Ribbon ROI suggestions completed | Variable | Per ribbon-slot tap |
| Flyby microevent reward | 1× or 10× of 5–50 sec equivalent | Per flyby tap |

| Sink | Cost | Notes |
|---|---|---|
| Generator purchases (level up) | `floor(baseCost × costMultiplier^level)` | Bulk-buy x1/x10/x100/Max with discount |
| Manager hire | Creator-tunable; default 1000 × generator_index | Once per generator |
| Capacity upgrades (Vault) | Geometric series, creator-tunable | Increases soft-currency cap |

Soft currency cap: starts at 10000; Vault upgrades raise the cap. **Can accumulate to cap, then production halts** (Egg, Inc. pattern; pressures the player to either buy upgrades or upgrade Vault).

**Premium currency** ("Premium" by default; creator renames — Gold, Gems, Golden Eggs, Stardust)

| Source | Amount | Frequency / Condition |
|---|---|---|
| Generator purchase | +2 | Per purchase (any generator, any level) — Egg, Inc. Piggy Bank pattern |
| Daily gift (2 of 7 days) | 25 or 50 | Once per UTC day on those days |
| Achievement milestones | 10–100 per milestone | One-time |
| Subscription daily reward | 50 / 100 / 200 / 500 | Once per UTC day by tier |
| Piggy Bank break IAP | Accumulated amount (~500 average) | Per break event |
| Runbucks store small pack IAP | 100 | Per purchase |

| Sink | Cost | Notes |
|---|---|---|
| Speed up generator production | 1 premium per minute remaining (max 24) | Capped at 24 premium per skip |
| Multiplier Permit (24h 2x soft production) | 200 premium | One per day |
| (No cosmetic shop in v1 — creators can extend) | — | — |

Premium currency: **NO cap** — accumulates indefinitely. Piggy Bank provides the soft sink pressure (forces creator decision to break the bank).

**Prestige currency** ("Prestige" by default; creator renames — Angels, Soul Eggs, Heirlooms, Echoes)

| Source | Amount | Frequency / Condition |
|---|---|---|
| Prestige reset | `floor(sqrt(lifetime_soft_earned / 1000))` | Once per prestige cycle |
| Achievement (rare) | 1–5 per milestone | One-time |

| Sink | Cost | Notes |
|---|---|---|
| (None in v1 — prestige currency is a permanent multiplier substrate, spent passively) | — | Multiplier auto-applies to all production |

Prestige currency: **NO cap, no spending in v1**. Creator can extend with prestige-currency shop in v2 (Egg, Inc.'s Epic Research / Artifacts pattern).

### Economy Model Validation

| Currency | Daily F2P Earn | Day 7 F2P Balance | First Meaningful Sink | Days to Sink (F2P) | First Purchase Pressure | Days to Pressure |
|---|---|---|---|---|---|---|
| Soft (Coins) | 8000 (8h play averaging 1000/h, cap-limited but still useful) | 8000 × 7 = 56000 | First Vault upgrade (5000) | 5000 / 8000 = 0.625 days | Soft cap pressure when player hits 10000 ceiling and Vault unaffordable | 0.5 days |
| Premium | 50 (25 from daily gift average + 25 from purchase deposits) | 50 × 7 = 350 | Multiplier Permit (200) | 200 / 50 = 4 days | Piggy Bank fill at 40% threshold (200 premium) | 200 / 50 = 4 days |
| Prestige | 0 (until first prestige unlock) then ~10 per prestige cycle | 10 × 3 prestiges in week = 30 | None in v1 (passive multiplier) | n/a | First-prestige cutscene moment (emotional, not pressure-based) | 0.1 day (2-4h) |

Validation notes:
- Days-to-Pressure for premium currency = **4 days**. Within the 3–7 day target window per agent contract Economy Model Validation rules.
- Soft currency days-to-sink = 0.625 days. Aggressive but intentional — soft currency is meant to flow continuously, and the Vault sink is the first capacity-stretch decision.
- Prestige currency has no sink in v1 (passive multiplier substrate). Acceptable per kit scope; flagged in Recommendations Deferred for v2 expansion.

## IAP Pricing Table

| Product ID | Display Name | Price (Runbucks) | Contents | One-time or Repeatable |
|---|---|---|---|---|
| coin_pack_s | Coin Pack S | 100 | 50000 soft currency + 25 premium currency | Repeatable |
| piggy_bank_break | Break Piggy Bank | 199 | Accumulated premium currency (variable, ~500 at full fill) | Repeatable |
| multiplier_permit | Multiplier Permit (24h) | 299 | 24-hour 2x soft production multiplier (stacks with prestige multiplier) | Repeatable |

Notes: 3-product fixed list per decision-log Monetization branch. Calibrated against AdCap canonical 99/499/999 tier structure, pared to 3 for jam scope. `RundotAPI.iap.spendCurrency(productId, amount)` executes the spend; the Runbucks icon renders alongside the numeric price via `useRunbucksIcon`.

## Subscription Products

Games piggyback on Rundot platform subscriptions. Prices are NEVER hardcoded — fetched at runtime via `RundotAPI.iap.getSubscriptions(tier?)`. The kit ships a default `subscription-vip` config mapping the four platform tiers to escalating idle-genre benefits:

| Tier | Benefits | Daily Login Reward | Reward Multiplier | Gated Features |
|---|---|---|---|---|
| CORE | No interstitial ads (when creator enables interstitials); 1.5x offline accrual cap (4h to 6h) | 50 premium currency/day | 1.5x | — |
| PLUS | + Exclusive Mentor portrait cosmetic; 2x offline cap (4h to 8h) | 100 premium currency/day | 2x | Exclusive cosmetic Mentor portrait |
| PRIME | + Skip flyby cooldowns; 3x offline cap (4h to 12h); +1 manager slot per generator | 200 premium currency/day | 3x | Premium content (advanced managers) |
| ULTIMATE | + 24h offline cap; daily Piggy Bank fill bonus; exclusive prestige glyph | 500 premium currency/day | 5x | All exclusive content |

Implementation:
- Status check: `RundotAPI.iap.isUserSubscribed('CORE')` (tier hierarchy: CORE < PLUS < PRIME < ULTIMATE — checking PLUS returns true for PLUS/PRIME/ULTIMATE subscribers)
- Purchase trigger: `RundotAPI.iap.purchaseSubscription('PLUS', 'MONTHLY')`
- Price fetch: `RundotAPI.iap.getSubscriptions('PLUS')` returns localized price packages

Subscription price UI copy in screen specs: write as `{localizedPrice}` (e.g., "Then {localizedPrice}/month. Cancel anytime."). Daily rewards are login-gated — claim via DailyGiftSheet.

## Rewarded Ads

| Placement ID | Trigger / Entry point | Player action | Reward | Reward amount | RundotAPI call |
|---|---|---|---|---|---|
| offline_boost_2x | WelcomeBackModal "Watch ad for 2x boost" CTA | Watches full ad | Offline accrual multiplied | 2x the displayed accumulated amount | `RundotAPI.ads.showRewardedAdAsync()` |
| flyby_10x | FlybyMicroeventOverlay "Watch ad for 10x" CTA | Watches full ad | Flyby reward multiplied | 10x the base flyby reward | `RundotAPI.ads.showRewardedAdAsync()` |
| daily_gift_2x | DailyGiftSheet "Watch ad to double today" CTA | Watches full ad | Today's daily-gift reward doubled | 2x today's reward | `RundotAPI.ads.showRewardedAdAsync()` |
| speedup_skip | UpgradeDetailSheet "Skip with ad" CTA (when production cycle remaining < 5 min) | Watches full ad | Cycle insta-completes | 1 cycle of production granted | `RundotAPI.ads.showRewardedAdAsync()` |
| free_crate_skip | Free-crate cooldown screen (creator-extendable; ships disabled in v1 default) | Watches full ad | Skips 4h crate cooldown | 1 free-crate reward | `RundotAPI.ads.showRewardedAdAsync()` |

Readiness check: every rewarded-ad CTA calls `RundotAPI.ads.isRewardedAdReadyAsync()` first; if false, the button is **hidden** (not shown disabled). Implemented in `monetization/rewarded-ad-flow` module wrapper.

Frequency cap: **5 rewarded views per UTC day across all placements** (per `rewarded-video-ads` playbook).

CTA copy templates:
- "Watch ad for 2x offline"
- "Watch ad for 10x"
- "Double today's gift"
- "Skip with ad"
- "Watch ad — Free crate"

## Interstitial Ads

No interstitial ads in this game. Rationale: kit defaults follow the `rewarded-video-ads` playbook and the research differentiation E warning — the AdCap 2026 forced-ad regression broke a 10-year reputation per the research summary. The kit's `monetization/ads-service` module surface intentionally exposes only the rewarded primitive in default config. Creators who opt interstitials on via the `monetization/interstitial-gating` module config get the full 4-dimensional gating (new-player protection, escalating cadence, IAP-buyer 48h suppression + 50% reduction, subscriber exemption per CORE tier) — but interstitials are NOT in the default kit.

## Local Notifications

| Notification ID | Schedule trigger | Delay | Copy (title / body) | Deep link | Cancel condition |
|---|---|---|---|---|---|
| offline_cap_full | App backgrounded (`onPause`/`onSleep`) | 4 hours (or boosted offlineCap value) | "Your factories are full!" / "Come collect what they made." | GeneratorWall (WelcomeBackModal auto-opens) | Player opens app |
| daily_gift_ready | Player claims today's daily gift | 24 hours | "Daily gift ready!" / "Today's reward is waiting." | ProfileScreen → DailyGiftSheet | Player opens app within 24h |
| prestige_unlock_predicted | Player starts a new run after their first prestige | ~120 minutes (creator-tunable) | "Prestige is close!" / "Trade your run for permanent power." | PrestigeScreen | Player prestiges before delay elapses |
| event_starting | Creator enables themed-event module + event window approaches | Creator-set | "[Event name] starting soon!" / "Don't miss the rewards." | GeneratorWall (event tab) | Player opens app during event |
| simulation_recipe_complete | Long-running simulation recipe (e.g., generator upgrade timer ≥ 1h) completes while app is closed | At recipe `expiresAt` | "[Recipe display name] complete!" / "Tap to collect." | GeneratorWall | Player collects via simulation API |

Simulation hook: the kit's `idle-building-timers` integration uses BUILDING_TIMERS.md `send_notification` effect on recipe `endEffects` to schedule the `simulation_recipe_complete` notification automatically when a recipe completes offline.

Cancel-on-app-open: all notifications are dropped from the queue via `cancelNotification` when the player opens the app, so the player isn't woken up to a notification they already actioned.

## Timing & Frequency

| System | Frequency / Reset | Exact timing | Notes |
|---|---|---|---|
| Daily gift | Once per UTC day | UTC midnight reset | NO streak; missed days do not reset progress |
| Subscription daily reward | Once per UTC day | UTC midnight reset | Per tier (50/100/200/500 premium) |
| Offline accrual cap | Per session exit | 4 hours unboosted, 24h with rewarded-ad boost | After cap, production halts in offline calculation |
| Flyby microevent | Active session window | Random interval 1–5 minutes; overlay visible 4–8 seconds | Suppressed if any sheet is open |
| Rewarded ad cap | Per UTC day | 5 views per day across all placements | Per `rewarded-video-ads` playbook |
| Free crate (creator-extendable, default-off) | If enabled, every 4 hours | 4h cooldown timer | Speed-up via rewarded ad |
| Push notification cooldown | Per category | No category sends more than 1 per 4 hours | Prevents notification fatigue |
| Generator production cycle | Per generator config | Default `baseDuration` 5 seconds; creator-tunable | Per-generator override |
| Manager auto-collect | When manager hired on generator | Immediate cycle-end auto-collect | No tap needed |
| Prestige cooldown | None — players can prestige any time threshold is met | n/a | First prestige plays cutscene; subsequent confirms only |
| Save persistence | Every 30 seconds + on `onPause`/`onSleep` | 30s interval + lifecycle hook | Via `data/storage-service` + `RundotAPI.appStorage` |
| Server time sync | On app launch + every 5 minutes | 5min cadence | Via `data/server-time` module |
| Themed event (when enabled) | Creator-set window | Variable | Parallel-sandbox — no main-run interference |

## Analytics Events

| Event Name | Trigger | Properties | Required? |
|---|---|---|---|
| `game_opened` | App becomes visible (cold start or background resume) | `{ entry_point: string }` (values: "cold_start", "notification:<id>", "background_resume") | Yes |
| `player_identity` | App startup after `RundotAPI.getProfile()` resolves | `{ is_signed_in: boolean, has_profile_name: boolean }` | Yes |
| `session_end` | App backgrounds, quits, or onSleep fires | `{ screen: string, trigger: string, duration_seconds: number }` | Yes |
| `screen_viewed` | A root screen becomes active | `{ screen: string, source?: string }` | Yes |
| `ftue_started` | First-session FTUE engine initializes | `{ ftue_variant?: string }` | Yes |
| `ftue_completed` | All core-loop FTUE steps complete | `{ ftue_variant?: string, duration_seconds: number }` | Yes |
| `run_started` | A new prestige cycle begins (post-reset) | `{ mode: string, attempt_number: number }` (attempt_number = prestige_count + 1) | Yes |
| `run_completed` | Player completes a prestige reset | `{ mode: string, attempt_number: number, duration_seconds: number }` | Yes |
| `run_failed` | Not applicable in idle genre — no fail state | `{ mode: string, attempt_number: number, fail_reason: string }` | No (idle has no fail state) |

Idle-specific events the kit ships beyond the minimum contract:

| Event Name | Trigger | Properties |
|---|---|---|
| `first_manager_hired` | Player hires their first manager (any generator) | `{ time_to_hire_seconds: number, generator_id: string }` |
| `first_prestige` | Player executes their first prestige | `{ time_to_first_prestige_seconds: number, prestige_currency_earned: number }` |
| `prestige_executed` | Any prestige (including first) | `{ prestige_count: number, prestige_currency_earned: number, multiplier_after: number }` |
| `offline_cap_overflow` | App resumes with elapsed > offlineCap | `{ elapsed_seconds: number, cap_seconds: number, overflow_seconds: number }` |
| `flyby_tapped` | Player taps a flyby target | `{ multiplied: boolean, reward_amount: number }` |
| `piggy_bank_filled` | Piggy Bank reaches 100% capacity | `{ fill_time_seconds: number, accumulated_amount: number }` |

Use `RundotAPI.analytics.trackFunnelStep()` for the FTUE first-session funnel: `ftue_started` → `first_generator_purchased` → `first_manager_hired` → `first_prestige`.

## Monetization Analytics

| Event Name | Trigger | Properties | Category |
|---|---|---|---|
| `store_opened` | Player opens ShopScreen | `{ source: string }` (values: "tab_tap", "insufficient_funds_redirect", "piggy_bank_full") | IAP |
| `iap_purchase_started` | Player taps Confirm on IapPurchaseConfirmSheet | `{ productId: string, priceRunbucks: number }` | IAP |
| `iap_purchase_complete` | `RundotAPI.iap.spendCurrency` resolves success | `{ productId: string, priceRunbucks: number, firstPurchase: boolean }` | IAP |
| `iap_purchase_failed` | `RundotAPI.iap.spendCurrency` rejects | `{ productId: string, reason: string }` | IAP |
| `rewarded_ad_offered` | Rewarded ad CTA visible to player | `{ placement: string }` | Ads |
| `rewarded_ad_watched` | `showRewardedAdAsync` resolves true | `{ placement: string, reward: string }` | Ads |
| `rewarded_ad_dismissed` | `showRewardedAdAsync` resolves false | `{ placement: string }` | Ads |
| `interstitial_shown` | If creator enables interstitials and one displays | `{ placement: string, sessionDepth: number }` | Ads |
| `currency_earned` | Any currency credit | `{ currency: string, amount: number, source: string }` | Economy |
| `currency_spent` | Any currency debit | `{ currency: string, amount: number, sink: string }` | Economy |
| `first_purchase` | Player's first-ever IAP completes | `{ productId: string, daysSinceInstall: number }` | IAP |
| `subscription_status_checked` | Any `isUserSubscribed` call | `{ tier: string, isSubscribed: boolean }` | Subscription |
| `subscription_purchase_started` | Player taps subscribe CTA | `{ tier: string, interval: string }` | Subscription |
| `subscription_purchase_complete` | Purchase confirmed by SDK | `{ tier: string, interval: string }` | Subscription |
| `subscription_expired` | Subscription expires or is cancelled | `{ tier: string }` | Subscription |
| `entitlement_consumed` | Consumable entitlement consumed | `{ itemId: string, quantity: number, reason: string }` | Entitlement |
| `entitlement_granted` | Entitlement granted (subscription benefit fulfillment) | `{ itemId: string, quantity: number, source: string }` | Entitlement |
| `iap_funnel_piggy_bank_full` | Piggy Bank hits 100% — primary first-purchase conversion trigger | `{ fill_time_seconds: number, accumulated_premium: number }` | IAP |

All events use `RundotAPI.analytics.recordCustomEvent(name, props)` with `snake_case` property keys per agent contract. The IAP funnel uses `RundotAPI.analytics.trackFunnelStep()` for `store_opened` → `iap_purchase_started` → `iap_purchase_complete`.

## Simulation Economy

The kit wires generators, cooldowns, and timed upgrades through `RundotAPI.simulation` per BUILDING_TIMERS.md. This gives idle games server-authoritative offline reconciliation and a real time-skip primitive.

**Entity Catalog:**

| Entity ID | Type | Tags | Initial Value | Purpose |
|---|---|---|---|---|
| `currency_soft` | counter | `currency`, `soft` | 50 | Primary in-game currency, accrues from generators |
| `currency_premium` | counter | `currency`, `premium` | 0 | Premium currency (Piggy Bank source, ad-grant, IAP) |
| `currency_prestige` | counter | `currency`, `prestige` | 0 | Prestige currency, permanent multiplier substrate |
| `generator_<id>` | counter | `generator`, `building` | 0 | Per-generator level; one entity per generator definition |
| `generator_<id>_pending` | counter | `generator`, `pending` | 0 | Uncollected cycle output for that generator |
| `manager_<generator_id>` | flag | `manager` | 0 | 0 = unhired, 1 = hired (automation enabled) |
| `vault_capacity` | counter | `capacity`, `vault` | 10000 | Soft currency cap |
| `piggy_bank` | counter | `piggy_bank` | 0 | Accumulated premium for break |
| `prestige_count` | counter | `prestige` | 0 | Number of prestiges executed |
| `last_session_end` | counter | `system` | 0 | Server timestamp ms; canonical offline-reconciliation anchor |
| `shop_section_basic` | flag | `shop_section` | 1 | Default-on shop section |
| `subscription_tier` | counter | `subscription` | 0 | Highest active tier (0=none, 1=CORE...4=ULTIMATE) |

**Recipe Catalog Summary:**

| Recipe ID | Tags | Inputs | Outputs | Duration | Purpose |
|---|---|---|---|---|---|
| `upgrade_generator` (entity-scoped) | `generator_upgrade` | `currency_soft` (formula: geometric series) | `generator_<entity>: +1` | 0 (instant in v1; future v2 BUILDING_TIMERS) | Buy/upgrade a generator level |
| `generator_production` (entity-scoped, auto-restart) | `generator`, `production` | none | `generator_<entity>_pending` += `baseRate × level × (1 + manager_bonus)` | Per-generator `baseDuration` | Passive resource production |
| `collect_generator` | `generator`, `collect` | none | move `generator_<entity>_pending` to `currency_soft` (capped at `vault_capacity`) | 0 | Player taps to collect |
| `hire_manager` (entity-scoped) | `manager` | `currency_soft: 1000 × generator_index` | `manager_<entity>: 1` | 0 | Hire manager for a generator |
| `prestige_reset` | `prestige` | none | clear all `generator_*`, set `currency_soft` = 50, `currency_prestige` += sqrt formula | 0 | Soft reset for permanent multiplier |
| `claim_daily_gift` | `daily_gift` | none | grants today's reward; uses BUILDING_TIMERS cooldown pattern (24h duration on `concurrency: "cooldown:daily_gift"`) | 86400000 (24h cooldown) | Daily gift claim with 24h cooldown |
| `piggy_bank_deposit` (trigger) | `piggy_bank` | none (trigger fires on `currency_soft` spend that's a generator purchase) | `piggy_bank: +2` | 0 | Auto-deposit on purchase |
| `piggy_bank_break` (paid) | `piggy_bank`, `iap` | wallet: 199 Runbucks | `currency_premium: piggy_bank`, `piggy_bank: 0` | 0 | Break Piggy Bank (paid recipe) |
| `subscribe_<tier>` (timed) | `subscription` | wallet: subscription price | `subscription_tier: tier_index`; `endEffects: subscription_tier: -tier_index` | tier interval (30d for MONTHLY) | SDK-driven; see subscription-sdk module note below |
| `multiplier_permit` (timed) | `boost`, `iap` | wallet: 299 Runbucks | grants 2x soft production via trigger; `endEffects` removes | 86400000 (24h) | 24h soft-production multiplier |
| `flyby_microevent_grant` | `microevent` | none | `currency_soft: variable` | 0 | Flyby tap reward |
| `offline_accrual_reconcile` (trigger) | `offline`, `system` | none | computes elapsed from `last_session_end` (server time) and credits per-generator pending up to `offlineCap` | 0 | Offline reconciliation on app resume |

**Shop Sections:**

| Section ID | Tags | Sort Order | Display Name |
|---|---|---|---|
| `shop_main` | `shop_section` | 1 | Shop |

Note on SDK-managed subscriptions: subscription products (`subscribe_<tier>` recipes above) use the platform's SDK-managed `RundotAPI.iap.purchaseSubscription` path per playbook `rundot-platform-pricing` Track 2 — NOT simulation recipes. The simulation-recipe entries above are placeholders for the entitlement-grant effects that fire on subscription state change; actual purchase routing goes through `monetization/subscription-sdk`.

## Liveops Monetization

No liveops in v1. Rationale: per `themed-events` playbook + research differentiation C (anti-idle events antipattern) + decision-log Modes branch — the kit ships the `idle-themed-event` parallel-sandbox module template default-OFF in v1, with full activation deferred to creator opt-in or v2. When creators enable events, the parallel-sandbox architecture (event state isolated from main-run state) is enforced by module API shape. Event-specific bundles and limited-time offers are deferred to v2 per `Recommendations Deferred` table.

## Progression Gates

| Gate | Trigger | Requirement | Time estimate | IAP required? |
|---|---|---|---|---|
| 0 | First session start | Complete FTUE steps 1–4 (buy → collect → buy second → hire first manager) | ~3 minutes | No |
| 1 | Post-FTUE | Earn 1000 soft currency (unlocks Shop contextual tutorial) | ~5 minutes | No |
| 2 | First Piggy Bank fill | Accumulate 200 premium currency (40% of 500 capacity) | ~4 hours active play | No |
| 3 | First Prestige | Prestige currency formula returns ≥ 1 (sqrt of lifetime_soft / 1000) | ~2–4 hours | No |
| 4 | Daily gift contextual tutorial | Open app on session 2 | ~24 hours after session 1 | No |
| 5 | Themed event (if enabled) | Creator-set start window | Variable | No |
| 6 | Second prestige | Compound multiplier feels noticeable | ~3–6 hours total | No |

All gates reachable without IAP. First gate at ~3 minutes; subsequent gates within first session or returning-session timing.

## Visual Style

The kit's default visual style is **structural, motion-rich, and theme-agnostic**. The chosen renderer (Flexible Baseline / `neutral-base`) provides clean app-shell chrome with disciplined hierarchy; idle-genre personality comes from motion and density rather than from renderer ornamentation. Creators apply their theme by overriding asset packs and renderer variant, not by fighting the kit's default skin.

1. **Renderer fit**: Flexible Baseline (neutral-base) fits because the kit must remain theme-agnostic — creators reskin to Western frontier, business tycoon, egg farm, or sci-fi factory aesthetics without rewriting the kit. The Baseline renderer's neutral chrome is honest about the kit's role as a starting point.
2. **Motion level**: always-in-motion is non-optional per research cross-comp pattern #5 ("fish tank" effect). Generators have continuous production progress bars animating; ActionRibbon slots rotate smoothly; flyby microevents drift across the screen; counter animations on every soft-currency credit; gentle ambient idle on PrestigeMultiplierBadge. Animation durations: 80–400ms for tactile feedback (buy taps, collect taps), 1500ms for counter tickers, 4–8 seconds for flyby drift. Easing: ease-out for entries, ease-in-out for ambient loops. Spectacle moments (prestige cutscene, Piggy Bank break) get extended particle-burst effects (1.5–3 seconds); routine moments (every tap, every cycle complete) get fast 80ms feedback.
3. **Information density**: medium-high on GeneratorWall (5–10 GeneratorCards visible at once with continuously updating progress bars and bulk-buy controls). High on UpgradeDetailSheet (3 tier cards + manager-hire CTA + bulk-buy in a single modal). Hierarchy at high density established by: (a) ActionRibbon's persistent top-of-screen primacy, (b) CurrencyHud's persistent positioning, (c) GeneratorCard internal hierarchy (icon-name top row, production bar middle, controls bottom).
4. **Layout orientation**: **responsive** — matches `status.json` orientation field. In portrait, single-column GeneratorCard list, tab bar at bottom. In landscape, two-column GeneratorCard grid (per `idle-action-ribbon` module config `responsiveColumns: true`), tab bar becomes side rail per scaffold default. ActionRibbon spans width in both orientations.
5. **Icon pack**: lucide (per `status.json` `iconPack` field). Semantic icon IDs used at call sites: `coin`, `gem`, `crown`, `shop`, `trophy`, `gift`, `flame`, `chevron-right`, `play`, `chart-line`, `users`. Never raw vendor component names in screen specs.

### Component Translation Table

| Component | Layout intent | Motion intent | Orientation intent |
|---|---|---|---|
| GeneratorCard | Compound card: icon-name top row, ProductionBar middle, BulkBuyControl + manager slot bottom. High density. | Production bar continuous fill; cycle complete pulse 200ms; buy tap scale 0.97 to 1.0 over 80ms | Same in portrait/landscape; landscape uses 2-column grid |
| ActionRibbon | 3-slot horizontal CTA bar with embedded ProductionBar per slot. Top-of-screen persistent. | Slot rotation 300ms ease-in-out; rotates when a slot's action completes | Spans full width portrait + landscape |
| CurrencyHud | Three-pill horizontal layout (soft / premium / prestige). Each pill: icon + abbreviated amount. | Counter ticker on credit 1500ms; gentle bump on debit 200ms | Top of screen portrait; top of side rail landscape |
| ProductionBar | Horizontal fill bar with percent-complete fill direction. Compact density. | Continuous fill; cycle complete pulse + reset to 0 | Same |
| BulkBuyControl | x1 / x10 / x100 / Max segmented control + dynamic cost preview pill. Compact density. | Segment selection feedback 80ms; cost preview crossfade 200ms on segment change | Same |
| FlybyTarget | Floating icon with shadow. Drifting motion. | Drift trajectory 4–8s ease-in-out across screen; gentle bob on Y axis | Portrait: vertical drift; landscape: horizontal drift |
| PiggyBankWidget | Compact: small fill bar + amount badge. Large form: full-screen fill animation + accumulated amount. | Fill increment on deposit 300ms ease-out; break: shake + explosion particle 1500ms | Compact form fits in HUD; large form is modal-sized |
| PrestigeMultiplierBadge | Compact: prestige icon + multiplier value pill. Large form: full PrestigeScreen layout. | Multiplier change on prestige: scale punch + glow 1000ms | Same |
| WelcomeBackModal | Full-screen centered card; counter centered; two-CTA footer. | Counter ticks 1500ms; on Watch-ad success: counter pulse + 2x badge appear | Same in both orientations |
| PrestigeCutscene | Full-screen overlay: character portrait + story-card body + dismiss CTA. | Character entrance 500ms ease-out; body copy fade-in stagger 800ms | Portrait or landscape per asset author |
| FtueOverlay character | Avatar bottom-left portrait, side-anchored landscape. | Avatar bob 1000ms loop; speech bubble pop 300ms | Different anchor per orientation |

## Component → Module Map

| Component | Module | Screen(s) | Props/State |
|---|---|---|---|
| GeneratorCard | `systems/idle-action-ribbon` (new) and `systems/resource-generator` | GeneratorWall | `generator: Generator`, `level: number`, `productionRate: number`, `pendingAmount: number`, `manager: Manager` |
| ActionRibbon | `systems/idle-action-ribbon` (new) | GeneratorWall | `slots: ActionSlot[]`, `activeIndex: number` |
| CurrencyHud | `systems/multi-currency` + `ui/currency-indicator` | GeneratorWall, ShopScreen, PrestigeScreen, ProfileScreen | `currencies: { soft, premium, prestige }`, `format: (id) => string` |
| BulkBuyControl | `systems/idle-bulk-buy` (new) | GeneratorCard | `options: ['x1', 'x10', 'x100', 'Max']`, `selectedIndex: number`, `cost: BigNumber` |
| ProductionBar | `ui/progress-bar` (template) | GeneratorCard, UpgradeDetailSheet | `progress: number (0..1)`, `duration: number`, `state: 'producing' or 'complete'` |
| WelcomeBackModal | `systems/offline-progression` + `monetization/rewarded-ad-flow` | WelcomeBackModal | `offlineGains: Record<string, number>`, `awayDuration: number`, `adReady: boolean` |
| FlybyTarget | `systems/idle-flyby-microevent` (new) | FlybyMicroeventOverlay | `targetType: string`, `rewardBase: number`, `lifespanMs: number` |
| PiggyBankWidget | `systems/idle-piggy-bank` (new) | ShopScreen, GeneratorWall (compact) | `fillPercent: number`, `accumulatedAmount: number`, `breakCostRunbucks: number`, `canBreak: boolean` |
| PrestigeMultiplierBadge | `systems/prestige` | PrestigeScreen, GeneratorWall (compact) | `prestigeCurrency: number`, `multiplier: number`, `previewNextMultiplier: number` |
| PrestigeCutscene | `systems/prestige` + `(custom)` story-card slot | PrestigeCutscene | `characterAsset: string`, `bodyCopy: string`, `onDismiss: () => void` |
| DailyGift calendar | `systems/idle-daily-gift` (new) | DailyGiftSheet | `today: number (0..6)`, `claimedToday: boolean`, `rewards: Reward[7]` |
| LeaderboardSheet rows | `ui/leaderboard-screen` + `systems/leaderboard` | LeaderboardSheet | `entries: LeaderboardEntry[]`, `yourRank: number` |
| ShopScreen products | `monetization/iap-purchase-flow` + `monetization/ads-service` | ShopScreen | `products: Product[]`, `purchasing: boolean` |
| IapPurchaseConfirmSheet | `monetization/iap-purchase-flow` | IapPurchaseConfirmSheet | `product: Product`, `confirming: boolean` |
| PiggyBankBreakSheet | `systems/idle-piggy-bank` (new) + `monetization/iap-purchase-flow` | PiggyBankBreakSheet | `accumulatedAmount: number`, `breakCostRunbucks: 199`, `breaking: boolean` |
| FtueOverlay character | `onboarding/ftue-engine` | FtueOverlay | `character: 'mentor' or string`, `bubbleCopy: string`, `targetSelector: string` |
| DebugConsoleOverlay tabs | `systems/idle-debug-console` (new) | DebugConsoleOverlay | `activeTab: string`, per-tab tool state |
| ManagerCardSheet | `systems/idle-manager-cards` (new) | ManagerCardSheet | `manager: Manager`, `outfit: string`, `automating: string or null` |
| SettingsSheet | `ui/settings-overlay` (template) | SettingsSheet | `audio: boolean`, `notifications: boolean` |
| Tab bar | `ui/tab-navigation` (template) | All root screens | `activeTab: string`, `tabs: Tab[]` |
| Toast / Toaster | `src/components/Toaster.tsx` (template) | global | `messages: Toast[]` |

Rules satisfied:
- Every Screen Specifications component appears here
- Module column uses `category/name` format
- `(template)` for scaffold-included components
- `(custom)` story-card slot inside PrestigeCutscene appears in Custom Systems Required below
- `(new)` modules appear in Modules to Install below

## Research Insights

**Borrowed**:
- 3-slot Action Ribbon CTA bar with embedded progress bars (Idle Frontier) — `idle-action-ribbon` module
- Manager-hire moment at minute 3 (AdVenture Capitalist) — FTUE step 4
- Welcome-back offline-earnings modal (all three) — `systems/offline-progression` + WelcomeBackModal
- Prestige loop with permanent multiplier (all three) — `systems/prestige`
- First-prestige narrative beat as required slot (Idle Frontier) — `systems/prestige` extended config + PrestigeCutscene
- Piggy Bank pattern with +2 per generator purchase and Runbucks break (Egg, Inc.) — `idle-piggy-bank` module + IAP product
- Three-currency lock (all three; Idle Frontier as the negative example) — `systems/multi-currency` configured + lint warning
- Bulk-buy x1/x10/x100/Max (AdVenture Capitalist) — `idle-bulk-buy` module
- Big-number K/M/B/T/Aa/Ab formatting (all three) — `data/number-format` wrapping `RundotAPI.numbers`
- Parallel-sandbox event architecture (Egg, Inc. Contracts) — `idle-themed-event` module shape
- Streak-free daily gift (research wisdom from all three's negative streak antipattern) — `idle-daily-gift` module
- Flyby microevent pattern (Idle Frontier + Egg, Inc. drone) — `idle-flyby-microevent` module
- Always-in-motion UI (all three) — Visual Style § Motion level (non-optional)
- Manager-card collection with star ratings + outfits (Idle Frontier) — `idle-manager-cards` module
- Prestige milestones as the canonical share trigger (research SDK-wiring implications) — `RundotAPI.social.shareLinkAsync` wired on prestige

**Subverted**:
- Forced ad surface on UI taps (AdCap 2026) — kit's `monetization/ads-service` exposes NO forced-ad API; opt-in only
- Streak-penalty daily logins (Idle Frontier and AdCap default) — kit's `idle-daily-gift` is streak-FREE
- 6-currency Idle Frontier soup — kit locks to 3 with lint warning
- Anti-idle event scaling (Idle Frontier) — kit's `idle-themed-event` enforces parallel-sandbox; event state isolated from main run

**Deferred**:
- Co-op contracts (Egg, Inc. Contracts pattern) — v2; integration shape documented
- Battle pass system — out of jam scope
- Multi-currency event tokens — defer with event template
- Advanced leaderboards (tiered/seasonal) — kit ships Simple-mode only
- Endgame depth (Egg, Inc. Artifacts / Prophecy Eggs / Mystical Eggs) — v2 playbook addendum
- Cosmetic shop (suits, outfits beyond default) — v2

## Modules to Install

Run `npx gb module-list --json` for current catalog. The kit-specific install set:

| Module | Category | Customization Notes |
|---|---|---|
| `systems/offline-progression` | systems | Wrap with kit defaults: `offlineCap = 4h` unboosted, `24h` boosted; lastSessionEnd source = `data/server-time` (not Date.now) |
| `systems/prestige` | systems | Extend with required `storyCardSlot` config (defaults to Generic Mentor); `currencyFormula` = sqrt-based default; `multiplierFormula` = `1 + currency × 0.1`; `permanentKeys` = `['lifetime_earnings', 'prestige_count', 'achievements']` |
| `systems/resource-generator` | systems | Use as-is for per-generator production accrual |
| `systems/multi-currency` | systems | Configure with exactly 3 currencies (soft / premium / prestige); kit's `idle-currency-cap-of-three` playbook lint warns on 4+ |
| `data/number-format` | data | Wraps `RundotAPI.numbers.format.incremental` for canonical K/M/B/T/Aa/Ab formatting |
| `data/storage-service` | data | Standard app-storage scope for active-run; prestige currency state mirrored to `SERVER_AUTHORITATIVE` |
| `data/server-time` | data | Source of canonical `lastSessionEnd` for offline reconciliation — prevents client-clock cheating |
| `data/analytics-service` | data | Records all events listed in Analytics Events + Monetization Analytics |
| `data/local-notifications` | data | Wraps `RundotAPI.notifications` for the 4 default notification triggers |
| `data/share-service` | data | Wraps `RundotAPI.social.shareLinkAsync` for prestige-milestone shares |
| `data/app-lifecycle` | data | Hooks `onResume`/`onPause`/`onSleep` for offline reconciliation + save persistence |
| `monetization/ads-service` | monetization | Exposes rewarded primitive only by default; interstitial-gating opt-in via config |
| `monetization/rewarded-ad-flow` | monetization | Implements readiness check + 5/day cap; surfaces the 5 placement IDs in the Rewarded Ads table |
| `monetization/interstitial-gating` | monetization | Default-OFF; enforces 4-dimension gating when creator opts in |
| `monetization/iap-purchase-flow` | monetization | Implements the 3 IAP products; subscription routing delegates to subscription-sdk |
| `monetization/subscription-sdk` | monetization | Reads `RundotAPI.iap.getSubscriptions` + `purchaseSubscription` |
| `monetization/subscription-vip` | monetization | Tier-to-benefit mapping per Subscription Products table; daily reward + offline cap multiplier per tier |
| `monetization/entitlements-service` | monetization | Reads/consumes entitlements granted by subscription benefits |
| `onboarding/ftue-engine` | onboarding | Configured per FTUE Specification subsections A and B; character + speech bubble mode |
| `onboarding/progressive-unlocks` | onboarding | Manages the 5 progressive-unlock featureKeys (`shop`, `piggy-bank`, `prestige`, `daily-gift`, `flyby-microevent`) |
| `ui/skin` | ui | Provides Skin* semantic UI components; required for all sheets, dialogs, buttons, panels |
| `ui/tab-navigation` | ui | Bottom tab bar (portrait) / side rail (landscape) |
| `ui/currency-indicator` | ui | Per-currency pill display inside CurrencyHud |
| `ui/progress-bar` | ui | ProductionBar implementation |
| `ui/leaderboard-screen` | ui | LeaderboardSheet base view |
| `ui/settings-overlay` | ui | SettingsSheet base view |
| `ui/lucide-icon-system` | ui | Semantic icon IDs (coin, gem, shop, trophy, etc.) backed by Lucide |
| `ui/bottom-sheet` | ui | Modal sheet implementation across all sheet screens |
| `ui/confirmation-dialog` | ui | Subsequent-prestige confirmation |
| `ui/countdown-timer` | ui | Free-crate cooldown, Multiplier Permit countdown |
| `juice/count-to` | juice | Counter ticker animations on currency credits and WelcomeBackModal |
| `juice/particle-burst` | juice | Piggy Bank break and prestige cutscene particles |
| `juice/screen-shake` | juice | Big-spend feedback |
| `juice/scale-tween` | juice | Tap feedback on buttons and cards |
**New kit-shipped modules — listed in Custom Systems Required below**, not in this install table. They do not yet exist on disk; building them is part of the kit deliverable. Each new module gets a full SKILL.md + install.json + src/ tree when the kit ships, at which point they will move into this table:

- `systems/idle-action-ribbon`
- `systems/idle-bulk-buy`
- `systems/idle-piggy-bank`
- `systems/idle-flyby-microevent`
- `systems/idle-themed-event`
- `systems/idle-daily-gift`
- `systems/idle-manager-cards`
- `systems/idle-debug-console`
- `asset-shared/idle-shared` (new asset-shared module for idle-genre asset templates)

Scaffold-included items (do NOT install — already in core scaffold per agent contract):
- `src/lib/utils.ts` (cn helper)
- Tailwind CSS
- `src/components/Toaster.tsx`
- `src/components/ErrorBoundary.tsx`
- `src/components/*` compatibility wrappers

## Custom Systems Required

Systems the kit needs that no existing module covers. Each becomes a kit-shipped module (the NEW rows in Modules to Install) — listed here to make scope explicit.

| Name | Category | Rationale |
|---|---|---|
| systems/idle-action-ribbon | new module (kit-shipped) | No existing module provides a 3-slot rotating CTA bar with embedded production progress; merge/order-ribbon-view is structurally similar but tied to merge mechanics. New module |
| systems/idle-bulk-buy | new module (kit-shipped) | No existing module provides the x1/x10/x100/Max segmented control with bulk-discount math; the generic Tabs/SegmentedControl semantic doesn't cover the dynamic cost preview pill behavior |
| systems/idle-piggy-bank | new module (kit-shipped) | No existing module covers premium-currency accumulator + auto-deposit-on-purchase + IAP-break flow; this is a kit-load-bearing monetization differentiator borrowed from Egg, Inc. |
| systems/idle-flyby-microevent | new module (kit-shipped) | No existing module covers random rewarded touch targets with rewarded-ad multiplier; the closest existing is `juice/floating-increment` which lacks reward semantics |
| systems/idle-themed-event | new module (kit-shipped) | No existing module covers parallel-sandbox event architecture (event state isolated from main-run state); `systems/timed-events` exists but doesn't enforce parallel-sandbox |
| systems/idle-daily-gift | new module (kit-shipped) | `retention-harness` covers basics but defaults to streak-penalty; kit needs streak-FREE rotating calendar specifically |
| systems/idle-manager-cards | new module (kit-shipped) | No existing module covers idle-manager-card collection with star rating + outfit selector; closest is `merge/item-presenter` but tied to merge semantics |
| systems/idle-debug-console | new module (kit-shipped) | New kit-specific tooling: cost-curve simulator, offline fast-forward, prestige preview, save inspector, big-number plot. These are creator tools, gated by `RundotAPI.environment.isDevelopment` |
| asset-shared/idle-shared | new module (kit-shipped) | Asset templates for idle-genre UI: card frames, currency badges, portrait frames, prestige glyphs, flyby icons. No existing shared-asset module covers idle visual templates |
| PrestigeCutscene story-card slot | custom | Inline component within `systems/prestige` module that accepts creator-authored character + body copy. Kit's prestige module is extended to require this slot |
| Idle PRD checklist skill | skill (game-bot) | New deterministic skill at `.claude/skills/idle-game-design-checklist/` that runs as a PRD compliance addendum for idle-genre projects, validating: 3-currency cap, first-prestige cutscene declared, offline cap defined, parallel-sandbox event architecture, no-forced-ads-API check |
| `playbooks/idle/prestige-loop.md` | playbook | New playbook covering idle-specific prestige best-practice (first-prestige cutscene, sqrt formula calibration, multiplier curve, permanent-keys policy) |
| `playbooks/idle/offline-accrual.md` | playbook | New playbook covering offline-cap tuning, rewarded-ad-boost UX, server-time anchoring, welcome-back modal copy guidance |
| `playbooks/idle/currency-cap-of-three.md` | playbook | New playbook with the "3 currencies max" guardrail, lint-warning rationale, escape-hatch rules for endgame v2 expansion |
| `playbooks/idle/anti-idle-events-antipattern.md` | playbook | New playbook with the anti-idle event antipattern, parallel-sandbox architecture, AdCap-vs-Idle-Frontier comparison |
| `playbooks/idle/big-number-presentation.md` | playbook | New playbook covering K/M/B/T/Aa/Ab formatting, log-scale ribbon alternative, scientific-notation antipattern |
| `playbooks/idle/manager-automation-onboarding.md` | playbook | New playbook covering first-manager-at-minute-3 beat, automation-as-gift framing, manager-card collection hook |

```json
{
  "$type": "prd-appendix",
  "schemaVersion": 1,
  "title": "Idle Jam Kit — Product Requirements",
  "uiRenderer": {
    "variantId": "neutral-base",
    "canonicalName": "Flexible Baseline",
    "rationale": "Theme-agnostic kit — creators reskin per their idle theme. Baseline renderer is honest about the kit's role as a starting point and lets creators apply their renderer of choice without fighting an opinionated default skin."
  },
  "iconPack": "lucide",
  "screens": [
    { "id": "generator-wall", "name": "GeneratorWall", "type": "root", "purpose": "Vertical list of generator cards with bulk-buy controls — the main idle surface" },
    { "id": "upgrade-detail-sheet", "name": "UpgradeDetailSheet", "type": "modal", "purpose": "Shows next 3 upgrade tiers, cost, ROI, and manager-hire CTA for a generator" },
    { "id": "manager-card-sheet", "name": "ManagerCardSheet", "type": "modal", "purpose": "Manager portrait, star rating, outfit, automation toggle" },
    { "id": "flyby-microevent-overlay", "name": "FlybyMicroeventOverlay", "type": "overlay", "purpose": "Random drifting reward target with 1x tap or 10x ad multiplier" },
    { "id": "welcome-back-modal", "name": "WelcomeBackModal", "type": "full-screen", "purpose": "Offline accrual counter + Collect / Watch-ad-for-2x CTAs" },
    { "id": "shop-screen", "name": "ShopScreen", "type": "root", "purpose": "3-product Runbucks shop (Coin Pack S, Piggy Bank break, Multiplier Permit)" },
    { "id": "iap-purchase-confirm-sheet", "name": "IapPurchaseConfirmSheet", "type": "modal", "purpose": "Runbucks purchase confirmation" },
    { "id": "piggy-bank-break-sheet", "name": "PiggyBankBreakSheet", "type": "modal", "purpose": "Piggy Bank fill display + break for 199 Runbucks CTA" },
    { "id": "prestige-screen", "name": "PrestigeScreen", "type": "root", "purpose": "Current multiplier, prestige currency balance, reset CTA" },
    { "id": "prestige-cutscene", "name": "PrestigeCutscene", "type": "full-screen", "purpose": "First-prestige story-card narrative beat (required slot, creator-overridable)" },
    { "id": "profile-screen", "name": "ProfileScreen", "type": "root", "purpose": "Player profile + leaderboard + daily gift + settings + debug console" },
    { "id": "daily-gift-sheet", "name": "DailyGiftSheet", "type": "modal", "purpose": "Streak-free 7-day rotating calendar with today's reward" },
    { "id": "leaderboard-sheet", "name": "LeaderboardSheet", "type": "modal", "purpose": "Lifetime prestige leaderboard (Simple mode, top 100 + your rank)" },
    { "id": "settings-sheet", "name": "SettingsSheet", "type": "modal", "purpose": "Audio + notification toggles; platform-managed account link" },
    { "id": "ftue-overlay", "name": "FtueOverlay", "type": "overlay", "purpose": "Character + speech bubble spotlight FTUE steps" },
    { "id": "debug-console-overlay", "name": "DebugConsoleOverlay", "type": "overlay", "purpose": "Dev-only creator tools: cost-curve sim, offline fast-forward, prestige preview, save inspector, big-number plot" }
  ],
  "moduleIds": [
    "systems/offline-progression",
    "systems/prestige",
    "systems/resource-generator",
    "systems/multi-currency",
    "data/number-format",
    "data/storage-service",
    "data/server-time",
    "data/analytics-service",
    "data/local-notifications",
    "data/share-service",
    "data/app-lifecycle",
    "monetization/ads-service",
    "monetization/rewarded-ad-flow",
    "monetization/interstitial-gating",
    "monetization/iap-purchase-flow",
    "monetization/subscription-sdk",
    "monetization/subscription-vip",
    "monetization/entitlements-service",
    "onboarding/ftue-engine",
    "onboarding/progressive-unlocks",
    "ui/skin",
    "ui/tab-navigation",
    "ui/currency-indicator",
    "ui/progress-bar",
    "ui/leaderboard-screen",
    "ui/settings-overlay",
    "ui/lucide-icon-system",
    "ui/bottom-sheet",
    "ui/confirmation-dialog",
    "ui/countdown-timer",
    "juice/count-to",
    "juice/particle-burst",
    "juice/screen-shake",
    "juice/scale-tween"
  ],
  "iconNames": [
    "coin",
    "gem",
    "crown",
    "shop",
    "trophy",
    "gift",
    "flame",
    "chevron-right",
    "play",
    "chart-line",
    "users",
    "settings",
    "bell",
    "sparkles",
    "rotate-ccw"
  ],
  "iapProducts": [
    { "productId": "coin_pack_s", "displayName": "Coin Pack S", "price": "100", "contents": "50000 soft currency + 25 premium currency", "repeatable": "Repeatable" },
    { "productId": "piggy_bank_break", "displayName": "Break Piggy Bank", "price": "199", "contents": "Accumulated premium currency (variable)", "repeatable": "Repeatable" },
    { "productId": "multiplier_permit", "displayName": "Multiplier Permit (24h)", "price": "299", "contents": "24-hour 2x soft production multiplier", "repeatable": "Repeatable" }
  ],
  "rewardedAds": [
    { "placementId": "offline_boost_2x", "trigger": "WelcomeBackModal Watch-ad CTA", "reward": "2x offline accumulation" },
    { "placementId": "flyby_10x", "trigger": "FlybyMicroeventOverlay Watch-ad CTA", "reward": "10x flyby base reward" },
    { "placementId": "daily_gift_2x", "trigger": "DailyGiftSheet Double-today CTA", "reward": "2x today's daily gift" },
    { "placementId": "speedup_skip", "trigger": "UpgradeDetailSheet Skip-with-ad CTA (cycle < 5 min)", "reward": "1 cycle of production granted" },
    { "placementId": "free_crate_skip", "trigger": "Free-crate cooldown screen (creator-enabled)", "reward": "1 free-crate reward" }
  ],
  "subscriptionTiers": [
    { "tier": "CORE", "benefits": "No interstitials; 1.5x offline cap (6h)", "dailyReward": "50 premium currency", "multiplier": "1.5x" },
    { "tier": "PLUS", "benefits": "+ Exclusive Mentor portrait; 2x offline cap (8h)", "dailyReward": "100 premium currency", "multiplier": "2x" },
    { "tier": "PRIME", "benefits": "+ Skip flyby cooldowns; 3x offline cap (12h); +1 manager slot", "dailyReward": "200 premium currency", "multiplier": "3x" },
    { "tier": "ULTIMATE", "benefits": "+ 24h offline cap; daily Piggy Bank fill bonus; exclusive prestige glyph", "dailyReward": "500 premium currency", "multiplier": "5x" }
  ],
  "excludedIntegrations": [
    "interstitial-ads-in-default-kit",
    "liveops-monetization-in-v1",
    "co-op-contracts-in-v1",
    "realtime-multiplayer"
  ]
}
```
