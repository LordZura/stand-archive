/* POST /api/post {t, m, p}: one line for the archive's inbox. Needs a pass; counted per sender and in total, so a flood stops itself */
import { KINDS, ALL_PER_HOUR, KEEP_DAYS, json, now, who, okPass, fromHere } from '../_lib.js';

export async function onRequestPost({ request: req, env }) {
  const b = await req.json().catch(() => null);
  const K = b && Object.hasOwn(KINDS, b.t) ? KINDS[b.t] : null;
  if (!fromHere(req, K ? b.t : 'none')) return json({ error: 'Not from this site' }, 403);
  const m = b && typeof b.m === 'string' ? b.m : '';
  if (!K || !m.startsWith(K.head) || m.length > K.max) return json({ error: 'That is not something the archive takes' }, 400);
  const w = await who(req, env);
  if (!await okPass(env, w, b.p)) return json({ error: 'The pass ran out', again: true }, 401);
  const t = now(), DB = env.DB;
  const mine = await DB.prepare('SELECT COUNT(*) AS n FROM line WHERE who = ? AND t = ? AND at > ?').bind(w, b.t, t - 3600).first();
  if ((mine?.n || 0) >= K.per) return json({ error: 'Too many at once. Try again in a little while.' }, 429);
  const all = await DB.prepare('SELECT COUNT(*) AS n FROM line WHERE at > ?').bind(t - 3600).first();
  if ((all?.n || 0) >= ALL_PER_HOUR) return json({ error: 'The archive is very busy. Try again later.' }, 503);
  await DB.batch([
    DB.prepare('INSERT INTO line (t, at, who, msg) VALUES (?, ?, ?, ?)').bind(b.t, t, w, m),
    DB.prepare('DELETE FROM line WHERE at < ?').bind(t - KEEP_DAYS * 86400),
  ]);
  return json({ ok: true });
}
