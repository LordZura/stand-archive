/* GET /api/board: per Stand, how its players do against other people online. Mirror fights (the same Stand on both sides) say nothing about a Stand, so they are left out */
import { json } from '../_lib.js';

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(`
    SELECT s, COUNT(*) AS n, SUM(w) AS w FROM (
      SELECT a AS s, CASE WHEN win = 0 THEN 1 ELSE 0 END AS w FROM pvp WHERE a <> b
      UNION ALL
      SELECT b AS s, CASE WHEN win = 1 THEN 1 ELSE 0 END AS w FROM pvp WHERE a <> b
    ) GROUP BY s ORDER BY n DESC`).all();
  return new Response(JSON.stringify({ rows: results.map(r => ({ stand: r.s, games: r.n, wins: r.w })) }), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=60' } });
}
