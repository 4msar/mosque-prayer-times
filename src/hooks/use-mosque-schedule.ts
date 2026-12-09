import { useAladhanPrayerTimes } from '@/hooks/use-aladhan-prayer-times';
import { usePrayerDetails } from '@/hooks/use-prayer-details';
import type { IqamahTimes, PrayerTimes } from '@/types';

export interface MosqueSchedule {
  prayerTimes: PrayerTimes | null;
  iqamahTimes?: IqamahTimes;
  source: 'mosque' | 'aladhan' | null;
  latitude?: number;
  longitude?: number;
  isLoading: boolean;
}

export function useMosqueSchedule(
  placeId: string,
  fallbackCoords?: { latitude?: number; longitude?: number }
): MosqueSchedule {
  const { data: details, isLoading } = usePrayerDetails(placeId);

  const latitude = details?.latitude || fallbackCoords?.latitude;
  const longitude = details?.longitude || fallbackCoords?.longitude;
  const coords =
    !isLoading && !details && latitude !== undefined && longitude !== undefined
      ? { latitude, longitude }
      : undefined;

  const { data: aladhanTimes, isLoading: aladhanLoading } = useAladhanPrayerTimes(coords);

  if (details) {
    return {
      prayerTimes: details.prayerTimes,
      iqamahTimes: details.iqamahTimes,
      source: 'mosque',
      latitude,
      longitude,
      isLoading: false,
    };
  }

  return {
    prayerTimes: aladhanTimes,
    source: aladhanTimes ? 'aladhan' : null,
    latitude,
    longitude,
    isLoading: isLoading || aladhanLoading,
  };
}
