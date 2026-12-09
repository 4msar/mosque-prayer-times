import { fetchAladhanPrayerTimes } from '@/services/aladhan';
import { useSettingsStore } from '@/store/settings-store';
import type { PrayerTimes } from '@/types';
import useSWR from 'swr';

type Coords = { latitude: number; longitude: number } | undefined;

type Key = [string, number, number, number, number, string];

const fetcher = async ([, lat, lng, method, school]: Key): Promise<PrayerTimes | null> => {
  return fetchAladhanPrayerTimes(lat, lng, method, school);
};

export const useAladhanPrayerTimes = (coords: Coords, options?: { force?: boolean }) => {
  const aladhan = useSettingsStore((s) => s.aladhan);

  const shouldFetch = (aladhan.enabled || options?.force) && coords !== undefined;
  const today = new Date().toDateString();

  const { data, isLoading } = useSWR(
    shouldFetch
      ? (['aladhan', coords!.latitude, coords!.longitude, aladhan.method, aladhan.school, today] as Key)
      : null,
    fetcher,
    { revalidateOnFocus: false, dedupingInterval: 60_000 * 5 }
  );

  return {
    data: data ?? null,
    isLoading,
  };
};
