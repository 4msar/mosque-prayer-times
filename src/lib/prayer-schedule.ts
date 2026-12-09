import dayjs from '@/lib/dayjs';
import type { Dayjs } from 'dayjs';
import type { PrayerKey, PrayerTimes } from '@/types';

const FORMATS = ['hh:mm A', 'h:mm A', 'HH:mm', 'H:mm'];

export type PrayerStatus = 'past' | 'next' | 'upcoming';

export interface ScheduleEntry {
  key: PrayerKey;
  time: string;
  at: Dayjs | null;
  status: PrayerStatus;
}

const DAILY: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const parsePrayerTime = (value: string, base: Dayjs): Dayjs | null => {
  const t = dayjs(value?.trim(), FORMATS, true);
  if (!t.isValid()) return null;
  return base.hour(t.hour()).minute(t.minute()).second(0).millisecond(0);
};

export const isFriday = (now: Dayjs) => now.day() === 5;

export function buildSchedule(times: PrayerTimes, now: Dayjs = dayjs()) {
  const friday = isFriday(now);
  const keys = friday ? DAILY.map((k) => (k === 'dhuhr' ? 'jummah' : k)) : DAILY;

  const entries: ScheduleEntry[] = keys.map((key) => ({
    key,
    time: times[key],
    at: parsePrayerTime(times[key], now),
    status: 'upcoming',
  }));

  const nextIndex = entries.findIndex((e) => e.at && e.at.isAfter(now));
  entries.forEach((e, i) => {
    if (nextIndex === -1 || i < nextIndex) e.status = e.at ? 'past' : 'upcoming';
    if (i === nextIndex) e.status = 'next';
  });

  let next: { key: PrayerKey; at: Dayjs; tomorrow: boolean } | null = null;
  if (nextIndex !== -1) {
    next = { key: entries[nextIndex].key, at: entries[nextIndex].at!, tomorrow: false };
  } else {
    const fajr = parsePrayerTime(times.fajr, now.add(1, 'day'));
    if (fajr) next = { key: 'fajr', at: fajr, tomorrow: true };
  }

  return { entries, next, friday };
}

export function formatCountdown(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}

export const PRAYER_NAMES: Record<PrayerKey, { label: string; arabic: string }> = {
  fajr: { label: 'Fajr', arabic: 'الفجر' },
  dhuhr: { label: 'Dhuhr', arabic: 'الظهر' },
  asr: { label: 'Asr', arabic: 'العصر' },
  maghrib: { label: 'Maghrib', arabic: 'المغرب' },
  isha: { label: 'Isha', arabic: 'العشاء' },
  jummah: { label: "Jumu'ah", arabic: 'الجمعة' },
};
