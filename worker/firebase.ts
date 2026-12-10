import { initializeApp, type FirebaseApp } from 'firebase/app';
import { inMemoryPersistence, initializeAuth, signInAnonymously, type Auth } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  writeBatch,
  type Firestore,
} from 'firebase/firestore/lite';
import type { Env } from './env';
import type { AdhanTimesInput, PrayerTimesInput } from './validate';

let instance: { app: FirebaseApp; auth: Auth; db: Firestore } | null = null;

function getFirebase(env: Env) {
  if (!instance) {
    const app = initializeApp({
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      appId: env.VITE_FIREBASE_APP_ID,
    });
    instance = {
      app,
      auth: initializeAuth(app, { persistence: inMemoryPersistence }),
      db: getFirestore(app),
    };
  }
  return instance;
}

async function ensureSignedIn(auth: Auth) {
  return auth.currentUser ?? (await signInAnonymously(auth)).user;
}

export async function getMosque(env: Env, placeId: string) {
  const snapshot = await getDoc(doc(getFirebase(env).db, 'mosques', placeId));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function saveMosqueTimes(
  env: Env,
  {
    placeId,
    mosque,
    prayerTimes,
    adhanTimes,
  }: {
    placeId: string;
    mosque: Record<string, unknown>;
    prayerTimes: PrayerTimesInput & { lastUpdated: string };
    adhanTimes?: AdhanTimesInput;
  }
) {
  const { auth, db } = getFirebase(env);
  const user = await ensureSignedIn(auth);

  const mosqueRef = doc(db, 'mosques', placeId);
  const revisionRef = doc(collection(mosqueRef, 'revisions'));

  const batch = writeBatch(db);
  batch.set(mosqueRef, {
    name: mosque.name ?? '',
    address: mosque.address ?? '',
    latitude: mosque.latitude ?? 0,
    longitude: mosque.longitude ?? 0,
    prayerTimes,
    ...(adhanTimes ? { adhanTimes } : {}),
    lastUpdated: serverTimestamp(),
    updatedBy: user.uid,
  });
  batch.set(revisionRef, {
    uid: user.uid,
    createdAt: serverTimestamp(),
    oldTimes: mosque.prayerTimes ?? null,
    newTimes: prayerTimes,
    ...(adhanTimes ? { adhanTimes } : {}),
  });

  await batch.commit();
}
