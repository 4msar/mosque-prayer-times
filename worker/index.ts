import type { Env } from './env';
import { error, handleMosqueUpdate } from './mosque';

const MOSQUE_ROUTE = /^\/api\/mosque\/([^/]+)\/?$/;

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    const mosque = MOSQUE_ROUTE.exec(pathname);
    if (mosque) return handleMosqueUpdate(request, env, decodeURIComponent(mosque[1]));

    if (pathname.startsWith('/api/')) return error(404, 'Not found');

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
