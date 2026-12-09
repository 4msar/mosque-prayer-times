import { pruneCache, readCache, writeCache } from '@/lib/local-cache';
import type { PrayerTimes } from '@/types';

export const ALADHAN_METHODS: { value: number; label: string }[] = [
  { value: 0, label: 'Shia Ithna-Ansari' },
  { value: 1, label: 'University of Islamic Sciences, Karachi' },
  { value: 2, label: 'Islamic Society of North America (ISNA)' },
  { value: 3, label: 'Muslim World League' },
  { value: 4, label: 'Umm Al-Qura University, Makkah' },
  { value: 5, label: 'Egyptian General Authority of Survey' },
  { value: 7, label: 'Institute of Geophysics, University of Tehran' },
  { value: 8, label: 'Gulf Region' },
  { value: 9, label: 'Kuwait' },
  { value: 10, label: 'Qatar' },
  { value: 11, label: 'Majlis Ugama Islam Singapura, Singapore' },
  { value: 12, label: 'Union Organization Islamic de France' },
  { value: 13, label: 'Diyanet İşleri Başkanlığı, Turkey' },
  { value: 14, label: 'Spiritual Administration of Muslims of Russia' },
  { value: 15, label: 'Moonsighting Committee Worldwide' },
  { value: 16, label: 'Dubai (informal)' },
  { value: 17, label: 'Jabatan Kemajuan Islam Malaysia (JAKIM)' },
  { value: 18, label: 'Tunisia' },
  { value: 19, label: 'Algeria' },
  { value: 20, label: 'KEMENAG - Kementerian Agama Republik Indonesia' },
  { value: 21, label: 'Morocco' },
  { value: 22, label: 'Comunidade Islamica de Lisboa' },
  { value: 23, label: 'Ministry of Awqaf, Islamic Affairs and Holy Places, Jordan' },
];

export const ALADHAN_SCHOOLS: { value: number; label: string }[] = [
  { value: 0, label: 'Shafi (Standard)' },
  { value: 1, label: 'Hanafi' },
];

export interface AladhanSettings {
  enabled: boolean;
  method: number;
  school: number;
}

export const DEFAULT_ALADHAN_SETTINGS: AladhanSettings = {
  enabled: false,
  method: 3,
  school: 0,
};

interface AladhanTimings {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  Jumuah?: string;
}

interface AladhanResponse {
  code: number;
  status: string;
  data: {
    timings: AladhanTimings;
  };
}

function to12Hour(time24: string): string {
  const [h, m] = time24.replace(/\s*\(.*\)/, '').trim().split(':');
  const hour = parseInt(h, 10);
  const minute = m;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${ampm}`;
}

const CACHE_PREFIX = 'mpt:aladhan';
const DAY_MS = 24 * 60 * 60 * 1000;

const coordKey = (lat: number, lng: number) => `${lat.toFixed(2)},${lng.toFixed(2)}`;
const pad = (n: number) => String(n).padStart(2, '0');
const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function toPrayerTimes(t: AladhanTimings): PrayerTimes {
  return {
    fajr: to12Hour(t.Fajr),
    dhuhr: to12Hour(t.Dhuhr),
    asr: to12Hour(t.Asr),
    maghrib: to12Hour(t.Maghrib),
    isha: to12Hour(t.Isha),
    jummah: to12Hour(t.Dhuhr),
    lastUpdated: null,
  };
}

let pruned = false;
function pruneOnce() {
  if (pruned) return;
  pruned = true;
  pruneCache(`${CACHE_PREFIX}:day:`, 3 * DAY_MS);
  pruneCache(`${CACHE_PREFIX}:cal:`, 62 * DAY_MS);
}

export async function fetchAladhanPrayerTimes(
  latitude: number,
  longitude: number,
  method: number,
  school: number,
  date: Date = new Date()
): Promise<PrayerTimes | null> {
  pruneOnce();
  const cacheKey = `${CACHE_PREFIX}:day:${isoDate(date)}:${coordKey(latitude, longitude)}:${method}:${school}`;
  const cached = readCache<PrayerTimes>(cacheKey);
  if (cached) return cached;

  try {
    const day = `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;
    const url = `https://api.aladhan.com/v1/timings/${day}?latitude=${latitude}&longitude=${longitude}&method=${method}&school=${school}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json: AladhanResponse = await res.json();
    if (json.code !== 200) return null;

    const times = toPrayerTimes(json.data.timings);
    writeCache(cacheKey, times);
    return times;
  } catch {
    return null;
  }
}

export interface CalendarDay {
  date: string;
  times: PrayerTimes;
}

interface AladhanCalendarResponse {
  code: number;
  data: { timings: AladhanTimings; date: { gregorian: { date: string } } }[];
}

export async function fetchAladhanCalendar(
  latitude: number,
  longitude: number,
  method: number,
  school: number,
  year: number,
  month: number
): Promise<CalendarDay[] | null> {
  pruneOnce();
  const cacheKey = `${CACHE_PREFIX}:cal:${year}-${pad(month)}:${coordKey(latitude, longitude)}:${method}:${school}`;
  const cached = readCache<CalendarDay[]>(cacheKey);
  if (cached) return cached;

  try {
    const url = `https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${latitude}&longitude=${longitude}&method=${method}&school=${school}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json: AladhanCalendarResponse = await res.json();
    if (json.code !== 200 || !Array.isArray(json.data)) return null;

    const days = json.data.map(({ timings, date }) => {
      const [d, m, y] = date.gregorian.date.split('-');
      return { date: `${y}-${m}-${d}`, times: toPrayerTimes(timings) };
    });
    writeCache(cacheKey, days);
    return days;
  } catch {
    return null;
  }
}
