export function directionsUrl({
  placeId,
  name,
  latitude,
  longitude,
}: {
  placeId: string;
  name?: string;
  latitude?: number;
  longitude?: number;
}) {
  const destination =
    latitude !== undefined && longitude !== undefined && (latitude !== 0 || longitude !== 0)
      ? `${latitude},${longitude}`
      : (name ?? '');
  const params = new URLSearchParams({
    api: '1',
    destination,
    destination_place_id: placeId,
  });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
