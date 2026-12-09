export type Language = 'en' | 'es' | 'bn';

export const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'bn', label: 'বাংলা' },
];

export function detectLanguage(): Language {
  const nav = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'en';
  if (nav.startsWith('es')) return 'es';
  if (nav.startsWith('bn')) return 'bn';
  return 'en';
}
