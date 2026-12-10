import dayjs from '@/lib/dayjs';
import { readCache, writeCache } from '@/lib/local-cache';
import type { PrayerKey, PrayerTimes } from '@/types';

const TIME_FORMATS = ['hh:mm A', 'h:mm A', 'HH:mm A', 'H:mm A'];
const DAILY: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const REMINDER_OFFSETS = [0, 5, 10, 15, 20, 30];

export const notificationsSupported = () =>
  typeof window !== 'undefined' && 'Notification' in window;

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!notificationsSupported()) return 'denied';
  if (Notification.permission !== 'default') return Notification.permission;
  return Notification.requestPermission();
}

async function activeRegistration(): Promise<ServiceWorkerRegistration | undefined> {
  if (!('serviceWorker' in navigator)) return undefined;
  const registration = await navigator.serviceWorker.getRegistration().catch(() => undefined);
  if (!registration) return undefined;
  if (registration.active) return registration;
  const timeout = new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 3000));
  return Promise.race([navigator.serviceWorker.ready, timeout]);
}

export async function showNotification(
  title: string,
  options: NotificationOptions & { url?: string }
) {
  if (!notificationsSupported() || Notification.permission !== 'granted') {
    throw new Error(
      `Notification permission is ${notificationsSupported() ? Notification.permission : 'unsupported'}`
    );
  }
  const { url, ...rest } = options;
  const payload: NotificationOptions = {
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-192x192.png',
    ...rest,
    data: { url: url ?? '/' },
  };
  const registration = await activeRegistration();
  if (registration) {
    await registration.showNotification(title, payload);
    return;
  }
  const n = new Notification(title, payload);
  n.onclick = () => {
    window.focus();
    if (url) window.location.assign(url);
  };
}

export interface UpcomingReminder {
  key: PrayerKey;
  time: string;
  fireAt: Date;
}

export function upcomingReminders(
  times: PrayerTimes,
  minutesBefore: number,
  now: Date = new Date()
): UpcomingReminder[] {
  const today = dayjs(now);
  const keys = DAILY.map((k) =>
    k === 'dhuhr' && today.day() === 5 && times.jummah ? 'jummah' : k
  );

  return keys.flatMap((key) => {
    const parsed = dayjs(times[key], TIME_FORMATS, true);
    if (!parsed.isValid()) return [];
    const at = today.hour(parsed.hour()).minute(parsed.minute()).second(0).millisecond(0);
    const fireAt = at.subtract(minutesBefore, 'minute');
    return fireAt.isAfter(today) ? [{ key, time: times[key], fireAt: fireAt.toDate() }] : [];
  });
}

const firedKey = (placeId: string, key: PrayerKey, date: Date) =>
  `mpt:reminded:${placeId}:${dayjs(date).format('YYYY-MM-DD')}:${key}`;

export function claimReminder(placeId: string, key: PrayerKey, date: Date): boolean {
  const k = firedKey(placeId, key, date);
  if (readCache<boolean>(k)) return false;
  writeCache(k, true);
  return true;
}
