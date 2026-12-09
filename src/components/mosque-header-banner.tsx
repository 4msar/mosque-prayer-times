import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { MosqueDetailsContentProps } from '@/types';
import { useI18n } from '@/i18n';
import { useSettingsStore } from '@/store/settings-store';
import useSWR from 'swr';
import { Bookmark, ExternalLink, MapPin, Mosque, Phone, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MosqueHeaderBanner = ({
  mosqueDetails,
  initialDetails,
}: {
  mosqueDetails: google.maps.places.Place;
  initialDetails: Partial<MosqueDetailsContentProps>;
}) => {
  const { addBookmark, removeBookmark, isBookmarked } = useSettingsStore();
  const { t, formatNumber } = useI18n();
  const mosqueName = mosqueDetails.displayName ?? initialDetails.initialName;
  const mosqueAddress = mosqueDetails.formattedAddress ?? initialDetails.initialAddress;
  const placeId = mosqueDetails.id;
  const bookmarked = isBookmarked(placeId);

  const handleBookmark = () => {
    if (bookmarked) {
      removeBookmark(placeId);
    } else {
      addBookmark({
        placeId,
        name: mosqueName ?? 'Unknown Mosque',
        address: mosqueAddress ?? '',
        latitude: mosqueDetails.location?.lat() ?? initialDetails.initialLatitude,
        longitude: mosqueDetails.location?.lng() ?? initialDetails.initialLongitude,
      });
    }
  };
  const hasOpeningHours = Boolean(
    mosqueDetails.regularOpeningHours ?? mosqueDetails.currentOpeningHours
  );
  const { data: openNow } = useSWR(
    hasOpeningHours ? ['place-open-now', placeId] : null,
    () => mosqueDetails.isOpen(),
    { revalidateOnFocus: false, refreshInterval: 60_000 }
  );
  const rating = mosqueDetails.rating ?? undefined;
  const totalRatings = mosqueDetails.userRatingCount ?? undefined;
  const mapsUrl = mosqueDetails.googleMapsURI ?? undefined;
  const phone = mosqueDetails.nationalPhoneNumber ?? undefined;

  const actionClass = cn(
    buttonVariants({ size: 'sm' }),
    'gap-1.5 border-0 bg-white/15 text-white hover:bg-white/25'
  );

  return (
    <div className="relative overflow-hidden rounded-xl bg-linear-to-br from-brand-from to-brand-to px-5 py-5 text-white shadow-sm">
      <Mosque
        aria-hidden
        className="pointer-events-none absolute -bottom-4 -right-4 h-32 w-32 text-white/10"
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold leading-tight">
            <Link
              to={`/mosque/${placeId}`}
              className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-white"
            >
              {mosqueName}
            </Link>
          </h2>
          {mosqueAddress && (
            <p className="mt-1 flex items-start gap-1.5 text-xs text-white/80">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="line-clamp-2">{mosqueAddress}</span>
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {openNow !== undefined && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium">
              <span
                aria-hidden
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  openNow ? 'bg-emerald-300' : 'bg-red-300'
                )}
              />
              {openNow ? t('details.openNow') : t('details.closedNow')}
            </span>
            )}
            {rating !== undefined && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium">
                <Star className="h-3 w-3 fill-amber-300 text-amber-300" aria-hidden />
                <span className="sr-only">{t('details.rating')}</span>
                {formatNumber(rating, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                {totalRatings && (
                  <span className="text-white/70">({formatNumber(totalRatings, { useGrouping: true })})</span>
                )}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={handleBookmark}
          aria-label={bookmarked ? t('bookmarks.remove') : t('bookmarks.add')}
          aria-pressed={bookmarked}
          className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-white"
        >
          <Bookmark
            aria-hidden
            className={cn('h-5 w-5', bookmarked ? 'fill-white text-white' : 'text-white/80')}
          />
        </button>
      </div>

      {(mapsUrl || phone) && (
        <div className="relative mt-4 flex flex-wrap gap-2">
          {mapsUrl && (
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={actionClass}>
              <ExternalLink aria-hidden />
              Google Maps
            </a>
          )}
          {phone && (
            <a href={`tel:${phone}`} className={actionClass}>
              <Phone aria-hidden />
              {phone}
            </a>
          )}
        </div>
      )}
    </div>
  );
};
