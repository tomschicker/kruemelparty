import { hyp, stick, clamp, TAU, LAGE } from './util.js';
export const PLATTEN = [{ id: 'ring', name: 'Bröckelrand', text: 'Der Tisch wird immer kleiner' }, { id: 'kipp', name: 'Wackeltisch', text: 'Der Tisch kippt langsam in alle Richtungen' }, { id: 'kreisel', name: 'Nudelholz', text: 'Ein Nudelholz fegt über den Tisch. Drüber geht nicht, also lauft!' }, { id: 'loch', name: 'Donuttisch', text: 'In der Mitte ist ein Loch' }, { id: 'magnet', name: 'Magnettisch', text: 'Die Mitte zieht euch alle an' }];
export const R0 = 7.4, MIN = 2.6, EVERY = 8, WARN = 2, R = .72;

export function create(players, rnd, V = PLATTEN[0]) {
  const n = players.length;
  return { t: 0, muffin: null, mz: 5, V, kx: 0, kz: 0, hw: 0, R: R0, next: EVERY, rnd, ev: [], cubes: [], nid: 1, order: [], ents: players.map((p, i) => ({ id: p.id, bot: p.bot, a: i / n * TAU, x: Math.sin(i / n * TAU) * 4.6, z: Math.cos(i / n * TAU) * 4.6, vx: 0, vz: 0, dir: i / n * TAU + Math.PI, cd: .5, dash: 0, out: false, fall: 0, hits: 0, last: null, lastT: 0, kos: 0, wob: s0(i) })) };
}
const s0 = i => i * 1.7;
export function step(s, inp, dt) {
  s.ev.length = 0; s.t += dt; const ev = (k, e, o) => s.ev.push({ k, id: e.id, x: e.x, z: e.z, ...o });
  s.warn = s.R > MIN && s.next - s.t < WARN;
  if (s.t >= s.next) { if (s.R > MIN) { s.R = Math.max(MIN, s.R - 1.2); s.next += EVERY; s.ev.push({ k: 'bruch', R: s.R }); } else s.R = Math.max(.6, s.R - dt * .25); }
  if (s.V.id === 'kipp') { const q = Math.min(1, s.t / 12) * 5.2; s.kx = Math.sin(s.t * .62) * q; s.kz = Math.cos(s.t * .47) * q * .9; } if (s.V.id === 'kreisel') s.hw += dt * (.55 + Math.min(1.1, s.t * .022)) * (Math.floor(s.t / 11) % 2 ? -1 : 1);
  if (!s.muffin && (s.mz -= dt) <= 0) { const a = s.rnd() * TAU, r = s.V.id === 'loch' ? 2.4 + s.rnd() * Math.max(0, s.R - 3.4) : s.rnd() * (s.R - 1.4); s.muffin = { x: Math.sin(a) * r, z: Math.cos(a) * r }; s.ev.push({ k: 'muffin', ...s.muffin }); }
  for (const e of s.ents) if (!e.out) { e.schwer = Math.max(0, (e.schwer || 0) - dt); if (s.muffin && hyp(e.x - s.muffin.x, e.z - s.muffin.z) < R + .7) { s.muffin = null; s.mz = 9; e.schwer = 6; ev('mampf', e); } } if (s.muffin && hyp(s.muffin.x, s.muffin.z) > s.R - .3) s.muffin = null;
  for (const e of s.ents) {
    const i = e.bot || !inp[e.id] ? bot(s, e, dt) : inp[e.id], [x, y] = stick(i); e.cd = Math.max(0, e.cd - dt); e.dash = Math.max(0, e.dash - dt);
    if (e.out) { // draußen: am Rand entlang laufen und Zucker werfen
      e.fall += dt; if (e.fall < 1.2) continue; e.rim = true;
      if (hyp(x, y) > .3) { let d = Math.atan2(x, y) - e.a; d = Math.atan2(Math.sin(d), Math.cos(d)); e.a += clamp(d, -2.2 * dt, 2.2 * dt); }
      const rr = s.R + 1.9; e.x = Math.sin(e.a) * rr; e.z = Math.cos(e.a) * rr; e.dir = e.a + Math.PI;
      if (i.press && !e.cd) { e.cd = 1.7; s.cubes.push({ n: s.nid++, id: e.id, x: e.x, z: e.z, vx: -Math.sin(e.a) * 11, vz: -Math.cos(e.a) * 11, t: 1.6 }); ev('wurf', e); }
      continue;
    }
    e.vx += (x * 15 * LAGE.tempo + s.kx + LAGE.wx * 2) * dt; e.vz += (y * 15 * LAGE.tempo + s.kz + LAGE.wz * 2) * dt; if (s.V.id === 'magnet') { const d = hyp(e.x, e.z) || 1; e.vx -= e.x / d * 4.6 * dt; e.vz -= e.z / d * 4.6 * dt; } if (s.V.id === 'kreisel') { const l = e.x * Math.sin(s.hw) + e.z * Math.cos(s.hw), q = e.x * Math.cos(s.hw) - e.z * Math.sin(s.hw); if (Math.abs(q) < R + .32 && Math.abs(l) > .9 && Math.abs(l) < s.R + .4) { const v = Math.sign(q) || 1; e.vx += Math.cos(s.hw) * v * 46 * dt; e.vz -= Math.sin(s.hw) * v * 46 * dt; if (!(e.kz > s.t)) { e.kz = s.t + .7; ev('holz', e); } } } const f = Math.exp(-2.4 * Math.max(.35, LAGE.griff) * dt); e.vx *= f; e.vz *= f; if (hyp(x, y) > .1) e.dir = Math.atan2(x, y);
    if (i.press && !e.cd) { e.cd = 1.5; e.dash = .3; e.vx += Math.sin(e.dir) * 8.5; e.vz += Math.cos(e.dir) * 8.5; ev('rempel', e); }
    e.x += e.vx * dt; e.z += e.vz * dt;
  }
  const on = s.ents.filter(e => !e.out);
  for (let a = 0; a < on.length; a++) for (let b = a + 1; b < on.length; b++) {
    const p = on[a], q = on[b], dx = q.x - p.x, dz = q.z - p.z, d = hyp(dx, dz) || .001; if (d >= R * 2) continue;
    const nx = dx / d, nz = dz / d, o = (R * 2 - d) / 2; p.x -= nx * o; p.z -= nz * o; q.x += nx * o; q.z += nz * o;
    const v = (p.vx - q.vx) * nx + (p.vz - q.vz) * nz; if (v <= 0) continue;
    const mp = p.schwer ? 1 : 0, mq = q.schwer ? 1 : 0, kq = (p.dash && !q.dash ? 1.45 : 1) * (mp > mq ? 1.6 : mq > mp ? .35 : 1), kp = (q.dash && !p.dash ? 1.45 : 1) * (mq > mp ? 1.6 : mp > mq ? .35 : 1); if (p.dash && q.dash && v > 6) ev('krach', p, { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 }); // Rempler zählen doppelt schwer
    p.vx -= nx * v * kp * .95; p.vz -= nz * v * kp * .95; q.vx += nx * v * kq * .95; q.vz += nz * v * kq * .95;
    if (v > 3) { ev('bums', p, { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, v }); if (p.dash) { p.hits++; mark(q, p, s); } if (q.dash) { q.hits++; mark(p, q, s); } }
  }
  for (const c of s.cubes) {
    c.t -= dt; c.x += c.vx * dt; c.z += c.vz * dt;
    for (const e of on) if (c.t > 0 && hyp(e.x - c.x, e.z - c.z) < R + .35) { e.vx += c.vx * .55; e.vz += c.vz * .55; c.t = 0; const o = s.ents.find(p => p.id === c.id); o.hits++; mark(e, o, s); ev('treffer', e); }
  }
  s.cubes = s.cubes.filter(c => c.t > 0);
  const gone = on.filter(e => hyp(e.x, e.z) > s.R + .15 || (s.V.id === 'loch' && hyp(e.x, e.z) < 1.55)).sort((a, b) => hyp(b.x, b.z) - hyp(a.x, a.z));
  for (const e of gone) { e.out = true; e.fall = 0; e.cd = 1; e.a = Math.atan2(e.x, e.z); s.order.push(e.id); const k = s.t - e.lastT < 3 && s.ents.find(p => p.id === e.last); if (k) k.kos++; ev('sturz', e, { by: k ? k.id : null }); }
  return s.ents.length - s.order.length <= 1;
}
const mark = (e, by, s) => { e.last = by.id; e.lastT = s.t; };
// Punkte einer Runde: wer länger oben bleibt, bekommt mehr
export function points(s) { const n = s.ents.length, r = {}; for (const e of s.ents) { const i = s.order.indexOf(e.id); r[e.id] = i < 0 ? n : i; } return r; }

export function bot(s, e, dt) {
  if (e.out) return { x: Math.sin(s.t * .4 + e.id * 2), y: Math.cos(s.t * .4 + e.id * 2), press: s.rnd() < .012 };
  const d = hyp(e.x, e.z), edge = d / Math.max(1, s.R - (s.warn ? 1.2 : 0)); let x = 0, y = 0, press = false, best = null, bd = 1e9;
  for (const o of s.ents) if (o !== e && !o.out) { const q = hyp(o.x - e.x, o.z - e.z); if (q < bd) { bd = q; best = o; } }
  if (best) { x = (best.x - e.x) / bd; y = (best.z - e.z) / bd; }
  if (edge > .62) { const w = (edge - .62) * 7; x -= e.x / (d || 1) * w; y -= e.z / (d || 1) * w; }
  if (s.V.id === 'loch' && d < 3) { x += e.x / (d || 1) * (3 - d) * 1.6; y += e.z / (d || 1) * (3 - d) * 1.6; } if (s.V.id === 'kipp') { x -= s.kx * .11; y -= s.kz * .11; } if (s.V.id === 'kreisel') { const q = e.x * Math.cos(s.hw) - e.z * Math.sin(s.hw); if (Math.abs(q) < 2.1) { const v = Math.sign(q) || 1; x += Math.cos(s.hw) * v * .9; y -= Math.sin(s.hw) * v * .9; } }
  const out = best ? (best.x * x + best.z * y) / (hyp(best.x, best.z) || 1) : 0;
  if (s.muffin && edge < .8) { const mx = s.muffin.x - e.x, mz = s.muffin.z - e.z, md = hyp(mx, mz) || 1; if (md < 5) { x = x * .3 + mx / md; y = y * .3 + mz / md; } }
  if (best && !e.cd && bd < 2.7 && edge < .75 && out > -.2 && s.rnd() < 2.2 * dt) press = true;
  x += Math.sin(s.t * 1.3 + e.wob) * .35; y += Math.cos(s.t * 1.1 + e.wob) * .35; const l = Math.max(1, hyp(x, y)); return { x: x / l * .85, y: y / l * .85, press };
}
