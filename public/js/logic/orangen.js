// Orangenlawine: Einer rollt oben Orangen los, die anderen weichen unten aus
import { clamp, hyp, stick, drive } from './util.js';
export const W = 19, OBEN = -6.4, VON = -3.4, BIS = 5.4, TIME = 45, HERZEN = 3, R = .6;
export const ARTEN = [{ id: 'normal', name: 'Orangenlawine', text: 'Große kann man nicht überspringen' }, { id: 'zick', name: 'Zickzackbananen', text: 'Jede dritte Frucht schlägt Haken' }, { id: 'melone', name: 'Melonenalarm', text: 'Mehr dicke Brummer, aber langsamer' }, { id: 'teiler', name: 'Platzende Orangen', text: 'Manche teilen sich mitten im Rollen' }];
export function create(players, solo, rnd, V = ARTEN[0]) { const A = players.filter(p => p.id !== solo), n = A.length; return { t: TIME, rnd, V, ev: [], solo, sieg: null, nr: 0, kugeln: [], ents: players.map(p => { const g = p.id === solo, i = A.indexOf(p); return { id: p.id, bot: p.bot, solo: g, x: g ? 0 : (i - (n - 1) / 2) * 3.4, z: g ? OBEN : 2.6, vx: 0, vz: 0, dir: g ? 0 : Math.PI, herz: HERZEN, stun: 0, safe: 1.5, cd: g ? .8 : 0, spr: 0, tor: 0, tt: 0, ziel: 0 }; }) }; }
export const REGEL = { takt: { 1: .58, 2: .42, 3: .35, 4: .28 }, tempo: 9.4 }, TAKT = n => REGEL.takt[n] || .28;
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt; const ev = (k, e, o) => s.ev.push({ k, id: e.id, x: e.x, z: e.z, ...o }), n = s.ents.length - 1;
  for (const e of s.ents) {
    if (!e.herz) continue; for (const k of ['stun', 'safe', 'cd', 'spr']) e[k] = Math.max(0, e[k] - dt); const i = e.bot || !inp[e.id] ? bot(s, e, dt) : inp[e.id], [x, y] = e.stun ? [0, 0] : stick(i);
    if (e.solo) { drive(e, x, 0, 8.5, 9, dt); e.z = OBEN; e.dir = 0; e.x = clamp(e.x, -W / 2 + 1, W / 2 - 1); if ((i.press || i.b) && !e.cd) { s.nr++; const gross = s.nr % (s.V.id === 'melone' ? 4 : 6) === 0, zick = s.V.id === 'zick' && s.nr % 3 === 0, teil = s.V.id === 'teiler' && s.nr % 4 === 0 && !gross; e.cd = TAKT(n); s.kugeln.push({ n: s.nr, x: e.x, z: e.z + 1, vx: x * 3.4, vz: gross ? 6.6 : REGEL.tempo + s.rnd() * 2 - (zick ? 2.5 : 0), r: gross ? 1.45 : .72, zick, teil }); ev('roll', e, { gross }); } }
    else { drive(e, x, y, 6, 12, dt); e.x = clamp(e.x, -W / 2 + R, W / 2 - R); e.z = clamp(e.z, VON, BIS); if (i.press && !e.spr && !e.cd && !e.stun) { e.spr = .55; e.cd = 1.5; ev('hopp', e); } }
  }
  for (const p of s.ents) for (const q of s.ents) if (p.id < q.id && !p.solo && !q.solo && p.herz && q.herz) { const dx = q.x - p.x, dz = q.z - p.z, d = hyp(dx, dz) || .01; if (d < R * 2) { const o = (R * 2 - d) / 2; p.x -= dx / d * o; q.x += dx / d * o; p.z -= dz / d * o; q.z += dz / d * o; } }
  for (const k of [...s.kugeln]) { if (k.zick) k.vx = Math.sin(k.z * 1.1 + k.n) * 4.2; if (k.teil && k.z > .2) { k.teil = false; for (const v of [-1, 1]) s.kugeln.push({ n: 1e4 + k.n * 10 + v, x: k.x, z: k.z, vx: v * 4, vz: k.vz, r: .55 }); s.ev.push({ k: 'platzt', x: k.x, z: k.z }); } k.x += k.vx * dt; k.z += k.vz * dt; if (Math.abs(k.x) > W / 2 - k.r) { k.x = Math.sign(k.x) * (W / 2 - k.r); k.vx *= -1; } for (const e of s.ents) if (!e.solo && e.herz && !e.safe && !(e.spr && k.r < 1) && hyp(e.x - k.x, e.z - k.z) < k.r + R * .75) { e.herz--; e.stun = .7; e.safe = 2.4; e.vz = 9; const g = s.ents.find(o => o.solo); g.tor++; ev(e.herz ? 'treffer' : 'raus', e); } }
  s.kugeln = s.kugeln.filter(k => k.z < 9); if (s.ents.every(e => e.solo || !e.herz)) s.sieg = 'solo'; else if (s.t <= 0) s.sieg = 'alle'; return !!s.sieg;
}
export function bot(s, e, dt) {
  e.tt -= dt;
  if (e.solo) { const L = s.ents.filter(o => !o.solo && o.herz && !o.safe); if (e.tt < 0) { e.tt = .5 + s.rnd() * .6; const o = L[s.rnd() * L.length | 0]; e.ziel = o ? o.x + o.vx * .5 + (s.rnd() - .5) * 1.6 : 0; } const d = e.ziel - e.x; return { x: clamp(d, -1, 1), y: 0, press: Math.abs(d) < .8 && s.rnd() < .25 }; }
  let ax = 0, press = false; for (const k of s.kugeln) { const t = (e.z - k.z) / k.vz; if (t < -.15 || t > ((k.n * 7 + e.id * 3) % 4 ? .8 : .26)) continue; const dx = e.x - (k.x + k.vx * t); if (Math.abs(dx) < k.r + 1.1) { ax += (dx < 0 ? -1 : 1) * (1.2 - t); if (t < .16 && k.r < 1 && s.rnd() < .12) press = true; } }
  if (Math.abs(e.x) > W / 2 - 1.6) ax -= Math.sign(e.x) * .8; if (!ax) { if (e.tt < 0) { e.tt = 1 + s.rnd(); e.ziel = (s.rnd() - .5) * 13; } ax = clamp(e.ziel - e.x, -1, 1) * .5; } return { x: clamp(ax, -1, 1), y: clamp(3 - e.z, -1, 1) * .5, press };
}
