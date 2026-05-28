/**
 * Slow Pour — the demo's coffee-roastery generator progression.
 *
 * Six tiers from a camp kettle to a micro-lot estate. Costs grow ~1.15× per
 * level; base rates and manager costs escalate so the first manager lands around
 * minute 3 (docs/idle-design.md rule 4) and a satisfying first prestige is
 * reachable in a short demo session. Creators retune or replace these freely.
 */
import type { GeneratorDef } from '../../idle/game/types';

export const SLOW_POUR_GENERATORS: readonly GeneratorDef[] = [
  {
    id: 'camp_kettle',
    icon: '🫖',
    name: 'Camp Kettle',
    baseCost: 50,
    costMultiplier: 1.15,
    baseRate: 1,
    baseDurationSeconds: 3,
    managerHireCost: 1000,
  },
  {
    id: 'french_press',
    icon: '🍵',
    name: 'French Press',
    baseCost: 500,
    costMultiplier: 1.15,
    baseRate: 8,
    baseDurationSeconds: 3,
    managerHireCost: 5000,
  },
  {
    id: 'drip_brewer',
    icon: '☕',
    name: 'Drip Brewer',
    baseCost: 6_000,
    costMultiplier: 1.15,
    baseRate: 50,
    baseDurationSeconds: 4,
    managerHireCost: 60_000,
  },
  {
    id: 'espresso_bar',
    icon: '☕',
    name: 'Espresso Bar',
    baseCost: 70_000,
    costMultiplier: 1.15,
    baseRate: 320,
    baseDurationSeconds: 5,
    managerHireCost: 700_000,
  },
  {
    id: 'drum_roaster',
    icon: '🔥',
    name: 'Drum Roaster',
    baseCost: 900_000,
    costMultiplier: 1.15,
    baseRate: 2_200,
    baseDurationSeconds: 6,
    managerHireCost: 9_000_000,
  },
  {
    id: 'microlot_estate',
    icon: '🌱',
    name: 'Micro-Lot Estate',
    baseCost: 13_000_000,
    costMultiplier: 1.15,
    baseRate: 15_000,
    baseDurationSeconds: 8,
    managerHireCost: 130_000_000,
  },
];
