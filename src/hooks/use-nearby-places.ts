import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { useCallback, useEffect, useState } from 'react';
import { type RankPreference } from '@/store/settings-store';
import { type Location } from './use-location';

const SESSION_TTL_MS = 10 * 60 * 1000;
const sessionResults = new Map<string, { places: google.maps.places.Place[]; at: number }>();

const freshSessionResult = (searchKey: string) => {
  const entry = sessionResults.get(searchKey);
  return entry && Date.now() - entry.at < SESSION_TTL_MS ? entry.places : undefined;
};

export const useGetNearByPlaces = (
  location: Location | null,
  radius = 500,
  rankPreference: RankPreference = 'DISTANCE'
) => {
  const placesLib = useMapsLibrary('places');
  useMapsLibrary('maps');
  const map = useMap();

  const [results, setResults] = useState<google.maps.places.Place[]>([]);
  const [nonce, setNonce] = useState(0);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [failure, setFailure] = useState<{ key: string; error: Error } | null>(null);
  const searchKey = location
    ? `${location.latitude},${location.longitude},${radius},${rankPreference}`
    : null;
  const key = searchKey ? `${searchKey},${nonce}` : null;
  const cached = nonce === 0 && searchKey ? freshSessionResult(searchKey) : undefined;

  const findMosques = useCallback(() => {
    if (!map || !placesLib || !location || !key || !searchKey || cached) return;

    const request: google.maps.places.SearchNearbyRequest = {
      fields: [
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
      ],
      locationRestriction: {
        center: new google.maps.LatLng(location.latitude, location.longitude),
        radius,
      },
      includedPrimaryTypes: ['mosque'],
      maxResultCount: 20,
      rankPreference:
        rankPreference === 'POPULARITY'
          ? placesLib.SearchNearbyRankPreference.POPULARITY
          : placesLib.SearchNearbyRankPreference.DISTANCE,
      language: 'en-US',
    };

    placesLib.Place.searchNearby(request)
      .then((response: { places: google.maps.places.Place[] }) => {
        const places = (response.places ?? []).filter(
          (place: google.maps.places.Place) => place.businessStatus === 'OPERATIONAL'
        );
        sessionResults.set(searchKey, { places, at: Date.now() });
        setResults(places);
      })
      .catch((error: Error) => setFailure({ key, error }))
      .finally(() => setLoadedKey(key));
  }, [map, placesLib, location, radius, rankPreference, key, searchKey, cached]);

  useEffect(() => {
    findMosques();
  }, [location, radius, findMosques]);

  return {
    places: cached ?? results,
    isLoading: !cached && key !== null && loadedKey !== key,
    error: failure && failure.key === key ? failure.error : null,
    refetch: () => setNonce((n) => n + 1),
  };
};
