import { clamp, hyp, stick, drive, toward, TAU } from './util.js';
export const W = 22, H = 14, C = .25, GW = W / C, GH = H / C, TIME = 60, CD = 4;

export const ARTEN = [{ id: 'normal', name: 'Bahn frei', text: 'Malt alles voll' }, { id: 'schwamm', name: 'Der Putzschwamm', text: 'Ein hungriger Schwamm wischt eure Farbe weg' }, { id: 'bomben', name: 'Farbbomben', text: 'Aufsammeln: Es regnet drei Riesenkleckse' }, { id: 'zucker', name: 'Zuckerrausch', text: 'Überall liegen Pinsel und Zucker' }, { id: 'regen', name: 'Farbregen', text: 'Vom Himmel fallen Kleckse für den Letzten' }];
export function create(players, rnd, time = TIME, V = ARTEN[0]) {
  const n = players.length, s = { t: time, time, rnd, V, sw: V.id === 'schwamm' ? { x: 0, z: 0, zx: 5, zz: 3 } : null, rt: 9, ev: [], grid: new Uint8Array(GW * GH), count: {}, drops: [], nd: 5, nid: 1 };
  s.ents = players.map((p, i) => { const a = i / n * TAU; s.count[p.id] = 0; return { id: p.id, bot: p.bot, x: Math.sin(a) * 7, z: Math.cos(a) * 4.4, vx: 0, vz: 0, dir: a + Math.PI, cd: 1, big: 0, fast: 0, hit: 0, px: 99, pz: 99, splats: 0, tx: 0, tz: 0, tt: 0 }; });
  return s;
}
export const owner = (s, x, z) => { const cx = (x + W / 2) / C | 0, cz = (z + H / 2) / C | 0; return cx < 0 || cz < 0 || cx >= GW || cz >= GH ? 0 : s.grid[cz * GW + cx]; };
export function paint(s, x, z, r, id) {
  const v = id + 1, g = s.grid, x0 = Math.max(0, Math.floor((x - r + W / 2) / C)), x1 = Math.min(GW - 1, Math.floor((x + r + W / 2) / C)), z0 = Math.max(0, Math.floor((z - r + H / 2) / C)), z1 = Math.min(GH - 1, Math.floor((z + r + H / 2) / C));
  for (let b = z0; b <= z1; b++) for (let a = x0; a <= x1; a++) { const dx = (a + .5) * C - W / 2 - x, dz = (b + .5) * C - H / 2 - z; if (dx * dx + dz * dz > r * r) continue; const i = b * GW + a, o = g[i]; if (o === v) continue; if (o) s.count[o - 1]--; g[i] = v; s.count[id]++; }
}
// Umzingelt: Alles, was man mit eigener Farbe einschließt, läuft voll. Liefert Zeilenstücke [x, z, Länge] in Zellen
export function fuellen(s, id) {
  const g = s.grid, v = id + 1, frei = new Uint8Array(g.length), Q = []; const rein = i => { if (!frei[i] && g[i] !== v) { frei[i] = 1; Q.push(i); } }; for (let a = 0; a < GW; a++) { rein(a); rein((GH - 1) * GW + a); } for (let b = 0; b < GH; b++) { rein(b * GW); rein(b * GW + GW - 1); }
  while (Q.length) { const i = Q.pop(), a = i % GW; if (a) rein(i - 1); if (a < GW - 1) rein(i + 1); if (i >= GW) rein(i - GW); if (i < g.length - GW) rein(i + GW); }
  const L = []; let n = 0; for (let b = 0; b < GH; b++) { let a0 = -1; for (let a = 0; a <= GW; a++) { const i = b * GW + a, zu = a < GW && !frei[i] && g[i] !== v; if (zu && a0 < 0) a0 = a; if (!zu && a0 >= 0) { L.push([a0, b, a - a0]); n += a - a0; a0 = -1; } } } if (n < 14) return null;
  for (const [a, b, l] of L) for (let i = b * GW + a; i < b * GW + a + l; i++) { if (g[i]) s.count[g[i] - 1]--; g[i] = v; } s.count[id] += n; return { L, n };
}
export const share = (s, id) => s.count[id] / (GW * GH);

export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt; const ev = (k, e, o) => s.ev.push({ k, id: e.id, x: e.x, z: e.z, ...o });
  for (const e of s.ents) {
    const i = e.bot || !inp[e.id] ? bot(s, e, dt) : inp[e.id], [x, y] = stick(i); for (const k of ['cd', 'big', 'fast', 'hit']) e[k] = Math.max(0, e[k] - dt);
    const o = owner(s, e.x, e.z), v = 6 * (o === e.id + 1 ? 1.12 : o ? .74 : 1) * (e.fast ? 1.4 : 1);
    if (e.hit) { e.x += e.vx * dt; e.z += e.vz * dt; const f = Math.exp(-4 * dt); e.vx *= f; e.vz *= f; } else drive(e, x, y, v, 9, dt);
    e.x = clamp(e.x, -W / 2 + .5, W / 2 - .5); e.z = clamp(e.z, -H / 2 + .5, H / 2 - .5);
    const r = e.big ? 1.45 : .72, vorn = owner(s, e.x + Math.sin(e.dir) * (r + .5), e.z + Math.cos(e.dir) * (r + .5)) === e.id + 1; e.zu = Math.max(0, (e.zu || 0) - dt); if (vorn && !e.vorn && !e.zu && !e.hit) { const f = fuellen(s, e.id); if (f) { e.zu = .4; ev('fuell', e, f); for (const q of s.ents) if (q !== e && !q.hit && f.L.some(([a, b, l]) => { const cx = (q.x + W / 2) / C, cz = (q.z + H / 2) / C | 0; return b === cz && cx >= a && cx < a + l; })) { q.hit = .5; const d = toward(e, q); q.vx = d.x * 9; q.vz = d.y * 9; ev('weg', q); } } } e.vorn = vorn;
    if (hyp(e.x - e.px, e.z - e.pz) > .16) { paint(s, e.x, e.z, r, e.id); ev('mal', e, { r }); e.px = e.x; e.pz = e.z; }
    if (i.press && !e.cd) { e.cd = CD; e.splats++; paint(s, e.x, e.z, 2.3, e.id); ev('klecks', e, { r: 2.3 }); for (const q of s.ents) if (q !== e) { const d = toward(e, q); if (d.d < 2.9) { q.hit = .45; q.vx = d.x * 11; q.vz = d.y * 11; ev('weg', q); } } }
    for (const d of s.drops) if (!d.gone && hyp(d.x - e.x, d.z - e.z) < 1.15) { d.gone = true; if (d.k === 'bombe') { for (let j = 0; j < 3; j++) klatsch(s, e.id, (s.rnd() - .5) * 18, (s.rnd() - .5) * 11, 2.6); } else e[d.k] = d.k === 'big' ? 5 : 4.5; ev('hol', e, { what: d.k }); }
  }
  for (let a = 0; a < s.ents.length; a++) for (let b = a + 1; b < s.ents.length; b++) { const p = s.ents[a], q = s.ents[b], d = toward(p, q); if (d.d < 1.2) { const o = (1.2 - d.d) / 2; p.x -= d.x * o; p.z -= d.y * o; q.x += d.x * o; q.z += d.y * o; } }
  s.drops = s.drops.filter(d => !d.gone); s.nd -= dt;
  if (s.nd <= 0) { s.nd = s.V.id === 'zucker' ? 2 : s.V.id === 'bomben' ? 4 : 6; if (s.drops.length < (s.V.id === 'zucker' ? 6 : 3)) s.drops.push({ n: s.nid++, k: s.V.id === 'bomben' && s.rnd() < .7 ? 'bombe' : s.rnd() < .55 ? 'big' : 'fast', x: (s.rnd() - .5) * 18, z: (s.rnd() - .5) * 10.5 }); }
  if (s.sw) { const w = s.sw, dx = w.zx - w.x, dz = w.zz - w.z, d = hyp(dx, dz) || 1; if (d < .6) { w.zx = (s.rnd() - .5) * 18; w.zz = (s.rnd() - .5) * 11; } w.x += dx / d * 3.4 * dt; w.z += dz / d * 3.4 * dt; if (hyp(w.x - (w.px ?? 99), w.z - (w.pz ?? 99)) > .3) { w.px = w.x; w.pz = w.z; wisch(s, w.x, w.z, 1.15); s.ev.push({ k: 'wisch', x: w.x, z: w.z, r: 1.15 }); } for (const e of s.ents) if (!e.hit && hyp(e.x - w.x, e.z - w.z) < 1.5) { const q = toward(w, e); e.hit = .4; e.vx = q.x * 10; e.vz = q.y * 10; s.ev.push({ k: 'weg', id: e.id, x: e.x, z: e.z }); } }
  if (s.V.id === 'regen' && (s.rt -= dt) <= 0) { s.rt = 6; const e = [...s.ents].sort((a, b) => s.count[a.id] - s.count[b.id])[0]; klatsch(s, e.id, (s.rnd() - .5) * 18, (s.rnd() - .5) * 10, 2.9); }
  return s.t <= 0;
}
function klatsch(s, id, x, z, r) { paint(s, x, z, r, id); s.ev.push({ k: 'klatsch', id, x, z, r }); }
function wisch(s, x, z, r) { for (let i = 0; i < s.grid.length; i++) { const o = s.grid[i]; if (!o) continue; const a = i % GW, b = i / GW | 0, dx = (a + .5) * C - W / 2 - x, dz = (b + .5) * C - H / 2 - z; if (dx * dx + dz * dz < r * r) { s.count[o - 1]--; s.grid[i] = 0; } } }
export function bot(s, e, dt) {
  e.tt -= dt; const near = s.drops.find(d => hyp(d.x - e.x, d.z - e.z) < 6);
  if (near) { e.tx = near.x; e.tz = near.z; } else if (e.tt <= 0 || hyp(e.tx - e.x, e.tz - e.z) < 1) { let b = -1e9; for (let i = 0; i < 9; i++) { const x = (s.rnd() - .5) * 21, z = (s.rnd() - .5) * 13, o = owner(s, x, z), v = (o === e.id + 1 ? -8 : o ? 2 : 4) - hyp(x - e.x, z - e.z) * .5; if (v > b) { b = v; e.tx = x; e.tz = z; } } e.tt = 1.6; }
  const a = toward(e, { x: e.tx, z: e.tz }); return { x: a.x * .84, y: a.y * .84, press: !e.cd && owner(s, e.x + a.x * 2, e.z + a.y * 2) !== e.id + 1 && s.rnd() < 1.2 * dt };
}
