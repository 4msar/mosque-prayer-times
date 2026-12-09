import { useSettingsStore } from '@/store/settings-store';
import { useEffect } from 'react';

export function DocumentLanguage() {
  const language = useSettingsStore((s) => s.language);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return null;
}
