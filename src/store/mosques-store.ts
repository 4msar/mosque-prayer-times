import { create } from 'zustand';
import type { NormalizedMosque } from '@/types';
import type { Location } from '@/hooks/use-location';

interface MosquesState {
  currentLocation: Location | null;
  nearbyMosques: NormalizedMosque[];
  selectedMosque: NormalizedMosque | null;
  highlightedPlaceId: string | null;
  setCurrentLocation: (location: Location | null) => void;
  setNearbyMosques: (mosques: NormalizedMosque[]) => void;
  setSelectedMosque: (mosque: NormalizedMosque | null) => void;
  setHighlightedPlaceId: (placeId: string | null) => void;
}

export const useMosquesStore = create<MosquesState>()((set) => ({
  currentLocation: null,
  nearbyMosques: [],
  selectedMosque: null,
  highlightedPlaceId: null,
  setCurrentLocation: (currentLocation) => set({ currentLocation }),
  setNearbyMosques: (nearbyMosques) => set({ nearbyMosques }),
  setSelectedMosque: (selectedMosque) => set({ selectedMosque }),
  setHighlightedPlaceId: (highlightedPlaceId) => set({ highlightedPlaceId }),
}));
