import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { useCallback, useEffect, useState } from 'react';
import { type RankPreference } from '@/store/settings-store';
import { type Location } from './use-location';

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
  const key = location
    ? `${location.latitude},${location.longitude},${radius},${rankPreference},${nonce}`
    : null;

  const findMosques = useCallback(() => {
    if (!map || !placesLib || !location || !key) return;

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
        if (!response.places) {
          setResults([]);
          return;
        }

        setResults(
          response.places.filter(
            (place: google.maps.places.Place) => place.businessStatus === 'OPERATIONAL'
          )
        );
      })
      .catch((error: Error) => setFailure({ key, error }))
      .finally(() => setLoadedKey(key));
  }, [map, placesLib, location, radius, rankPreference, key]);

  useEffect(() => {
    findMosques();
  }, [location, radius, findMosques]);

  return {
    places: results,
    isLoading: key !== null && loadedKey !== key,
    error: failure && failure.key === key ? failure.error : null,
    refetch: () => setNonce((n) => n + 1),
  };
};
