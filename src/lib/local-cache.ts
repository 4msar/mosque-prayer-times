interface Entry<T> {
  value: T;
  savedAt: number;
}

const storage = (): Storage | null => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
};

export function readCache<T>(key: string): T | null {
  const s = storage();
  if (!s) return null;
  try {
    const raw = s.getItem(key);
    return raw ? (JSON.parse(raw) as Entry<T>).value : null;
  } catch {
    return null;
  }
}

export function writeCache<T>(key: string, value: T) {
  const s = storage();
  if (!s) return;
  const entry: Entry<T> = { value, savedAt: Date.now() };
  try {
    s.setItem(key, JSON.stringify(entry));
  } catch {
    pruneCache(key.split(':').slice(0, 3).join(':'), 0);
  }
}

export function pruneCache(prefix: string, maxAgeMs: number) {
  const s = storage();
  if (!s) return;
  const now = Date.now();
  for (let i = s.length - 1; i >= 0; i--) {
    const key = s.key(i);
    if (!key?.startsWith(prefix)) continue;
    try {
      const entry = JSON.parse(s.getItem(key) ?? '') as Entry<unknown>;
      if (now - entry.savedAt > maxAgeMs) s.removeItem(key);
    } catch {
      s.removeItem(key);
    }
  }
}
