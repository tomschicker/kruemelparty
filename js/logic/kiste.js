// Seifenkisten: Der Steuerkreis zeigt, wohin du willst. Fünf Strecken mit Schubstreifen, Schanzen, Pfützen und einer Brücke
import { hyp, stick, clamp, toward, LAGE } from './util.js';
export const RUNDEN = 3, BREIT = 1.95, N = 240, TIME = 90, X = 16.4, Z = 9.8;
// pf = Pfützen, blitz = Schubstreifen, schanze = Sprung, bruecke = [von, bis] als Anteil der Runde
export const STRECKEN = [
  { name: 'Zuckerwiese', thema: 'garten', p: [[-9, 6.2], [-2, 6.9], [5, 6], [11.5, 6], [13, 1.4], [9, -1.2], [10.8, -5.6], [4.4, -6.9], [1, -2.6], [-3, -1.2], [-5.2, -6.2], [-11, -6.4], [-13.2, -1], [-12.6, 4]], pf: [.33, .62], blitz: [.12, .78], schanze: [.5] },
  { name: 'Strandacht', thema: 'strand', p: [[-10.6, 6], [-4.6, 6.4], [0, 1.4], [5, -4.4], [10.6, -6.6], [13.4, -1.2], [11, 5], [5.2, 5.6], [0, .4], [-4.8, -5], [-10.8, -6.4], [-13.6, -.4]], pf: [.42, .9], blitz: [.06, .56], schanze: [], bruecke: [.6, .74] },
  { name: 'Winterpass', thema: 'eis', glatt: true, p: [[-11, 6.6], [0, 7], [11, 6.6], [13.6, 1.2], [8.4, -.9], [3, 2.3], [-2, -.6], [2.4, -6.3], [-4.6, -7], [-8.6, -2], [-13.4, -3], [-13.8, 3]], pf: [.24, .66], blitz: [.1, .84], schanze: [.4] },
  { name: 'Vulkaninsel', thema: 'vulkan', p: [[-12, 6.4], [-6, 3.4], [0, 6.6], [7, 6.8], [13, 3.4], [9.4, -1.4], [12.8, -6.4], [6, -6.9], [2.4, -2], [-3, -1.4], [-5.8, -6.6], [-11.8, -6.6], [-9.8, -1.4], [-13.8, 2]], pf: [.18, .7], blitz: [.29, .58], schanze: [.08, .47] },
  { name: 'Dschungelpfad', thema: 'dschungel', p: [[-9.6, 6.8], [-4, 4.2], [2, 6.6], [8, 5.2], [13.4, 6], [13.4, 0], [8.4, -1], [11.6, -6.4], [4.6, -6.8], [1.6, -1.6], [-4, -2], [-5.6, -6.8], [-11.8, -6.4], [-13.6, 0], [-13.4, 5]], pf: [.22, .74], blitz: [.1, .56], schanze: [.36, .85] },
  { name: 'Milchstraße', thema: 'all', glatt: true, p: [[-10.4, 6], [-4.6, 6.6], [0, 1.6], [4.8, -4.6], [10.4, -6.6], [13.6, -1], [11, 5.4], [5, 6], [0, .6], [-5, -5], [-10.6, -6.6], [-13.8, -.6]], pf: [.4], blitz: [.08, .3, .55, .84], schanze: [.21], bruecke: [.6, .74] },
  { name: 'Geisternacht', thema: 'nacht', p: [[-10, 6.8], [-3, 5.6], [4, 6.9], [11, 5.8], [13.5, .6], [10.4, -5.8], [5, -6.8], [2.8, -1.8], [-2.2, .2], [-4.8, -5.9], [-10.8, -6.6], [-13.6, -1.6], [-13, 3.8]], pf: [.27, .52, .8], blitz: [.14, .68], schanze: [.4] },
];
export function bahn(P) { const L = [], n = P.length, c = (a, b, d, e, t) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t), R = []; for (let i = 0; i < 1200; i++) { const u = i / 1200 * n, k = Math.floor(u), t = u - k, q = j => P[(k + j + n) % n]; R.push([0, 1].map(a => c(q(-1)[a], q(0)[a], q(1)[a], q(2)[a], t))); } const S = [0]; for (let i = 1; i <= 1200; i++) S.push(S[i - 1] + hyp(R[i % 1200][0] - R[i - 1][0], R[i % 1200][1] - R[i - 1][1])); for (let i = 0, k = 0; i < N; i++) { while (S[k + 1] < i / N * S[1200]) k++; L.push(R[k % 1200]); } return L; }
// Höhe der Fahrbahn: nur auf der Brücke geht es hinauf
export const hoch = (S, i) => { if (!S.bruecke) return 0; const [a, b] = S.bruecke, t = (((i / N) % 1 + 1) % 1 - a) / (b - a); return t <= 0 || t >= 1 ? 0 : 2.5 * Math.min(1, Math.sin(t * Math.PI) * 1.5) ** 1.4; };
export function create(players, nr, rnd) {
  const S = STRECKEN[nr], L = bahn(S.p), rw = i => { const a = L[i % N], b = L[(i + 2) % N]; return Math.atan2(b[0] - a[0], b[1] - a[1]); }, seit = (f, o) => { const i = f * N | 0, d = rw(i); return { i, x: L[i][0] + Math.cos(d) * o, z: L[i][1] - Math.sin(d) * o, d }; };
  const s = { S, L, t: TIME, rnd, ev: [], ziel: [], ende: 0, pf: S.pf.map((f, k) => ({ ...seit(f, k % 2 ? .8 : -.8), r: .85 })), blitz: S.blitz.map(f => seit(f, 0)), schanze: S.schanze.map(f => seit(f, 0)), ents: [] };
  players.forEach((p, i) => { const k = (N - 4 - i * 3) % N, d = rw(k), o = i % 2 ? .8 : -.8; s.ents.push({ id: p.id, bot: p.bot, x: L[k][0] + Math.cos(d) * o, z: L[k][1] - Math.sin(d) * o, vx: 0, vz: 0, dir: d, i: k, weit: k - N, cd: 1, boost: 0, dreh: 0, luft: 0, fertig: 0, gerade: 0, off: rnd() * 1.6 - .8 }); }); return s;
}
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt;
  for (const e of s.ents) {
    for (const k of ['cd', 'boost', 'dreh', 'luft', 'gerade']) e[k] = Math.max(0, e[k] - dt); const i = e.fertig || e.bot || !inp[e.id] ? bot(s, e) : inp[e.id], [x, y] = e.dreh ? [0, 0] : stick(i);
    let best = 1e9, bi = e.i; for (let j = -10; j <= 14; j++) { const k = (e.i + j + N) % N, d = hyp(s.L[k][0] - e.x, s.L[k][1] - e.z); if (d < best) { best = d; bi = k; } } let d = bi - e.i; if (d > N / 2) d -= N; if (d < -N / 2) d += N; e.weit += d; e.i = bi; e.y = hoch(s.S, e.i); e.neben = best > BREIT;
    if (e.y > .4 && best > BREIT - .35) { const [a, b] = s.L[bi], q = (BREIT - .35) / best; e.x = a + (e.x - a) * q; e.z = b + (e.z - b) * q; e.neben = false; } // Geländer
    if (i.press && !e.cd && !e.dreh) { e.cd = 4.5; e.boost = .9; s.ev.push({ k: 'boost', id: e.id, x: e.x, z: e.z }); }
    if (!e.luft && !e.dreh) { for (const b of s.blitz) if (hyp(b.x - e.x, b.z - e.z) < 1.7 && e.boost < .5) { e.boost = 1.1; s.ev.push({ k: 'blitz', id: e.id, x: e.x, z: e.z }); } for (const b of s.schanze) if (hyp(b.x - e.x, b.z - e.z) < 1.3 && hyp(e.vx, e.vz) > 4) { e.luft = .85; e.boost = Math.max(e.boost, .5); s.ev.push({ k: 'sprung', id: e.id, x: e.x, z: e.z }); } }
    const vm = (e.neben && !e.luft ? 4.2 : 8.8) * (e.boost ? 1.55 : 1) * (e.fertig ? .5 : 1) * LAGE.tempo * (1 + .06 * (LAGE.hilfe[e.id] || 0)), g = 1 - Math.exp(-(e.dreh ? .8 : e.luft ? .7 : s.S.glatt ? 1.75 : 2.6) * Math.max(.45, LAGE.griff) * dt); e.x += LAGE.wx * .55 * dt; e.z += LAGE.wz * .55 * dt; e.vx += (x * vm - e.vx) * g; e.vz += (y * vm - e.vz) * g; e.x = clamp(e.x + e.vx * dt, -X, X); e.z = clamp(e.z + e.vz * dt, -Z, Z); if (e.dreh) e.dir += dt * 14; else if (hyp(e.vx, e.vz) > .4) e.dir = Math.atan2(e.vx, e.vz);
    if (!e.dreh && !e.boost && !e.luft && !e.gerade && e.y < .4) for (const p of s.pf) if (hyp(p.x - e.x, p.z - e.z) < p.r) { e.dreh = .75; e.gerade = 1.8; s.ev.push({ k: 'rutsch', id: e.id, x: e.x, z: e.z }); }
    if (!e.fertig && e.weit >= RUNDEN * N) { s.ziel.push(e.id); e.fertig = s.ziel.length; s.ev.push({ k: 'ziel', id: e.id, platz: e.fertig, x: e.x, z: e.z }); if (!s.ende) s.ende = 12; }
  }
  for (const p of s.ents) for (const q of s.ents) if (p.id < q.id && Math.abs(p.y - q.y) < 1 && !p.luft && !q.luft) { const d = toward(p, q); if (d.d < 1.2) { const o = (1.2 - d.d) / 2, v = (p.vx - q.vx) * d.x + (p.vz - q.vz) * d.y; p.x -= d.x * o; p.z -= d.y * o; q.x += d.x * o; q.z += d.y * o; if (v > 0) { p.vx -= d.x * v; p.vz -= d.y * v; q.vx += d.x * v; q.vz += d.y * v; if (v > 3) s.ev.push({ k: 'bums', id: p.id, v, x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 }); } } }
  if (s.ende) { s.ende -= dt; if (s.ende <= 0) return true; } return s.t <= 0 || s.ents.every(e => e.fertig);
}
export const runde = e => clamp(Math.floor(e.weit / N) + 1, 1, RUNDEN);
export const reihenfolge = s => [...s.ents].sort((a, b) => (a.fertig || 99) - (b.fertig || 99) || b.weit - a.weit).map(e => e.id);
export function bot(s, e) { const a = s.L[(e.i + 10) % N], b = s.L[(e.i + 12) % N], n = Math.atan2(b[0] - a[0], b[1] - a[1]); let off = e.off; for (const p of s.pf) { const w = (p.i - e.i + N) % N; if (w < 22) off = (p.x - s.L[p.i][0]) * Math.cos(p.d) - (p.z - s.L[p.i][1]) * Math.sin(p.d) > 0 ? -.9 : .9; } const d = toward(e, { x: a[0] + Math.cos(n) * off, z: a[1] - Math.sin(n) * off }); return { x: d.x * .88, y: d.y * .88, press: !e.cd && !e.neben && s.rnd() < .012 }; }
