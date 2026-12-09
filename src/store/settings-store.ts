import { DEFAULT_ALADHAN_SETTINGS, type AladhanSettings } from '@/services/aladhan';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface BookmarkedMosque {
  placeId: string;
  name: string;
  address: string;
}

export type RankPreference = 'DISTANCE' | 'POPULARITY';

export type ThemePreference = 'light' | 'dark' | 'system';

interface SettingsState {
  radius: number;
  rankPreference: RankPreference;
  theme: ThemePreference;
  bookmarks: BookmarkedMosque[];
  chooseLocationFromMap: boolean;
  aladhan: AladhanSettings;
  setRadius: (radius: number) => void;
  setRankPreference: (pref: RankPreference) => void;
  setTheme: (theme: ThemePreference) => void;
  addBookmark: (mosque: BookmarkedMosque) => void;
  removeBookmark: (placeId: string) => void;
  isBookmarked: (placeId: string) => boolean;
  setLocationFromMap: (chooseLocationFromMap: boolean) => void;
  setAladhan: (settings: Partial<AladhanSettings>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      radius: 500,
      rankPreference: 'DISTANCE' as RankPreference,
      theme: 'system' as ThemePreference,
      bookmarks: [],
      chooseLocationFromMap: false,
      aladhan: DEFAULT_ALADHAN_SETTINGS,

      setRadius: (radius) => set({ radius }),
      setRankPreference: (rankPreference) => set({ rankPreference }),
      setTheme: (theme) => set({ theme }),
      addBookmark: (mosque) => {
        const { bookmarks } = get();
        if (bookmarks.some((b) => b.placeId === mosque.placeId)) return;
        set({ bookmarks: [...bookmarks, mosque] });
      },
      removeBookmark: (placeId) =>
        set({ bookmarks: get().bookmarks.filter((b) => b.placeId !== placeId) }),
      isBookmarked: (placeId) => get().bookmarks.some((b) => b.placeId === placeId),
      setLocationFromMap: (chooseLocationFromMap) => set({ chooseLocationFromMap }),
      setAladhan: (settings) =>
        set((state) => ({ aladhan: { ...state.aladhan, ...settings } })),
    }),
    {
      name: 'mpt-settings',
      version: 1,
      migrate: (persisted, version) => {
        const state = persisted as Partial<SettingsState> & { darkMode?: boolean };
        if (version < 1 && state && !state.theme) {
          state.theme = state.darkMode ? 'dark' : 'system';
          delete state.darkMode;
        }
        return state as SettingsState;
      },
    }
  )
);
