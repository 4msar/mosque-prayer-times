import type { Dayjs } from 'dayjs';

export type TravelMode = 'walk' | 'drive';

const METERS_PER_MINUTE: Record<TravelMode, number> = { walk: 80, drive: 350 };
const ROUTE_FACTOR = 1.3;

export const PREP_OPTIONS = [0, 5, 10, 15];

export const travelMinutes = (meters: number, mode: TravelMode) =>
  Math.max(1, Math.ceil((meters * ROUTE_FACTOR) / METERS_PER_MINUTE[mode]));

export type LeaveStatus = 'ok' | 'now' | 'late';

export function leaveBy(
  at: Dayjs,
  meters: number,
  mode: TravelMode,
  prepMinutes: number,
  now: Dayjs
): { minutes: number; leaveAt: Dayjs; status: LeaveStatus } {
  const minutes = travelMinutes(meters, mode);
  const leaveAt = at.subtract(minutes + prepMinutes, 'minute');
  const diff = leaveAt.diff(now, 'minute', true);
  const status: LeaveStatus = diff > 1 ? 'ok' : at.isAfter(now) && diff > -minutes ? 'now' : 'late';
  return { minutes, leaveAt, status };
}
