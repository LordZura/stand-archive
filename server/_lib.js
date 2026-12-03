/* ===== THE SERVER, shared parts: what may be posted, who sent it (never the address itself), and the pass a person earns by passing the check ===== */
/* f: a fight watched to the end; r: a reaction to a chapter; m: mail to the owner (nobody else may read it back) */
export const KINDS = {
  f: { head: 'f1 ', max: 600, per: 40, open: true },
  r: { head: 'r1 ', max: 200, per: 30, open: true },
  m: { head: 'm1 ', max: 4000, per: 240, open: false },
};
/* everything together, per hour, so the free allowance can never be used up by one flood */
export const ALL_PER_HOUR = 4000;
export const KEEP_DAYS = 3;

export const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export const now = () => Math.floor(Date.now() / 1000);

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
export function same(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
/* who: a keyed fingerprint of the address, enough to count with, useless to anybody who reads the table */
export const who = async (req, env) => (await hmac(env.PASS_KEY, 'ip|' + (req.headers.get('cf-connecting-ip') || '?'))).slice(0, 22);
export async function makePass(env, w, ttl = 20 * 60) { const exp = now() + ttl; return exp + '.' + await hmac(env.PASS_KEY, 'pass|' + w + '|' + exp); }
export async function okPass(env, w, p) {
  const m = /^(\d{9,11})\.([\w-]{20,64})$/.exec(typeof p === 'string' ? p : '');
  return !!m && +m[1] > now() && same(m[2], await hmac(env.PASS_KEY, 'pass|' + w + '|' + m[1]));
}
/* this site's own pages may post anything; the one other site allowed in is the Stand assessment, and only with letters */
export const OTHERS = { 'https://lordzura.github.io': ['m'] };
export function fromHere(req, kind) {
  const o = req.headers.get('origin');
  if (!o || o === new URL(req.url).origin) return true;
  return Object.hasOwn(OTHERS, o) && (!kind || OTHERS[o].includes(kind));
}
/* the other site's browser needs to be told it may read the answer */
export function cors(req, res) {
  const o = req.headers.get('origin');
  if (!o || !Object.hasOwn(OTHERS, o)) return res;
  const h = new Headers(res.headers);
  h.set('access-control-allow-origin', o); h.set('access-control-allow-methods', 'POST'); h.set('access-control-allow-headers', 'content-type'); h.set('access-control-max-age', '86400'); h.append('vary', 'origin');
  return new Response(res.body, { status: res.status, headers: h });
}
export function since(s) {
  const m = /^(\d{1,3})(h|m)$/.exec(s || '12h');
  const sec = m ? +m[1] * (m[2] === 'h' ? 3600 : 60) : 12 * 3600;
  return now() - Math.min(sec, KEEP_DAYS * 86400);
}
/* answered in the same shape as the old public line, so nothing that reads it had to learn anything new */
export const asLines = rows => rows.map(r => JSON.stringify({ id: String(r.id), time: r.at, event: 'message', message: r.msg })).join('\n') + (rows.length ? '\n' : '');
export async function read(env, t, from) {
  const { results } = await env.DB.prepare('SELECT id, at, msg FROM line WHERE t = ? AND at > ? ORDER BY id LIMIT 3000').bind(t, from).all();
  return results || [];
}
