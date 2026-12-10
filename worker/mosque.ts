import type { Env } from './env';
import { getMosque, saveMosqueTimes } from './firebase';
import { isValidPlaceId, mergeTimes, parseUpdateRequest } from './validate';

const MAX_BODY_BYTES = 8 * 1024;
const CACHE_SECONDS = 60;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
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

const clientIp = (request: Request) => request.headers.get('CF-Connecting-IP') ?? 'unknown';

const cacheKey = (request: Request, placeId: string) =>
  new Request(new URL(`/api/mosque/${encodeURIComponent(placeId)}`, request.url));

const toIso = (value: unknown) =>
  value && typeof (value as { toDate?: unknown }).toDate === 'function'
    ? (value as { toDate: () => Date }).toDate().toISOString()
    : null;

export async function handleMosque(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  placeId: string
): Promise<Response> {
  if (request.method === 'OPTIONS') return new Response(null, { headers: CORS_HEADERS });
  if (!isValidPlaceId(placeId)) return error(400, 'Invalid mosque id');

  if (request.method === 'GET') return getMosqueTimes(request, env, ctx, placeId);
  if (request.method === 'POST') return updateMosqueTimes(request, env, ctx, placeId);
  return error(405, 'Method not allowed', { Allow: 'GET, POST' });
}

async function getMosqueTimes(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  placeId: string
): Promise<Response> {
  const cache = caches.default;
  const key = cacheKey(request, placeId);
  const cached = await cache.match(key);
  if (cached) return cached;

  const { success } = await env.READ_LIMITER.limit({ key: clientIp(request) });
  if (!success) return error(429, 'Too many requests', { 'Retry-After': '60' });

  const mosque = await getMosque(env, placeId);
  if (!mosque) return error(404, 'Mosque not found');

  const response = json(
    200,
    {
      placeId,
      name: mosque.name ?? '',
      address: mosque.address ?? '',
      latitude: mosque.latitude ?? null,
      longitude: mosque.longitude ?? null,
      prayerTimes: mosque.prayerTimes ?? null,
      adhanTimes: mosque.adhanTimes ?? null,
      lastUpdated: toIso(mosque.lastUpdated),
      confirmCount: mosque.confirmCount ?? 0,
      lastConfirmedAt: toIso(mosque.lastConfirmedAt),
    },
    { 'Cache-Control': `public, max-age=${CACHE_SECONDS}` }
  );
  ctx.waitUntil(cache.put(key, response.clone()));
  return response;
}

async function updateMosqueTimes(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  placeId: string
): Promise<Response> {
  if (!request.headers.get('Content-Type')?.includes('application/json')) {
    return error(415, 'Content-Type must be application/json');
  }

  const { success } = await env.WRITE_LIMITER.limit({ key: clientIp(request) });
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
  ctx.waitUntil(caches.default.delete(cacheKey(request, placeId)));

  return json(200, { ok: true, placeId, prayerTimes, adhanTimes });
}
