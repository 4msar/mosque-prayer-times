import { db, ensureSignedIn } from '@/services/firebaseConfig';
import type { IqamahTimes, MosqueRevision, PrayerTimes } from '@/types';
import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore';

export const STALE_AFTER_DAYS = 30;

const confirmedKey = (placeId: string) => `mpt:confirmed:${placeId}`;

export function hasConfirmedToday(placeId: string): boolean {
  try {
    return localStorage.getItem(confirmedKey(placeId)) === new Date().toDateString();
  } catch {
    return false;
  }
}

export async function confirmPrayerTimes(placeId: string) {
  await ensureSignedIn();
  await updateDoc(doc(db, 'mosques', placeId), {
    lastConfirmedAt: serverTimestamp(),
    confirmCount: increment(1),
  });
  try {
    localStorage.setItem(confirmedKey(placeId), new Date().toDateString());
  } catch {
    /* storage unavailable */
  }
}

export function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'object') {
    const v = value as { toDate?: () => Date; seconds?: number };
    if (typeof v.toDate === 'function') return v.toDate();
    if (typeof v.seconds === 'number') return new Date(v.seconds * 1000);
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

const asStringMap = (value: unknown) =>
  value && typeof value === 'object'
    ? Object.fromEntries(
        Object.entries(value as Record<string, unknown>).filter(([, v]) => typeof v === 'string')
      )
    : undefined;

function toRevision(id: string, data: DocumentData): MosqueRevision {
  const author = data.displayName ?? data.authorName ?? data.uid ?? data.userId;
  return {
    id,
    createdAt: toDate(data.createdAt ?? data.timestamp ?? data.updatedAt ?? data.lastUpdated),
    prayerTimes: asStringMap(data.newTimes ?? data.prayerTimes) as Partial<PrayerTimes> | undefined,
    iqamahTimes: asStringMap(data.iqamahTimes) as IqamahTimes | undefined,
    author: typeof author === 'string' ? author : undefined,
  };
}

export async function fetchRevisions(placeId: string, max = 20): Promise<MosqueRevision[]> {
  const ref = collection(db, 'mosques', placeId, 'revisions');
  let snap;
  try {
    snap = await getDocs(query(ref, orderBy('createdAt', 'desc'), limit(max)));
    if (snap.empty) snap = await getDocs(query(ref, limit(max)));
  } catch {
    snap = await getDocs(query(ref, limit(max)));
  }
  return snap.docs
    .map((d) => toRevision(d.id, d.data()))
    .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
}
