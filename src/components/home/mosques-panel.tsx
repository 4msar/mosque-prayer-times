import {
  EmptyNearby,
  ErrorNearby,
  NearbyList,
  NearbyListSkeleton,
  NoLocation,
  type NearbyRow,
} from '@/components/home/nearby-list';
import { SortToggle } from '@/components/home/sort-toggle';
import { NextPrayerCard } from '@/components/home/next-prayer-card';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { useSettingsStore } from '@/store/settings-store';
import { LocateOff } from 'lucide-react';
import type { ReactNode } from 'react';

export interface MosquesPanelProps {
  rows: NearbyRow[];
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
  hasLocation: boolean;
  locating?: boolean;
  locationDenied: boolean;
  selectedId?: string;
  onSelect: (place: google.maps.places.Place) => void;
  onPickOnMap: () => void;
  summary?: ReactNode;
}

export const PanelHeading = ({
  count,
  isLoading,
  action,
}: {
  count: number;
  isLoading: boolean;
  action?: ReactNode;
}) => {
  const radius = useSettingsStore((s) => s.radius);
  const { t, formatRadius } = useI18n();
  return (
    <div className="flex items-center gap-2 px-4">
      <h2 className="text-base font-semibold">{t('nearby.title')}</h2>
      <p className="ml-auto text-xs text-muted-foreground" aria-live="polite">
        {isLoading
          ? t('nearby.searching')
          : t('nearby.count', { count, radius: formatRadius(radius) })}
      </p>
      {action}
    </div>
  );
};

export const LocationDeniedNotice = ({ onPickOnMap }: { onPickOnMap: () => void }) => {
  const { t } = useI18n();
  return (
  <div className="mx-4 flex items-center gap-3 rounded-lg bg-warning py-1 pl-3 pr-1 text-sm text-warning-foreground">
    <LocateOff className="h-4 w-4 shrink-0" aria-hidden />
    <p className="min-w-0 flex-1 py-1.5 text-xs">
      <span className="font-semibold">{t('nearby.locationBlocked')}</span> {t('nearby.approximate')}
    </p>
    <Button
      size="sm"
      variant="ghost"
      onClick={onPickOnMap}
      className="shrink-0 text-warning-foreground hover:bg-warning-foreground/10 hover:text-warning-foreground"
    >
      {t('settings.pickOnMap')}
    </Button>
  </div>
  );
};

export const PanelBody = (props: MosquesPanelProps) => {
  const { rows, isLoading, error, onRetry, hasLocation, onPickOnMap } = props;
  if (props.locating) return <NearbyListSkeleton />;
  if (!hasLocation) return <NoLocation onPickOnMap={onPickOnMap} />;
  if (isLoading && rows.length === 0) return <NearbyListSkeleton />;
  if (error) return <ErrorNearby onRetry={onRetry} />;
  if (rows.length === 0) return <EmptyNearby />;
  return (
    <NearbyList
      rows={rows}
      selectedId={props.selectedId}
      onSelect={props.onSelect}
    />
  );
};

export const MosquesPanel = (props: MosquesPanelProps) => {
  const { t } = useI18n();
  return (
  <aside
    aria-label={t('nearby.title')}
    className="flex w-96 shrink-0 flex-col border-r bg-card lg:w-[26rem]"
  >
    <div className="space-y-3 border-b py-4">
      {props.summary && <div className="px-4">{props.summary}</div>}
      {props.locationDenied && props.hasLocation && (
        <LocationDeniedNotice onPickOnMap={props.onPickOnMap} />
      )}
      <PanelHeading count={props.rows.length} isLoading={props.isLoading || !!props.locating} />
      {props.rows.length > 1 && <SortToggle className="mx-4" />}
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto">
      <PanelBody {...props} />
    </div>
  </aside>
  );
};

MosquesPanel.Summary = NextPrayerCard;
