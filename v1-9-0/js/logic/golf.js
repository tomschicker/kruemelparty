// Minigolf: Alle spielen gleichzeitig, jeder mit eigenem Ball
import { clamp, hyp, stick } from './util.js';
export const W = 20, H = 11, B = .32, LOCH = .62, MAX = 7, TIME = 70, KRAFT = 15;
const w = (x, z, ww, h, m) => ({ x, z, w: ww, h, m }), c = (x, z, r, k = 'tasse') => ({ x, z, r, k });
export const BAHNEN = [
  { name: 'Der Bücherknick', start: [-8.6, -3.4], loch: [8.4, 3.4], w: [w(-2.6, -2, .7, 7), w(3.2, 2, .7, 7)], c: [] },
  { name: 'Zwei Etagen', start: [-8.6, -4], loch: [8.4, 4], w: [w(-4.3, -1.7, 11.4, .7), w(4.3, 1.7, 11.4, .7)], c: [c(-2.6, -3.7, .7), c(2.6, 3.7, .7)] },
  { name: 'Das Nudelholz', start: [-8.6, 3.6], loch: [8, -3.4], w: [w(-.4, 0, .9, 4.4, 3.1)], c: [c(-4.6, -.9, 1), c(4, -2.2, .9, 'dose'), c(5.2, 2.2, 1), c(8, -.9, .7, 'dose')] },
];
export function create(players, nr, rnd) { const L = BAHNEN[nr], s = { L, t: TIME, zeit: 0, rnd, ev: [], feld: null, ents: players.map((p, i) => ({ id: p.id, bot: p.bot, x: L.start[0], z: L.start[1] + (i - (players.length - 1) / 2) * .42, vx: 0, vz: 0, n: 0, drin: 0, ax: 0, az: 0, ruhe: 0, tt: 1 + rnd() * 2 })) }; s.feld = felder(L); return s; }
export const wand = (o, t) => o.m ? { ...o, z: o.z + Math.sin(t * 1.1) * o.m } : o;
// Wegentfernung zum Loch auf einem Gitter, für die Computerspieler
function felder(L) { const g = .5, nx = W / g, nz = H / g, D = new Float32Array((nx + 1) * (nz + 1)).fill(1e6), zu = (x, z) => L.w.some(o => !o.m && Math.abs(x - o.x) < o.w / 2 + .35 && Math.abs(z - o.z) < o.h / 2 + .35) || L.c.some(o => hyp(o.x - x, o.z - z) < o.r + .35), sx = Math.round((L.loch[0] + W / 2) / g), sz = Math.round((L.loch[1] + H / 2) / g), Q = [[sx, sz]]; D[sz * (nx + 1) + sx] = 0; while (Q.length) { const [a, b] = Q.shift(), d = D[b * (nx + 1) + a]; for (const [i, j, k] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [-1, 1, 1.42], [1, -1, 1.42], [-1, -1, 1.42]]) { const x = a + i, z = b + j, n = z * (nx + 1) + x; if (x < 0 || z < 0 || x > nx || z > nz || zu(x * g - W / 2, z * g - H / 2) || D[n] <= d + k * g) continue; D[n] = d + k * g; Q.push([x, z]); } } return (x, z) => D[clamp(Math.round((z + H / 2) / g), 0, nz) * (nx + 1) + clamp(Math.round((x + W / 2) / g), 0, nx)]; }
function roll(L, e, zeit, dt, ev) {
  const m = Math.max(1, Math.ceil(hyp(e.vx, e.vz) * dt / .2)), f = Math.exp(-1.05 * dt); for (let i = 0; i < m; i++) { e.x += e.vx * dt / m; e.z += e.vz * dt / m; if (Math.abs(e.x) > W / 2 - B) { e.x = Math.sign(e.x) * (W / 2 - B); e.vx *= -.78; ev?.('klack'); } if (Math.abs(e.z) > H / 2 - B) { e.z = Math.sign(e.z) * (H / 2 - B); e.vz *= -.78; ev?.('klack'); }
    for (const o0 of L.w) { const o = wand(o0, zeit), px = clamp(e.x, o.x - o.w / 2, o.x + o.w / 2), pz = clamp(e.z, o.z - o.h / 2, o.z + o.h / 2), dx = e.x - px, dz = e.z - pz, d = hyp(dx, dz); if (d >= B) continue; let nx = dx / (d || 1), nz = dz / (d || 1); if (!d) { nx = e.x < o.x ? -1 : 1; nz = 0; e.x = o.x + nx * (o.w / 2 + B); } else { e.x = px + nx * B; e.z = pz + nz * B; } const v = e.vx * nx + e.vz * nz; if (v < 0) { e.vx -= nx * v * 1.78; e.vz -= nz * v * 1.78; ev?.('klack'); } if (o0.m && Math.abs(nx) < .5) e.vz += nz * 1.5; }
    for (const o of L.c) { const dx = e.x - o.x, dz = e.z - o.z, d = hyp(dx, dz) || .01; if (d >= o.r + B) continue; const nx = dx / d, nz = dz / d, v = e.vx * nx + e.vz * nz; e.x = o.x + nx * (o.r + B); e.z = o.z + nz * (o.r + B); if (v < 0) { e.vx -= nx * v * 1.78; e.vz -= nz * v * 1.78; ev?.('klack'); } }
    const d = hyp(e.x - L.loch[0], e.z - L.loch[1]); if (d < LOCH * .85 && hyp(e.vx, e.vz) < 9.5) return true; } e.vx *= f; e.vz *= f; const v = hyp(e.vx, e.vz); if (v < .35) e.vx = e.vz = 0; else { const k = Math.max(0, v - .55 * dt) / v; e.vx *= k; e.vz *= k; } return false;
}
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt; s.zeit += dt;
  for (const e of s.ents) { if (e.drin || e.raus) continue; const still = !e.vx && !e.vz; if (roll(s.L, e, s.zeit, dt, k => s.ev.push({ k, id: e.id }))) { e.drin = e.n; e.vx = e.vz = 0; [e.x, e.z] = s.L.loch; s.ev.push({ k: 'loch', id: e.id, n: e.n, x: e.x, z: e.z }); continue; }
    if (still && e.n >= MAX) { e.raus = true; s.ev.push({ k: 'raus', id: e.id }); continue; } const i = e.bot || !inp[e.id] ? bot(s, e, dt, still) : inp[e.id], [x, y] = stick(i), l = hyp(x, y); e.ax = still && l > .15 ? x : 0; e.az = still && l > .15 ? y : 0;
    if (i.press && still && l > .15) { e.vx = x * KRAFT; e.vz = y * KRAFT; e.n++; e.ax = e.az = 0; s.ev.push({ k: 'schlag', id: e.id, x: e.x, z: e.z }); } }
  return s.t <= 0 || s.ents.every(e => e.drin || e.raus);
}
export const punkte = s => Object.fromEntries(s.ents.map(e => [e.id, e.drin ? MAX + 1 - e.drin : 0]));
export function bot(s, e, dt, still) {
  if (!still) return { x: 0, y: 0 }; e.tt -= dt; if (e.tt > .5) { e.plan = null; return { x: 0, y: 0 }; }
  if (!e.plan) { let b = 1e9; for (let a = 0; a < 20; a++) for (const k of [.3, .55, .85, 1]) { const p = { x: e.x, z: e.z, vx: Math.sin(a / 20 * 6.283) * k * KRAFT, vz: Math.cos(a / 20 * 6.283) * k * KRAFT }; let rein = false; for (let j = 0; j < 130 && (p.vx || p.vz) && !rein; j++) rein = roll(s.L, p, s.zeit + j / 30, 1 / 30); const v = rein ? -5 : s.feld(p.x, p.z) + k * .2; if (v < b) { b = v; e.plan = [Math.sin(a / 20 * 6.283) * k, Math.cos(a / 20 * 6.283) * k]; } } const w = (s.rnd() - .5) * .16; const [x, y] = e.plan; e.plan = [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)]; }
  const press = e.tt <= 0; const r = { x: e.plan[0], y: e.plan[1], press }; if (press) { e.tt = 2 + s.rnd() * 2; } return r;
}
