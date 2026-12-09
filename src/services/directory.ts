import { areaFromAddress, slugify } from '@/lib/area';
import { db } from '@/services/firebaseConfig';
import type { PrayerDetails } from '@/types';
import { collection, getDocs, limit, query } from 'firebase/firestore';

export const DIRECTORY_LIMIT = 1000;

export interface DirectoryEntry extends PrayerDetails {
  placeId: string;
  area: string;
  areaSlug: string;
}

export async function fetchDirectory(): Promise<DirectoryEntry[]> {
  const snap = await getDocs(query(collection(db, 'mosques'), limit(DIRECTORY_LIMIT)));
  return snap.docs
    .map((d) => {
      const data = d.data() as PrayerDetails;
      const area = areaFromAddress(data.address);
      return { ...data, placeId: d.id, area, areaSlug: slugify(area) };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
