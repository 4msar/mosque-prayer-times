import {
  EmptyNearby,
  ErrorNearby,
  NearbyList,
  NearbyListSkeleton,
  NoLocation,
} from '@/components/home/nearby-list';
import { NextPrayerCard } from '@/components/home/next-prayer-card';
import { Button } from '@/components/ui/button';
import { formatRadius, type LatLng } from '@/lib/geo';
import { useSettingsStore } from '@/store/settings-store';
import { LocateOff } from 'lucide-react';
import type { ReactNode } from 'react';

export interface MosquesPanelProps {
  places: google.maps.places.Place[];
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
  hasLocation: boolean;
  locating?: boolean;
  locationDenied: boolean;
  origin: LatLng | null;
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
  return (
    <div className="flex items-center gap-2 px-4">
      <h2 className="text-base font-semibold">Nearby mosques</h2>
      <p className="ml-auto text-xs text-muted-foreground" aria-live="polite">
        {isLoading ? 'Searching…' : `${count} within ${formatRadius(radius)}`}
      </p>
      {action}
    </div>
  );
};

export const LocationDeniedNotice = ({ onPickOnMap }: { onPickOnMap: () => void }) => (
  <div className="mx-4 flex items-center gap-3 rounded-lg bg-warning py-1 pl-3 pr-1 text-sm text-warning-foreground">
    <LocateOff className="h-4 w-4 shrink-0" aria-hidden />
    <p className="min-w-0 flex-1 py-1.5 text-xs">
      <span className="font-semibold">Location blocked.</span> Showing an approximate area.
    </p>
    <Button
      size="sm"
      variant="ghost"
      onClick={onPickOnMap}
      className="shrink-0 text-warning-foreground hover:bg-warning-foreground/10 hover:text-warning-foreground"
    >
      Pick on map
    </Button>
  </div>
);

export const PanelBody = (props: MosquesPanelProps) => {
  const { places, isLoading, error, onRetry, hasLocation, onPickOnMap } = props;
  if (props.locating) return <NearbyListSkeleton />;
  if (!hasLocation) return <NoLocation onPickOnMap={onPickOnMap} />;
  if (isLoading && places.length === 0) return <NearbyListSkeleton />;
  if (error) return <ErrorNearby onRetry={onRetry} />;
  if (places.length === 0) return <EmptyNearby />;
  return (
    <NearbyList
      places={places}
      origin={props.origin}
      selectedId={props.selectedId}
      onSelect={props.onSelect}
    />
  );
};

export const MosquesPanel = (props: MosquesPanelProps) => (
  <aside
    aria-label="Nearby mosques"
    className="flex w-96 shrink-0 flex-col border-r bg-card lg:w-[26rem]"
  >
    <div className="space-y-3 border-b py-4">
      {props.summary && <div className="px-4">{props.summary}</div>}
      {props.locationDenied && props.hasLocation && (
        <LocationDeniedNotice onPickOnMap={props.onPickOnMap} />
      )}
      <PanelHeading count={props.places.length} isLoading={props.isLoading || !!props.locating} />
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto">
      <PanelBody {...props} />
    </div>
  </aside>
);

MosquesPanel.Summary = NextPrayerCard;
