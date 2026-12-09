import { db } from '@/services/firebaseConfig';
import type { PrayerDetails } from '@/types';
import { collection, documentId, getDocs, query, where } from 'firebase/firestore';
import { useMemo } from 'react';
import useSWR from 'swr';

const CHUNK = 30;

async function fetchMosques(ids: string[]): Promise<Record<string, PrayerDetails>> {
  const chunks = Array.from({ length: Math.ceil(ids.length / CHUNK) }, (_, i) =>
    ids.slice(i * CHUNK, (i + 1) * CHUNK)
  );
  const snaps = await Promise.all(
    chunks.map((chunk) => getDocs(query(collection(db, 'mosques'), where(documentId(), 'in', chunk))))
  );
  return Object.fromEntries(
    snaps.flatMap((snap) => snap.docs.map((d) => [d.id, d.data() as PrayerDetails]))
  );
}

export function useMosquesBatch(placeIds: string[]) {
  const ids = useMemo(() => [...new Set(placeIds)].filter(Boolean).sort(), [placeIds]);
  const { data, isLoading } = useSWR(
    ids.length ? ['mosques-batch', ids.join(',')] : null,
    () => fetchMosques(ids),
    { revalidateOnFocus: false, dedupingInterval: 60_000 }
  );
  return { mosques: data ?? {}, isLoading };
}
