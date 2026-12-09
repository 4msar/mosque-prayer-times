import { detectLanguage, type Language } from '@/i18n/languages';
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

interface SettingsState {
  radius: number;
  rankPreference: RankPreference;
  darkMode: boolean;
  bookmarks: BookmarkedMosque[];
  chooseLocationFromMap: boolean;
  aladhan: AladhanSettings;
  language: Language;
  myMosqueId: string | null;
  reminders: ReminderSettings;
  setRadius: (radius: number) => void;
  setRankPreference: (pref: RankPreference) => void;
  setDarkMode: (dark: boolean) => void;
  addBookmark: (mosque: BookmarkedMosque) => void;
  removeBookmark: (placeId: string) => void;
  isBookmarked: (placeId: string) => boolean;
  setLocationFromMap: (chooseLocationFromMap: boolean) => void;
  setAladhan: (settings: Partial<AladhanSettings>) => void;
  setLanguage: (language: Language) => void;
  setMyMosque: (placeId: string | null) => void;
  setReminders: (settings: Partial<ReminderSettings>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      radius: 500,
      rankPreference: 'DISTANCE' as RankPreference,
      darkMode: false,
      bookmarks: [],
      chooseLocationFromMap: false,
      aladhan: DEFAULT_ALADHAN_SETTINGS,
      language: detectLanguage(),
      myMosqueId: null,
      reminders: { enabled: false, minutesBefore: 10 },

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
    }),
    {
      name: 'mpt-settings',
      onRehydrateStorage: () => (state) => {
        if (state?.darkMode) {
          document.documentElement.classList.add('dark');
        }
      },
    }
  )
);

export const selectMyMosque = (state: SettingsState): BookmarkedMosque | null =>
  state.bookmarks.find((b) => b.placeId === state.myMosqueId) ?? null;

export const useMyMosque = () => useSettingsStore(selectMyMosque);
