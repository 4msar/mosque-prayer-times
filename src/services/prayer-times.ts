import { collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import type { IqamahTimes, PrayerTimes } from '@/types';
import { db, ensureSignedIn } from './firebaseConfig';

export async function savePrayerTimes({
  placeId,
  place,
  previous,
  prayerTimes,
  iqamahTimes,
}: {
  placeId: string;
  place: google.maps.places.Place;
  previous: PrayerTimes | null;
  prayerTimes: PrayerTimes;
  iqamahTimes?: IqamahTimes;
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
    ...(iqamahTimes ? { iqamahTimes } : {}),
    lastUpdated: serverTimestamp(),
    updatedBy: user.uid,
  });
  batch.set(revisionRef, {
    uid: user.uid,
    createdAt: serverTimestamp(),
    oldTimes: previous,
    newTimes: prayerTimes,
    ...(iqamahTimes ? { iqamahTimes } : {}),
  });

  await batch.commit();
}
