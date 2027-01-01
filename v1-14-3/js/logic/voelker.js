// Völkerball mit Marshmallows: treffen und fangen bringt je einen Punkt
import { clamp, hyp, stick, drive, toward } from './util.js';
export const W = 23.6, H = 14, R = .6, TIME = 80;
export const ARTEN = [{ id: 'normal', name: 'Marshmallows', text: 'Werfen, ausweichen, fangen' }, { id: 'viele', name: 'Marshmallow-Regen', text: 'Doppelt so viele Marshmallows', mehr: 4 }, { id: 'riesen', name: 'Riesenmarshmallows', text: 'Dick und schwer zu verfehlen', gross: .75, v: 14.5 }, { id: 'blitz', name: 'Blitzwürfe', text: 'Die Marshmallows fliegen rasend schnell', v: 21 }, { id: 'bumerang', name: 'Bumerang', text: 'Was daneben geht, kommt zurück', zurueck: true }];
export function create(L, rnd, V = ARTEN[0]) { const n = Math.max(3, L.length - 1) + (V.mehr || 0), s = { t: TIME, rnd, V, gz: 10, ev: [], tore: [0, 0], ents: L.map(p => ({ ...p, x: (p.team ? 1 : -1) * (5.6 + p.nr * 1.7), z: (p.nr - 1) * 3.3, vx: 0, vz: 0, dir: p.team ? -Math.PI / 2 : Math.PI / 2, hat: null, stun: 0, safe: 1.5, cd: 0, fang: 0, tor: 0, gef: 0, tt: 0 })), baelle: [] }; for (let i = 0; i < n; i++) s.baelle.push({ n: i, x: (i % 2 ? 1 : -1) * 2, z: (i - (n - 1) / 2) * 2.4, vx: 0, vz: 0, flug: 0, by: null, bei: null }); return s; }
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt; const ev = (k, e, o) => s.ev.push({ k, id: e.id, x: e.x, z: e.z, ...o });
  for (const e of s.ents) {
    for (const k of ['stun', 'safe', 'cd', 'fang']) e[k] = Math.max(0, e[k] - dt); const i = e.bot || !inp[e.id] ? bot(s, e, dt) : inp[e.id], [x, y] = e.stun ? [0, 0] : stick(i); drive(e, x, y, e.hat ? 5.6 : 6.5, 11, dt); const r = e.team ? [.7, W / 2 - R] : [-W / 2 + R, -.7]; e.x = clamp(e.x, r[0], r[1]); e.z = clamp(e.z, -H / 2 + R, H / 2 - R);
    if (i.press && !e.stun && !e.cd) {
      if (e.hat) { let a = e.dir, best = 9; for (const o of s.ents) if (o.team !== e.team && !o.stun) { const d = toward(e, { x: o.x + o.vx * .35, z: o.z + o.vz * .35 }), w = Math.atan2(d.x, d.y), q = Math.abs(Math.atan2(Math.sin(w - e.dir), Math.cos(w - e.dir))); if (q < .65 && q * 6 + d.d * .3 < best) { best = q * 6 + d.d * .3; a = w; } } const b = e.hat; e.hat = null; e.cd = .5; Object.assign(b, { bei: null, by: e, x: e.x + Math.sin(a) * .9, z: e.z + Math.cos(a) * .9, vx: Math.sin(a) * (s.V.v || 15.5), vz: Math.cos(a) * (s.V.v || 15.5), flug: s.V.zurueck ? 1.9 : 1.5, heim: false }); ev('wurf', e); }
      else { e.fang = .42; e.cd = 1; ev('greif', e); }
    }
  }
  if (!s.baelle.some(b => b.gold) && (s.gz -= dt) <= 0) { const F = s.baelle.filter(b => !b.bei && !b.flug); if (F.length) { const b = F[s.rnd() * F.length | 0]; b.gold = true; s.ev.push({ k: 'gold', x: b.x, z: b.z }); } else s.gz = 1; }
  for (const p of s.ents) for (const q of s.ents) if (p.id < q.id) { const d = toward(p, q); if (d.d < R * 2) { const o = (R * 2 - d.d) / 2; p.x -= d.x * o; p.z -= d.y * o; q.x += d.x * o; q.z += d.y * o; } }
  for (const b of s.baelle) {
    if (b.bei) { b.x = b.bei.x; b.z = b.bei.z; if (b.bei.stun) { b.bei.hat = null; b.bei = null; } continue; }
    if (b.flug > 0) { b.flug = Math.max(0, b.flug - dt); if (!b.flug) b.by = null; } const f = Math.exp(-(b.flug > 0 ? .15 : 4) * dt); b.vx *= f; b.vz *= f; if (s.V.zurueck && b.by && !b.heim && (b.flug < 1.05 || Math.abs(b.x) > W / 2 - .6 || Math.abs(b.z) > H / 2 - .6)) { b.heim = true; b.flug = Math.max(b.flug, 1); const q = toward(b, b.by); b.vx = q.x * 14; b.vz = q.y * 14; } b.x += b.vx * dt; b.z += b.vz * dt; if (Math.abs(b.x) > W / 2 - .3) { b.x = Math.sign(b.x) * (W / 2 - .3); b.vx *= -.4; b.flug = Math.min(b.flug, .12); } if (Math.abs(b.z) > H / 2 - .3) { b.z = Math.sign(b.z) * (H / 2 - .3); b.vz *= -.4; b.flug = Math.min(b.flug, .12); }
    if (b.flug <= 0 && Math.abs(b.x) < 1.1) b.x += (b.x < 0 || (b.x === 0 && b.n % 2) ? -1 : 1) * dt * 2;
    for (const e of s.ents) { if (e.stun || b.bei) continue; const d = hyp(e.x - b.x, e.z - b.z);
      if (b.flug > 0) { if (b.by?.team === e.team) continue; if (e.fang && !e.hat && d < 1.5) { const knapp = d < 1.05 && e.fang > .2; s.tore[e.team] += b.gold ? 2 : 1; e.gef++; if (b.by && b.by.team !== e.team && !b.by.safe && knapp) { b.by.stun = 1.2; b.by.safe = 2.6; } e.hat = b; b.bei = e; const von = b.by?.id; b.flug = 0; b.by = null; ev('gefangen', e, { knapp, von, n: b.gold ? 2 : 1 }); if (b.gold) { b.gold = false; s.gz = 12; } } else if (d < R + .4 + (s.V.gross || 0) && !e.safe) { const t = b.by; s.tore[1 - e.team] += b.gold ? 2 : 1; if (t) t.tor++; e.stun = 1.9; e.safe = 3.2; b.flug = .1; b.vx *= -.25; b.vz *= -.25; b.by = null; ev('treffer', e, { von: t?.id, n: b.gold ? 2 : 1 }); if (b.gold) { b.gold = false; s.gz = 12; } } }
      else if (!e.hat && d < R + .5) { e.hat = b; b.bei = e; ev('nimm', e); } }
  }
  return s.t <= 0;
}
export function bot(s, e, dt) {
  const c = s.baelle.find(b => b.flug > 0 && b.by && b.by.team !== e.team && hyp(b.x - e.x, b.z - e.z) < 5 && (e.x - b.x) * b.vx + (e.z - b.z) * b.vz > 0); let g, press = false; e.tt -= dt;
  if (c) { const v = hyp(c.vx, c.vz) || 1, q = (e.x - c.x) * -c.vz / v + (e.z - c.z) * c.vx / v, k = q < 0 ? -1 : 1; if (!e.hat && hyp(c.x - e.x, c.z - e.z) < 2.2 && !e.cd) press = s.rnd() < .12; return { x: -c.vz / v * k * .8, y: c.vx / v * k * .8, press }; }
  if (e.hat) { if (e.tt < -9) e.tt = .6 + s.rnd() * 1.3; g = { x: (e.team ? 1 : -1) * 2.6, z: e.z + Math.sin(s.t * 1.7 + e.id) * 2 }; const o = s.ents.filter(p => p.team !== e.team && !p.stun)[0]; if (o && e.tt <= 0) { const d = toward(e, o); if (Math.cos(e.dir - Math.atan2(d.x, d.y)) > .75) { press = true; e.tt = -10; } else return { x: d.x * .8, y: d.y * .8 }; } }
  else { e.tt = -10; const L = s.baelle.filter(b => !b.bei && !b.flug && (e.team ? b.x > .2 : b.x < -.2)).sort((p, q) => hyp(p.x - e.x, p.z - e.z) - hyp(q.x - e.x, q.z - e.z)); g = L[e.nr % 2 && L.length > 1 ? 1 : 0] || { x: (e.team ? 1 : -1) * 6, z: Math.sin(s.t + e.id * 2) * 4 }; }
  const a = toward(e, g), k = Math.min(1, a.d * 1.5) * .82; return { x: a.x * k, y: a.y * k, press };
}
