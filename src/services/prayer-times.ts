import { collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import type { PrayerTimes } from '@/types';
import { db, ensureSignedIn } from './firebaseConfig';

export async function savePrayerTimes({
  placeId,
  place,
  previous,
  prayerTimes,
}: {
  placeId: string;
  place: google.maps.places.Place;
  previous: PrayerTimes | null;
  prayerTimes: PrayerTimes;
}) {
  const user = await ensureSignedIn();
  const mosqueRef = doc(db, 'mosques', placeId);
  const revisionRef = doc(collection(mosqueRef, 'revisions'));
  const batch = writeBatch(db);

  batch.set(mosqueRef, {
    name: place.displayName ?? '',
    address: place.formattedAddress ?? '',
    latitude: place.location?.lat() ?? 0,
    longitude: place.location?.lng() ?? 0,
    prayerTimes,
    lastUpdated: serverTimestamp(),
    updatedBy: user.uid,
  });
  batch.set(revisionRef, {
    uid: user.uid,
    createdAt: serverTimestamp(),
    oldTimes: previous,
    newTimes: prayerTimes,
  });

  await batch.commit();
}
