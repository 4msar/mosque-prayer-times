import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { useCallback, useEffect } from 'react';
import { type RankPreference } from '@/store/settings-store';
import { type Location } from '@/hooks/use-location';
import { useMosquesStore } from '@/store/mosques-store';
import type { NormalizedMosque } from '@/types';

export const useGoogleNearbyPlaces = (
  location: Location | null,
  radius = 500,
  rankPreference: RankPreference = 'DISTANCE'
) => {
  const placesLib = useMapsLibrary('places');
  useMapsLibrary('maps');
  const map = useMap();
  const { setNearbyMosques } = useMosquesStore();

  const findMosques = useCallback(() => {
    if (!map || !placesLib || !location) return;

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

    placesLib.Place.searchNearby(request).then(
      (response: { places: google.maps.places.Place[] }) => {
        if (!response.places) return;

        const operational = response.places.filter(
          (place: google.maps.places.Place) => place.businessStatus === 'OPERATIONAL'
        );

        const normalized: NormalizedMosque[] = operational.map((place) => ({
          id: place.id,
          source: 'google' as const,
          name: place.displayName ?? undefined,
          address: place.formattedAddress ?? undefined,
          lat: place.location?.lat() ?? 0,
          lng: place.location?.lng() ?? 0,
          rating: place.rating ?? undefined,
          userRatingCount: place.userRatingCount ?? undefined,
          phone: place.nationalPhoneNumber ?? undefined,
          googleMapsUri: place.googleMapsURI ?? undefined,
          googlePlaceId: place.id,
        }));

        setNearbyMosques(normalized);
      }
    );
  }, [map, placesLib, location, radius, rankPreference, setNearbyMosques]);

  useEffect(() => {
    findMosques();
  }, [location, radius, findMosques]);
};
