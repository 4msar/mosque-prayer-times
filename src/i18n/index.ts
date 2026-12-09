import dayjs from '@/lib/dayjs';
import 'dayjs/locale/bn-bd';
import preParsePostFormat from 'dayjs/plugin/preParsePostFormat';
import relativeTime from 'dayjs/plugin/relativeTime';
import type { Dayjs } from 'dayjs';
import { useMemo } from 'react';
import { useSettingsStore } from '@/store/settings-store';
import type { PrayerKey } from '@/types';
import { bn } from './bn';
import { en, type TranslationKey } from './en';
import { LANGUAGES, detectLanguage, type Language } from './languages';
import { PAGE_CONTENT } from './pages';

dayjs.extend(relativeTime);
dayjs.extend(preParsePostFormat);

export { LANGUAGES, detectLanguage, type Language };
export type { TranslationKey };

const dictionaries: Record<Language, Record<TranslationKey, string>> = { en, bn };

const DAYJS_LOCALE: Record<Language, string> = { en: 'en', bn: 'bn-bd' };
const INTL_LOCALE: Record<Language, string> = { en: 'en-US', bn: 'bn-BD' };

export type TranslateVars = Record<string, string | number>;

export const formatNumber = (n: number, lang: Language, options?: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(INTL_LOCALE[lang], { useGrouping: false, ...options }).format(n);

export function interpolate(lang: Language, template: string, vars?: TranslateVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = vars[name];
    if (value === undefined) return `{${name}}`;
    return typeof value === 'number' ? formatNumber(value, lang) : value;
  });
}

export const translate = (lang: Language, key: TranslationKey, vars?: TranslateVars) =>
  interpolate(lang, dictionaries[lang]?.[key] ?? en[key], vars);

export const translateNow = (key: TranslationKey, vars?: TranslateVars) =>
  translate(useSettingsStore.getState().language, key, vars);

export const prayerKeyLabel = (key: PrayerKey): TranslationKey => `prayer.${key}`;

export const localizeDate = (date: dayjs.ConfigType, lang: Language): Dayjs =>
  dayjs(date).locale(DAYJS_LOCALE[lang]);

export const formatTime = (date: dayjs.ConfigType, lang: Language) =>
  localizeDate(date, lang).format(lang === 'bn' ? 'A h:mm' : 'h:mm A');

const TIME_FORMATS = ['hh:mm A', 'h:mm A', 'HH:mm', 'H:mm'];

export function formatTimeString(value: string | undefined | null, lang: Language) {
  if (!value) return '';
  const parsed = dayjs(value.trim(), TIME_FORMATS, true);
  return parsed.isValid() ? formatTime(parsed, lang) : value;
}

const COUNTDOWN_UNITS: Record<Language, { h: string; m: string; s: string }> = {
  en: { h: 'h', m: 'm', s: 's' },
  bn: { h: ' ঘ ', m: ' মি ', s: ' সে' },
};

export function formatCountdown(ms: number, lang: Language) {
  const u = COUNTDOWN_UNITS[lang];
  const num = (n: number, pad = false) =>
    formatNumber(n, lang, pad ? { minimumIntegerDigits: 2 } : undefined);
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const out =
    h > 0
      ? `${num(h)}${u.h} ${num(m, true)}${u.m}`
      : m > 0
        ? `${num(m)}${u.m} ${num(s, true)}${u.s}`
        : `${num(s)}${u.s}`;
  return out.replace(/\s+/g, ' ').trim();
}

export function formatDistance(meters: number, lang: Language) {
  if (meters < 1000) return translate(lang, 'unit.m', { n: Math.round(meters / 10) * 10 });
  const km = formatNumber(meters / 1000, lang, { maximumFractionDigits: meters < 10000 ? 1 : 0 });
  return translate(lang, 'unit.km', { n: km });
}

export const formatRadius = (r: number, lang: Language) =>
  r >= 1000 ? translate(lang, 'unit.km', { n: r / 1000 }) : translate(lang, 'unit.m', { n: r });

export function useI18n() {
  const language = useSettingsStore((s) => s.language);
  return useMemo(
    () => ({
      language,
      t: (key: TranslationKey, vars?: TranslateVars) => translate(language, key, vars),
      fill: (template: string, vars?: TranslateVars) => interpolate(language, template, vars),
      fromNow: (date: dayjs.ConfigType) => localizeDate(date, language).fromNow(),
      date: (date: dayjs.ConfigType) => localizeDate(date, language),
      formatNumber: (n: number, options?: Intl.NumberFormatOptions) =>
        formatNumber(n, language, options),
      formatTime: (date: dayjs.ConfigType) => formatTime(date, language),
      formatTimeString: (value: string | undefined | null) => formatTimeString(value, language),
      formatCountdown: (ms: number) => formatCountdown(ms, language),
      formatDistance: (meters: number) => formatDistance(meters, language),
      formatRadius: (r: number) => formatRadius(r, language),
    }),
    [language]
  );
}

export const useT = () => useI18n().t;

export function usePageContent() {
  const { language } = useI18n();
  return PAGE_CONTENT[language];
}
