import type { PrayerKey, PrayerTimes } from '@/types';
import dayjs from '@/lib/dayjs';

export const emptyPrayerTimes: PrayerTimes = {
  fajr: '',
  dhuhr: '',
  asr: '',
  maghrib: '',
  isha: '',
  jummah: '',
  lastUpdated: null,
};

export const REQUIRED_PRAYERS: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const PRAYER_LABELS: { key: PrayerKey; label: string; arabicName: string; emoji: string }[] =
  [
    { key: 'fajr', label: 'Fajr', arabicName: 'الفجر', emoji: '🌅' },
    { key: 'dhuhr', label: 'Dhuhr', arabicName: 'الظهر', emoji: '☀️' },
    { key: 'asr', label: 'Asr', arabicName: 'العصر', emoji: '🌤️' },
    { key: 'maghrib', label: 'Maghrib', arabicName: 'المغرب', emoji: '🌇' },
    { key: 'isha', label: 'Isha', arabicName: 'العشاء', emoji: '🌙' },
    { key: 'jummah', label: "Jumu'ah", arabicName: 'الجمعة', emoji: '🕌' },
  ];

// "02:00 AM" or "12:00 PM"
export const timeRegex = /^([0-9]|0[0-9]|1[0-2]):[0-5][0-9] ([AaPp][Mm])$/;

const TIME_FORMATS = ['hh:mm A', 'HH:mm A', 'h:mm A', 'H:mm A'];

export function getNextPrayer(times: PrayerTimes, now = dayjs()): PrayerKey | null {
  const hasJummah = dayjs(times.jummah, TIME_FORMATS, true).isValid();
  const midday: PrayerKey = now.day() === 5 && hasJummah ? 'jummah' : 'dhuhr';
  const order: PrayerKey[] = ['fajr', midday, 'asr', 'maghrib', 'isha'];

  for (const key of order) {
    const t = dayjs(times[key], TIME_FORMATS, true);
    if (t.isValid() && t.isAfter(now, 'minute')) return key;
  }

  return dayjs(times.fajr, TIME_FORMATS, true).isValid() ? 'fajr' : null;
}
