import dayjs from '@/lib/dayjs';
import 'dayjs/locale/bn';
import 'dayjs/locale/es';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useCallback } from 'react';
import { useSettingsStore } from '@/store/settings-store';
import type { PrayerKey } from '@/types';
import { bn } from './bn';
import { en, type TranslationKey } from './en';
import { es } from './es';
import { LANGUAGES, detectLanguage, type Language } from './languages';

dayjs.extend(relativeTime);

export { LANGUAGES, detectLanguage, type Language };
export type { TranslationKey };

const dictionaries: Record<Language, Record<TranslationKey, string>> = { en, es, bn };

export type TranslateVars = Record<string, string | number>;

export function translate(lang: Language, key: TranslationKey, vars?: TranslateVars): string {
  const template = dictionaries[lang]?.[key] ?? en[key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    vars[name] !== undefined ? String(vars[name]) : `{${name}}`
  );
}

export const prayerKeyLabel = (key: PrayerKey): TranslationKey => `prayer.${key}`;

export function useI18n() {
  const language = useSettingsStore((s) => s.language);
  const t = useCallback(
    (key: TranslationKey, vars?: TranslateVars) => translate(language, key, vars),
    [language]
  );
  const fromNow = useCallback(
    (date: dayjs.ConfigType) => dayjs(date).locale(language).fromNow(),
    [language]
  );
  return { t, language, fromNow };
}

export const useT = () => useI18n().t;
