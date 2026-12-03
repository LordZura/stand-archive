/* GET /api/take?t=f|r|m&since=12h, with the workflow's key: everything waiting, mail included, for the hourly check that adds it to the archive */
import { KINDS, json, same, since, asLines, read } from '../_lib.js';

export async function onRequestGet({ request: req, env }) {
  if (!env.TAKE_KEY || !same(req.headers.get('authorization') || '', 'Bearer ' + env.TAKE_KEY)) return json({ error: 'No' }, 401);
  const u = new URL(req.url), t = u.searchParams.get('t');
  if (!Object.hasOwn(KINDS, t)) return json({ error: 'Nothing here' }, 404);
  const rows = await read(env, t, since(u.searchParams.get('since')));
  return new Response(asLines(rows), { headers: { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store' } });
}
