import { Timestamp } from 'firebase/firestore';
import type { Cache, State } from 'swr';

const STORAGE_KEY = 'mpt:swr-cache';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const PERSISTED_KEY =
  /^@?"?(prayer-details|mosques-batch|mosque-directory|mosque-revisions|aladhan|aladhan-calendar)\b/;

interface StoredEntry {
  data: unknown;
  savedAt: number;
}

interface EncodedTimestamp {
  __ts: [number, number];
}

const isEncodedTimestamp = (value: unknown): value is EncodedTimestamp =>
  typeof value === 'object' && value !== null && '__ts' in value;

function encode(this: Record<string, unknown>, key: string, value: unknown) {
  const raw = this[key];
  if (raw instanceof Timestamp) return { __ts: [raw.seconds, raw.nanoseconds] };
  return value;
}

function decode(_key: string, value: unknown) {
  if (isEncodedTimestamp(value)) return new Timestamp(value.__ts[0], value.__ts[1]);
  return value;
}

function load(): Map<string, State> {
  const map = new Map<string, State>();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return map;
    const entries = JSON.parse(raw, decode) as [string, StoredEntry][];
    const now = Date.now();
    for (const [key, entry] of entries) {
      if (now - entry.savedAt < MAX_AGE_MS) map.set(key, { data: entry.data });
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return map;
}

export function createPersistentCache(): Cache {
  const map = load();
  const savedAt = new Map<string, number>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const persist = () => {
    clearTimeout(timer);
    const now = Date.now();
    const entries: [string, StoredEntry][] = [];
    for (const [key, state] of map) {
      if (!PERSISTED_KEY.test(key) || state.data === undefined) continue;
      entries.push([key, { data: state.data, savedAt: savedAt.get(key) ?? now }]);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries, encode));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(persist, 1000);
  };

  window.addEventListener('pagehide', persist);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') persist();
  });

  return {
    keys: () => map.keys(),
    get: (key) => map.get(key),
    set: (key, value) => {
      const previous = map.get(key)?.data;
      map.set(key, value);
      if (PERSISTED_KEY.test(key) && value.data !== undefined && value.data !== previous) {
        savedAt.set(key, Date.now());
        schedule();
      }
    },
    delete: (key) => {
      map.delete(key);
      schedule();
    },
  };
}
