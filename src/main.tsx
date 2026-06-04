// Importing kit.config runs validateKitConfig() at boot. A bad module-flag
// combination throws a named KitConfigError here — before any UI mounts —
// rather than failing only in the test suite. Kept first so it runs before
// anything else initializes. See docs/toggling-modules.md.
import './kit.config';
import './index.css';
import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { theme, applyTheme } from './theme';
import { installUnhandledRejectionGuard } from './services/_runtime';
import { track } from './services/analytics';

// Last-resort net so a single missed .catch() on an SDK call can't crash the
// host. Per-call wrapping in src/services/* is still the real defense.
installUnhandledRejectionGuard();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('[idle-game-jam-kit] Root element not found');
}

const root = createRoot(rootElement);

const render = (node: ReactNode) => {
  root.render(<StrictMode>{node}</StrictMode>);
};

applyTheme(theme);

render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);

// Game lifecycle (pause/resume/save) is owned by useGameRuntime; this is just
// the boot beacon. track() is fire-and-forget and self-catching.
track('game_opened', { entry_point: 'boot' });
