import { useEffect, useRef, useState } from 'react';
import type { PlaceDetailsResult } from '@/types';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const getMosqueDetails = async (placeId: string) => {
  const params = new URLSearchParams({
    place_id: placeId,
    key: GOOGLE_MAPS_API_KEY,
    language: 'en',
  });

  const url = `https://maps.googleapis.com/maps/api/place/details/json?${params}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    if (data.status === 'OK' && data.result) {
      return data.result as PlaceDetailsResult;
    }
    return null;
  } catch (error) {
    console.error('Error fetching mosque details:', error);
    return null;
  }
};

export const useMosqueDetails = (placeId: string | null) => {
  const [data, setData] = useState<PlaceDetailsResult | null>(null);
  const [loading, setLoading] = useState(true);

  const prevPlaceId = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!placeId) return;
    if (prevPlaceId.current === placeId) return;

    prevPlaceId.current = placeId;
    setLoading(true);

    getMosqueDetails(placeId).then((data) => {
      setData(data);
      setLoading(false);
    });
  }, [placeId]);

  return { data, loading };
};
