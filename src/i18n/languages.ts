export type Language = 'en' | 'bn';

export const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'bn', label: 'বাংলা' },
];

export const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.some((l) => l.value === value);

export function detectLanguage(): Language {
  const nav = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'en';
  return nav.startsWith('bn') ? 'bn' : 'en';
}
