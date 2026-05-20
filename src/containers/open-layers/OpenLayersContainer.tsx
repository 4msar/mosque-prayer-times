import { useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import XYZ from 'ol/source/XYZ';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import { fromLonLat, toLonLat } from 'ol/proj';
import Style from 'ol/style/Style';
import Icon from 'ol/style/Icon';
import CircleStyle from 'ol/style/Circle';
import Fill from 'ol/style/Fill';
import Stroke from 'ol/style/Stroke';
import { Select } from 'ol/interaction';
import { click } from 'ol/events/condition';
import 'ol/ol.css';

import { useGetLocation } from '@/hooks/use-location';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { useSettingsStore } from '@/store/settings-store';
import { useMosquesStore } from '@/store/mosques-store';
import { FloatingButton } from '@/components/floating-button';
import { MosqueDetailsOverlay } from '@/components/mosque-details-overlay';
import { WifiOff } from 'lucide-react';
import { useOverpassPlaces } from './hooks/use-overpass-places';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import type { NormalizedMosque } from '@/types';

const markerImage = '/marker.png';

const defaultCenter = fromLonLat([90.3751423, 23.7706621]);

const OSM_LIGHT = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_DARK =
  'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}.png';

const buildTileSource = (dark: boolean) =>
  new XYZ({
    url: dark ? OSM_DARK : OSM_LIGHT,
    attributions: dark
      ? '© <a href="https://stadiamaps.com/">Stadia Maps</a> © <a href="https://openmaptiles.org/">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      : '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  });

const userPinStyle = new Style({
  image: new CircleStyle({
    radius: 10,
    fill: new Fill({ color: '#38bdf8' }),
    stroke: new Stroke({ color: '#0c4a6e', width: 2 }),
  }),
});

const buildMosqueStyle = (highlighted = false) =>
  new Style({
    image: new Icon({
      src: markerImage,
      width: highlighted ? 48 : 36,
      height: highlighted ? 48 : 36,
      anchor: [0.5, 1],
    }),
  });

export const OpenLayersContainer = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const olMapRef = useRef<Map | null>(null);
  const tileLayerRef = useRef<TileLayer | null>(null);
  const userLayerRef = useRef<VectorLayer | null>(null);
  const mosqueLayerRef = useRef<VectorLayer | null>(null);

  const { chooseLocationFromMap, setLocationFromMap, radius, darkMode } = useSettingsStore();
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
  const placesLib = useMapsLibrary('places');

  useOverpassPlaces(currentLocation, radius);

  // ── Bootstrap map ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || olMapRef.current) return;

    const tileLayer = new TileLayer({ source: buildTileSource(darkMode) });
    tileLayerRef.current = tileLayer;

    const userSource = new VectorSource();
    const userLayer = new VectorLayer({ source: userSource, zIndex: 10 });
    userLayerRef.current = userLayer;

    const mosqueSource = new VectorSource();
    const mosqueLayer = new VectorLayer({ source: mosqueSource, zIndex: 5 });
    mosqueLayerRef.current = mosqueLayer;

    const map = new Map({
      target: mapRef.current,
      layers: [tileLayer, mosqueLayer, userLayer],
      view: new View({ center: defaultCenter, zoom: 16 }),
    });

    // Click interaction
    const selectInteraction = new Select({ condition: click, layers: [mosqueLayer] });
    selectInteraction.on('select', (evt) => {
      const feature = evt.selected[0];
      if (!feature) return;

      const mosque = feature.get('mosque') as NormalizedMosque;
      if (!mosque) return;

      // Try to resolve Google placeId for full details overlay
      if (mosque.googlePlaceId) {
        setSelectedMosque(mosque);
        return;
      }

      if (placesLib) {
        const searchRequest: google.maps.places.SearchNearbyRequest = {
          fields: ['displayName', 'formattedAddress', 'location'],
          locationRestriction: {
            center: new google.maps.LatLng(mosque.lat, mosque.lng),
            radius: 50,
          },
          includedPrimaryTypes: ['mosque'],
          maxResultCount: 1,
          language: 'en-US',
        };

        placesLib.Place.searchNearby(searchRequest).then(
          (res: { places: google.maps.places.Place[] }) => {
            const match = res.places?.[0];
            setSelectedMosque({
              ...mosque,
              googlePlaceId: match?.id ?? undefined,
            });
          }
        );
      } else {
        setSelectedMosque(mosque);
      }
    });

    map.addInteraction(selectInteraction);

    // Map click for "choose location" mode
    map.on('click', (evt) => {
      const feature = map.forEachFeatureAtPixel(evt.pixel, (f) => f);
      if (feature) return; // handled by select interaction

      if (chooseLocationFromMap) {
        const [lng, lat] = toLonLat(evt.coordinate);
        setCurrentLocation({ latitude: lat, longitude: lng });
        setLocationFromMap(false);
      } else {
        setSelectedMosque(null);
      }
    });

    olMapRef.current = map;

    return () => {
      map.setTarget(undefined);
      olMapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Sync dark mode tile source ─────────────────────────────────────────────
  useEffect(() => {
    tileLayerRef.current?.setSource(buildTileSource(darkMode));
  }, [darkMode]);

  // ── Sync user location marker ──────────────────────────────────────────────
  useEffect(() => {
    const source = userLayerRef.current?.getSource();
    if (!source) return;

    source.clear();

    if (currentLocation) {
      const feature = new Feature({
        geometry: new Point(fromLonLat([currentLocation.longitude, currentLocation.latitude])),
      });
      feature.setStyle(userPinStyle);
      source.addFeature(feature);

      olMapRef.current
        ?.getView()
        .animate({ center: fromLonLat([currentLocation.longitude, currentLocation.latitude]), duration: 300 });
    }
  }, [currentLocation]);

  // ── Sync mosque markers ────────────────────────────────────────────────────
  useEffect(() => {
    const source = mosqueLayerRef.current?.getSource();
    if (!source) return;

    source.clear();

    nearbyMosques.forEach((mosque) => {
      const isHighlighted = mosque.googlePlaceId === highlightedPlaceId;
      const feature = new Feature({
        geometry: new Point(fromLonLat([mosque.lng, mosque.lat])),
        mosque,
      });
      feature.setStyle(buildMosqueStyle(isHighlighted));
      source.addFeature(feature);
    });
  }, [nearbyMosques, highlightedPlaceId]);

  // ── Pan to highlighted mosque ──────────────────────────────────────────────
  useEffect(() => {
    if (!highlightedPlaceId || !nearbyMosques.length) return;

    const target = nearbyMosques.find((m) => m.googlePlaceId === highlightedPlaceId);
    if (!target) return;

    olMapRef.current?.getView().animate({
      center: fromLonLat([target.lng, target.lat]),
      zoom: 18,
      duration: 400,
    });
  }, [highlightedPlaceId, nearbyMosques]);

  // ── Sync geo location into store ───────────────────────────────────────────
  useEffect(() => {
    if (geoLocation) {
      setCurrentLocation(geoLocation);
    }
  }, [geoLocation, setCurrentLocation]);

  const handleLocateMe = useCallback(() => {
    getLocation(true);
    if (!geoLocation) return;

    setCurrentLocation(geoLocation);
    setLocationFromMap(false);

    searchParams.delete('placeId');
    history.pushState(null, '', window.location.pathname);

    olMapRef.current
      ?.getView()
      .animate({ center: fromLonLat([geoLocation.longitude, geoLocation.latitude]), zoom: 16, duration: 400 });
  }, [geoLocation, searchParams, setLocationFromMap, getLocation, setCurrentLocation]);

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
      <div ref={mapRef} className="flex-1 h-full w-full" />

      {chooseLocationFromMap && (
        <div className="fixed bottom-20 left-0 right-0 p-4 bg-black/50 backdrop-blur-sm rounded-lg w-[60dvw] md:w-80 mx-auto text-center text-white z-10">
          <span>Click on the map to choose a location</span>
        </div>
      )}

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
