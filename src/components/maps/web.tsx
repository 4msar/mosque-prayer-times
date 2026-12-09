/* eslint-disable react-hooks/set-state-in-effect */
import {
  AdvancedMarker,
  ControlPosition,
  Map,
  type MapEvent,
  type MapMouseEvent,
  Pin,
  useMap,
} from '@vis.gl/react-google-maps';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGetLocation, type Location } from '@/hooks/use-location';
import { useGetNearByPlaces } from '@/hooks/use-nearby-places';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { useIsMobile } from '@/hooks/use-mobile';
import { useGeoPermission } from '@/hooks/use-geo-permission';
import { useResolvedTheme } from '@/hooks/use-theme';
import { useSettingsStore } from '@/store/settings-store';
import { FloatingButton } from '@/components/floating-button';
import { MosqueDetailsOverlay } from '@/components/mosque-details-overlay';
import { useMosqueDetails } from '@/hooks/use-mosque-details';
import { PlaceSearch } from '@/components/home/place-search';
import { MosquesPanel } from '@/components/home/mosques-panel';
import { MosquesSheet, SHEET_PEEK } from '@/components/home/mosques-sheet';
import { Button } from '@/components/ui/button';
import { distanceInMeters, type LatLng } from '@/lib/geo';
import { useI18n } from '@/i18n';
import { useMosquesBatch } from '@/hooks/use-mosques-batch';
import { useNow } from '@/hooks/use-now';
import { compareByJamaah, distanceFrom, nextJamaah } from '@/lib/next-jamaah';
import type { NearbyRow } from '@/components/home/nearby-list';
import { Hand, RotateCw, WifiOff, X } from 'lucide-react';

const markerImage = '/marker.png';

const defaultLocation = {
  latitude: 23.7706621,
  longitude: 90.3751423,
};

export interface SelectedMosque {
  placeId: string;
  name?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
}

const toLatLng = (l: LatLng) => ({ lat: l.latitude, lng: l.longitude });

export const WebMaps = () => {
  const { t } = useI18n();
  const map = useMap();
  const isMobile = useIsMobile();
  const theme = useResolvedTheme();
  const isOnline = useOnlineStatus();
  const permission = useGeoPermission();
  const [searchParams, setSearchParams] = useSearchParams();
  const highlightedPlaceId = searchParams.get('placeId');

  const {
    radius,
    rankPreference,
    bookmarks,
    myMosqueId,
    chooseLocationFromMap,
    setLocationFromMap,
    travelMode,
    prepMinutes,
    listSort,
  } = useSettingsStore();

  const [selectedMosque, setSelectedMosque] = useState<SelectedMosque | null>(null);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [manualLocation, setManualLocation] = useState<Location | null>(null);
  const [searchOverride, setSearchOverride] = useState<Location | null>(null);
  const [showSearchArea, setShowSearchArea] = useState(false);
  const baselineCenter = useRef<LatLng | null>(null);
  const lastIdleCenter = useRef<LatLng | null>(null);

  const { location: geoLocation, getLocation } = useGetLocation();
  const { data: mosqueDetails } = useMosqueDetails(highlightedPlaceId);

  const userLocation = manualLocation ?? geoLocation ?? null;
  const searchCenter = searchOverride ?? userLocation;

  const { places, isLoading, error, refetch } = useGetNearByPlaces(
    searchCenter,
    radius,
    rankPreference
  );

  const origin = userLocation ?? searchCenter;
  const now = useNow(30_000);
  const placeIds = useMemo(() => places.map((p) => p.id), [places]);
  const { mosques: savedTimes } = useMosquesBatch(placeIds);

  const rows = useMemo<NearbyRow[]>(() => {
    const prefs = { mode: travelMode, prepMinutes };
    const list = places.map((place) => {
      const distance = distanceFrom(
        origin,
        place.location ? { latitude: place.location.lat(), longitude: place.location.lng() } : null
      );
      return {
        place,
        distance,
        info: nextJamaah(savedTimes[place.id]?.prayerTimes, now, distance, prefs),
      };
    });
    return listSort === 'jamaah' ? [...list].sort(compareByJamaah) : list;
  }, [places, origin, savedTimes, now, travelMode, prepMinutes, listSort]);

  const panTo = useCallback(
    (loc: LatLng, zoom?: number) => {
      if (!map) return;
      baselineCenter.current = loc;
      map.panTo(toLatLng(loc));
      if (zoom) map.setZoom(zoom);
    },
    [map]
  );

  useEffect(() => {
    if (searchCenter) {
      panTo(searchCenter);
      setShowSearchArea(false);
    }
  }, [searchCenter, panTo]);

  useEffect(() => {
    const loc = mosqueDetails?.location;
    if (!highlightedPlaceId || !loc || !map) return;
    const target = { latitude: loc.lat(), longitude: loc.lng() };
    setSearchOverride(target);
    panTo(target, 18);
  }, [highlightedPlaceId, mosqueDetails?.location, map, panTo]);

  const handleIdle = (event: MapEvent) => {
    const c = event.map.getCenter();
    if (!c) return;
    const center = { latitude: c.lat(), longitude: c.lng() };
    lastIdleCenter.current = center;
    const base = baselineCenter.current;
    if (!base || !searchCenter) return;
    setShowSearchArea(distanceInMeters(base, center) > Math.max(150, radius * 0.5));
  };

  const searchThisArea = () => {
    if (!lastIdleCenter.current) return;
    setSearchOverride({ ...lastIdleCenter.current });
    setShowSearchArea(false);
  };

  const handleMapClick = (event: MapMouseEvent) => {
    if (!event.detail.latLng || event.detail.placeId) return;
    setOverlayOpen(false);
    if (chooseLocationFromMap) {
      setManualLocation({
        latitude: event.detail.latLng.lat,
        longitude: event.detail.latLng.lng,
      });
      setSearchOverride(null);
      setLocationFromMap(false);
    }
  };

  const openMosque = useCallback(
    (mosque: SelectedMosque) => {
      setSelectedMosque(mosque);
      setOverlayOpen(true);
      if (mosque.latitude !== undefined && mosque.longitude !== undefined) {
        panTo({ latitude: mosque.latitude, longitude: mosque.longitude });
      }
    },
    [panTo]
  );

  const handlePlaceSelect = (place: google.maps.places.Place) =>
    openMosque({
      placeId: place.id,
      name: place.displayName ?? undefined,
      address: place.formattedAddress ?? undefined,
      latitude: place.location?.lat(),
      longitude: place.location?.lng(),
    });

  const handleLocateMe = useCallback(async () => {
    setManualLocation(null);
    setSearchOverride(null);
    setLocationFromMap(false);
    if (searchParams.has('placeId')) {
      setSearchParams(
        (prev) => {
          prev.delete('placeId');
          return prev;
        },
        { replace: true }
      );
    }
    const location = await getLocation(true);
    if (location) panTo(location);
  }, [getLocation, panTo, searchParams, setSearchParams, setLocationFromMap]);

  const summaryTarget = useMemo(() => {
    if (selectedMosque) return { ...selectedMosque, source: 'selected' as const };
    const mine = bookmarks.find((b) => b.placeId === myMosqueId);
    if (mine) return { ...mine, source: 'mine' as const };
    const nearest = rows
      .filter((row) => row.info && row.info.status !== 'late')
      .sort((x, y) => (x.distance ?? Infinity) - (y.distance ?? Infinity))[0];
    if (nearest) {
      const { place } = nearest;
      return {
        placeId: place.id,
        name: place.displayName ?? undefined,
        address: place.formattedAddress ?? undefined,
        latitude: place.location?.lat(),
        longitude: place.location?.lng(),
        source: 'nearest' as const,
      };
    }
    const b = bookmarks[0];
    return b ? { ...b, source: 'bookmark' as const } : null;
  }, [selectedMosque, bookmarks, myMosqueId, rows]);

  if (!isOnline) {
    return (
      <div className="flex h-full w-full flex-1 flex-col items-center justify-center gap-4 bg-muted/40 p-6 text-muted-foreground">
        <WifiOff className="h-12 w-12 opacity-50" aria-hidden />
        <div className="text-center">
          <h2 className="text-lg font-semibold text-foreground">{t('map.offlineTitle')}</h2>
          <p className="text-sm">{t('map.offlineLine1')}</p>
          <p className="text-sm">{t('map.offlineLine2')}</p>
        </div>
      </div>
    );
  }

  const panelProps = {
    rows,
    isLoading: isLoading && !!searchCenter,
    error,
    onRetry: refetch,
    hasLocation: !!searchCenter,
    locating: !searchCenter && !chooseLocationFromMap,
    locationDenied: permission === 'denied',
    selectedId: selectedMosque?.placeId,
    onSelect: handlePlaceSelect,
    onPickOnMap: () => setLocationFromMap(true),
    summary: summaryTarget && (
      <MosquesPanel.Summary
        placeId={summaryTarget.placeId}
        name={summaryTarget.name}
        source={summaryTarget.source}
        origin={origin}
        coords={
          summaryTarget.latitude !== undefined && summaryTarget.longitude !== undefined
            ? { latitude: summaryTarget.latitude, longitude: summaryTarget.longitude }
            : undefined
        }
        onOpen={() => openMosque(summaryTarget)}
      />
    ),
  };

  const initialCenter = toLatLng(searchCenter ?? defaultLocation);

  return (
    <div className="flex min-h-0 flex-1">
      {!isMobile && <MosquesPanel {...panelProps} />}

      <div className="relative min-h-0 flex-1">
        <Map
          key={theme}
          defaultCenter={initialCenter}
          defaultZoom={16}
          onClick={handleMapClick}
          onIdle={handleIdle}
          mapId={'7248a51b7cb0dccf28b0a94b'}
          colorScheme={theme === 'dark' ? 'DARK' : 'LIGHT'}
          disableDefaultUI
          zoomControl={!isMobile}
          zoomControlOptions={{ position: ControlPosition.RIGHT_TOP }}
          clickableIcons={false}
          className="h-full w-full"
        >
          {userLocation && (
            <AdvancedMarker position={toLatLng(userLocation)} title={t('map.yourLocation')} zIndex={1}>
              <Pin background="#38bdf8" glyphColor="#082f49" borderColor="#0c4a6e">
                <span className="text-xs font-bold">{t('map.you')}</span>
              </Pin>
            </AdvancedMarker>
          )}

          {places.map((item) => {
            const isHighlighted =
              item.id === highlightedPlaceId || item.id === selectedMosque?.placeId;
            return (
              <AdvancedMarker
                key={item.id}
                title={item.displayName ?? undefined}
                position={item.location}
                zIndex={isHighlighted ? 2 : 0}
                onClick={() => handlePlaceSelect(item)}
              >
                <div className="relative flex items-center justify-center">
                  {isHighlighted && (
                    <>
                      <span className="absolute inline-flex h-14 w-14 animate-ping rounded-full bg-primary/50 motion-reduce:animate-none" />
                      <span className="absolute inline-flex h-10 w-10 animate-ping rounded-full bg-primary/30 [animation-delay:150ms] motion-reduce:animate-none" />
                    </>
                  )}
                  <img src={markerImage} width={40} height={40} alt="" className="relative z-10" />
                </div>
              </AdvancedMarker>
            );
          })}
        </Map>

        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col items-center gap-2 md:left-4 md:right-auto md:w-96 md:items-start">
          <PlaceSearch
            className="pointer-events-auto w-full"
            onSelect={(loc) => {
              setSearchOverride(loc);
              setLocationFromMap(false);
            }}
          />

          {chooseLocationFromMap ? (
            <div
              role="status"
              className="pointer-events-auto flex items-center gap-2 rounded-full bg-foreground/90 py-1 pl-4 pr-1 text-sm text-background shadow-lg backdrop-blur"
            >
              <Hand className="h-4 w-4 shrink-0" aria-hidden />
              <span>{t('map.tapToChoose')}</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setLocationFromMap(false)}
                className="rounded-full text-background hover:bg-background/15 hover:text-background"
              >
                <X aria-hidden />
                {t('common.cancel')}
              </Button>
            </div>
          ) : (
            showSearchArea && (
              <Button
                onClick={searchThisArea}
                className="pointer-events-auto rounded-full shadow-lg md:self-center"
              >
                <RotateCw aria-hidden />
                {t('map.searchArea')}
              </Button>
            )
          )}
        </div>

        <FloatingButton
          onClick={handleLocateMe}
          style={isMobile ? { bottom: `calc(${SHEET_PEEK} + 1rem)` } : undefined}
          className="right-4 md:bottom-6 md:right-6"
        />
      </div>

      {isMobile && <MosquesSheet {...panelProps} collapse={overlayOpen || chooseLocationFromMap} />}

      {selectedMosque && (
        <MosqueDetailsOverlay
          open={overlayOpen}
          onOpenChange={setOverlayOpen}
          placeId={selectedMosque.placeId}
          initialName={selectedMosque.name}
          initialAddress={selectedMosque.address}
          initialLatitude={selectedMosque.latitude}
          initialLongitude={selectedMosque.longitude}
        />
      )}
    </div>
  );
};
