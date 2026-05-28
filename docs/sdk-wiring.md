# Rundot SDK Wiring

Opinionated default contract for each Rundot SDK surface the kit pre-wires.

**Status:** Skeleton. Section list is locked; per-surface contracts fleshed out in Phase 2. Implementation lands in Phase 4.

Source of truth for the SDK API surface itself: [`.rundot-docs/rundot-developer-platform/api/`](../.rundot-docs/rundot-developer-platform/api/).

---

## Wrapper pattern

All SDK calls in this kit go through `src/services/<surface>.ts`. App and demo code must **never** call `RundotGameAPI.*` directly.

```typescript
// src/services/storage.ts (target shape — not yet implemented)
import { RundotGameAPI } from '@series-inc/rundot-game-sdk'

export async function loadSave(): Promise<KitSaveState> {
  const raw = await RundotGameAPI.appStorage.get('save')
  if (!raw) return defaultSaveState()
  return parseKitSaveState(raw)  // throws on schema mismatch — fail loud
}

// Best-effort writes are allowed when annotated:
// best-effort: analytics flushes don't gate the user-visible UX
RundotGameAPI.analytics.track('event_name', { ... }).catch(() => {})
```

---

## Per-surface contracts (skeleton)

### STORAGE

- Default: `RundotGameAPI.appStorage` for local-first state; `SERVER_AUTHORITATIVE` for prestige currency + soul-egg-equivalent + IAP receipts
- Save schema versioned with kit version; schema migrations land in `src/services/storage-migrations/`
- Fail-loud: schema mismatch throws; no silent default-substitution

### BIGNUMBERS

- Wraps `RundotGameAPI.bigNumbers` for arithmetic
- Kit exposes a presentation-layer formatter that the SDK's raw arithmetic feeds into

### BUILDING_TIMERS

- Generator ticks use `RundotGameAPI.buildingTimers` where possible
- Offline accrual computed via `RundotGameAPI.time.getServerTime()` deltas

### NOTIFICATIONS

- 5 default scheduled triggers fired by the kit:
  1. Offline cap full (2–4h after close, depending on cap)
  2. Prestige unlock (when accumulated bonus crosses prestige threshold)
  3. Event start (when themed-event module is on)
  4. Event end -1h (when themed-event module is on)
  5. Daily gift available (24h cycle)
- All optional — silent-deny if the user hasn't granted permission, no nag

### LEADERBOARD

- Simple mode (lifetime) by default
- Event leaderboards layer on top when themed-event module is on
- Default leaderboard key: `prestige_count`

### ADS

- **Rewarded only.** No forced-ad function exists in this service. This is intentional and load-bearing — the 2026 AdCap cautionary tale.
- 3 default call sites: 2× offline boost, flyby microevent multiplier, free-crate skip
- Service exposes `presentRewardedAd(placement: KitRewardedPlacement): Promise<{ rewarded: boolean }>` and nothing else

### PURCHASES / SHOP

- 3 default IAP slots: currency pack, piggy-bank-unlock, time-skip
- Transparent pricing (always show both gem-amount and dollar-amount)
- Subscription support (2-tier max — see PRD)

### SHARING

- Default trigger: prestige milestone (every Nth prestige). Share template includes "I just prestiged for the Nth time" string with a deeplink

### ANALYTICS

- Idle-specific events pre-wired:
  - `first_manager_hired_at`
  - `first_prestige_at`
  - `prestige_count`
  - `time_to_first_prestige`
  - `offline_cap_overflow_count`
  - `rewarded_ad_engagement_rate`
  - `iap_funnel_piggy_bank_full`
- Best-effort fire-and-forget (annotated)

### SERVER_AUTHORITATIVE

- Used for prestige currency, soul-egg-equivalent, contract progress (when co-op contracts ship in v2)
- Implementation pattern: client predicts, server confirms, reconciliation is fail-loud

### ENERGY_SYSTEM

- **Default off.** Egg, Inc.'s subversion: energy should not be a personal gate in the kit. If a creator opts in via `kit.config.ts`, document the social/cooperative-only use pattern in the module's local README.

---

## Out of scope (defer to v2 or never)

- `ACCESS_GATE`, `EXPERIMENTS`, `ENVIRONMENT` — touchpoint surfaces; not pre-wired by the kit
- `AI` — not part of the idle genre canon; creators add if needed
- `GACHA_SYSTEM` — adjacent to manager cards but distinct gameplay; not pre-wired in v1
- `MULTIPLAYER` — co-op contracts deferred to v2 per PRD
- `UGC`, `VIDEO`, `HAPTICS`, `IN_APP_MESSAGING` — creator-elective

---

## Adding a new SDK surface

When you need a Rundot surface the kit doesn't wrap:

1. Read the matching `.rundot-docs/rundot-developer-platform/api/<NAME>.md` first
2. Create `src/services/<surface>.ts` following the wrapper pattern above
3. Document the contract in this file (fail-loud rules, defaults, opt-outs)
4. Add tests in `src/services/__tests__/`
5. Add a flag in `src/kit.config.ts` if the service should be toggleable
