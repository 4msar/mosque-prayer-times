import { PrayerIcon } from '@/components/prayer-icon';
import { Skeleton } from '@/components/ui/skeleton';
import { useAladhanPrayerTimes } from '@/hooks/use-aladhan-prayer-times';
import { useNow } from '@/hooks/use-now';
import { usePrayerDetails } from '@/hooks/use-prayer-details';
import { buildSchedule, formatCountdown } from '@/lib/prayer-schedule';
import { prayerKeyLabel, useI18n } from '@/i18n';
import type { LatLng } from '@/lib/geo';
import { Bookmark, ChevronRight, Mosque } from 'lucide-react';

interface NextPrayerCardProps {
  placeId: string;
  name?: string;
  coords?: LatLng;
  source: 'selected' | 'bookmark';
  onOpen: () => void;
}

export const NextPrayerCard = ({ placeId, name, coords, source, onOpen }: NextPrayerCardProps) => {
  const { t } = useI18n();
  const now = useNow(1000);
  const { data, isLoading } = usePrayerDetails(placeId);
  const { data: aladhan, isLoading: aladhanLoading } = useAladhanPrayerTimes(
    !isLoading && !data ? coords : undefined
  );
  const times = data?.prayerTimes ?? aladhan;
  const isCalculated = !data?.prayerTimes && !!aladhan;
  const next = times ? buildSchedule(times, now).next : null;
  const loading = isLoading || aladhanLoading;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-16 w-full items-center gap-3 rounded-xl border bg-card px-3 py-2.5 text-left shadow-sm transition-colors hover:bg-muted"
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
          {source === 'bookmark' && <Bookmark className="h-3 w-3" aria-hidden />}
          <span className="truncate">{name ?? t('home.mosque')}</span>
        </span>
        {loading ? (
          <Skeleton className="mt-1 h-4 w-40" />
        ) : next ? (
          <span className="block truncate font-medium">
            {t(isCalculated ? 'home.nextAdhan' : 'home.nextIqamah', {
              prayer: t(prayerKeyLabel(next.key)),
              time: next.at.format('h:mm A'),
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
  );
};
