/* The archive, kept for when there is no connection. The network always comes first: whatever is on the site now is what you get,
   and the copy here is only used when the network cannot answer at all. Nothing from other sites (the post line, GitHub) passes through here. */
const KEEP = 'archive-v1', MAX = 300;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== KEEP) await caches.delete(k);
  await self.clients.claim();
})()));
/* the address without its ?numbers, so one copy per file */
const key = u => { const x = new URL(u); return x.origin + x.pathname };
async function trim(c) { const k = await c.keys(); for (let i = 0; i < k.length - MAX; i++) await c.delete(k[i]) }
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  const page = r.mode === 'navigate', fresh = page || /\.(json|js|webmanifest)$/.test(u.pathname);
  e.respondWith((async () => {
    try {
      /* the page and the data are always asked again (a cheap check when nothing changed), so an update is never missed */
      let res = await (page ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(fresh ? new Request(r, { cache: 'no-cache' }) : r));
      if (page && res.redirected) res = await fetch(r);
      if (res.ok && res.status === 200 && res.type === 'basic') { const copy = res.clone(); e.waitUntil(caches.open(KEEP).then(async c => { await c.put(page ? key(new URL('./', location).href) : key(r.url), copy); await trim(c) }).catch(() => {})) }
      return res;
    } catch (err) {
      const c = await caches.open(KEEP), hit = await c.match(page ? key(new URL('./', location).href) : key(r.url));
      if (hit) return hit;
      throw err;
    }
  })());
});
