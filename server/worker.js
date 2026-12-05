/* ===== THE SERVER (a Cloudflare Worker): /api/* is answered here, everything else is the site itself, straight from site/ ===== */
import * as pass from './api/pass.js';
import * as post from './api/post.js';
import * as line from './api/line.js';
import * as take from './api/take.js';
import * as board from './api/board.js';
export { Room } from './room.js';
import { json, cors, fromHere } from './_lib.js';

const ROUTES = { '/api/pass': pass, '/api/post': post, '/api/line': line, '/api/take': take, '/api/board': board };

export default {
  async fetch(request, env, ctx) {
    const u = new URL(request.url), r = Object.hasOwn(ROUTES, u.pathname) ? ROUTES[u.pathname] : null;
    if (r) {
      const m = request.method;
      /* the other site's browser asks first whether it may post at all */
      if (m === 'OPTIONS') return fromHere(request) && request.headers.get('origin') ? cors(request, new Response(null, { status: 204 })) : new Response(null, { status: 403 });
      const h = r['onRequest' + m[0] + m.slice(1).toLowerCase()];
      if (!h) return json({ error: 'Not like that' }, 405);
      try { return cors(request, await h({ request, env, ctx })) } catch (e) { console.log('tripped', u.pathname, String(e)); return cors(request, json({ error: 'The archive tripped. Try again.' }, 500)) }
    }
    /* a room for two: /api/room/ABCD, joined with a websocket */
    const room = u.pathname.match(/^\/api\/room\/([A-Za-z]{4})$/);
    if (room) {
      if (request.headers.get('upgrade') !== 'websocket') return json({ error: 'Join it from the page' }, 426);
      const o = request.headers.get('origin'); if (o && o !== u.origin) return new Response(null, { status: 403 }); /* only this site's pages */
      return env.ROOM.get(env.ROOM.idFromName(room[1].toUpperCase())).fetch(request);
    }
    if (u.pathname.startsWith('/api/')) return json({ error: 'Nothing here' }, 404);
    return env.ASSETS.fetch(request);
  },
};
