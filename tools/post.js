// Empties the line visitors write to, once an hour. Believes nothing: every fight is fought again here, with the grades as they are now,
// and only what comes out of that is counted. Also fights a little by itself. Letters are passed on as they are: they are sealed, and cannot be opened here.
// deno run -A tools/post.js <records dir> <inbox dir>
const R = new URL('../', import.meta.url).pathname, [REC, BOX] = Deno.args;
const HOST = 'https://ntfy.sh/', T = Deno.env.get('POST') || '', FIGHTS = T ? T + '-f' : 'stand-archive-fights-7q2kz9v4', MAIL = T ? T + '-m' : 'stand-archive-mail-7q2kz9v4'; const REACT = T ? T + '-r' : 'stand-archive-react-7q2kz9v4';
const ls = d => [...Deno.readDirSync(R + 'src/duel/' + d)].map(f => d + '/' + f.name).sort();
let src = '';
for (const f of ['sim.js', ...ls('kits'), ...ls('users'), ...ls('places'), 'modes.js']) src += Deno.readTextFileSync(R + 'src/duel/' + f).split('/*SHOW*/')[0] + '\n';
const D = new Function(src + ';return DuelSim')(), data = JSON.parse(Deno.readTextFileSync(R + 'site/data/archive.json'));
const stand = id => data.stands.find(s => s.id === id && D.kits[id]), user = id => data.users.find(u => u.id === id);
const spec = (s, u) => ({ stand: { id: s.id, ...s.params }, user: { id: u.id, ...u.params, ...(u.corner ? { corner: u.corner } : {}) } });
const json = (p, d) => { try { return JSON.parse(Deno.readTextFileSync(p)) } catch { return d } }, put = (p, v) => Deno.writeTextFileSync(p, JSON.stringify(v));
async function ntfyLine(topic, since) { try { const r = await fetch(`${HOST}${topic}/json?poll=1&since=${since}`); if (!r.ok) throw new Error(r.status); return (await r.text()).split('\n').filter(Boolean).map(l => { try { return JSON.parse(l) } catch { return null } }).filter(m => m && m.event === 'message') } catch (e) { console.log('could not read', topic, String(e)); return [] } }
/* the archive's own server (Cloudflare), read with the workflow's key; while the move lasts, both are read */
const SERVER = (Deno.env.get('SERVER') || '').replace(/\/$/, ''), TAKE = Deno.env.get('TAKE_KEY') || '';
async function line(topic, since) {
  /* the public line was given up when the archive moved (2026-12-03); what was left on it is read until it has surely all come in */
  const a = Date.now() < Date.UTC(2026, 11, 5) ? await ntfyLine(topic, since) : [], k = topic === FIGHTS ? 'f' : topic === MAIL ? 'm' : topic === REACT ? 'r' : '';
  if (!SERVER || !TAKE || !k) return a;
  try {
    const r = await fetch(`${SERVER}/api/take?t=${k}&since=${since}`, { headers: { authorization: 'Bearer ' + TAKE } });
    if (!r.ok) throw new Error(r.status);
    const b = (await r.text()).split('\n').filter(Boolean).map(l => { try { return JSON.parse(l) } catch { return null } }).filter(m => m && m.event === 'message');
    return [...a, ...b].sort((x, y) => x.time - y.time);
  } catch (e) { console.log('could not read the server', k, String(e)); return a }
}
const fight = (a, au, b, bu, place, seed) => { try { const S = D.start({ f: [spec(a, au), spec(b, bu)], place, seed }); let k = 0; while (!S.over && k++ < 12000) D.step(S); return S.over ? { w: S.over.win, t: S.over.t } : null } catch (e) { console.log('could not fight', a?.id, b?.id, place, String(e).slice(0, 80)); return null } };
const count = (P, a, b, w) => { const f = a < b, k = f ? a + '|' + b : b + '|' + a, q = P[k] = P[k] || { n: 0, w: [0, 0], d: 0 }; q.n++; if (w < 0) q.d++; else q.w[f ? w : 1 - w]++ };
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) } return h >>> 0 };

/* every fight that was counted, by month: [when, left, right, who won, where, from which number, how it came about, whose users] */
const FM = {}, month = t => new Date(t).toISOString().slice(0, 7), day = t => new Date(t).toISOString().slice(0, 10);
const fights = m => FM[m] = FM[m] || json(`${REC}/fights-${m}.json`, []), note = (t, a, b, w, pl, seed, kind, au, bu) => fights(month(t)).push([t, a, b, w, pl, seed, kind, au, bu]);
/* fights */
{
  const rec = json(REC + '/record.json', { v: 1, at: 0, until: 0, pairs: {}, auto: {}, recent: [] }), seen = new Set(json(REC + '/seen.json', [])), per = {}, now = Date.now();
  /* a season is a month. The first one began when the counting did */
  const first = !rec.seasons; rec.seasons = rec.seasons || { [month(now)]: { pairs: structuredClone(rec.pairs), auto: structuredClone(rec.auto) } }; rec.home = rec.home || { seen: {}, auto: {} };
  const season = t => rec.seasons[month(t)] = rec.seasons[month(t)] || { pairs: {}, auto: {} };
  /* on somebody's own ground it is not a fair fight: counted, but apart */
  const atHome = (P, h, a, w) => { const q = P[h] = P[h] || { n: 0, w: 0, d: 0 }; q.n++; if (w < 0) q.d++; else if ((w === 0) === (a === h)) q.w++ };
  if (first) for (const r of rec.recent || []) { const A = stand(r.a), B = stand(r.b), U = user(r.au), V = user(r.bu); if (!A || !B || !U || !V || !D.places[r.pl]) continue; const z = fight(A, U, B, V, r.pl, parseInt(r.seed, 36) >>> 0); if (z) note(r.at, r.a, r.b, z.w, r.pl, r.seed, 's', r.au, r.bu) }
  let n = 0, bad = 0, until = rec.until || 0;
  for (const m of await line(FIGHTS, '12h')) {
    until = Math.max(until, m.time * 1000); if (m.time * 1000 <= (rec.until || 0) || n >= 300) continue;
    const q = String(m.message).trim().split(/\s+/); if (q[0] !== 'f1' || q.length < 8 || +q[1] !== D.RULES) { bad++; continue }
    const [, , a, au, b, bu, pl, seed] = q, A = stand(a), B = stand(b), U = user(au), V = user(bu);
    if (!A || !B || a === b || !U || !V || U.stand !== a || V.stand !== b || !D.places[pl] || !/^[0-9a-z]{1,7}$/.test(seed)) { bad++; continue }
    const num = parseInt(seed, 36) >>> 0, k = hash([a, b, pl, num].join(' ')), pair = [a, b].sort().join('|'); if (seen.has(k) || (per[pair] = (per[pair] || 0) + 1) > 60) continue; seen.add(k);
    const r = fight(A, U, B, V, pl, num); if (!r) { bad++; continue }
    const H = D.places[pl].home, at = Math.min(now, m.time * 1000); if (H) { if (H !== a && H !== b) { bad++; continue } atHome(rec.home.seen, H, a, r.w); note(at, a, b, r.w, pl, seed, 'h', au, bu); n++; continue }
    note(at, a, b, r.w, pl, seed, 's', au, bu); count(rec.pairs, a, b, r.w); count(season(at).pairs, a, b, r.w); rec.recent.unshift({ k: [a, b, pl, seed].join(' '), a, au, b, bu, pl, seed, at: m.time * 1000 }); n++
  }
  /* and once for every two who could, with nobody watching */
  const L = data.stands.filter(s => D.kits[s.id] && data.users.some(u => u.stand === s.id)), P = D.open(), pick = l => l[Math.floor(Math.random() * l.length)]; let alone = 0;
  const pairs = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) pairs.push(Math.random() < .5 ? [L[i], L[j]] : [L[j], L[i]]);
  for (const [a, b] of pairs.sort(() => Math.random() - .5).slice(0, 60)) { const au = pick(data.users.filter(u => u.stand === a.id)), bu = pick(data.users.filter(u => u.stand === b.id)), pl = pick(P), sd = Math.floor(Math.random() * 4294967295), r = fight(a, au, b, bu, pl, sd); if (r) { count(rec.auto, a.id, b.id, r.w); count(season(now).auto, a.id, b.id, r.w); note(now, a.id, b.id, r.w, pl, sd.toString(36), 'a', au.id, bu.id); alone++ } }
  /* and each of them once at home */
  for (const pl of D.homes()) { const h = L.find(s => s.id === D.places[pl].home), o = L.filter(s => s !== h); if (!h || !o.length) continue; const f = pick(o), au = pick(data.users.filter(u => u.stand === h.id)), bu = pick(data.users.filter(u => u.stand === f.id)), sd = Math.floor(Math.random() * 4294967295), left = Math.random() < .5, r = left ? fight(h, au, f, bu, pl, sd) : fight(f, bu, h, au, pl, sd); if (r) { atHome(rec.home.auto, h.id, left ? h.id : f.id, r.w); note(now, left ? h.id : f.id, left ? f.id : h.id, r.w, pl, sd.toString(36), 'H', left ? au.id : bu.id, left ? bu.id : au.id); alone++ } }
  const days = json(REC + '/days.json', {}); for (const m in FM) { FM[m].sort((x, y) => x[0] - y[0]); put(`${REC}/fights-${m}.json`, FM[m]); for (const f of FM[m]) { const d = day(f[0]); days[d] = days[d] && days[d].m ? days[d] : { m } } for (const d in days) if (days[d].m === m) { const l = FM[m].filter(f => day(f[0]) === d); days[d] = { m, s: l.filter(f => f[6] === 's').length, a: l.filter(f => f[6] === 'a').length, h: l.filter(f => /h/i.test(f[6])).length } } } put(REC + '/days.json', days);
  rec.recent = rec.recent.slice(0, 40); rec.at = Date.now(); rec.until = until; put(REC + '/record.json', rec); put(REC + '/seen.json', [...seen].slice(-6000));
  console.log(`fights counted ${n}, not counted ${bad}, fought alone ${alone}`)
}
/* how chapters landed: one reaction per device per chapter, the latest wins. Each line must carry its little piece of work, name a real chapter, and a device may not say more than 30 things an hour */
{
  const RX = json(REC + '/reactions.json', { v: 1, until: 0, votes: {} }), ids = new Set((data.story?.parts || []).flatMap(p => (p.chapters || []).map(c => c.id))), KEYS = /^(hype|love|laugh|wow|meh|lost|no)$/;
  const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }, worked = q => fnv(`r1 ${q[1]} ${q[2]} ${q[3]} ${q[4]}`) >>> 14 === 0;
  let until = RX.until || 0, n = 0, bad = 0; const per = {};
  for (const m of (await line(REACT, '12h')).sort((a, b) => a.time - b.time)) { if (m.time * 1000 <= (RX.until || 0)) continue; const q = String(m.message).match(/^r1 ([a-z0-9-]{1,80}) ([a-z]{2,6}) ([a-z0-9]{10}) (\d{1,9})$/);
    if (!q || !ids.has(q[1]) || !KEYS.test(q[2]) || !worked(q) || (per[q[3]] = (per[q[3]] || 0) + 1) > 30) { bad++; continue }
    (RX.votes[q[1]] = RX.votes[q[1]] || {})[q[3]] = q[2]; n++; until = Math.max(until, m.time * 1000) }
  for (const c in RX.votes) if (!ids.has(c)) delete RX.votes[c];
  RX.v = 1; RX.until = until; RX.at = Date.now(); put(REC + '/reactions.json', RX); console.log(`reactions counted ${n}, not counted ${bad}`)
}
/* letters */
{
  const idx = json(BOX + '/index.json', []), seen = new Set(json(BOX + '/seen.json', [])), M = {}; let n = 0;
  for (const m of await line(MAIL, '12h')) { const q = String(m.message).match(/^m1 ([a-z0-9]{8,20}) (\d+)\/(\d+) (.+)$/s); if (!q || +q[3] > 400 || seen.has(q[1])) continue; const o = M[q[1]] = M[q[1]] || { n: +q[3], p: [], at: m.time * 1000 }; o.p[+q[2]] = q[4]; o.at = Math.min(o.at, m.time * 1000) }
  Deno.mkdirSync(BOX + '/letters', { recursive: true });
  for (const [id, o] of Object.entries(M)) { if (n >= 40 || !Array.from({ length: o.n }, (_, i) => o.p[i]).every(Boolean)) continue; const env = o.p.slice(0, o.n).join(''); if (!/^[\w+/=]+\.[\w+/=]+\.[\w+/=]+$/.test(env)) { seen.add(id); continue } put(`${BOX}/letters/${id}.json`, { env }); idx.push({ id, at: o.at }); seen.add(id); n++ }
  const keep = idx.filter(q => { try { return Deno.statSync(`${BOX}/letters/${q.id}.json`).isFile } catch { return false } }); put(BOX + '/index.json', keep.slice(-400)); put(BOX + '/seen.json', [...seen].slice(-3000)); console.log('letters', n)
}
/* what has happened to the archive itself, read from its own history */
{
  const git = (...a) => { const o = new Deno.Command('git', { args: a, cwd: R, stdout: 'piped', stderr: 'null' }).outputSync(); return o.success ? new TextDecoder().decode(o.stdout) : '' };
  const T = json(REC + '/timeline.json', { v: 1, head: '', ev: [] }), F = 'site/data/archive.json';
  const log = git('log', '--reverse', '--format=%H %ct', '--', F).split('\n').filter(Boolean).map(l => l.split(' ')), from = T.head ? log.findIndex(l => l[0] === T.head) : -1;
  if (T.head && from < 0) T.ev = [];
  const at = h => { try { return JSON.parse(git('show', `${h}:${F}`)) } catch { return null } };
  const TEXT = ['appearance', 'main', 'secondary', 'limitations', 'overall', 'extra', 'type', 'jp', 'personality', 'height', 'age', 'gender'], same = (a, b) => JSON.stringify(a ?? '') === JSON.stringify(b ?? '');
  let was = from >= 0 ? at(log[from][0]) : null;
  for (const [h, ct] of log.slice(from + 1)) {
    const is = at(h); if (!is || !Array.isArray(is.stands)) continue; const t = +ct * 1000, add = e => T.ev.push({ t, ...e });
    for (const [k, l] of [['stand', 'stands'], ['user', 'users']]) {
      const A = (was?.[l]) || [], B = is[l] || [], byId = q => new Map(q.map(x => [x.id, x])), a = byId(A), b = byId(B);
      for (const x of B) {
        let o = a.get(x.id); if (!o) { const r = A.find(q => q.no === x.no && !b.has(q.id)); if (r) { o = r; add({ e: 'renamed', k, id: x.id, n: x.name, was: r.name }) } }
        if (/^\[/.test(x.name)) continue; if (o && /^\[/.test(o.name)) { T.ev = T.ev.filter(e => !(e.e === 'renamed' && e.id === x.id && e.was === o.name)); o = null }
        if (!o) { add({ e: 'new', k, id: x.id, n: x.name, ...(x.art ? { art: x.art } : {}), ...(k === 'user' && x.stand ? { st: x.stand } : {}) }); continue }
        if (x.art !== o.art) add({ e: x.art ? o.art ? 'picture' : 'unmasked' : 'nopicture', k, id: x.id, n: x.name, ...(x.art ? { art: x.art } : {}) });
        const g = Object.keys({ ...o.params, ...x.params }).filter(p => (o.params?.[p] || '') !== (x.params?.[p] || '')); if (g.length) add({ e: 'grades', k, id: x.id, n: x.name, g: g.map(p => [p, o.params?.[p] || '?', x.params?.[p] || '?']) });
        const w = TEXT.filter(q => !same(o[q], x[q])); if (w.length) add({ e: 'text', k, id: x.id, n: x.name, w });
        if (k === 'user' && (o.stand || '') !== (x.stand || '')) add({ e: 'bond', k, id: x.id, n: x.name, st: x.stand || '', was: o.stand || '' });
        if (k === 'user' && (!same(o.lines, x.lines) || !same(o.corner, x.corner))) add({ e: 'lines', k, id: x.id, n: x.name });
        if (k === 'stand' && (o.theme || '') !== (x.theme || '')) add({ e: x.theme ? 'theme' : 'notheme', k, id: x.id, n: x.name });
      }
      for (const o of A) if (!b.has(o.id) && !B.some(x => x.no === o.no)) add({ e: 'gone', k, id: o.id, n: o.name });
    }
    { const key = q => [q.a, q.b].sort().join('|'), a = new Map((was?.board?.links || []).map(q => [key(q), q])), b = new Map((is.board?.links || []).map(q => [key(q), q])); for (const [k, q] of b) { const o = a.get(k), w = q.t ?? q.label ?? q.text ?? ''; if (!o) add({ e: 'tie', a: q.a, b: q.b, w }); else if (!same(o.t ?? o.label ?? o.text, w)) add({ e: 'tie', a: q.a, b: q.b, w, was: o.t ?? o.label ?? o.text ?? '' }) } for (const [k, q] of a) if (!b.has(k)) add({ e: 'cut', a: q.a, b: q.b, w: q.t ?? q.label ?? q.text ?? '' }) }
    { const ch = d => (d?.story?.parts || []).flatMap(p => (p.chapters || []).map(c => [c.id, { ...c, part: p.title }])), a = new Map(ch(was)), b = new Map(ch(is)); for (const [id, c] of b) { if (c.hidden) continue; const o = a.get(id); if (!o || o.hidden) add({ e: 'chapter', id, n: c.title, part: c.part, by: c.by || '' }); else if (o.file !== c.file) add({ e: 'rewrote', id, n: c.title, part: c.part }) } for (const [id, c] of a) if (!c.hidden && (!b.has(id) || b.get(id).hidden)) add({ e: 'nochapter', n: c.title }) }
    was = is; T.head = h;
  }
  /* several changes to the same thing in one sitting are one change */
  const out = []; for (const e of T.ev) { const p = out.findLast?.(q => q.e === e.e && q.id === e.id && q.k === e.k && q.id !== undefined && e.t - q.t < 5400000) ?? null; if (p && /^(picture|text|lines|grades|rewrote)$/.test(e.e)) { p.t = e.t; if (e.art) p.art = e.art; if (e.w) p.w = [...new Set([...(p.w || []), ...e.w])]; if (e.g) { for (const [k, a, b] of e.g) { const z = p.g.find(q => q[0] === k); if (z) z[2] = b; else p.g.push([k, a, b]) } p.g = p.g.filter(q => q[1] !== q[2]) } } else out.push(e) }
  T.ev = out.filter(e => e.e !== 'grades' || e.g.length).sort((a, b) => a.t - b.t).slice(-3000); T.at = Date.now(); put(REC + '/timeline.json', T); console.log('timeline', T.ev.length)
}
