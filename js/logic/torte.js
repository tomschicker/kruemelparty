import { clamp, hyp, stick } from './util.js';
export const W = 20, H = 13, R = .75, SLICES = 5;
const w = (x, z, ww, h) => ({ x, z, w: ww, h }), o = (x, z, r = .9) => ({ x, z, r }), k = (x, z) => ({ x, z });
export const LEVELS = [
  { name: 'Einmal quer rüber', time: 60, start: k(-8, 4.5), goal: k(8, -4.5), save: [k(-3, -4), k(3, 4)], walls: [w(-3, 2.75, .6, 7.5), w(3, -2.75, .6, 7.5)], holes: [o(-6, -4.8), o(0, 5.3), o(-.2, -.6), o(6.4, 3.4)], kirschen: [k(-8, -4.6), k(0, 2.4), k(8, 4.6)] },
  { name: 'Der lange Zickzack', time: 75, start: k(-8, -4.7), goal: k(8, 4.7), save: [k(8, -2.4), k(-8, 2)], walls: [w(-2, -2.4, 16, .6), w(2, 2, 16, .6)], holes: [o(-3, -5.8, .85), o(2.4, -3.6, .8), o(3, -1.2, .8), o(-2.6, .9, .8), o(-2.4, 3.2, .85), o(3.4, 5.7, .85)], kirschen: [k(0, -3.6), k(0, .6), k(3.4, 3.5)] },
  { name: 'Löcherkäse', time: 80, start: k(-8.5, 0), goal: k(8.5, 0), save: [k(0, 0)], walls: [w(-6.7, 0, .5, 3), w(6.7, 0, .5, 3)], holes: [o(-4.6, -2.3), o(-4.6, 2.3), o(-2.3, 0), o(-2, 4.7), o(-2, -4.7), o(.6, 2.4), o(.6, -2.4), o(2.8, 0), o(3.4, 4.6), o(3.4, -4.6), o(5.4, 2.6, .8), o(5.4, -2.6, .8)], kirschen: [k(-4.6, 0), k(.6, 4.8), k(.6, -4.8)] },
  { name: 'Die Spirale', time: 90, start: k(-8.6, 5.2), goal: k(.4, .2), save: [k(8.4, 4.8), k(8.2, -4.8), k(-8.2, -4.6)], walls: [w(-1.75, 3.4, 16.5, .5), w(6.5, .1, .5, 6.6), w(.25, -3.2, 12.5, .5), w(-6, -1.1, .5, 4.2)], holes: [o(-2, 6, .65), o(3.2, 4.1, .5), o(7.6, 1, .6), o(3.4, -5.9, .6), o(-1, -4, .5), o(-7.2, -1.6, .6), o(-8.8, 2, .7), o(3.4, 1, .8), o(-3, -1.2, .7)], kirschen: [k(8.8, -1.6), k(-8.8, -3), k(4.8, -1.8)] },
  { name: 'Zwei Brücken', time: 75, start: k(-8.4, 0), goal: k(8.4, 0), save: [k(0, 4.4), k(0, -4.4)], walls: [w(-4.6, 0, .5, 5), w(4.6, 0, .5, 5), w(0, 0, 3, .5)], holes: [o(-2.6, 2), o(-2.6, -2), o(2.6, 2), o(2.6, -2), o(-6.4, 4.6, .8), o(6.4, -4.6, .8), o(-6.4, -4.6, .8), o(6.4, 4.6, .8)], kirschen: [k(0, 5.6), k(0, -5.6), k(0, 1.5)] },
  { name: 'Das Schachbrett', time: 80, start: k(-8.6, -5.2), goal: k(8.6, 5.2), save: [k(-2, 0), k(4, 0)], walls: [w(-5, -3.2, .5, 4), w(-5, 4, .5, 3.4), w(1, -4, .5, 4), w(1, 3.4, .5, 4), w(6.4, -2.4, .5, 5), w(6.4, 5.4, .5, 1.6)], holes: [o(-6.8, .4, .75), o(-3.2, -3.4, .8), o(-3, 3.6, .8), o(-.4, -1.8, .7), o(2.8, 2.2, .75), o(3.4, -3.8, .8), o(8, 1.4, .75)], kirschen: [k(-3, 5.6), k(3.6, -5.6), k(8.6, -4.8)] },
  { name: 'Slalom', time: 70, start: k(-8.6, 0), goal: k(8.6, 0), save: [k(-2, 0), k(4, 0)], walls: [w(-6, 3.6, .5, 5.6), w(-3.6, -3.6, .5, 5.6), w(-1, 3.6, .5, 5.6), w(1.6, -3.6, .5, 5.6), w(4.2, 3.6, .5, 5.6), w(6.6, -3.6, .5, 5.6)], holes: [o(-6, -2.4, .8), o(-3.6, 2.4, .8), o(-1, -2.6, .75), o(1.6, 2.4, .8), o(4.2, -2.4, .8), o(6.6, 2.4, .75)], kirschen: [k(-4.8, 5.2), k(.3, -5.2), k(5.4, 5.2)] },
  { name: 'Der schmale Grat', time: 80, start: k(-8.6, -4.8), goal: k(8.6, -4.8), save: [k(-5, 4.6), k(3.6, 4.6)], walls: [w(-6.6, -3, .5, 6), w(6.6, -3, .5, 6), w(0, -1.4, 8, .5)], holes: [o(-4.6, 2.2, .8), o(-2, 5.4, .75), o(-.4, 2.6, .85), o(2, 5.6, .75), o(4, 2.2, .8), o(-2.4, -3.4, .8), o(2.4, -3.4, .8), o(8.4, .8, .7), o(-8.4, 1, .7)], kirschen: [k(0, 4.6), k(0, -4.6), k(8.6, 5)] },
];
export function create(level, players) { const L = LEVELS[level]; return { L, t: L.time, time: L.time, x: L.start.x, z: L.start.z, vx: 0, vz: 0, tx: 0, tz: 0, slices: SLICES, saved: k(L.start.x, L.start.z), done: 0, down: 0, spin: 0, brake: false, kirschen: L.kirschen.map(c => ({ ...c, got: false })), ev: [], ids: players.map(p => p.id), votes: {}, held: {}, help: Object.fromEntries(players.map(p => [p.id, 0])) }; }
export const need = n => Math.max(1, Math.ceil(n / 2));
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt; let x = 0, y = 0, n = 0, h = 0;
  for (const id of s.ids) { const i = inp[id]; if (!i) continue; n++; const [a, b] = stick(i); x += a; y += b; s.votes[id] = [a, b]; s.held[id] = !!i.b; if (i.b) h++; }
  const q = 1 - Math.exp(-6 * dt); s.tx += ((n ? x / n : 0) - s.tx) * q; s.tz += ((n ? y / n : 0) - s.tz) * q;
  const was = s.brake; s.brake = n > 0 && h >= need(n); if (s.brake && !was) s.ev.push({ k: 'halt' });
  if (s.brake) for (const id of s.ids) if (s.held[id]) s.help[id] += dt;
  if (s.down > 0) { s.down -= dt; if (s.down <= 0) { s.x = s.saved.x; s.z = s.saved.z; s.vx = s.vz = 0; s.ev.push({ k: 'neu', x: s.x, z: s.z }); } return s.t <= 0; }
  const f = Math.exp(-(s.brake ? 7 : .75) * dt); s.vx = (s.vx + s.tx * 10.5 * dt) * f; s.vz = (s.vz + s.tz * 10.5 * dt) * f;
  const m = Math.max(1, Math.ceil(hyp(s.vx, s.vz) * dt / .2));
  for (let j = 0; j < m; j++) {
    s.x += s.vx * dt / m; s.z += s.vz * dt / m;
    if (Math.abs(s.x) > W / 2 - R) { s.x = clamp(s.x, -W / 2 + R, W / 2 - R); if (Math.abs(s.vx) > 2.5) s.ev.push({ k: 'dong' }); s.vx *= -.35; }
    if (Math.abs(s.z) > H / 2 - R) { s.z = clamp(s.z, -H / 2 + R, H / 2 - R); if (Math.abs(s.vz) > 2.5) s.ev.push({ k: 'dong' }); s.vz *= -.35; }
    for (const b of s.L.walls) { const px = clamp(s.x, b.x - b.w / 2, b.x + b.w / 2), pz = clamp(s.z, b.z - b.h / 2, b.z + b.h / 2), dx = s.x - px, dz = s.z - pz, d = hyp(dx, dz); if (d >= R || !d) continue; const nx = dx / d, nz = dz / d, v = s.vx * nx + s.vz * nz; s.x = px + nx * R; s.z = pz + nz * R; if (v < 0) { if (v < -2.5) s.ev.push({ k: 'dong' }); s.vx -= nx * v * 1.35; s.vz -= nz * v * 1.35; } }
  }
  for (const c of s.L.save) if (hyp(c.x - s.x, c.z - s.z) < 1.5 && (s.saved.x !== c.x || s.saved.z !== c.z) && s.L.save.indexOf(c) > (s.si ?? -1)) { s.si = s.L.save.indexOf(c); s.saved = c; s.ev.push({ k: 'saved', x: c.x, z: c.z }); }
  for (const c of s.kirschen) if (!c.got && hyp(c.x - s.x, c.z - s.z) < 1.15) { c.got = true; s.ev.push({ k: 'kirsche', x: c.x, z: c.z }); }
  if (s.stueck && hyp(s.stueck.x - s.x, s.stueck.z - s.z) < 1.2) { s.ev.push({ k: 'stueck', ...s.stueck }); s.stueck = null; s.slices = Math.min(SLICES, s.slices + 1); } // ein verlorenes Stück liegt noch irgendwo
  for (const c of s.L.holes) if (hyp(c.x - s.x, c.z - s.z) < c.r * .85) { s.slices = Math.max(0, s.slices - 1); s.stueck = { ...s.L.kirschen[(s.nst = (s.nst || 0) + 1) % s.L.kirschen.length] }; s.down = 1.1; s.hole = c; s.ev.push({ k: 'loch', x: c.x, z: c.z }); return s.t <= 0; }
  if (hyp(s.L.goal.x - s.x, s.L.goal.z - s.z) < 1.05 && hyp(s.vx, s.vz) < 5) { s.done = 1; s.ev.push({ k: 'ziel' }); return true; }
  return s.t <= 0;
}
export const stars = s => !s.done ? 0 : 1 + (s.slices >= 3 ? 1 : 0) + (s.kirschen.every(c => c.got) ? 1 : 0);
