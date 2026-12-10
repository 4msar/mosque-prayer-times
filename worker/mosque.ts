import type { Env } from './env';
import { getMosque, saveMosqueTimes } from './firebase';
import { isValidPlaceId, mergeTimes, parseUpdateRequest } from './validate';

const MAX_BODY_BYTES = 8 * 1024;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

const json = (status: number, body: unknown, extra: HeadersInit = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS, ...extra },
  });

export const error = (status: number, message: string, extra?: HeadersInit) =>
  json(status, { error: message }, extra);

export async function handleMosqueUpdate(
  request: Request,
  env: Env,
  placeId: string
): Promise<Response> {
  if (request.method === 'OPTIONS') return new Response(null, { headers: CORS_HEADERS });
  if (request.method !== 'POST') return error(405, 'Method not allowed', { Allow: 'POST' });

  if (!isValidPlaceId(placeId)) return error(400, 'Invalid mosque id');

  if (!request.headers.get('Content-Type')?.includes('application/json')) {
    return error(415, 'Content-Type must be application/json');
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const { success } = await env.RATE_LIMITER.limit({ key: ip });
  if (!success) return error(429, 'Too many requests', { 'Retry-After': '60' });

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return error(413, 'Body too large');

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return error(400, 'Invalid JSON');
  }

  const parsed = parseUpdateRequest(body);
  if (typeof parsed === 'string') return error(400, parsed);

  const mosque = await getMosque(env, placeId);
  if (!mosque) return error(404, 'Mosque not found');

  const merged = mergeTimes(mosque, parsed);
  if (typeof merged === 'string') return error(400, merged);

  const prayerTimes = { ...merged.prayerTimes, lastUpdated: new Date().toISOString() };
  const { adhanTimes } = merged;
  try {
    await saveMosqueTimes(env, { placeId, mosque, prayerTimes, adhanTimes });
  } catch (err) {
    if ((err as { code?: string }).code === 'permission-denied') {
      return error(422, 'Rejected by Firestore rules');
    }
    throw err;
  }

  return json(200, { ok: true, placeId, prayerTimes, adhanTimes });
}
