import { Timestamp } from 'firebase/firestore';

export interface MosqueDetailsContentProps {
  placeId: string;
  initialName?: string;
  initialAddress?: string;
  initialLatitude?: number;
  initialLongitude?: number;
}

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'jummah';

export interface PrayerTimes {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  jummah: string;
  lastUpdated: string | null;
}

export type DailyPrayerKey = Exclude<PrayerKey, 'jummah'>;

export type IqamahTimes = Partial<Record<PrayerKey, string>>;

export interface PrayerDetails {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  prayerTimes: PrayerTimes;
  iqamahTimes?: IqamahTimes;
  lastUpdated: Timestamp | null;
  updatedBy?: string;
  lastConfirmedAt?: Timestamp | null;
  confirmCount?: number;
}

export interface MosqueRevision {
  id: string;
  createdAt: Date | null;
  prayerTimes?: Partial<PrayerTimes>;
  iqamahTimes?: IqamahTimes;
  author?: string;
}
