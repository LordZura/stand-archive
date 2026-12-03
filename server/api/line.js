/* GET /api/line?t=f|r&since=12h: what is waiting to be added, for anybody to see (fights and reactions only; mail stays shut) */
import { KINDS, json, since, asLines, read } from '../_lib.js';

export async function onRequestGet({ request: req, env }) {
  const u = new URL(req.url), t = u.searchParams.get('t');
  if (!Object.hasOwn(KINDS, t) || !KINDS[t].open) return json({ error: 'Nothing here' }, 404);
  const rows = await read(env, t, since(u.searchParams.get('since')));
  return new Response(asLines(rows), { headers: { 'content-type': 'application/x-ndjson', 'cache-control': 'public, max-age=20' } });
}
