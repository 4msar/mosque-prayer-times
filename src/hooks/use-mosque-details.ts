import { useMapsLibrary } from '@vis.gl/react-google-maps';
import useSWR from 'swr';
import { useOnlineStatus } from './use-online-status';

const getMosqueDetails = async (placesLib: google.maps.PlacesLibrary, placeId: string) => {
  const service = new placesLib.Place({ id: placeId });
  const { place } = await service.fetchFields({
    fields: [
      'id',
      'displayName',
      'formattedAddress',
      'googleMapsURI',
      'location',
      'businessStatus',
      'nationalPhoneNumber',
      'photos',
      'plusCode',
      'primaryType',
      'rating',
      'types',
      'currentOpeningHours',
      'regularOpeningHours',
      'utcOffsetMinutes',
      'userRatingCount',
    ],
  });

  return place;
};

export const MOSQUE_DETAILS_KEY = (placeId: string) => ['mosque-details', placeId] as const;

export const useMosqueDetails = (placeId: string | null) => {
  const placesLib = useMapsLibrary('places');
  const isOnline = useOnlineStatus();

  const { data, error, isLoading } = useSWR(
    placesLib && placeId ? MOSQUE_DETAILS_KEY(placeId) : null,
    ([, id]) => getMosqueDetails(placesLib!, id),
    { revalidateOnFocus: false, dedupingInterval: 30 * 60 * 1000 }
  );

  return {
    data: data ?? null,
    loading: Boolean(placeId) && isOnline && (!placesLib || isLoading),
    error: error as Error | undefined,
  };
};
