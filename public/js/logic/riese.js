// Riesenalarm: Einer ist der Riese und stampft, die anderen werfen Marshmallows, bis er umfällt
import { clamp, hyp, stick, drive, toward } from './util.js';
export const W = 21, H = 12.6, TIME = 60, R = .6, GR = 1.5, WELLE = 3.7, HERZEN = 3;
export const REGEL = { leben: { 1: 5, 2: 14, 3: 26, 4: 38 }, tempo: 4.9, pause: 1.9 }, leben = n => REGEL.leben[n] || 38;
export const ARTEN = [{ id: 'normal', name: 'Der Stampfriese', text: 'Werft ihn um, bevor er euch erwischt' }, { id: 'doppel', name: 'Der Doppelstampfer', text: 'Jeder Stampfer schickt noch eine zweite, größere Welle' }, { id: 'huepf', name: 'Der Hüpfriese', text: 'Er springt beim Stampfen ein ganzes Stück nach vorn' }, { id: 'zorn', name: 'Der Zornriese', text: 'Je weniger Herzen er hat, desto schneller wird er' }];
export function create(players, solo, rnd, V = ARTEN[0]) {
  const A = players.filter(p => p.id !== solo), n = A.length, s = { t: TIME, rnd, V, zweite: null, ev: [], solo, max: Math.round(leben(n) * ({ doppel: .72, huepf: .8, zorn: .9 }[V.id] || 1)), leben: Math.round(leben(n) * ({ doppel: .72, huepf: .8, zorn: .9 }[V.id] || 1)), welle: null, sieg: null, baelle: [], ents: players.map(p => { const g = p.id === solo, i = A.indexOf(p); return { id: p.id, bot: p.bot, riese: g, x: g ? 0 : (i - (n - 1) / 2) * 3.2, z: g ? -3.6 : 4.4, vx: 0, vz: 0, dir: g ? 0 : Math.PI, herz: HERZEN, stun: 0, safe: 1, cd: g ? 1.5 : 0, hoch: 0, hat: null, tor: 0, tt: rnd() }; }) };
  const m = Math.max(2, n); for (let i = 0; i < m; i++) s.baelle.push({ n: i, x: (i - (m - 1) / 2) * 3.6, z: 1.6, vx: 0, vz: 0, flug: 0, by: null, bei: null }); return s;
}
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt; const ev = (k, e, o) => s.ev.push({ k, id: e.id, x: e.x, z: e.z, ...o }), G = s.ents.find(e => e.riese);
  for (const e of s.ents) {
    if (!e.herz) continue; for (const k of ['stun', 'safe', 'cd']) e[k] = Math.max(0, e[k] - dt); const i = e.bot || !inp[e.id] ? bot(s, e, dt) : inp[e.id], [x, y] = e.stun || e.hoch ? [0, 0] : stick(i), r = e.riese ? GR : R; drive(e, x, y, e.riese ? REGEL.tempo * (s.V.id === 'zorn' ? 1.3 - .5 * s.leben / s.max : 1) : e.hat ? 5.4 : 6.4, e.riese ? 7 : 11, dt); e.x = clamp(e.x, -W / 2 + r, W / 2 - r); e.z = clamp(e.z, -H / 2 + r, H / 2 - r);
    if (e.riese) { if (e.hoch) { e.hoch = Math.max(0, e.hoch - dt); if (s.V.id === 'huepf') { e.x += Math.sin(e.dir) * 4.2 * dt; e.z += Math.cos(e.dir) * 4.2 * dt; } if (!e.hoch) { s.welle = { x: e.x, z: e.z, t: .3 }; if (s.V.id === 'doppel') s.zweite = { x: e.x, z: e.z, t: .75 }; ev('stampf', e); for (const o of s.ents) if (!o.riese && o.herz && !o.safe && hyp(o.x - e.x, o.z - e.z) < WELLE) { o.herz--; o.stun = 1.1; o.safe = 3; e.tor++; const d = toward(e, o); o.vx = d.x * 11; o.vz = d.y * 11; ev(o.herz ? 'umgehauen' : 'raus', o); } } } else if (i.press && !e.cd) { e.hoch = .42; e.cd = REGEL.pause; for (const o of s.ents) o.merkt = s.rnd() < .55; ev('hebt', e); } }
    else if (i.press && e.hat && !e.stun) { const d = toward(e, G), w = Math.atan2(d.x, d.y), q = Math.abs(Math.atan2(Math.sin(w - e.dir), Math.cos(w - e.dir))), a = q < 1 ? w : e.dir, b = e.hat; e.hat = null; Object.assign(b, { bei: null, by: e, x: e.x + Math.sin(a) * .8, z: e.z + Math.cos(a) * .8, vx: Math.sin(a) * 13, vz: Math.cos(a) * 13, flug: 1.1 }); ev('wurf', e); }
  }
  if (s.zweite && (s.zweite.t -= dt) <= 0) { const w = s.zweite; s.zweite = null; s.ev.push({ k: 'welle2', x: w.x, z: w.z }); for (const o of s.ents) { const d = hyp(o.x - w.x, o.z - w.z); if (!o.riese && o.herz && !o.safe && d > WELLE - .2 && d < WELLE + 1.15) { o.herz--; o.stun = 1.1; o.safe = 3; G.tor++; const q = toward(w, o); o.vx = q.x * 11; o.vz = q.y * 11; ev(o.herz ? 'umgehauen' : 'raus', o); } } }
  if (s.welle && (s.welle.t -= dt) <= 0) s.welle = null;
  for (const p of s.ents) for (const q of s.ents) if (p.id < q.id && p.herz && q.herz) { const d = toward(p, q), m = (p.riese ? GR : R) + (q.riese ? GR : R); if (d.d < m) { const o = m - d.d, a = p.riese ? 0 : q.riese ? 1 : .5; p.x -= d.x * o * a; p.z -= d.y * o * a; q.x += d.x * o * (1 - a); q.z += d.y * o * (1 - a); } }
  for (const e of s.ents) { const r = e.riese ? GR : R; e.x = clamp(e.x, -W / 2 + r, W / 2 - r); e.z = clamp(e.z, -H / 2 + r, H / 2 - r); }
  for (const b of s.baelle) {
    if (b.bei) { b.x = b.bei.x; b.z = b.bei.z; if (b.bei.stun || !b.bei.herz) { b.bei.hat = null; b.bei = null; } continue; }
    if (b.flug > 0) { b.flug = Math.max(0, b.flug - dt); if (!b.flug) b.by = null; } const f = Math.exp(-(b.flug > 0 ? .1 : 4) * dt); b.vx *= f; b.vz *= f; b.x += b.vx * dt; b.z += b.vz * dt; for (const [k, v, m] of [['x', 'vx', W / 2 - .3], ['z', 'vz', H / 2 - .3]]) if (Math.abs(b[k]) > m) { b[k] = Math.sign(b[k]) * m; b[v] *= -.4; b.flug = Math.min(b.flug, .1); }
    if (b.flug > 0) { if (hyp(b.x - G.x, b.z - G.z) < GR + .35) { s.leben--; b.by.tor++; ev('treffer', G, { von: b.by.id }); b.flug = 0; b.by = null; const a = s.rnd() * 6.28; b.vx = Math.cos(a) * 11; b.vz = Math.sin(a) * 11; } }
    else for (const e of s.ents) if (!e.riese && e.herz && !e.stun && !e.hat && !b.bei && hyp(e.x - b.x, e.z - b.z) < R + .5) { e.hat = b; b.bei = e; ev('nimm', e); }
  }
  if (s.leben <= 0) s.sieg = 'alle'; else if (s.t <= 0 || s.ents.every(e => e.riese || !e.herz)) s.sieg = 'solo'; return !!s.sieg;
}
export function bot(s, e, dt) {
  e.tt -= dt; const G = s.ents.find(o => o.riese);
  if (e.riese) { const L = s.ents.filter(o => !o.riese && o.herz).sort((p, q) => hyp(p.x - e.x, p.z - e.z) + (p.safe ? 5 : 0) - hyp(q.x - e.x, q.z - e.z) - (q.safe ? 5 : 0)), o = L[0]; if (!o) return { x: 0, y: 0 }; const d = toward(e, o); return { x: d.x * .85, y: d.y * .85, press: d.d < WELLE * .8 && !o.safe && s.rnd() < .06 }; }
  const d = toward(e, G); if ((G.hoch && d.d < WELLE + .8 && e.merkt) || (s.zweite && e.merkt && hyp(e.x - s.zweite.x, e.z - s.zweite.z) < WELLE + 1.6)) return { x: -d.x, y: -d.y };
  if (e.hat) { if (d.d > 6.5) return { x: d.x * .8, y: d.y * .8 }; if (d.d < WELLE + .5) return { x: -d.x * .8 + d.y * .4, y: -d.y * .8 - d.x * .4 }; if (e.tt < 0) { e.tt = .9 + s.rnd() * 1.6; return { x: d.x * .3, y: d.y * .3, press: true }; } return { x: d.x * .2 + d.y * .5, y: d.y * .2 - d.x * .5 }; }
  const b = s.baelle.filter(b => !b.bei && !b.flug).sort((p, q) => hyp(p.x - e.x, p.z - e.z) - hyp(q.x - e.x, q.z - e.z))[0]; if (b) { const q = toward(e, b), nah = d.d < WELLE + .4 ? .7 : 0; return { x: q.x * .85 - d.x * nah, y: q.y * .85 - d.y * nah }; } return { x: -d.x * .7, y: -d.y * .7 };
}
