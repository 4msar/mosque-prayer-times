import { JourneyLine } from '@/components/home/journey-line';
import { PrayerIcon } from '@/components/prayer-icon';
import { Skeleton } from '@/components/ui/skeleton';
import { useAladhanPrayerTimes } from '@/hooks/use-aladhan-prayer-times';
import { useNow } from '@/hooks/use-now';
import { usePrayerDetails } from '@/hooks/use-prayer-details';
import { prayerKeyLabel, useI18n } from '@/i18n';
import { directionsUrl } from '@/lib/directions';
import type { LatLng } from '@/lib/geo';
import { distanceFrom, nextJamaah } from '@/lib/next-jamaah';
import { useSettingsStore } from '@/store/settings-store';
import { Bookmark, ChevronRight, Heart, LocateFixed, Mosque, Navigation } from 'lucide-react';

export type SummarySource = 'selected' | 'mine' | 'nearest' | 'bookmark';

interface NextPrayerCardProps {
  placeId: string;
  name?: string;
  coords?: LatLng;
  origin?: LatLng | null;
  source: SummarySource;
  onOpen: () => void;
}

const SOURCE_ICON = { mine: Heart, nearest: LocateFixed, bookmark: Bookmark, selected: null };

export const NextPrayerCard = ({
  placeId,
  name,
  coords,
  origin,
  source,
  onOpen,
}: NextPrayerCardProps) => {
  const { t, formatCountdown, formatTime, formatDistance } = useI18n();
  const travelMode = useSettingsStore((s) => s.travelMode);
  const prepMinutes = useSettingsStore((s) => s.prepMinutes);
  const now = useNow(1000);
  const { data, isLoading } = usePrayerDetails(placeId);
  const { data: aladhan, isLoading: aladhanLoading } = useAladhanPrayerTimes(
    !isLoading && !data ? coords : undefined
  );

  const target = coords ?? (data ? { latitude: data.latitude, longitude: data.longitude } : null);
  const distance = distanceFrom(origin ?? null, target);
  const isCalculated = !data?.prayerTimes && !!aladhan;
  const next = nextJamaah(data?.prayerTimes ?? aladhan, now, isCalculated ? null : distance, {
    mode: travelMode,
    prepMinutes,
  });
  const loading = isLoading || aladhanLoading;
  const SourceIcon = SOURCE_ICON[source];
  const sourceLabel =
    source === 'mine' ? t('home.myMosque') : source === 'nearest' ? t('home.nearest') : null;

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-h-16 w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          {next ? (
            <PrayerIcon prayer={next.key} className="h-5 w-5" />
          ) : (
            <Mosque className="h-5 w-5" aria-hidden />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            {SourceIcon && <SourceIcon className="h-3 w-3 shrink-0" aria-hidden />}
            <span className="truncate">
              {sourceLabel ? `${sourceLabel} · ` : ''}
              {name ?? t('home.mosque')}
              {distance !== null && ` · ${formatDistance(distance)}`}
            </span>
          </span>
          {loading ? (
            <Skeleton className="mt-1 h-4 w-40" />
          ) : next ? (
            <span className="block truncate font-medium">
              {t(isCalculated ? 'home.nextAdhan' : 'home.nextIqamah', {
                prayer: t(prayerKeyLabel(next.key)),
                time: formatTime(next.at),
              })}
              {next.tomorrow && ` · ${t('home.tomorrow')}`}
            </span>
          ) : (
            <span className="block truncate text-sm">{t('home.noTimes')}</span>
          )}
        </span>
        {next && !loading && (
          <span className="shrink-0 text-right">
            <span className="block text-[10px] uppercase tracking-wide text-muted-foreground">
              {t('home.nextIn')}
            </span>
            <span className="block text-sm font-semibold tabular-nums text-primary">
              {formatCountdown(next.at.diff(now))}
            </span>
          </span>
        )}
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      </button>

      {next?.leaveAt && !loading && (
        <div className="flex items-center gap-2 border-t bg-muted/40 py-1.5 pl-3 pr-1.5">
          <JourneyLine info={next} className="min-w-0 flex-1" />
          <a
            href={directionsUrl({
              placeId,
              name,
              latitude: target?.latitude,
              longitude: target?.longitude,
            })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium text-primary hover:bg-accent"
          >
            <Navigation className="h-3.5 w-3.5" aria-hidden />
            {t('journey.directions')}
          </a>
        </div>
      )}
    </div>
  );
};
