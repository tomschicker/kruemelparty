// Tanzmatte: Pfeile im Takt treffen. Die Schrittfolge entsteht aus der Melodie, jedes Lied tanzt sich anders
import { rng } from './util.js'; import { noten } from './lieder.js';
export const VOR = 1.9, GUT = .16, SUPER = .075, DIR = [[-1, 0], [0, 1], [0, -1], [1, 0]]; // links, unten, oben, rechts
export const STREICHE = { spiegel: 'Spiegelpfeile', blitz: 'Blinkpfeile', turbo: 'Raketenpfeile', nebel: 'Nebel' };
// stufe 0..2: wie viele Töne einen Schritt bekommen. Der Rhythmus folgt den Tönen, die Richtung der Melodie
export function schritte(l, stufe, seed = 1, laenge = 26) {
  const r = rng(seed), N = noten(l.t), sek = 60 / l.bpm, S = [], K = []; let t = 0, alt = null, letzte = -9, d = 0; const D = N.reduce((a, n) => a + n.d, 0) * sek, runden = Math.max(1, Math.round(laenge / (D + .4)));
  for (let q = 0; q < runden; q++) { for (const n of N) { if (n.m !== null) { K.push({ t, m: n.m, d: n.d * sek }); const min = [.62, .42, .27][stufe]; if (t - letzte >= min - .001) { const h = alt === null ? 0 : n.m - alt; d = h > 0 ? (r() < .5 ? 2 : 3) : h < 0 ? (r() < .5 ? 0 : 1) : (r() < .6 ? d : (d + 2) % 4); S.push({ n: S.length, t, d, lang: n.d * sek > .9 }); letzte = t; } alt = n.m; } t += n.d * sek; } t += .4; }
  return { S, K, D: t };
}
export function create(players, rnd, C) { return { rnd, ev: [], C, t: -2.4, k: 0, ents: players.map(p => ({ id: p.id, bot: p.bot, da: {}, i: 0, score: 0, serie: 0, max: 0, super: 0, gut: 0, streich: null, sr: 0, sperr: 0, fuer: -1 })) }; }
export function step(s, inp, dt) {
  s.ev.length = 0; s.t += dt; const { S, K, D } = s.C; while (s.k < K.length && K[s.k].t <= s.t) s.ev.push({ k: 'ton', m: K[s.k].m, d: K[s.k++].d });
  for (const e of s.ents) { e.sperr = Math.max(0, e.sperr - dt); if (e.sr > 0 && (e.sr -= dt) <= 0) e.streich = null; const i = e.bot || !inp[e.id] ? bot(s, e) : inp[e.id];
    while (e.i < S.length && S[e.i].t < s.t - GUT) { if (!e.da[S[e.i].n]) { e.da[S[e.i].n] = 'x'; e.serie = 0; s.ev.push({ k: 'fehl', id: e.id, d: S[e.i].d }); } e.i++; }
    if (i.press) { let d = -1, m = .5; DIR.forEach(([x, y], n) => { const q = x * (i.x || 0) + y * (i.y || 0); if (q > m) { m = q; d = n; } }); if (d < 0) continue; if (e.streich === 'spiegel') d = [3, 2, 1, 0][d]; let b = null; for (let j = e.i; j < S.length && S[j].t < s.t + GUT; j++) if (!e.da[S[j].n] && S[j].d === d && (!b || Math.abs(S[j].t - s.t) < Math.abs(b.t - s.t))) b = S[j]; if (b) { const q = Math.abs(b.t - s.t) < SUPER; e.da[b.n] = 1; e.serie++; e.max = Math.max(e.max, e.serie); e[q ? 'super' : 'gut']++; e.score += (q ? 3 : 2) + Math.min(3, Math.floor(e.serie / 10)); s.ev.push({ k: 'treffer', id: e.id, d, q, serie: e.serie }); if (e.serie % 12 === 0) { const o = s.ents.filter(o => o !== e && !o.streich).sort((a, b2) => b2.score - a.score)[0]; if (o) { const L = Object.keys(STREICHE); o.streich = L[s.rnd() * L.length | 0]; o.sr = 5; s.ev.push({ k: 'streich', id: e.id, opfer: o.id, art: o.streich }); } } } else if (!e.sperr) { e.sperr = .15; e.serie = 0; e.score = Math.max(0, e.score - 1); s.ev.push({ k: 'patzer', id: e.id, d }); } }
  } return s.t > D + .8;
}
export function bot(s, e) { const b = s.C.S.slice(e.i, e.i + 3).find(q => !e.da[q.n]); if (!b) return {}; if (e.fuer !== b.n) { e.fuer = b.n; e.irr = (s.rnd() + s.rnd() - 1) * .17; e.pennt = s.rnd() < .1 + (e.streich ? .3 : 0); } if (e.pennt || s.t < b.t + e.irr) return {}; let d = b.d; if (e.streich === 'spiegel') d = [3, 2, 1, 0][d]; return { x: DIR[d][0], y: DIR[d][1], press: true }; }
