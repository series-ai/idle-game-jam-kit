/**
 * Boot wiring: loading the app entry runs the kit-config validator, so a bad
 * flag combination fails loud at boot rather than only in the test suite.
 *
 * App is stubbed to null so kit.config is reached ONLY through main.tsx's own
 * import — this isolates the boot-entry wiring from the (incidental) fact that
 * gated components also import kit.config. validateKitConfig's actual throw-on-
 * conflict behavior is covered by kit-runtime.test.ts / smoke.test.ts; here we
 * prove the boot path calls it and surfaces its throw.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('./App', () => ({ default: () => null }));
vi.mock('./services/analytics', () => ({ track: vi.fn(), funnel: vi.fn() }));
vi.mock('./services/_runtime', () => ({ installUnhandledRejectionGuard: vi.fn() }));
vi.mock('./theme', () => ({ theme: {}, applyTheme: vi.fn() }));
vi.mock('./components/ErrorBoundary', () => ({
  ErrorBoundary: ({ children }: { children: unknown }) => children,
}));

describe('app boot validation', () => {
  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML = '<div id="root"></div>';
  });

  it('boots without throwing under the shipped (valid) config', async () => {
    await expect(import('./main')).resolves.toBeDefined();
  });

  it('fails loud at boot when a module flag combination is invalid', async () => {
    vi.doMock('./lib/kit-runtime', async (importOriginal) => {
      const actual = await importOriginal<typeof import('./lib/kit-runtime')>();
      return {
        ...actual,
        validateKitConfig: () => {
          throw new actual.KitConfigError('synthetic dependency conflict');
        },
      };
    });
    await expect(import('./main')).rejects.toThrow(/synthetic dependency conflict/);
    vi.doUnmock('./lib/kit-runtime');
  });
});
