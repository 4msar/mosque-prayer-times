// Mirrors timeRegex in src/services/helpers.ts and isTime() in firestore.rules.
const timeRegex = /^([0-9]|0[0-9]|1[0-2]):[0-5][0-9] ([AaPp][Mm])$/;

const REQUIRED = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
const PRAYER_KEYS: readonly string[] = [...REQUIRED, 'jummah'];
const BODY_KEYS = ['prayerTimes', 'adhanTimes'];

export type PrayerTimesInput = Record<(typeof REQUIRED)[number] | 'jummah', string>;
export type AdhanTimesInput = Partial<PrayerTimesInput>;

export interface UpdateRequest {
  prayerTimes: Partial<PrayerTimesInput>;
  adhanTimes: AdhanTimesInput;
}

const isTime = (value: unknown): value is string =>
  typeof value === 'string' && timeRegex.test(value);

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const unknownKeys = (obj: Record<string, unknown>, allowed: readonly string[]) =>
  Object.keys(obj).filter((k) => !allowed.includes(k));

export function isValidPlaceId(placeId: string): boolean {
  return /^[A-Za-z0-9_-]{10,300}$/.test(placeId);
}

function parseTimes(
  value: unknown,
  field: 'prayerTimes' | 'adhanTimes'
): Partial<PrayerTimesInput> | string {
  if (value === undefined) return {};
  if (!isPlainObject(value)) return `${field} must be an object`;

  const extra = unknownKeys(value, PRAYER_KEYS);
  if (extra.length) return `Unknown ${field} fields: ${extra.join(', ')}`;

  const times: Partial<PrayerTimesInput> = {};
  for (const [key, time] of Object.entries(value)) {
    const clearsJummah = field === 'prayerTimes' && key === 'jummah' && time === '';
    if (!clearsJummah && !isTime(time)) return `${field}.${key} must look like "5:30 AM"`;
    times[key as keyof PrayerTimesInput] = time as string;
  }
  return times;
}

export function parseUpdateRequest(body: unknown): UpdateRequest | string {
  if (!isPlainObject(body)) return 'Body must be a JSON object';

  const extraBody = unknownKeys(body, BODY_KEYS);
  if (extraBody.length) return `Unknown fields: ${extraBody.join(', ')}`;

  const prayerTimes = parseTimes(body.prayerTimes, 'prayerTimes');
  if (typeof prayerTimes === 'string') return prayerTimes;
  const adhanTimes = parseTimes(body.adhanTimes, 'adhanTimes');
  if (typeof adhanTimes === 'string') return adhanTimes;

  if (!Object.keys(prayerTimes).length && !Object.keys(adhanTimes).length) {
    return 'Send at least one time in prayerTimes or adhanTimes';
  }

  return { prayerTimes, adhanTimes };
}

export function mergeTimes(
  saved: { prayerTimes?: unknown; adhanTimes?: unknown },
  update: UpdateRequest
): { prayerTimes: PrayerTimesInput; adhanTimes?: AdhanTimesInput } | string {
  const savedPrayer = isPlainObject(saved.prayerTimes) ? saved.prayerTimes : {};
  const savedAdhan = isPlainObject(saved.adhanTimes) ? saved.adhanTimes : {};

  const prayerTimes = {} as PrayerTimesInput;
  for (const key of PRAYER_KEYS as (keyof PrayerTimesInput)[]) {
    const value = update.prayerTimes[key] ?? savedPrayer[key];
    prayerTimes[key] = typeof value === 'string' ? value : '';
  }
  if (!isTime(prayerTimes.jummah)) prayerTimes.jummah = '';

  const missing = REQUIRED.filter((key) => !isTime(prayerTimes[key]));
  if (missing.length) {
    return `This mosque has no saved ${missing.join(', ')} time; include it in prayerTimes`;
  }

  const adhanTimes: AdhanTimesInput = {};
  for (const [key, value] of Object.entries({ ...savedAdhan, ...update.adhanTimes })) {
    if (PRAYER_KEYS.includes(key) && isTime(value)) {
      adhanTimes[key as keyof PrayerTimesInput] = value;
    }
  }

  return {
    prayerTimes,
    adhanTimes: Object.keys(adhanTimes).length ? adhanTimes : undefined,
  };
}
