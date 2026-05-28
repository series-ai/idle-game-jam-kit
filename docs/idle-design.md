# Idle Game Design Playbook

**Status:** Skeleton. To be fleshed out in Phase 2. Source material is `docs/prd.md`'s Research Insights section and the three competitor teardowns the PRD was built from (Idle Frontier, AdVenture Capitalist, Egg, Inc.).

The goal of this doc: any agent harness or human creator coming into this kit reads this first to learn idle-game design canon (what works) and antipatterns (what kills the experience). Distilled from research, opinionated.

---

## Planned sections (Phase 2 fills these in)

1. **The canonical core loop** — Open → claim offline → scan ribbon → buy / upgrade → optional rewarded-ad boost → close. 90s–4min session length target.
2. **Currency design** — 3 currencies only. Soft (cash), premium (gems), prestige (souls). Why 4+ kills trust.
3. **Generators and cost curves** — Exponential growth (~1.07× to ~1.15× per unit). Bulk-buy x1 / x10 / x100 / Max as table stakes.
4. **Manager / automation onboarding** — First manager hire at minute ~3 is the genre's most-cited single design choice. Why earlier or later is wrong.
5. **Prestige loop** — Soft reset for permanent multiplier. The **first prestige needs a narrative beat** — story-card, cutscene, NPC line. Numeric reset = punitive; story reset = milestone. Required kit slot.
6. **Offline accrual** — 2–4 hour default cap, 18–24 hours with rewarded-ad boost. Welcome-back modal is the daily-driver retention mechanic.
7. **Microevent retention** — Drone/dove/flyby fly-in every 1–5 min, tap for small reward, optional rewarded-ad multiplier. Cheapest re-engagement signal in the genre.
8. **Streak-FREE daily gift** — Reward per 24h, no penalty for missed days. **Streak penalty is wrong for the genre's long-tail passive audience.**
9. **Big-number presentation** — K / M / B / T / Aa / Ab / ... Players "read the velocity" not the label. Avoid scientific number names past quintillion.
10. **Monetization** — Rewarded ads opt-in (never forced), piggy-bank accumulator pattern (loss aversion masterclass), transparent dollar pricing. Three IAP slots: currency pack, accumulator unlock, time-skip.
11. **Anti-idle events antipattern** — Events that scale faster than passive accrual force active play and break the genre promise. Use **parallel-sandbox** event architecture (Egg Inc. pattern), never time-pressured.
12. **Cosmetic + collection axes** — Manager star ratings, outfit unlocks, badges. Single non-extractable progression that signals long-tenure player identity.

---

## Antipatterns (research-evidenced — call these out in PRDs, plan reviews, and code review)

- **Forced ads injected into UI navigation.** The 2026 AdCap cautionary tale. Lifetime 4.72★ collapsed to trailing-30d ~2.3★. The kit's `src/services/ads.ts` exposes only rewarded primitives — no forced-ad function exists.
- **More than 3 visible currencies.** Idle Frontier's "shady transaction practices" review cluster. The kit's `currency` module hard-warns on 4+.
- **Anti-idle events.** Events that scale faster than card drops force active play and spend. The kit's themed-event module (when built) enforces parallel-sandbox architecture.
- **No first-prestige narrative beat.** Numeric resets feel punitive. The kit's `prestige` module declares a required story-card slot.
- **Streak-penalty daily logins.** Wrong audience. Long-tail idle players want patient ownership, not daily-active grinding.
- **Hidden currency conversion rates.** Trust kills conversion more than price.
- **Auto-renewing two-tier subscription without clear differentiation.** Idle Frontier's VIP + Premium daily review cluster.

---

## Source citations

When fleshing out the sections above, cite the primary source the canon or antipattern is drawn from. Format:

> **Manager hire at minute ~3** — *AdVenture Capitalist* (Hyper Hippo, GDC 2016 postmortem; teardown in `docs/prd.md` → Research Insights). The genius is putting the moment late enough that the player has earned manual-click friction; removing friction is then a *gift*, not a default.

The research lives in `docs/prd.md`. Cite the specific section that backs each claim. Comp game names appear in citations only — never in code, module names, or demo content (per the no-copyrighted-names rule).
