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
    art: '/businesses/camp_kettle.png',
    scene: { x: 0.25, y: 0.12 },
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
    art: '/businesses/french_press.png',
    scene: { x: 0.7, y: 0.26 },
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
    art: '/businesses/drip_brewer.png',
    scene: { x: 0.28, y: 0.42 },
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
    art: '/businesses/espresso_bar.png',
    scene: { x: 0.72, y: 0.56 },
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
    art: '/businesses/drum_roaster.png',
    scene: { x: 0.3, y: 0.72 },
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
    art: '/businesses/microlot_estate.png',
    scene: { x: 0.7, y: 0.88 },
    icon: '🌱',
    name: 'Micro-Lot Estate',
    baseCost: 13_000_000,
    costMultiplier: 1.15,
    baseRate: 15_000,
    baseDurationSeconds: 8,
    managerHireCost: 130_000_000,
  },
];
