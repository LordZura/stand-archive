// Empties the line visitors write to, once an hour. Believes nothing: every fight is fought again here, with the grades as they are now,
// and only what comes out of that is counted. Also fights a little by itself. Letters are passed on as they are: they are sealed, and cannot be opened here.
// deno run -A tools/post.js <records dir> <inbox dir>
const R = new URL('../', import.meta.url).pathname, [REC, BOX] = Deno.args;
const HOST = 'https://ntfy.sh/', T = Deno.env.get('POST') || '', FIGHTS = T ? T + '-f' : 'stand-archive-fights-7q2kz9v4', MAIL = T ? T + '-m' : 'stand-archive-mail-7q2kz9v4';
const ls = d => [...Deno.readDirSync(R + 'src/duel/' + d)].map(f => d + '/' + f.name).sort();
let src = '';
for (const f of ['sim.js', ...ls('kits'), ...ls('users'), ...ls('places'), 'modes.js']) src += Deno.readTextFileSync(R + 'src/duel/' + f).split('/*SHOW*/')[0] + '\n';
const D = new Function(src + ';return DuelSim')(), data = JSON.parse(Deno.readTextFileSync(R + 'site/data/archive.json'));
const stand = id => data.stands.find(s => s.id === id && D.kits[id]), user = id => data.users.find(u => u.id === id);
const spec = (s, u) => ({ stand: { id: s.id, ...s.params }, user: { id: u.id, ...u.params, ...(u.corner ? { corner: u.corner } : {}) } });
const json = (p, d) => { try { return JSON.parse(Deno.readTextFileSync(p)) } catch { return d } }, put = (p, v) => Deno.writeTextFileSync(p, JSON.stringify(v));
async function line(topic, since) { try { const r = await fetch(`${HOST}${topic}/json?poll=1&since=${since}`); if (!r.ok) throw new Error(r.status); return (await r.text()).split('\n').filter(Boolean).map(l => { try { return JSON.parse(l) } catch { return null } }).filter(m => m && m.event === 'message') } catch (e) { console.log('could not read', topic, String(e)); return [] } }
const fight = (a, au, b, bu, place, seed) => { const S = D.start({ f: [spec(a, au), spec(b, bu)], place, seed }); let k = 0; while (!S.over && k++ < 12000) D.step(S); return S.over ? { w: S.over.win, t: S.over.t } : null };
const count = (P, a, b, w) => { const f = a < b, k = f ? a + '|' + b : b + '|' + a, q = P[k] = P[k] || { n: 0, w: [0, 0], d: 0 }; q.n++; if (w < 0) q.d++; else q.w[f ? w : 1 - w]++ };
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) } return h >>> 0 };

/* fights */
{
  const rec = json(REC + '/record.json', { v: 1, at: 0, until: 0, pairs: {}, auto: {}, recent: [] }), seen = new Set(json(REC + '/seen.json', [])), per = {};
  let n = 0, bad = 0, until = rec.until || 0;
  for (const m of await line(FIGHTS, '12h')) {
    until = Math.max(until, m.time * 1000); if (m.time * 1000 <= (rec.until || 0) || n >= 300) continue;
    const q = String(m.message).trim().split(/\s+/); if (q[0] !== 'f1' || q.length < 8 || +q[1] !== D.RULES) { bad++; continue }
    const [, , a, au, b, bu, pl, seed] = q, A = stand(a), B = stand(b), U = user(au), V = user(bu);
    if (!A || !B || a === b || !U || !V || U.stand !== a || V.stand !== b || !D.places[pl] || !/^[0-9a-z]{1,7}$/.test(seed)) { bad++; continue }
    const num = parseInt(seed, 36) >>> 0, k = hash([a, b, pl, num].join(' ')), pair = [a, b].sort().join('|'); if (seen.has(k) || (per[pair] = (per[pair] || 0) + 1) > 60) continue; seen.add(k);
    const r = fight(A, U, B, V, pl, num); if (!r) { bad++; continue }
    count(rec.pairs, a, b, r.w); rec.recent.unshift({ k: [a, b, pl, seed].join(' '), a, au, b, bu, pl, seed, at: m.time * 1000 }); n++
  }
  /* and once for every two who could, with nobody watching */
  const L = data.stands.filter(s => D.kits[s.id] && data.users.some(u => u.stand === s.id)), P = D.open(), pick = l => l[Math.floor(Math.random() * l.length)]; let alone = 0;
  const pairs = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) pairs.push(Math.random() < .5 ? [L[i], L[j]] : [L[j], L[i]]);
  for (const [a, b] of pairs.sort(() => Math.random() - .5).slice(0, 60)) { const r = fight(a, pick(data.users.filter(u => u.stand === a.id)), b, pick(data.users.filter(u => u.stand === b.id)), pick(P), Math.floor(Math.random() * 4294967295)); if (r) { count(rec.auto, a.id, b.id, r.w); alone++ } }
  rec.recent = rec.recent.slice(0, 40); rec.at = Date.now(); rec.until = until; put(REC + '/record.json', rec); put(REC + '/seen.json', [...seen].slice(-6000));
  console.log(`fights counted ${n}, not counted ${bad}, fought alone ${alone}`)
}
/* letters */
{
  const idx = json(BOX + '/index.json', []), seen = new Set(json(BOX + '/seen.json', [])), M = {}; let n = 0;
  for (const m of await line(MAIL, '12h')) { const q = String(m.message).match(/^m1 ([a-z0-9]{8,20}) (\d+)\/(\d+) (.+)$/s); if (!q || +q[3] > 400 || seen.has(q[1])) continue; const o = M[q[1]] = M[q[1]] || { n: +q[3], p: [], at: m.time * 1000 }; o.p[+q[2]] = q[4]; o.at = Math.min(o.at, m.time * 1000) }
  Deno.mkdirSync(BOX + '/letters', { recursive: true });
  for (const [id, o] of Object.entries(M)) { if (n >= 40 || !Array.from({ length: o.n }, (_, i) => o.p[i]).every(Boolean)) continue; const env = o.p.slice(0, o.n).join(''); if (!/^[\w+/=]+\.[\w+/=]+\.[\w+/=]+$/.test(env)) { seen.add(id); continue } put(`${BOX}/letters/${id}.json`, { env }); idx.push({ id, at: o.at }); seen.add(id); n++ }
  const keep = idx.filter(q => { try { return Deno.statSync(`${BOX}/letters/${q.id}.json`).isFile } catch { return false } }); put(BOX + '/index.json', keep.slice(-400)); put(BOX + '/seen.json', [...seen].slice(-3000)); console.log('letters', n)
}
