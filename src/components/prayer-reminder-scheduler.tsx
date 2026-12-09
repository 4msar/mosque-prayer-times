import { useMosqueSchedule } from '@/hooks/use-mosque-schedule';
import { formatTimeString, prayerKeyLabel, translate } from '@/i18n';
import { pruneCache } from '@/lib/local-cache';
import {
  claimReminder,
  notificationsSupported,
  showNotification,
  upcomingReminders,
} from '@/services/reminders';
import { useMyMosque, useSettingsStore } from '@/store/settings-store';
import { useEffect, useState } from 'react';

function Scheduler({
  placeId,
  name,
  latitude,
  longitude,
}: {
  placeId: string;
  name: string;
  latitude?: number;
  longitude?: number;
}) {
  const { prayerTimes, adhanTimes, source } = useMosqueSchedule(placeId, { latitude, longitude });
  const { enabled, minutesBefore } = useSettingsStore((s) => s.reminders);
  const language = useSettingsStore((s) => s.language);
  const [day, setDay] = useState(() => new Date().toDateString());

  useEffect(() => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 1);
    const id = window.setTimeout(() => setDay(new Date().toDateString()), midnight.getTime() - now.getTime());
    return () => window.clearTimeout(id);
  }, [day]);

  useEffect(() => {
    if (!enabled || !prayerTimes || !notificationsSupported()) return;
    if (Notification.permission !== 'granted') return;

    const timers = upcomingReminders(prayerTimes, minutesBefore).map(({ key, time, fireAt }) =>
      window.setTimeout(() => {
        if (!claimReminder(placeId, key, fireAt)) return;
        const prayer = translate(language, prayerKeyLabel(key));
        const adhan = adhanTimes?.[key];
        const body = translate(
          language,
          source === 'aladhan' ? 'reminders.notificationBodyAdhan' : 'reminders.notificationBody',
          { prayer, time: formatTimeString(time, language) }
        );
        showNotification(translate(language, 'reminders.notificationTitle', { prayer, mosque: name }), {
          body: adhan ? `${body} · ${translate(language, 'prayer.adhan')} ${formatTimeString(adhan, language)}` : body,
          tag: `prayer-${placeId}-${key}`,
          url: `/mosque/${placeId}`,
        }).catch((err) => console.error('Notification failed:', err));
      }, fireAt.getTime() - Date.now())
    );

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [enabled, minutesBefore, prayerTimes, adhanTimes, source, placeId, name, language, day]);

  return null;
}

export function PrayerReminderScheduler() {
  const myMosque = useMyMosque();
  const enabled = useSettingsStore((s) => s.reminders.enabled);

  useEffect(() => {
    pruneCache('mpt:reminded:', 2 * 24 * 60 * 60 * 1000);
  }, []);

  if (!enabled || !myMosque) return null;
  return (
    <Scheduler
      placeId={myMosque.placeId}
      name={myMosque.name}
      latitude={myMosque.latitude}
      longitude={myMosque.longitude}
    />
  );
}
