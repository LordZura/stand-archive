/* POST /api/pass {k: the check's answer}: a person passed the quiet check (Turnstile), so they get a pass for twenty minutes of posting */
import { json, who, makePass, fromHere } from '../_lib.js';

export async function onRequestPost({ request: req, env }) {
  if (!fromHere(req)) return json({ error: 'Not from this site' }, 403);
  const b = await req.json().catch(() => null);
  const k = b && typeof b.k === 'string' ? b.k : '';
  if (!k || k.length > 4096) return json({ error: 'No check was sent' }, 400);
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET || '');
  form.append('response', k);
  const ip = req.headers.get('cf-connecting-ip');
  if (ip) form.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form }).then(x => x.json()).catch(() => null);
  if (!r || !r.success) return json({ error: 'The check said no' }, 403);
  /* the check was made on this site, not copied from another */
  /* (Cloudflare's own test keys, used only when trying it out locally, always say example.com) */
  const testing = /^[12]x0{22,}/.test(env.TURNSTILE_SECRET || '');
  const o = req.headers.get('origin'), at = o && o !== new URL(req.url).origin ? new URL(o).hostname : new URL(req.url).hostname;
  if (r.hostname !== at && !(testing && r.hostname === 'example.com')) return json({ error: 'The check was made somewhere else' }, 403);
  return json({ pass: await makePass(env, await who(req, env)) });
}
