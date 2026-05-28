import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('@series-inc/rundot-game-sdk/api', () => import('../__mocks__/rundot-game-sdk'));

import RundotGameAPI, { resetRundotMock } from '../__mocks__/rundot-game-sdk';
import {
  scheduleKitNotification,
  cancelKitNotification,
  cancelAllKitNotifications,
  areNotificationsEnabled,
  setNotificationsEnabled,
} from '../notifications';

beforeEach(() => {
  resetRundotMock();
});

describe('scheduleKitNotification', () => {
  it('schedules an enabled trigger with the namespaced id', async () => {
    const id = await scheduleKitNotification('daily_gift_ready');
    expect(id).toBe('kit_daily_gift_ready');
    expect(RundotGameAPI.notifications.scheduleAsync).toHaveBeenCalledWith(
      'Daily gift ready!',
      "Today's reward is waiting.",
      24 * 60 * 60,
      'kit_daily_gift_ready',
    );
  });

  it('skips a trigger disabled by default (event_starting) without scheduling', async () => {
    const id = await scheduleKitNotification('event_starting');
    expect(id).toBeNull();
    expect(RundotGameAPI.notifications.scheduleAsync).not.toHaveBeenCalled();
  });

  it('honors call-site overrides for copy and delay', async () => {
    await scheduleKitNotification('event_starting', {
      enabled: true,
      title: 'Festival!',
      body: 'Join the fun.',
      delaySeconds: 42,
    });
    expect(RundotGameAPI.notifications.scheduleAsync).toHaveBeenCalledWith(
      'Festival!',
      'Join the fun.',
      42,
      'kit_event_starting',
    );
  });

  it('skips silently when permission is off (no schedule call)', async () => {
    RundotGameAPI.notifications.isLocalNotificationsEnabled.mockResolvedValue(false);
    const id = await scheduleKitNotification('daily_gift_ready');
    expect(id).toBeNull();
    expect(RundotGameAPI.notifications.scheduleAsync).not.toHaveBeenCalled();
  });

  it('returns null and does not throw when scheduling fails (best-effort)', async () => {
    RundotGameAPI.notifications.scheduleAsync.mockRejectedValueOnce(new Error('denied'));
    await expect(scheduleKitNotification('daily_gift_ready')).resolves.toBeNull();
  });
});

describe('cancelAllKitNotifications', () => {
  it('cancels only kit-namespaced notifications', async () => {
    RundotGameAPI.notifications.getAllScheduledLocalNotifications.mockResolvedValueOnce([
      { id: 'kit_daily_gift_ready' },
      { id: 'creator_custom_thing' },
      { id: 'kit_offline_cap_full' },
    ]);
    await cancelAllKitNotifications();
    expect(RundotGameAPI.notifications.cancelNotification).toHaveBeenCalledWith('kit_daily_gift_ready');
    expect(RundotGameAPI.notifications.cancelNotification).toHaveBeenCalledWith('kit_offline_cap_full');
    expect(RundotGameAPI.notifications.cancelNotification).not.toHaveBeenCalledWith('creator_custom_thing');
  });

  it('swallows an enumeration failure', async () => {
    RundotGameAPI.notifications.getAllScheduledLocalNotifications.mockRejectedValueOnce(new Error('x'));
    await expect(cancelAllKitNotifications()).resolves.toBeUndefined();
  });
});

describe('cancelKitNotification', () => {
  it('cancels by namespaced id (fire-and-forget)', () => {
    cancelKitNotification('daily_gift_ready');
    expect(RundotGameAPI.notifications.cancelNotification).toHaveBeenCalledWith('kit_daily_gift_ready');
  });
});

describe('enable/disable', () => {
  it('reads the permission flag', async () => {
    RundotGameAPI.notifications.isLocalNotificationsEnabled.mockResolvedValueOnce(true);
    expect(await areNotificationsEnabled()).toBe(true);
  });

  it('returns false on a permission read error', async () => {
    RundotGameAPI.notifications.isLocalNotificationsEnabled.mockRejectedValueOnce(new Error('x'));
    expect(await areNotificationsEnabled()).toBe(false);
  });

  it('sets the permission flag and returns the requested state', async () => {
    expect(await setNotificationsEnabled(true)).toBe(true);
    expect(RundotGameAPI.notifications.setLocalNotificationsEnabled).toHaveBeenCalledWith(true);
  });
});
