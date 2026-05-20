import { useCallback, useEffect, useRef } from 'react';
import osmtogeojson from 'osmtogeojson';
import type { Location } from '@/hooks/use-location';
import { useMosquesStore } from '@/store/mosques-store';
import type { NormalizedMosque } from '@/types';

const OVERPASS_ENDPOINT = 'https://overpass-api.de/api/interpreter';

const buildQuery = (lat: number, lng: number, radius: number) =>
  `[out:json][timeout:25];
(
  node["amenity"="place_of_worship"]["religion"="muslim"](around:${radius},${lat},${lng});
  way["amenity"="place_of_worship"]["religion"="muslim"](around:${radius},${lat},${lng});
);
out center;`;

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements: OverpassElement[];
}

const fetchMosques = async (
  lat: number,
  lng: number,
  radius: number
): Promise<NormalizedMosque[]> => {
  const query = buildQuery(lat, lng, radius);
  const body = 'data=' + encodeURIComponent(query);

  const res = await fetch(OVERPASS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) throw new Error(`Overpass API error: ${res.status}`);

  const data: OverpassResponse = await res.json();
  const geojson = osmtogeojson(data as Parameters<typeof osmtogeojson>[0]);

  const results: NormalizedMosque[] = [];

  for (const feature of geojson.features) {
    const props = feature.properties ?? {};
    let lat = 0;
    let lng = 0;

    if (feature.geometry.type === 'Point') {
      const coords = feature.geometry.coordinates as [number, number];
      lng = coords[0];
      lat = coords[1];
    } else if (feature.geometry.type === 'Polygon') {
      const coords = feature.geometry.coordinates as [number, number][][];
      const ring = coords[0];
      lat = ring.reduce((s, c) => s + c[1], 0) / ring.length;
      lng = ring.reduce((s, c) => s + c[0], 0) / ring.length;
    }

    if (!lat || !lng) continue;

    const osmId = String(props['@id'] ?? props.id ?? feature.id ?? '');
    const name =
      props['name:en'] ??
      props.name ??
      props['name:ar'] ??
      props['alt_name'] ??
      'Mosque';
    const address = [props['addr:housenumber'], props['addr:street'], props['addr:city']]
      .filter(Boolean)
      .join(', ');

    results.push({
      id: `osm:${osmId}`,
      source: 'osm',
      name,
      address: address || undefined,
      lat,
      lng,
      phone: (props.phone ?? props['contact:phone']) as string | undefined,
      googlePlaceId: undefined,
    });
  }

  return results;
};

export const useOverpassPlaces = (location: Location | null, radius = 500) => {
  const { setNearbyMosques } = useMosquesStore();
  const lastFetchRef = useRef<string | null>(null);

  const loadMosques = useCallback(async () => {
    if (!location) return;

    const key = `${location.latitude.toFixed(4)},${location.longitude.toFixed(4)},${radius}`;
    if (lastFetchRef.current === key) return;
    lastFetchRef.current = key;

    try {
      const mosques = await fetchMosques(location.latitude, location.longitude, radius);
      setNearbyMosques(mosques);
    } catch {
      // silently fail — map will just show no markers
    }
  }, [location, radius, setNearbyMosques]);

  useEffect(() => {
    loadMosques();
  }, [loadMosques]);
};
