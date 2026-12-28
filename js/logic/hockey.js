// Zuckerhockey: jeder verteidigt sein Tor. Nach drei Gegentoren ist es zu, gespielt wird trotzdem weiter
import { hyp, stick, drive, toward, TAU } from './util.js';
export const A = 6.3, TOR = 1.75, R = .68, P = .44, LEBEN = 3, TIME = 80;
export const ARTEN = [{ id: 'normal', name: 'Zuckerhockey', text: 'Nach dreißig Sekunden kommt ein zweiter Würfel' }, { id: 'drei', name: 'Würfelsturm', text: 'Drei Würfel auf einmal' }, { id: 'flipper', name: 'Flipper', text: 'Die Gummis in der Mitte schießen alles weg', gummi: true }, { id: 'mini', name: 'Schmale Tore', text: 'Kleinere Tore, schnellere Würfel', tor: 1.25, v: 21 }];
export function create(players, rnd, V = ARTEN[0]) {
  const n = players.length, N = n < 3 ? 4 : n, s = { t: TIME, kirsche: null, kz: 16, rnd, V, tor: V.tor || TOR, gummi: V.gummi ? [0, 1, 2].map(i => [Math.sin(i * 2.094) * 1.7, Math.cos(i * 2.094) * 1.7]) : [], ev: [], N, A: N === 3 ? 5 : N === 4 ? 5.8 : A, seiten: [], ents: [], wuerfel: [], nid: 1, zwei: 30 }; for (let i = 0; i < N; i++) { const a = i / N * TAU + (N === 4 ? Math.PI / 2 : N === 5 ? Math.PI : 0); s.seiten.push({ a, nx: Math.sin(a), nz: Math.cos(a), wem: null }); }
  players.forEach((p, i) => { const k = N === 4 && n === 2 ? i * 2 : i, q = s.seiten[k]; q.wem = p.id; s.ents.push({ id: p.id, bot: p.bot, k, leben: LEBEN, tor: 0, x: q.nx * (s.A - 1.7), z: q.nz * (s.A - 1.7), vx: 0, vz: 0, dir: q.a + Math.PI, cd: 0, dash: 0 }); }); neu(s); if (V.id === 'drei') { neu(s); neu(s); s.zwei = -1e9; } return s;
}
function neu(s) { const a = s.rnd() * TAU; s.wuerfel.push({ n: s.nid++, x: 0, z: 0, vx: Math.sin(a) * 3, vz: Math.cos(a) * 3, last: null, warte: .9 }); }
export const offen = s => s.ents.filter(e => e.leben > 0);
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt; s.zwei -= dt; if (s.zwei <= 0 && s.zwei > -9e8) { s.zwei = -1e9; neu(s); s.ev.push({ k: 'zweiter' }); }
  for (const e of s.ents) {
    e.cd = Math.max(0, e.cd - dt); e.dash = Math.max(0, e.dash - dt); const i = e.bot || !inp[e.id] ? bot(s, e) : inp[e.id], [x, y] = stick(i); if (i.press && !e.cd) { e.cd = 1.1; e.dash = .22; s.ev.push({ k: 'flitz', id: e.id, x: e.x, z: e.z }); } drive(e, e.dash ? Math.sin(e.dir) : x, e.dash ? Math.cos(e.dir) : y, e.dash ? 12 : 6.2, e.dash ? 30 : 6, dt);
    for (const [gx, gz] of s.gummi) { const d = toward({ x: gx, z: gz }, e); if (d.d < .6 + R) { e.x = gx + d.x * (.6 + R); e.z = gz + d.y * (.6 + R); } }
    for (const q of s.seiten) { const o = e.x * q.nx + e.z * q.nz - (s.A - R); if (o > 0) { e.x -= q.nx * o; e.z -= q.nz * o; } }
  }
  if (!s.kirsche && (s.kz -= dt) <= 0) { const a = s.rnd() * TAU; s.kirsche = { x: Math.sin(a) * 2.4, z: Math.cos(a) * 2.4 }; s.ev.push({ k: 'kirsche', ...s.kirsche }); } if (s.kirsche) { const e = s.ents.find(e => hyp(e.x - s.kirsche.x, e.z - s.kirsche.z) < R + .5); if (e) { s.kirsche = null; s.kz = 18; const auf = !e.leben; if (e.leben < LEBEN) e.leben++; else e.tor++; s.ev.push({ k: 'heil', id: e.id, x: e.x, z: e.z, auf }); } }
  for (const p of s.ents) for (const q of s.ents) if (p.id < q.id) { const d = toward(p, q); if (d.d < R * 2) { const o = (R * 2 - d.d) / 2; p.x -= d.x * o; p.z -= d.y * o; q.x += d.x * o; q.z += d.y * o; } }
  for (const w of s.wuerfel) {
    if (w.warte > 0) { w.warte -= dt; continue; } const f = Math.exp(-.3 * dt); w.vx *= f; w.vz *= f; const v = hyp(w.vx, w.vz); const vm = s.V.v || 16; if (v > vm) { w.vx *= vm / v; w.vz *= vm / v; } for (const [gx, gz] of s.gummi) { const d = toward({ x: gx, z: gz }, w); if (d.d < .62 + P) { w.x = gx + d.x * (.62 + P); w.z = gz + d.y * (.62 + P); const q = Math.max(9, v * 1.15); w.vx = d.x * q; w.vz = d.y * q; s.ev.push({ k: 'gummi', x: gx, z: gz }); } } w.x += w.vx * dt; w.z += w.vz * dt;
    for (const e of s.ents) { const d = toward(e, w); if (d.d >= R + P) continue; w.x = e.x + d.x * (R + P); w.z = e.z + d.y * (R + P); const rv = (e.vx - w.vx) * d.x + (e.vz - w.vz) * d.y; if (rv > 0) { const k = e.dash ? 1.55 : 1.25; w.vx += d.x * rv * k; w.vz += d.y * rv * k; if (rv > 4) s.ev.push({ k: 'klack', v: rv, x: w.x, z: w.z }); } w.last = e.id; }
    for (const q of s.seiten) { const o = w.x * q.nx + w.z * q.nz; if (o < s.A - P) continue; const quer = w.x * q.nz - w.z * q.nx, b = s.ents.find(e => e.id === q.wem);
      if (b && b.leben > 0 && Math.abs(quer) < s.tor) { if (o > s.A + .25) { b.leben--; const t = s.ents.find(e => e.id === w.last && e !== b); if (t) t.tor++; s.ev.push({ k: 'tor', id: b.id, von: t?.id, x: w.x, z: w.z, zu: !b.leben }); w.weg = true; break; } }
      else { const p = w.vx * q.nx + w.vz * q.nz, z = o - (s.A - P); w.x -= q.nx * z; w.z -= q.nz * z; if (p > 0) { w.vx -= q.nx * p * 1.85; w.vz -= q.nz * p * 1.85; if (p > 4) s.ev.push({ k: 'bande', x: w.x, z: w.z }); } } }
  }
  const n = s.wuerfel.length; s.wuerfel = s.wuerfel.filter(w => !w.weg); while (s.wuerfel.length < n) neu(s); return s.t <= 0 || offen(s).length <= 1;
}
export const punkte = s => Object.fromEntries(s.ents.map(e => [e.id, e.leben * 2 + e.tor]));
export function bot(s, e) {
  const q = s.seiten[e.k], w = [...s.wuerfel].sort((a, b) => hyp(a.x - e.x, a.z - e.z) - hyp(b.x - e.x, b.z - e.z))[0]; let g; const d = toward(e, w), nah = hyp(w.x - q.nx * s.A, w.z - q.nz * s.A);
  if (e.leben > 0 && nah > 5) g = { x: q.nx * (s.A - 1.5) + (w.x - q.nx * s.A) * .16, z: q.nz * (s.A - 1.5) + (w.z - q.nz * s.A) * .16 }; else { const ziel = s.ents.filter(o => o !== e && o.leben > 0).sort((a, b) => a.leben - b.leben)[(e.id + (s.t / 9 | 0)) % Math.max(1, offen(s).length - 1)] || e, z = s.seiten[ziel.k], r = toward(w, { x: z.nx * s.A, z: z.nz * s.A }); g = { x: w.x - r.x * .5, z: w.z - r.y * .5 }; }
  if (s.kirsche && nah > 6 && hyp(e.x - s.kirsche.x, e.z - s.kirsche.z) < 4.6) g = s.kirsche;
  const a = toward(e, g), k = Math.min(1, a.d * 1.4) * .8; return { x: a.x * k, y: a.y * k, press: d.d < 1.7 && !e.cd && Math.cos(e.dir - Math.atan2(d.x, d.y)) > .8 && s.rnd() < .07 };
}
