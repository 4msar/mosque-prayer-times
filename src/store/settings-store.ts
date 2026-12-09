import { detectLanguage, isLanguage, type Language } from '@/i18n/languages';
import type { TravelMode } from '@/lib/journey';
import { DEFAULT_ALADHAN_SETTINGS, type AladhanSettings } from '@/services/aladhan';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface BookmarkedMosque {
  placeId: string;
  name: string;
  address: string;
  latitude?: number;
  longitude?: number;
}

export interface ReminderSettings {
  enabled: boolean;
  minutesBefore: number;
}

export type RankPreference = 'DISTANCE' | 'POPULARITY';

export type ThemePreference = 'light' | 'dark' | 'system';

export type ListSort = 'jamaah' | 'distance';

interface SettingsState {
  radius: number;
  rankPreference: RankPreference;
  theme: ThemePreference;
  bookmarks: BookmarkedMosque[];
  chooseLocationFromMap: boolean;
  aladhan: AladhanSettings;
  language: Language;
  myMosqueId: string | null;
  reminders: ReminderSettings;
  travelMode: TravelMode;
  prepMinutes: number;
  listSort: ListSort;
  setRadius: (radius: number) => void;
  setRankPreference: (pref: RankPreference) => void;
  setTheme: (theme: ThemePreference) => void;
  addBookmark: (mosque: BookmarkedMosque) => void;
  removeBookmark: (placeId: string) => void;
  isBookmarked: (placeId: string) => boolean;
  setLocationFromMap: (chooseLocationFromMap: boolean) => void;
  setAladhan: (settings: Partial<AladhanSettings>) => void;
  setLanguage: (language: Language) => void;
  setMyMosque: (placeId: string | null) => void;
  setReminders: (settings: Partial<ReminderSettings>) => void;
  setTravelMode: (mode: TravelMode) => void;
  setPrepMinutes: (minutes: number) => void;
  setListSort: (sort: ListSort) => void;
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
      language: detectLanguage(),
      myMosqueId: null,
      reminders: { enabled: false, minutesBefore: 10 },
      travelMode: 'walk' as TravelMode,
      prepMinutes: 5,
      listSort: 'jamaah' as ListSort,

      setRadius: (radius) => set({ radius }),
      setRankPreference: (rankPreference) => set({ rankPreference }),
      setTheme: (theme) => set({ theme }),
      addBookmark: (mosque) => {
        const { bookmarks } = get();
        if (bookmarks.some((b) => b.placeId === mosque.placeId)) return;
        set({ bookmarks: [...bookmarks, mosque] });
      },
      removeBookmark: (placeId) =>
        set((state) => ({
          bookmarks: state.bookmarks.filter((b) => b.placeId !== placeId),
          myMosqueId: state.myMosqueId === placeId ? null : state.myMosqueId,
        })),
      isBookmarked: (placeId) => get().bookmarks.some((b) => b.placeId === placeId),
      setLocationFromMap: (chooseLocationFromMap) => set({ chooseLocationFromMap }),
      setAladhan: (settings) =>
        set((state) => ({ aladhan: { ...state.aladhan, ...settings } })),
      setLanguage: (language) => set({ language }),
      setMyMosque: (myMosqueId) => set({ myMosqueId }),
      setReminders: (settings) =>
        set((state) => ({ reminders: { ...state.reminders, ...settings } })),
      setTravelMode: (travelMode) => set({ travelMode }),
      setPrepMinutes: (prepMinutes) => set({ prepMinutes }),
      setListSort: (listSort) => set({ listSort }),
    }),
    {
      name: 'mpt-settings',
      version: 2,
      migrate: (persisted, version) => {
        const state = persisted as Partial<SettingsState> & { darkMode?: boolean };
        if (version < 1 && state && !state.theme) {
          state.theme = state.darkMode ? 'dark' : 'system';
          delete state.darkMode;
        }
        if (version < 2 && state && !isLanguage(state.language)) {
          state.language = 'en';
        }
        return state as SettingsState;
      },
    }
  )
);

export const selectMyMosque = (state: SettingsState): BookmarkedMosque | null =>
  state.bookmarks.find((b) => b.placeId === state.myMosqueId) ?? null;

export const useMyMosque = () => useSettingsStore(selectMyMosque);
