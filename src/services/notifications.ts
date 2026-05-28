/**
 * NOTIFICATIONS service — local re-engagement reminders.
 *
 * Contract: docs/sdk-wiring.md § NOTIFICATIONS. Wraps
 * `RundotGameAPI.notifications`. The kit ships five default triggers with a
 * stable ID namespace (`kit_*`) so the auto-cancel-on-open sweep can find and
 * clear them without touching a creator's own notifications.
 *
 * Best-effort throughout (contract): notifications are NOT load-bearing. If
 * scheduling fails (permission denied, transport error) the game must keep
 * working — every call is wrapped and swallows its error. We never throw, and
 * we never prompt for permission as a side effect: scheduling is skipped
 * silently when `isLocalNotificationsEnabled()` is false. Enabling notifications
 * happens only through the explicit Settings toggle ({@link setNotificationsEnabled}).
 *
 * Copy rule (docs/idle-design.md rule 6): positive framing only. The default
 * templates below are positive-framed; the wrapper does not enforce framing on
 * creator overrides (that's a review-checklist concern).
 */
import RundotGameAPI from '@series-inc/rundot-game-sdk/api';
import { catchVoid } from './_runtime';

/** The five default notification triggers the kit wires. */
export type KitNotificationId =
  | 'offline_cap_full'
  | 'daily_gift_ready'
  | 'prestige_unlock_predicted'
  | 'event_starting'
  | 'simulation_recipe_complete';

/** Stable, namespaced SDK id for a kit trigger (for the cancel sweep). */
function sdkId(id: KitNotificationId): string {
  return `kit_${id}`;
}

interface TriggerTemplate {
  /** Whether this trigger is scheduled by default. */
  enabled: boolean;
  title: string;
  body: string;
  /** Default delay in seconds (a creator override or call-site value wins). */
  defaultDelaySeconds: number;
}

/** Positive-framed default copy + cadence per the contract table. */
const DEFAULT_TEMPLATES: Record<KitNotificationId, TriggerTemplate> = {
  offline_cap_full: {
    enabled: true,
    title: 'Your factories are full!',
    body: 'Come collect what they made.',
    defaultDelaySeconds: 4 * 60 * 60, // 4h offline cap
  },
  daily_gift_ready: {
    enabled: true,
    title: 'Daily gift ready!',
    body: "Today's reward is waiting.",
    defaultDelaySeconds: 24 * 60 * 60,
  },
  prestige_unlock_predicted: {
    enabled: true,
    title: 'Prestige is close!',
    body: 'Trade your run for permanent power.',
    defaultDelaySeconds: 120 * 60,
  },
  event_starting: {
    enabled: false, // opt-in: only when the themed-event module is enabled
    title: 'Event starting soon!',
    body: "Don't miss the rewards.",
    defaultDelaySeconds: 60 * 60,
  },
  simulation_recipe_complete: {
    enabled: true,
    title: 'Recipe complete!',
    body: 'Tap to collect.',
    defaultDelaySeconds: 60 * 60,
  },
};

/** Per-trigger override a creator can pass to {@link scheduleKitNotification}. */
export interface KitNotificationOverride {
  enabled?: boolean;
  title?: string;
  body?: string;
  delaySeconds?: number;
}

/**
 * Schedule one of the kit's default notifications. Best-effort: returns the
 * scheduled id on success, or `null` if it was skipped (disabled, permission
 * off) or failed. Never throws.
 *
 * The merge order for copy/delay is: call-site `override` > default template.
 */
export async function scheduleKitNotification(
  id: KitNotificationId,
  override: KitNotificationOverride = {},
): Promise<string | null> {
  const template = DEFAULT_TEMPLATES[id];
  const enabled = override.enabled ?? template.enabled;
  if (!enabled) return null;

  try {
    const permitted = await RundotGameAPI.notifications.isLocalNotificationsEnabled();
    if (!permitted) return null; // skip silently — no nag, no permission loop
  } catch (err) {
    console.warn(`[kit/sdk] notifications:permission-check ${id}:`, err);
    return null;
  }

  const title = override.title ?? template.title;
  const body = override.body ?? template.body;
  const delaySeconds = override.delaySeconds ?? template.defaultDelaySeconds;

  try {
    const scheduled = await RundotGameAPI.notifications.scheduleAsync(
      title,
      body,
      delaySeconds,
      sdkId(id),
    );
    return scheduled ?? null;
  } catch (err) {
    console.warn(`[kit/sdk] notifications:schedule ${id}:`, err);
    return null;
  }
}

/**
 * Cancel a single kit notification by id. Best-effort, fire-and-forget — used
 * when the player completes the associated task (e.g. claims the daily gift).
 */
export function cancelKitNotification(id: KitNotificationId): void {
  catchVoid(
    RundotGameAPI.notifications.cancelNotification(sdkId(id)),
    `notifications:cancel ${id}`,
  );
}

/**
 * Cancel every pending notification in the kit's namespace. Called on
 * `lifecycles.onResume` so players aren't woken by a reminder they already
 * actioned by opening the app. Best-effort: a failed enumeration or cancel is
 * logged and swallowed.
 */
export async function cancelAllKitNotifications(): Promise<void> {
  let pending: Array<{ id: string }>;
  try {
    pending = await RundotGameAPI.notifications.getAllScheduledLocalNotifications();
  } catch (err) {
    console.warn('[kit/sdk] notifications:enumerate:', err);
    return;
  }
  for (const n of pending) {
    if (typeof n.id === 'string' && n.id.startsWith('kit_')) {
      catchVoid(
        RundotGameAPI.notifications.cancelNotification(n.id),
        `notifications:cancel-sweep ${n.id}`,
      );
    }
  }
}

/** Whether local notifications are currently permitted. Best-effort: false on error. */
export async function areNotificationsEnabled(): Promise<boolean> {
  try {
    return await RundotGameAPI.notifications.isLocalNotificationsEnabled();
  } catch (err) {
    console.warn('[kit/sdk] notifications:isEnabled:', err);
    return false;
  }
}

/**
 * Toggle local notifications. Only ever called from the explicit Settings
 * toggle — never automatically. Best-effort: returns the resulting state, or
 * the requested state optimistically if the SDK call fails.
 */
export async function setNotificationsEnabled(enabled: boolean): Promise<boolean> {
  try {
    await RundotGameAPI.notifications.setLocalNotificationsEnabled(enabled);
    return enabled;
  } catch (err) {
    console.warn('[kit/sdk] notifications:setEnabled:', err);
    return enabled;
  }
}
