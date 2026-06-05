import { DEFAULT_ALADHAN_SETTINGS, type AladhanSettings } from '@/services/aladhan';
import i18n from '@/locales';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface BookmarkedMosque {
  placeId: string;
  name: string;
  address: string;
}

export type RankPreference = 'DISTANCE' | 'POPULARITY';
export type Language = 'en' | 'bn';

interface SettingsState {
  radius: number;
  rankPreference: RankPreference;
  darkMode: boolean;
  language: Language;
  bookmarks: BookmarkedMosque[];
  chooseLocationFromMap: boolean;
  aladhan: AladhanSettings;
  setRadius: (radius: number) => void;
  setRankPreference: (pref: RankPreference) => void;
  setDarkMode: (dark: boolean) => void;
  setLanguage: (lang: Language) => void;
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
      darkMode: false,
      language: 'en' as Language,
      bookmarks: [],
      chooseLocationFromMap: false,
      aladhan: DEFAULT_ALADHAN_SETTINGS,

      setRadius: (radius) => set({ radius }),
      setRankPreference: (rankPreference) => set({ rankPreference }),
      setDarkMode: (darkMode) => {
        set({ darkMode });
        if (darkMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },
      setLanguage: (language) => {
        set({ language });
        i18n.changeLanguage(language);
      },
      addBookmark: (mosque) => {
        const { bookmarks } = get();
        if (bookmarks.some((b) => b.placeId === mosque.placeId)) return;
        set({ bookmarks: [...bookmarks, mosque] });
      },
      removeBookmark: (placeId) =>
        set({ bookmarks: get().bookmarks.filter((b) => b.placeId !== placeId) }),
      isBookmarked: (placeId) => get().bookmarks.some((b) => b.placeId === placeId),
      setLocationFromMap: (chooseLocationFromMap) => set({ chooseLocationFromMap }),
      setAladhan: (settings) => set((state) => ({ aladhan: { ...state.aladhan, ...settings } })),
    }),
    {
      name: 'mpt-settings',
      onRehydrateStorage: () => (state) => {
        if (state?.darkMode) {
          document.documentElement.classList.add('dark');
        }
        if (state?.language) {
          i18n.changeLanguage(state.language);
        }
      },
    }
  )
);
