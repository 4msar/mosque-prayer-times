import { useSettingsStore } from '@/store/settings-store';
import { useEffect, useSyncExternalStore } from 'react';

const query = '(prefers-color-scheme: dark)';

const subscribe = (cb: () => void) => {
  const mql = window.matchMedia(query);
  mql.addEventListener('change', cb);
  return () => mql.removeEventListener('change', cb);
};

const getSystemDark = () => window.matchMedia(query).matches;

export function useResolvedTheme(): 'light' | 'dark' {
  const theme = useSettingsStore((s) => s.theme);
  const systemDark = useSyncExternalStore(subscribe, getSystemDark, () => false);
  if (theme === 'system') return systemDark ? 'dark' : 'light';
  return theme;
}

export function useApplyTheme() {
  const resolved = useResolvedTheme();
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolved === 'dark');
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', resolved === 'dark' ? '#0f1d18' : '#16a34a');
  }, [resolved]);
}
