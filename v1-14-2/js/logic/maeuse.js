// Unter Mäusen: Alle Mäuse sehen gleich aus. Menschen und Computer laufen gleich schnell.
import { clamp, hyp, toward, stick } from './util.js';
export const W = 22, H = 14, N = 20, TIME = 75, V = 2.9, GRIFF = 1.9, TELLER = [[-7.5, -4], [7.5, -4], [-7.5, 4], [7.5, 4]].map(([x, z]) => ({ x, z }));
export function create(ids, rnd, time = TIME, V0 = {}) {
  const s = { V: V0, t: time, time, rnd, ev: [], ms: [], sp: {} }; for (let i = 0; i < (V0.n || N); i++) { const m = { n: i, x: (rnd() - .5) * 19, z: (rnd() - .5) * 11, vx: 0, vz: 0, dir: rnd() * 6.28, pid: null, zeig: 0, wart: rnd() * 1.5 }; ziel(s, m); s.ms.push(m); }
  for (const id of ids) { s.sp[id] = { id, score: 0, fang: 0, cd: 2, besucht: [], satt: 0 }; einziehen(s, id); } return s;
}
export const maus = (s, id) => s.ms.find(m => m.pid === id);
function ziel(s, m) { if (s.rnd() < .5) { const t = TELLER[s.rnd() * 4 | 0]; m.tx = t.x + (s.rnd() - .5) * 1.6; m.tz = t.z + (s.rnd() - .5) * 1.6; } else { m.tx = (s.rnd() - .5) * 20; m.tz = (s.rnd() - .5) * 12; } m.tt = 1 + s.rnd() * 5; }
function einziehen(s, id, weg) { const L = s.ms.filter(m => m.pid === null && !m.zeig && (!weg || hyp(m.x - weg.x, m.z - weg.z) > 5)), m = L[s.rnd() * L.length | 0]; m.pid = id; return m; }
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt; const v = s.V.v || V, viele = s.ms.length;
  for (const m of s.ms) {
    m.zeig = Math.max(0, m.zeig - dt); let x = 0, z = 0; const i = m.pid !== null && inp[m.pid];
    if (m.starr > 0) m.starr -= dt; else if (i) { const [a, b] = stick(i), l = hyp(a, b); if (l > .3) { x = a / l; z = b / l; } } else { m.wart -= dt; m.tt -= dt; if (m.wart <= 0) { const d = toward(m, { x: m.tx, z: m.tz }); if (d.d < .4 || m.tt <= 0) { m.wart = s.rnd() < .3 ? 0 : .3 + s.rnd() * 1.9; ziel(s, m); } else { x = d.x; z = d.y; } } }
    const k = 1 - Math.exp(-10 * dt); m.vx += (x * v - m.vx) * k; m.vz += (z * v - m.vz) * k; m.x = clamp(m.x + m.vx * dt, -W / 2 + .6, W / 2 - .6); m.z = clamp(m.z + m.vz * dt, -H / 2 + .6, H / 2 - .6); if (x || z) m.dir = Math.atan2(x, z);
  }
  for (let a = 0; a < viele; a++) for (let b = a + 1; b < viele; b++) { const p = s.ms[a], q = s.ms[b], dx = q.x - p.x, dz = q.z - p.z, d = hyp(dx, dz) || .01; if (d < .95) { const o = (.95 - d) / 2; p.x -= dx / d * o; p.z -= dz / d * o; q.x += dx / d * o; q.z += dz / d * o; } }
  for (const id in s.sp) {
    const p = s.sp[id], m = maus(s, p.id); if (!m) continue; p.cd = Math.max(0, p.cd - dt);
    TELLER.forEach((t, i) => { if (!p.besucht.includes(i) && hyp(t.x - m.x, t.z - m.z) < 1.5) { p.besucht.push(i); p.score++; p.satt++; s.ev.push({ k: 'happs', id: p.id, n: p.besucht.length }); if (p.besucht.length === 4) p.besucht = [i]; } });
    if (inp[id]?.press && !p.cd) {
      p.cd = s.V.cd || 4; const o = s.ms.filter(q => q !== m && !q.zeig && hyp(q.x - m.x, q.z - m.z) < GRIFF).sort((a, b) => hyp(a.x - m.x, a.z - m.z) - hyp(b.x - m.x, b.z - m.z))[0]; if (!o) { s.ev.push({ k: 'leer', id: p.id, x: m.x, z: m.z }); continue; }
      if (o.pid === null) { m.zeig = 1.6; m.farbe = p.id; o.starr = .8; p.score = Math.max(0, p.score - (s.V.strafe || 0)); s.ev.push({ k: 'irrtum', id: p.id, x: m.x, z: m.z }); }
      else { const v = o.pid; p.score += 3; p.fang++; o.pid = null; o.zeig = 2.2; o.farbe = v; o.starr = 2.2; o.wart = 0; const e = einziehen(s, v, o); s.sp[v].cd = 3; s.ev.push({ k: 'enttarnt', id: p.id, wen: v, x: o.x, z: o.z, neu: e.n }); }
    }
  }
  return s.t <= 0;
}
