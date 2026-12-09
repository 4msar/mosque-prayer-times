import { Button } from '@/components/ui/button';
import { useAladhanPrayerTimes } from '@/hooks/use-aladhan-prayer-times';
import { useMosqueDetails } from '@/hooks/use-mosque-details';
import { usePrayerDetails } from '@/hooks/use-prayer-details';
import { useSettingsStore } from '@/store/settings-store';
import type { MosqueDetailsContentProps, PrayerTimes } from '@/types';
import dayjs from '@/lib/dayjs';
import { Timestamp } from 'firebase/firestore';
import { AlertCircle, Clock, ExternalLink, Pencil, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { MosqueHeaderBanner } from './mosque-header-banner';
import { PrayerTimesDisplay } from './prayer-times-display';
import { PrayerTimesForm } from './prayer-times-form';
import { Skeleton } from './ui/skeleton';

export function MosqueDetailsContent({ placeId, ...initialDetails }: MosqueDetailsContentProps) {
  const {
    data: mosqueDetails,
    loading: mosqueDetailsLoading,
    error: mosqueDetailsError,
  } = useMosqueDetails(placeId);
  const { data: prayerDetails, isLoading: prayerDetailsLoading, mutate } = usePrayerDetails(placeId);
  const { aladhan } = useSettingsStore();
  const [isEditing, setIsEditing] = useState(false);

  const mosqueCoords = mosqueDetails
    ? {
        latitude: mosqueDetails.location?.lat() ?? 0,
        longitude: mosqueDetails.location?.lng() ?? 0,
      }
    : undefined;

  const { data: aladhanTimes, isLoading: aladhanLoading } = useAladhanPrayerTimes(
    !prayerDetails && aladhan.enabled ? mosqueCoords : undefined
  );

  const prayerTimes = prayerDetails?.prayerTimes;

  const handleSaved = ({ prayerTimes: updatedTimes, lastUpdated }: { prayerTimes: PrayerTimes; lastUpdated: Date }) => {
    mutate(
      (current) => ({
        ...(current ?? {
          name: mosqueDetails?.displayName ?? '',
          address: mosqueDetails?.formattedAddress ?? '',
          latitude: mosqueDetails?.location?.lat() ?? 0,
          longitude: mosqueDetails?.location?.lng() ?? 0,
        }),
        prayerTimes: updatedTimes,
        lastUpdated: Timestamp.fromDate(lastUpdated),
      }),
      { revalidate: false }
    );
    setIsEditing(false);
  };

  const getDate = (date: Timestamp | null) => {
    if (date) {
      return dayjs(date.seconds * 1000);
    }
    return dayjs(prayerTimes?.lastUpdated);
  };

  const isLoading =
    mosqueDetailsLoading ||
    prayerDetailsLoading ||
    (aladhan.enabled && !prayerDetails && aladhanLoading);

  if (isLoading) {
    return (
      <div aria-busy="true" aria-label="Loading mosque details" className="flex flex-col gap-4">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-5 w-32" />
        <div className="divide-y overflow-hidden rounded-xl border">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex min-h-14 items-center gap-3 px-4 py-2.5">
              <Skeleton className="h-9 w-9 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mosqueDetailsError && !mosqueDetails && !prayerDetails) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-center">
        <AlertCircle className="h-8 w-8 text-destructive" />
        <p className="text-sm font-medium text-foreground">
          Could not load mosque details
        </p>
        <p className="text-xs text-muted-foreground">
          Please check your connection and try again.
        </p>
      </div>
    );
  }

  const showAladhan = !prayerDetails && !isEditing && aladhan.enabled && aladhanTimes;

  return (
    <div className="flex flex-col">
      {mosqueDetails && (
        <MosqueHeaderBanner mosqueDetails={mosqueDetails} initialDetails={initialDetails} />
      )}

      <div className="mt-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Clock className="h-4 w-4 text-primary" aria-hidden />
              Prayer Times
            </h3>
          </div>
          {!isEditing && (
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 px-3 text-primary hover:text-primary"
              onClick={() => setIsEditing(true)}
            >
              <Pencil aria-hidden />
              {prayerDetails ? 'Edit' : 'Add'}
            </Button>
          )}
        </div>

        {/* Has prayer times from Firebase and not editing */}
        {prayerTimes && !isEditing && <PrayerTimesDisplay prayerTimes={prayerTimes} />}

        {showAladhan && (
          <>
            <PrayerTimesDisplay prayerTimes={aladhanTimes} />
            <div className="mt-3 flex items-center justify-center gap-1.5">
              <a
                href="https://aladhan.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border bg-muted px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Calculated times by AlAdhan.com
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            </div>
          </>
        )}

        {mosqueDetails && !prayerDetails && !isEditing && !aladhan.enabled && (
          <>
            <p className="mb-4 flex items-start gap-2 rounded-lg bg-warning p-3 text-sm text-warning-foreground">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              No prayer times available. Please add prayer times below.
            </p>
            <PrayerTimesForm
              mosqueDetails={mosqueDetails}
              placeId={placeId}
              existsPrayerTimes={false}
              onCancel={() => setIsEditing(false)}
              onSaved={handleSaved}
            />
          </>
        )}

        {mosqueDetails && !prayerDetails && !isEditing && aladhan.enabled && !aladhanTimes && (
          <>
            <p className="mb-4 flex items-start gap-2 rounded-lg bg-warning p-3 text-sm text-warning-foreground">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              Could not load prayer times from AlAdhan. Please add times manually.
            </p>
            <PrayerTimesForm
              mosqueDetails={mosqueDetails}
              placeId={placeId}
              existsPrayerTimes={false}
              onCancel={() => setIsEditing(false)}
              onSaved={handleSaved}
            />
          </>
        )}

        {mosqueDetails && isEditing && (
          <PrayerTimesForm
            mosqueDetails={mosqueDetails}
            existsPrayerTimes={true}
            placeId={placeId}
            prayerTimes={prayerTimes}
            onCancel={() => setIsEditing(false)}
            onSaved={handleSaved}
          />
        )}

        {!mosqueDetails && !prayerDetails && (
          <div className="flex min-h-[260px] items-center justify-center">
            <p className="text-sm text-muted-foreground">No prayer times available</p>
          </div>
        )}

        <p className="text-center text-xs text-muted-foreground mt-4">
          {prayerDetails?.lastUpdated && (
            <span className="text-xs text-muted-foreground">
              Last Updated: {getDate(prayerDetails.lastUpdated).format('D MMM YYYY, hh:mm A')}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
