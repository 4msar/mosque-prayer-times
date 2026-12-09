import { useResolvedTheme } from '@/hooks/use-theme';
import type { LatLng } from '@/lib/geo';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { useEffect, useRef } from 'react';

interface PlaceSearchProps {
  onSelect: (location: LatLng) => void;
  className?: string;
}

export const PlaceSearch = ({ onSelect, className }: PlaceSearchProps) => {
  const placesLib = useMapsLibrary('places');
  const containerRef = useRef<HTMLDivElement>(null);
  const elementRef = useRef<google.maps.places.PlaceAutocompleteElement | null>(null);
  const onSelectRef = useRef(onSelect);
  const theme = useResolvedTheme();
  const { t } = useI18n();
  const label = t('map.searchPlace');

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (!placesLib || !containerRef.current) return;
    const el = new placesLib.PlaceAutocompleteElement({});
    el.className = 'place-search';

    const handleSelect = async (event: Event) => {
      const { placePrediction } = event as google.maps.places.PlacePredictionSelectEvent;
      const place = placePrediction.toPlace();
      await place.fetchFields({ fields: ['location'] });
      if (place.location) {
        onSelectRef.current({ latitude: place.location.lat(), longitude: place.location.lng() });
      }
    };

    el.addEventListener('gmp-select', handleSelect);
    containerRef.current.appendChild(el);
    elementRef.current = el;
    return () => {
      el.removeEventListener('gmp-select', handleSelect);
      el.remove();
      elementRef.current = null;
    };
  }, [placesLib]);

  useEffect(() => {
    elementRef.current?.setAttribute('placeholder', label);
    elementRef.current?.setAttribute('aria-label', label);
  }, [label, placesLib]);

  useEffect(() => {
    if (elementRef.current) elementRef.current.style.colorScheme = theme;
  }, [theme, placesLib]);

  return <div ref={containerRef} role="search" className={cn('rounded-lg shadow-lg', className)} />;
};
