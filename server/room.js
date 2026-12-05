/* ===== ONE ROOM for a fight between two people (a Durable Object, one per room code).
   It never runs the fight: both browsers do, from the same seed and the same two tapes of hands. The room keeps the two seats,
   says when to begin, passes each side's hands to the other, and writes down the result for the board.
   A seat's socket carries its own facts (attachment), so the room may sleep between fights and wake up knowing them. ===== */
const PICK = /^[a-z0-9~-]{1,80}$/, SIDES = [0, 1];
const DELAY = 3;          // steps between pressing and the fight using it: fewer goings-back
const RELAY = new Set(['in', 'ping', 'pong', 'rtc']); // rtc: the two browsers introducing themselves for a direct line

export class Room {
  /* the room's own facts live in memory, read once when it wakes; every change is made at once, before anything is awaited, so two messages can never both start a fight */
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.r = { phase: 'lobby', round: 0 }; ctx.blockConcurrencyWhile(async () => { this.r = (await ctx.storage.get('room')) || this.r; }); }

  async fetch(request) {
    if (request.headers.get('upgrade') !== 'websocket') return new Response('A room is joined with a websocket', { status: 426 });
    const code = new URL(request.url).pathname.split('/').pop().toUpperCase();
    const taken = this.seats().map(s => s.seat);
    const seat = SIDES.find(k => !taken.includes(k));
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    if (seat === undefined) { server.send(JSON.stringify({ t: 'full' })); server.close(4000, 'full'); return new Response(null, { status: 101, webSocket: client }); }
    server.serializeAttachment({ seat, pick: null, ready: false, v: null, code });
    await this.say();
    return new Response(null, { status: 101, webSocket: client });
  }

  /* the seats that have someone in them now */
  seats() { return this.ctx.getWebSockets().map(ws => ({ ws, ...(ws.deserializeAttachment() || {}) })).filter(s => s.seat !== undefined && s.ws.readyState === 1); }
  keep() { return this.ctx.storage.put('room', this.r); }
  send(ws, m) { try { ws.send(typeof m === 'string' ? m : JSON.stringify(m)); } catch { } }

  /* everyone hears who is here, what they picked, and whether they are ready */
  async say(extra) {
    const r = this.r, S = this.seats();
    const seats = SIDES.map(k => { const s = S.find(q => q.seat === k); return s ? { here: true, pick: s.pick, ready: s.ready } : { here: false }; });
    for (const s of S) this.send(s.ws, { t: 'room', you: s.seat, code: s.code, phase: r.phase, round: r.round, seats, ...extra });
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 8192) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    const me = ws.deserializeAttachment(); if (!me) return;
    const S = this.seats(), other = S.find(s => s.seat !== me.seat);
    /* hands, sums and pings go straight across, untouched */
    if (RELAY.has(m.t)) { if (other) this.send(other.ws, raw); return; }
    const r = this.r;
    if (m.t === 'hi') {
      me.v = String(m.v || '').slice(0, 40);
      if (other && other.v && me.v && other.v !== me.v) { this.send(ws, { t: 'old' }); ws.close(4001, 'old'); return; }
      ws.serializeAttachment(me); return this.say();
    }
    if (m.t === 'pick' && r.phase !== 'fight') {
      if (!PICK.test(m.s || '')) return;
      me.pick = m.s; me.ready = false; ws.serializeAttachment(me);
      if (r.phase === 'after') { r.phase = 'lobby'; this.keep(); }
      return this.say();
    }
    if (m.t === 'ready' && r.phase !== 'fight') {
      me.ready = !!m.on && !!me.pick; ws.serializeAttachment(me);
      const all = this.seats();
      if (all.length === 2 && all.every(s => s.ready && s.pick)) {
        /* both are ready: the same fight begins on both screens */
        const seed = crypto.getRandomValues(new Uint32Array(1))[0] % 2147483647 || 1;
        r.phase = 'fight'; r.round++; r.seed = seed; r.picks = SIDES.map(k => all.find(s => s.seat === k).pick); r.ends = {}; r.started = Date.now();
        this.keep();
        for (const s of all) { s.ready = false; s.ws.serializeAttachment({ ...s.ws.deserializeAttachment(), ready: false }); }
        for (const s of all) this.send(s.ws, { t: 'go', you: s.seat, seed, picks: r.picks, delay: DELAY, round: r.round });
        return;
      }
      return this.say();
    }
    if (m.t === 'end' && r.phase === 'fight') {
      /* each screen says how its fight ended; the result counts when both say the same */
      const win = m.win === 0 || m.win === 1 ? m.win : -1, odd = !!m.odd;
      r.ends[me.seat] = { win, odd };
      const e = Object.values(r.ends);
      if (e.length === 2) {
        const same = e[0].win === e[1].win && !e[0].odd && !e[1].odd;
        r.phase = 'after'; this.keep();
        if (same) await this.score(r.picks, e[0].win, 'ko');
        return this.say({ last: same ? { win: e[0].win } : { odd: true } });
      }
      this.keep(); return;
    }
    if (m.t === 'leave') { ws.close(1000, 'left'); return this.gone(ws); }
  }

  async webSocketClose(ws) { await this.gone(ws); }
  async webSocketError(ws) { await this.gone(ws); }

  /* someone left. In the middle of a fight that is a loss */
  async gone(ws) {
    const me = ws.deserializeAttachment(); if (!me || me.seat === undefined) return;
    ws.serializeAttachment({});
    const r = this.r, left = this.seats();
    if (r.phase === 'fight' && !r.ends[me.seat]) {
      /* if the other screen already saw the fight end, that ending stands; otherwise whoever left loses */
      const seen = r.ends[1 - me.seat], win = seen && !seen.odd ? seen.win : 1 - me.seat; r.phase = 'after'; this.keep();
      if (seen && !seen.odd) await this.score(r.picks, win, 'ko');
      else if (!seen && Date.now() - (r.started || 0) > 5000) await this.score(r.picks, win, 'left');
      for (const s of left) this.send(s.ws, { t: 'gone', win });
    }
    if (!left.length) { this.r = { phase: 'lobby', round: 0 }; await this.ctx.storage.deleteAll(); return; }
    if (r.phase === 'fight') return;
    await this.say();
  }

  /* the board: per Stand, how often its players win against other people (never the AI) */
  async score(picks, win, how) {
    const db = this.env.DB; if (!db || win < 0) return;
    try {
      const at = Math.floor(Date.now() / 1000);
      await db.batch([
        db.prepare('INSERT INTO pvp (at, a, b, win, how) VALUES (?, ?, ?, ?, ?)').bind(at, picks[0], picks[1], win, how),
      ]);
    } catch (e) { console.log('board', String(e)); }
  }
}
