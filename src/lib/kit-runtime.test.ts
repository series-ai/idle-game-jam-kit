import { describe, it, expect } from 'vitest';
import {
  validateKitConfig,
  KitConfigError,
  MODULE_DEPENDENCIES,
  type KitModuleConfig,
} from './kit-runtime';

/** Build a fully-enabled config, then apply overrides. */
function configWith(overrides: Partial<KitModuleConfig> = {}): KitModuleConfig {
  const allOn = Object.keys(MODULE_DEPENDENCIES).reduce((acc, id) => {
    acc[id as keyof KitModuleConfig] = true;
    return acc;
  }, {} as KitModuleConfig);
  return { ...allOn, ...overrides };
}

describe('validateKitConfig', () => {
  it('passes when every enabled module has its dependencies enabled', () => {
    expect(() => validateKitConfig(configWith())).not.toThrow();
  });

  it('passes when an optional leaf module is disabled', () => {
    // decisionWindow has no dependents; turning it off breaks nothing.
    expect(() => validateKitConfig(configWith({ decisionWindow: false }))).not.toThrow();
  });

  it('passes when a leaf module with no dependents (flyby) is disabled', () => {
    expect(() => validateKitConfig(configWith({ flyby: false }))).not.toThrow();
  });

  it('throws KitConfigError when piggyBank is on but currency is off', () => {
    expect(() => validateKitConfig(configWith({ currency: false, piggyBank: false, offlineProgress: false, prestige: false, dailyGift: false, managerCards: false }))).not.toThrow();
    // currency off but piggyBank still on → conflict
    expect(() =>
      validateKitConfig(
        configWith({ currency: false, offlineProgress: false, prestige: false, dailyGift: false, managerCards: false }),
      ),
    ).toThrow(KitConfigError);
  });

  it('names both the enabled module and its missing dependency in the error', () => {
    let caught: KitConfigError | undefined;
    try {
      validateKitConfig(configWith({ bigNumber: false }));
    } catch (err) {
      caught = err as KitConfigError;
    }
    expect(caught).toBeInstanceOf(KitConfigError);
    // bigNumber is required by currency and piggyBank — message must name the conflict.
    expect(caught!.message).toContain('bigNumber');
    expect(caught!.message).toMatch(/currency|piggyBank/);
  });

  it('reports every violated dependency, not just the first', () => {
    let caught: KitConfigError | undefined;
    try {
      // currency off while four dependents remain on
      validateKitConfig(configWith({ currency: false }));
    } catch (err) {
      caught = err as KitConfigError;
    }
    expect(caught).toBeInstanceOf(KitConfigError);
    // offlineProgress, prestige, piggyBank, dailyGift, managerCards all require currency
    expect(caught!.message).toContain('offlineProgress');
    expect(caught!.message).toContain('prestige');
    expect(caught!.message).toContain('piggyBank');
    expect(caught!.message).toContain('dailyGift');
    expect(caught!.message).toContain('managerCards');
  });

  it('does not flag a disabled module that itself depends on something', () => {
    // prestige off + currency off: prestige is disabled so its dep is moot;
    // but currency's other dependents are also off here.
    expect(() =>
      validateKitConfig(
        configWith({
          prestige: false,
          currency: false,
          bigNumber: false,
          offlineProgress: false,
          piggyBank: false,
          dailyGift: false,
          managerCards: false,
        }),
      ),
    ).not.toThrow();
  });
});

describe('MODULE_DEPENDENCIES', () => {
  it('encodes the documented dependency graph', () => {
    expect(MODULE_DEPENDENCIES.bigNumber).toEqual([]);
    expect(MODULE_DEPENDENCIES.currency).toEqual(['bigNumber']);
    expect(MODULE_DEPENDENCIES.offlineProgress).toEqual(['currency']);
    expect(MODULE_DEPENDENCIES.actionRibbon).toEqual([]);
    expect(MODULE_DEPENDENCIES.prestige).toEqual(['currency']);
    expect([...MODULE_DEPENDENCIES.piggyBank].sort()).toEqual(['bigNumber', 'currency']);
    expect(MODULE_DEPENDENCIES.flyby).toEqual([]);
    expect(MODULE_DEPENDENCIES.dailyGift).toEqual(['currency']);
    expect(MODULE_DEPENDENCIES.managerCards).toEqual(['currency']);
    expect(MODULE_DEPENDENCIES.decisionWindow).toEqual([]);
  });
});
