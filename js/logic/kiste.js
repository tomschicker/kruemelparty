// Seifenkisten: Der Steuerkreis zeigt, wohin du willst
import { hyp, stick, clamp, toward } from './util.js';
export const RUNDEN = 3, BREIT = 1.75, N = 180, TIME = 75;
export const STRECKEN = [{ name: 'Rund um die Kanne', p: [[-7, 4.2], [0, 4.7], [7, 4.2], [8.6, 0], [6.8, -4], [2.6, -3.6], [.2, -.6], [-2.8, -3.4], [-7, -4], [-8.6, 0]], pf: [.14, .47, .86], dinge: [[0, 2, 'kanne'], [4.6, .4, 'dose'], [-4.8, .2, 'tasse']] }, { name: 'Die große Acht', p: [[-7.6, 3.9], [-3.4, 4.6], [0, 1.6], [3.4, -2.4], [7.4, -4], [8.7, -.4], [6.4, 3.8], [3, 3.6], [.2, .2], [-3, -3.6], [-7, -4.2], [-8.8, -.2]], pf: [.24, .55, .9], dinge: [[-5.4, .4, 'kanne'], [5.4, .3, 'tasse'], [0, -4.4, 'dose']] }];
export function bahn(P) { const L = [], n = P.length, c = (a, b, d, e, t) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); for (let i = 0; i < N; i++) { const u = i / N * n, k = Math.floor(u), t = u - k, q = j => P[(k + j + n) % n]; L.push([0, 1].map(a => c(q(-1)[a], q(0)[a], q(1)[a], q(2)[a], t))); } return L; }
export function create(players, nr, rnd) { const S = STRECKEN[nr], L = bahn(S.p), s = { S, L, t: TIME, rnd, ev: [], ziel: [], ende: 0, pf: S.pf.map(f => { const i = f * N | 0; return { x: L[i][0] + Math.sin(i) * .7, z: L[i][1] + Math.cos(i) * .7, r: .85 }; }), ents: [] }; players.forEach((p, i) => { const k = (N - 4 - i * 3) % N, a = L[k], b = L[(k + 2) % N], d = Math.atan2(b[0] - a[0], b[1] - a[1]), o = (i % 2 ? .75 : -.75); s.ents.push({ id: p.id, bot: p.bot, x: a[0] + Math.cos(d) * o, z: a[1] - Math.sin(d) * o, vx: 0, vz: 0, dir: d, i: k, weit: k - N, cd: 1, boost: 0, dreh: 0, fertig: 0, off: rnd() * 1.6 - .8 }); }); return s; }
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt;
  for (const e of s.ents) {
    e.cd = Math.max(0, e.cd - dt); e.boost = Math.max(0, e.boost - dt); e.dreh = Math.max(0, e.dreh - dt); const i = e.fertig || e.bot || !inp[e.id] ? bot(s, e) : inp[e.id], [x, y] = e.dreh ? [0, 0] : stick(i), l = hyp(x, y);
    let best = 1e9, bi = e.i; for (let j = -10; j <= 14; j++) { const k = (e.i + j + N) % N, d = hyp(s.L[k][0] - e.x, s.L[k][1] - e.z); if (d < best) { best = d; bi = k; } } let d = bi - e.i; if (d > N / 2) d -= N; if (d < -N / 2) d += N; e.weit += d; e.i = bi; e.neben = best > BREIT;
    if (i.press && !e.cd && !e.dreh) { e.cd = 4.5; e.boost = .9; s.ev.push({ k: 'boost', id: e.id, x: e.x, z: e.z }); }
    const vm = (e.neben ? 3.6 : 7.4) * (e.boost ? 1.6 : 1) * (e.fertig ? .5 : 1), g = 1 - Math.exp(-(e.dreh ? .8 : 2.6) * dt); e.vx += (x * vm - e.vx) * g; e.vz += (y * vm - e.vz) * g; e.x = clamp(e.x + e.vx * dt, -10.6, 10.6); e.z = clamp(e.z + e.vz * dt, -6.2, 6.2); if (e.dreh) e.dir += dt * 14; else if (hyp(e.vx, e.vz) > .4) e.dir = Math.atan2(e.vx, e.vz); void l;
    if (!e.dreh && !e.boost) for (const p of s.pf) if (hyp(p.x - e.x, p.z - e.z) < p.r && !e.gerade) { e.dreh = .75; e.gerade = 1.8; s.ev.push({ k: 'rutsch', id: e.id, x: e.x, z: e.z }); } e.gerade = Math.max(0, (e.gerade || 0) - dt);
    if (!e.fertig && e.weit >= RUNDEN * N) { s.ziel.push(e.id); e.fertig = s.ziel.length; s.ev.push({ k: 'ziel', id: e.id, platz: e.fertig, x: e.x, z: e.z }); if (!s.ende) s.ende = 12; }
  }
  for (const p of s.ents) for (const q of s.ents) if (p.id < q.id) { const d = toward(p, q); if (d.d < 1.15) { const o = (1.15 - d.d) / 2, v = (p.vx - q.vx) * d.x + (p.vz - q.vz) * d.y; p.x -= d.x * o; p.z -= d.y * o; q.x += d.x * o; q.z += d.y * o; if (v > 0) { p.vx -= d.x * v; p.vz -= d.y * v; q.vx += d.x * v; q.vz += d.y * v; if (v > 3) s.ev.push({ k: 'bums', id: p.id, v, x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 }); } } }
  if (s.ende) { s.ende -= dt; if (s.ende <= 0) return true; } return s.t <= 0 || s.ents.every(e => e.fertig);
}
export const runde = e => clamp(Math.floor(e.weit / N) + 1, 1, RUNDEN);
export const reihenfolge = s => [...s.ents].sort((a, b) => (a.fertig || 99) - (b.fertig || 99) || b.weit - a.weit).map(e => e.id);
export function bot(s, e) { const a = s.L[(e.i + 9) % N], b = s.L[(e.i + 11) % N], n = Math.atan2(b[0] - a[0], b[1] - a[1]); const d = toward(e, { x: a[0] + Math.cos(n) * e.off, z: a[1] - Math.sin(n) * e.off }); return { x: d.x * .87, y: d.y * .87, press: !e.cd && !e.neben && s.rnd() < .012 }; }
