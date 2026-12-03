/* ===== THE SERVER (a Cloudflare Worker): /api/* is answered here, everything else is the site itself, straight from site/ ===== */
import * as pass from './api/pass.js';
import * as post from './api/post.js';
import * as line from './api/line.js';
import * as take from './api/take.js';
import { json } from './_lib.js';

const ROUTES = { '/api/pass': pass, '/api/post': post, '/api/line': line, '/api/take': take };

export default {
  async fetch(request, env, ctx) {
    const u = new URL(request.url), r = Object.hasOwn(ROUTES, u.pathname) ? ROUTES[u.pathname] : null;
    if (r) {
      const m = request.method, h = r['onRequest' + m[0] + m.slice(1).toLowerCase()];
      if (!h) return json({ error: 'Not like that' }, 405);
      try { return await h({ request, env, ctx }) } catch (e) { console.log('tripped', u.pathname, String(e)); return json({ error: 'The archive tripped. Try again.' }, 500) }
    }
    if (u.pathname.startsWith('/api/')) return json({ error: 'Nothing here' }, 404);
    return env.ASSETS.fetch(request);
  },
};
