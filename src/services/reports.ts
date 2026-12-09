import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, ensureSignedIn } from './firebaseConfig';

export const REPORT_TYPES = ['wrong_pin', 'wrong_times', 'closed', 'other'] as const;
export type ReportType = (typeof REPORT_TYPES)[number];

export const REPORT_NOTE_MAX = 500;

const reportedKey = (placeId: string, type: ReportType) => `mpt:reported:${placeId}:${type}`;

export function hasReportedToday(placeId: string, type: ReportType): boolean {
  try {
    return localStorage.getItem(reportedKey(placeId, type)) === new Date().toDateString();
  } catch {
    return false;
  }
}

export async function submitReport({
  placeId,
  name,
  type,
  note,
}: {
  placeId: string;
  name: string;
  type: ReportType;
  note: string;
}) {
  const user = await ensureSignedIn();
  await addDoc(collection(db, 'reports'), {
    placeId,
    name: name.slice(0, 300),
    type,
    note: note.trim().slice(0, REPORT_NOTE_MAX),
    uid: user.uid,
    createdAt: serverTimestamp(),
    status: 'open',
  });
  try {
    localStorage.setItem(reportedKey(placeId, type), new Date().toDateString());
  } catch {
    /* storage unavailable */
  }
}
