// Tauziehen: im Takt drücken. Der Taktstrom kommt auf alle zu, goldene Schläge zählen dreifach, rote darf man nicht drücken
import { clamp } from './util.js';
export const ZIEL = 5, TIME = 38;
export const TAKTE = [
  { id: 'marsch', name: 'Marschtakt', text: 'Schön gleichmäßig: Hau ruck!', bpm: 96, m: '1111' }, { id: 'walzer', name: 'Walzer', text: 'Eins, zwei, drei: Nur die Eins und die Drei', bpm: 132, m: '101' }, { id: 'stolper', name: 'Stolpertakt', text: 'Mal schnell, mal Pause', bpm: 150, m: '1101011010101100' }, { id: 'turbo', name: 'Immer schneller', text: 'Der Takt zieht an', bpm: 82, mehr: 2.6, m: '1' },
  { id: 'gold', name: 'Goldschläge', text: 'Goldene Schläge ziehen dreifach', bpm: 104, m: '1112' }, { id: 'falle', name: 'Finger weg!', text: 'Bei roten Schlägen nicht drücken', bpm: 104, m: '113113113111' }, { id: 'galopp', name: 'Galopp', text: 'Doppelschläge wie ein Pferd', bpm: 176, m: '11101110' }, { id: 'chaos', name: 'Wilder Mix', text: 'Gold, Rot und Pausen durcheinander', bpm: 138, m: '1210131021101310' },
];
export function create(L, rnd, V) { const S = []; let t = 2.2, bpm = V.bpm, i = rnd() * V.m.length | 0; if (V.m.length < 5) i = 0; while (t < TIME + 3) { const c = V.m[i++ % V.m.length]; if (c !== '0') S.push({ t, k: +c, n: S.length }); t += 60 / bpm; if (V.mehr) bpm += V.mehr; } return { rnd, V, ev: [], t: 0, S, x: 0, v: 0, sieg: null, ents: L.map(p => ({ id: p.id, bot: p.bot, team: p.team, nr: p.nr, da: {}, rutsch: 0, zug: 0, serie: 0, perf: 0, irr: 0 })) }; }
export const FENSTER = .19;
export function step(s, inp, dt) {
  s.ev.length = 0; s.t += dt; const Z = [0, 1].map(t => Math.max(1, s.ents.filter(e => e.team === t).length));
  for (const e of s.ents) {
    e.rutsch = Math.max(0, e.rutsch - dt); e.zug = Math.max(0, e.zug - dt * 3.2); const i = e.bot || !inp[e.id] ? bot(s, e) : inp[e.id]; if (i.press && !e.rutsch) { const b = s.S.filter(q => !e.da[q.n]).sort((a, c) => Math.abs(a.t - s.t) - Math.abs(c.t - s.t))[0], d = b ? Math.abs(b.t - s.t) : 9; if (d < FENSTER && b.k !== 3) { e.da[b.n] = 1; const q = d < .075 ? 1 : .62; e.serie++; if (q === 1) e.perf++; const f = q * (b.k === 2 ? 3 : 1) * (1 + Math.min(.5, e.serie * .03)); s.v += (e.team ? 1 : -1) * f * 2.2 / Z[e.team]; e.zug = 1; s.ev.push({ k: 'zug', id: e.id, q, gold: b.k === 2 }); } else { if (b && d < FENSTER) e.da[b.n] = 1; e.serie = 0; e.rutsch = b && d < FENSTER ? .9 : .4; s.v -= (e.team ? 1 : -1) * .5 / Z[e.team]; s.ev.push({ k: 'rutsch', id: e.id, rot: b && d < FENSTER }); } }
    for (const b of s.S) if (b.t < s.t - FENSTER && b.t > s.t - FENSTER - .1 && !e.da[b.n]) { e.da[b.n] = 2; if (b.k !== 3) e.serie = 0; }
  }
  for (const b of s.S) if (!b.kl && s.t >= b.t) { b.kl = true; s.ev.push({ k: 'schlag', art: b.k }); }
  s.v *= Math.exp(-3.4 * dt); s.x = clamp(s.x + s.v * dt, -ZIEL - .5, ZIEL + .5); if (Math.abs(s.x) >= ZIEL || s.t > TIME) { s.sieg = Math.abs(s.x) < .05 ? -1 : s.x < 0 ? 0 : 1; return true; } return false;
}
export function bot(s, e) { const b = s.S.find(q => !e.da[q.n] && q.t > s.t - .2); if (!b || b.t - s.t > .4) return {}; if (e.fuer !== b.n) { e.fuer = b.n; e.irr = (s.rnd() + s.rnd() - 1) * .2; e.pennt = s.rnd() < (b.k === 3 ? .88 : .1); } return { press: !e.pennt && s.t >= b.t + e.irr }; }
