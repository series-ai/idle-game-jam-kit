import { describe, it, expect } from 'vitest';
import { kitConfig } from './kit.config';
import { MODULE_DEPENDENCIES, validateKitConfig } from './lib/kit-runtime';

describe('kitConfig', () => {
  it('declares a flag for every known module', () => {
    const configured = Object.keys(kitConfig.modules).sort();
    const known = Object.keys(MODULE_DEPENDENCIES).sort();
    expect(configured).toEqual(known);
  });

  it('ships a valid default configuration (boot validator does not throw)', () => {
    expect(() => validateKitConfig(kitConfig.modules)).not.toThrow();
  });

  it('defaults the core loop on and the optional parts off', () => {
    expect(kitConfig.modules.bigNumber).toBe(true);
    expect(kitConfig.modules.currency).toBe(true);
    expect(kitConfig.modules.offlineProgress).toBe(true);
    expect(kitConfig.modules.prestige).toBe(false);
    expect(kitConfig.modules.piggyBank).toBe(false);
    expect(kitConfig.modules.decisionWindow).toBe(false);
  });
});
