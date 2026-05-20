/* eslint-disable react-hooks/set-state-in-effect */
import {
  AdvancedMarker,
  Map,
  type MapMouseEvent,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGetLocation } from '@/hooks/use-location';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { useSettingsStore } from '@/store/settings-store';
import { useMosquesStore } from '@/store/mosques-store';
import { FloatingButton } from '@/components/floating-button';
import { MosqueDetailsOverlay } from '@/components/mosque-details-overlay';
import { WifiOff } from 'lucide-react';
import { useGoogleNearbyPlaces } from './hooks/use-google-nearby-places';
import { useGoogleMosqueDetails } from './hooks/use-google-mosque-details';

const markerImage = '/marker.png';

const defaultLocation = {
  latitude: 23.7706621,
  longitude: 90.3751423,
};

export const GoogleMapsContainer = () => {
  const mapLib = useMapsLibrary('maps');
  const map = useMap();
  const { chooseLocationFromMap, setLocationFromMap, radius, rankPreference, darkMode } =
    useSettingsStore();
  const {
    currentLocation,
    setCurrentLocation,
    selectedMosque,
    setSelectedMosque,
    nearbyMosques,
  } = useMosquesStore();
  const isOnline = useOnlineStatus();
  const [searchParams] = useSearchParams();
  const highlightedPlaceId = searchParams.get('placeId');

  const { location: geoLocation, getLocation } = useGetLocation();

  const { data: highlightedMosqueDetails } = useGoogleMosqueDetails(highlightedPlaceId);

  useGoogleNearbyPlaces(currentLocation, radius, rankPreference);

  const center = useMemo(() => {
    if (!currentLocation || !mapLib)
      return {
        lat: defaultLocation.latitude,
        lng: defaultLocation.longitude,
      };

    return new google.maps.LatLng(currentLocation.latitude, currentLocation.longitude);
  }, [currentLocation, mapLib]);

  const handleMapClick = (event: MapMouseEvent) => {
    if (!event.detail.latLng) return;

    if (!event.detail.placeId) {
      setSelectedMosque(null);

      if (chooseLocationFromMap) {
        setCurrentLocation({
          latitude: event.detail.latLng.lat,
          longitude: event.detail.latLng.lng,
        });
        setLocationFromMap(false);
      }

      return;
    }
  };

  const handleMosqueClick = (mosque: NormalizedMosqueClickEvent) => {
    setSelectedMosque({
      id: mosque.id,
      source: 'google',
      name: mosque.name,
      address: mosque.address,
      lat: mosque.lat,
      lng: mosque.lng,
      googlePlaceId: mosque.id,
    });
  };

  const handleLocateMe = useCallback(() => {
    getLocation(true);
    if (!geoLocation) return;

    setCurrentLocation(geoLocation);
    setLocationFromMap(false);

    searchParams.delete('placeId');
    history.pushState(null, '', window.location.pathname);

    map?.setCenter({
      lat: geoLocation.latitude,
      lng: geoLocation.longitude,
    });
  }, [geoLocation, map, searchParams, setLocationFromMap, getLocation, setCurrentLocation]);

  useEffect(() => {
    if (geoLocation) {
      setCurrentLocation(geoLocation);
    }
  }, [geoLocation, setCurrentLocation]);

  useEffect(() => {
    if (currentLocation) {
      map?.setCenter({
        lat: currentLocation.latitude,
        lng: currentLocation.longitude,
      });
    }
  }, [currentLocation, map]);

  useEffect(() => {
    if (!highlightedPlaceId || !highlightedMosqueDetails?.location || !map) return;

    const lat = highlightedMosqueDetails.location.lat();
    const lng = highlightedMosqueDetails.location.lng();

    setCurrentLocation({ latitude: lat, longitude: lng });
    map.setCenter({ lat, lng });
    map.setZoom(18);
  }, [highlightedPlaceId, highlightedMosqueDetails?.location, map, setCurrentLocation]);

  if (!isOnline) {
    return (
      <div className="flex flex-1 h-full w-full flex-col items-center justify-center gap-4 bg-muted/40 text-muted-foreground">
        <WifiOff className="h-12 w-12 opacity-50" />
        <div className="text-center">
          <p className="text-lg font-semibold">You are offline</p>
          <p className="text-sm">Map requires an internet connection.</p>
          <p className="text-sm">Please reconnect to view nearby mosques.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Map
        defaultCenter={{
          lat: defaultLocation.latitude,
          lng: defaultLocation.longitude,
        }}
        defaultZoom={16}
        onClick={handleMapClick}
        mapId={'8883d749fdf0e73d'}
        colorScheme={darkMode ? 'DARK' : 'LIGHT'}
        className="flex-1 h-full w-full"
      >
        {currentLocation && (
          <AdvancedMarker position={center}>
            <Pin background="#38bdf8" glyphColor="#082f49" borderColor="#0c4a6e">
              <span className="font-bold text-xs">You</span>
            </Pin>
          </AdvancedMarker>
        )}

        {nearbyMosques.map((mosque) => {
          const isHighlighted = mosque.googlePlaceId === highlightedPlaceId;
          return (
            <AdvancedMarker
              key={mosque.id}
              title={mosque.name}
              position={{ lat: mosque.lat, lng: mosque.lng }}
              onClick={() =>
                handleMosqueClick({
                  id: mosque.id,
                  name: mosque.name,
                  address: mosque.address,
                  lat: mosque.lat,
                  lng: mosque.lng,
                })
              }
            >
              <div className="relative flex items-center justify-center">
                {isHighlighted && (
                  <>
                    <span className="absolute inline-flex h-14 w-14 rounded-full bg-emerald-400 opacity-60 animate-ping" />
                    <span className="absolute inline-flex h-10 w-10 rounded-full bg-emerald-300 opacity-40 animate-ping [animation-delay:150ms]" />
                  </>
                )}
                <img
                  src={markerImage}
                  width={40}
                  height={40}
                  alt={mosque.name ?? 'mosque'}
                  className="relative z-10"
                />
              </div>
            </AdvancedMarker>
          );
        })}

        {chooseLocationFromMap && (
          <div className="fixed bottom-20 left-0 right-0 p-4 bg-black/50 backdrop-blur-sm rounded-lg w-[60dvw] md:w-80 mx-auto text-center text-white">
            <span>Click on the map to choose a location</span>
          </div>
        )}
      </Map>

      <FloatingButton onClick={handleLocateMe} />

      {selectedMosque?.googlePlaceId && (
        <MosqueDetailsOverlay
          open={!!selectedMosque}
          onOpenChange={(open) => !open && setSelectedMosque(null)}
          placeId={selectedMosque.googlePlaceId}
          initialName={selectedMosque.name}
          initialAddress={selectedMosque.address}
          initialLatitude={selectedMosque.lat}
          initialLongitude={selectedMosque.lng}
        />
      )}
    </>
  );
};

interface NormalizedMosqueClickEvent {
  id: string;
  name?: string;
  address?: string;
  lat: number;
  lng: number;
}
