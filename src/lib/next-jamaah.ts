import type { Dayjs } from 'dayjs';
import { distanceInMeters, type LatLng } from '@/lib/geo';
import { leaveBy, type LeaveStatus, type TravelMode } from '@/lib/journey';
import { buildSchedule } from '@/lib/prayer-schedule';
import type { PrayerKey, PrayerTimes } from '@/types';

export interface JamaahInfo {
  key: PrayerKey;
  at: Dayjs;
  tomorrow: boolean;
  travelMinutes?: number;
  leaveAt?: Dayjs;
  status?: LeaveStatus;
}

export interface JourneyPrefs {
  mode: TravelMode;
  prepMinutes: number;
}

export function nextJamaah(
  times: PrayerTimes | null | undefined,
  now: Dayjs,
  distance: number | null,
  prefs: JourneyPrefs
): JamaahInfo | null {
  if (!times) return null;
  const next = buildSchedule(times, now).next;
  if (!next) return null;
  if (distance === null) return next;
  const leave = leaveBy(next.at, distance, prefs.mode, prefs.prepMinutes, now);
  return { ...next, travelMinutes: leave.minutes, leaveAt: leave.leaveAt, status: leave.status };
}

export const distanceFrom = (origin: LatLng | null, target?: Partial<LatLng> | null) =>
  origin && target?.latitude !== undefined && target?.longitude !== undefined
    ? distanceInMeters(origin, { latitude: target.latitude, longitude: target.longitude })
    : null;

const rank = (info: JamaahInfo | null) =>
  !info ? 2 : info.status === 'late' ? 1 : 0;

export function compareByJamaah(
  a: { info: JamaahInfo | null; distance: number | null },
  b: { info: JamaahInfo | null; distance: number | null }
) {
  const r = rank(a.info) - rank(b.info);
  if (r !== 0) return r;
  if (a.info && b.info) {
    const t = a.info.at.valueOf() - b.info.at.valueOf();
    if (t !== 0) return t;
  }
  return (a.distance ?? Infinity) - (b.distance ?? Infinity);
}
