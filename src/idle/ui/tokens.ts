/**
 * Shared visual tokens for kit UI components.
 *
 * Components read these instead of hardcoding colors/spacing, so a creator
 * reskins the whole kit by overriding the CSS custom properties (defined in
 * the demo theme) rather than editing component files. Each token falls back
 * to a neutral default when the property isn't set — the kit is theme-agnostic
 * (docs/idle-design.md: Flexible Baseline renderer).
 */
export const tokens = {
  colorSoft: 'var(--kit-color-soft, #f5c542)',
  colorPremium: 'var(--kit-color-premium, #4ad6c0)',
  colorPrestige: 'var(--kit-color-prestige, #b58cff)',
  colorBg: 'var(--kit-color-bg, #14161c)',
  colorSurface: 'var(--kit-color-surface, #1e222c)',
  colorSurfaceAlt: 'var(--kit-color-surface-alt, #262b38)',
  colorText: 'var(--kit-color-text, #f4f6fb)',
  colorTextDim: 'var(--kit-color-text-dim, #9aa3b5)',
  colorAccent: 'var(--kit-color-accent, #5b8cff)',
  colorAccentText: 'var(--kit-color-accent-text, #ffffff)',
  colorDisabled: 'var(--kit-color-disabled, #3a4150)',
  radius: 'var(--kit-radius, 12px)',
  radiusSm: 'var(--kit-radius-sm, 8px)',
  gap: 'var(--kit-gap, 12px)',
  // Game-scene map backdrop (creators override per theme).
  colorSceneSky: 'var(--kit-color-scene-sky, #1b2030)',
  colorSceneGround: 'var(--kit-color-scene-ground, #20262e)',
} as const;
