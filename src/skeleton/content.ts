// src/skeleton/content.ts
import type { GeneratorDef } from '../idle/game/types';

/**
 * The skeleton's one generator. Generic placeholder naming on purpose — this is
 * a placeholder to replace with your own content. baseCost == STARTING_SOFT (50) so
 * the first buy is immediately affordable; managerHireCost is low so a player can
 * automate quickly and see offline accrual in the welcome-back modal.
 */
export const SKELETON_GENERATOR: GeneratorDef = {
  id: 'generator',
  name: 'Generator',
  icon: '⚙️',
  baseCost: 50,
  costMultiplier: 1.15,
  baseRate: 1,
  baseDurationSeconds: 3,
  managerHireCost: 200,
};
