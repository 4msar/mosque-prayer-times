import { useCallback, useEffect, useState } from 'react';
import { type RankPreference } from '@/store/settings-store';
import { type Location } from './use-location';
import type { NearbySearchResult } from '@/types';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export const useGetNearByPlaces = (
  location: Location | null,
  radius = 500,
  rankPreference: RankPreference = 'DISTANCE'
) => {
  const [results, setResults] = useState<NearbySearchResult[]>([]);

  const findMosques = useCallback(async () => {
    if (!location || !GOOGLE_MAPS_API_KEY) return;

    const params = new URLSearchParams({
      location: `${location.latitude},${location.longitude}`,
      radius: radius.toString(),
      type: 'mosque',
      key: GOOGLE_MAPS_API_KEY,
      language: 'en',
    });

    if (rankPreference === 'DISTANCE') {
      params.append('rankby', 'distance');
      params.delete('radius');
    }

    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?${params}`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results) {
        setResults(
          data.results.filter(
            (place: NearbySearchResult) =>
              !place.business_status || place.business_status === 'OPERATIONAL'
          )
        );
      }
    } catch (error) {
      console.error('Error fetching nearby mosques:', error);
    }
  }, [location, radius, rankPreference]);

  useEffect(() => {
    findMosques();
  }, [location, radius, rankPreference, findMosques]);

  return results;
};
