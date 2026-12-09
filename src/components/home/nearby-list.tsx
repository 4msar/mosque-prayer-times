import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { JourneyLine } from '@/components/home/journey-line';
import { PrayerIcon } from '@/components/prayer-icon';
import { prayerKeyLabel, useI18n } from '@/i18n';
import type { JamaahInfo } from '@/lib/next-jamaah';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/store/settings-store';
import { useUiStore } from '@/store/ui-store';
import { ChevronRight, MapPinOff, Mosque, RefreshCw, SearchX, Settings2 } from 'lucide-react';

const RADIUS_STEPS = [500, 1000, 2000];

export const NearbyListSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <ul aria-hidden className="divide-y">
    {Array.from({ length: rows }).map((_, i) => (
      <li key={i} className="flex min-h-16 items-center gap-3 px-4 py-3">
        <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-3 w-4/5" />
        </div>
        <Skeleton className="h-4 w-12" />
      </li>
    ))}
  </ul>
);

const StateMessage = ({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof SearchX;
  title: string;
  children?: React.ReactNode;
}) => (
  <div className="flex flex-col items-center px-6 py-10 text-center">
    <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
      <Icon className="h-6 w-6" aria-hidden />
    </span>
    <p className="font-medium">{title}</p>
    {children}
  </div>
);

export const EmptyNearby = () => {
  const { radius, setRadius } = useSettingsStore();
  const setSettingsOpen = useUiStore((s) => s.setSettingsOpen);
  const { t, formatRadius } = useI18n();
  const next = RADIUS_STEPS.find((r) => r > radius);

  return (
    <StateMessage icon={SearchX} title={t('nearby.empty', { radius: formatRadius(radius) })}>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        {next ? t('nearby.emptyWiden') : t('nearby.emptyMove')}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {next && (
          <Button onClick={() => setRadius(next)}>
            {t('nearby.widen', { radius: formatRadius(next) })}
          </Button>
        )}
        <Button variant="outline" onClick={() => setSettingsOpen(true)}>
          <Settings2 aria-hidden />
          {t('settings.title')}
        </Button>
      </div>
    </StateMessage>
  );
};

export const NoLocation = ({ onPickOnMap }: { onPickOnMap: () => void }) => {
  const { t } = useI18n();
  return (
    <StateMessage icon={MapPinOff} title={t('nearby.noLocation')}>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">{t('nearby.noLocationHint')}</p>
      <Button className="mt-4" onClick={onPickOnMap}>
        {t('settings.pickOnMap')}
      </Button>
    </StateMessage>
  );
};

export const ErrorNearby = ({ onRetry }: { onRetry: () => void }) => {
  const { t } = useI18n();
  return (
    <StateMessage icon={SearchX} title={t('nearby.loadFailed')}>
      <Button variant="outline" className="mt-4" onClick={onRetry}>
        <RefreshCw aria-hidden />
        {t('nearby.tryAgain')}
      </Button>
    </StateMessage>
  );
};

export interface NearbyRow {
  place: google.maps.places.Place;
  distance: number | null;
  info: JamaahInfo | null;
}

interface NearbyListProps {
  rows: NearbyRow[];
  selectedId?: string;
  onSelect: (place: google.maps.places.Place) => void;
}

export const NearbyList = ({ rows, selectedId, onSelect }: NearbyListProps) => {
  const { t, formatDistance, formatTime } = useI18n();
  return (
    <ul className="divide-y">
      {rows.map(({ place, distance, info }) => {
        const selected = place.id === selectedId;
        return (
          <li key={place.id}>
            <button
              type="button"
              onClick={() => onSelect(place)}
              aria-current={selected ? 'true' : undefined}
              className={cn(
                'flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:-outline-offset-2',
                selected && 'bg-accent hover:bg-accent'
              )}
            >
              <span
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                  selected ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground'
                )}
              >
                {info ? (
                  <PrayerIcon prayer={info.key} className="h-5 w-5" />
                ) : (
                  <Mosque className="h-5 w-5" aria-hidden />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{place.displayName}</span>
                {info ? (
                  <JourneyLine info={info} />
                ) : (
                  <span className="block truncate text-xs text-muted-foreground">
                    {place.formattedAddress ?? t('nearby.noJamaah')}
                  </span>
                )}
              </span>
              <span className="shrink-0 text-right">
                {info && (
                  <span className="block text-sm font-semibold tabular-nums">
                    <span className="mr-1 text-xs font-normal text-muted-foreground">
                      {t(prayerKeyLabel(info.key))}
                    </span>
                    {formatTime(info.at)}
                  </span>
                )}
                {distance !== null && (
                  <span className="block text-xs tabular-nums text-muted-foreground">
                    {formatDistance(distance)}
                  </span>
                )}
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            </button>
          </li>
        );
      })}
    </ul>
  );
};
