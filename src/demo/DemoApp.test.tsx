/**
 * The Prestige tab is module-gated: when prestige is off it must not appear in
 * the nav (an empty tab would be a dead end). Non-module tabs are always shown.
 * Full in-app tab behavior is exercised in the browser e2e.
 */
import { describe, it, expect } from 'vitest';
import type { ModuleId } from '../lib/kit-runtime';
import { TABS, visibleTabs } from './DemoApp';

const ids = (isEnabled: (id: ModuleId) => boolean) =>
  visibleTabs(TABS, isEnabled).map((t) => t.id);

describe('visibleTabs', () => {
  it('hides the Prestige tab when prestige is disabled', () => {
    expect(ids(() => false)).not.toContain('prestige');
  });

  it('shows the Prestige tab when prestige is enabled', () => {
    expect(ids((id) => id === 'prestige')).toContain('prestige');
  });

  it('always keeps tabs that are not tied to a module', () => {
    expect(ids(() => false)).toEqual(expect.arrayContaining(['play', 'shop', 'profile']));
  });
});
