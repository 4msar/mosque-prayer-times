import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { distanceInMeters, formatDistance, formatRadius, type LatLng } from '@/lib/geo';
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
  const next = RADIUS_STEPS.find((r) => r > radius);

  return (
    <StateMessage icon={SearchX} title={`No mosques within ${formatRadius(radius)}`}>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        {next
          ? 'Widen the search radius or search another area.'
          : 'Try searching another area or moving the map.'}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {next && <Button onClick={() => setRadius(next)}>Widen to {formatRadius(next)}</Button>}
        <Button variant="outline" onClick={() => setSettingsOpen(true)}>
          <Settings2 aria-hidden />
          Settings
        </Button>
      </div>
    </StateMessage>
  );
};

export const NoLocation = ({ onPickOnMap }: { onPickOnMap: () => void }) => (
  <StateMessage icon={MapPinOff} title="We couldn't find your location">
    <p className="mt-1 max-w-xs text-sm text-muted-foreground">
      Allow location access in your browser, search for a place above, or pick a spot on the map.
    </p>
    <Button className="mt-4" onClick={onPickOnMap}>
      Pick on map
    </Button>
  </StateMessage>
);

export const ErrorNearby = ({ onRetry }: { onRetry: () => void }) => (
  <StateMessage icon={SearchX} title="Couldn't load nearby mosques">
    <Button variant="outline" className="mt-4" onClick={onRetry}>
      <RefreshCw aria-hidden />
      Try again
    </Button>
  </StateMessage>
);

interface NearbyListProps {
  places: google.maps.places.Place[];
  origin: LatLng | null;
  selectedId?: string;
  onSelect: (place: google.maps.places.Place) => void;
}

export const NearbyList = ({ places, origin, selectedId, onSelect }: NearbyListProps) => (
  <ul className="divide-y">
    {places.map((place) => {
      const loc = place.location;
      const distance =
        origin && loc
          ? distanceInMeters(origin, { latitude: loc.lat(), longitude: loc.lng() })
          : null;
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
              <Mosque className="h-5 w-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{place.displayName}</span>
              {place.formattedAddress && (
                <span className="block truncate text-xs text-muted-foreground">
                  {place.formattedAddress}
                </span>
              )}
            </span>
            {distance !== null && (
              <span className="shrink-0 text-sm font-medium tabular-nums text-muted-foreground">
                {formatDistance(distance)}
              </span>
            )}
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          </button>
        </li>
      );
    })}
  </ul>
);
