// Kekspoker um Krümel: ein verdeckter Keks (1 bis 10) je Person, eine Setzrunde
import { shuffle } from './util.js';
export const START = 20, PLUS = 2, MAXPLUS = 3, HAENDE = 6;
export function create(ids, rnd, V = {}) { return { V, ids, rnd, nr: 0, krumen: Object.fromEntries(ids.map(i => [i, START])), siege: Object.fromEntries(ids.map(i => [i, 0])), bluffs: Object.fromEntries(ids.map(i => [i, 0])) }; }
const zahl = (s, id, n) => { const z = Math.min(n, s.krumen[id]); s.krumen[id] -= z; s.satz[id] += z; s.topf += z; };
export function geben(s) {
  const deck = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], s.rnd), n = s.ids.length, a = s.nr++ % n; s.dran = [...s.ids.slice(a), ...s.ids.slice(0, a)]; s.satz = {}; s.keks = {}; s.raus = []; s.topf = 0; s.hoch = s.V.ein || 1; s.plus = 0; s.spende = [];
  s.ids.forEach((id, i) => { if (!s.krumen[id]) { s.krumen[id] = 3; s.spende.push(id); } s.satz[id] = 0; s.keks[id] = deck[i]; zahl(s, id, s.hoch); }); s.reihe = s.dran.filter(id => s.krumen[id] > 0); return s;
}
export const drin = s => s.ids.filter(i => !s.raus.includes(i));
export function optionen(s) { const id = s.reihe[0]; if (id === undefined) return []; const f = Math.min(s.hoch - s.satz[id], s.krumen[id]), r = s.plus < MAXPLUS && s.krumen[id] > f ? [{ a: 'plus', t: `Erhöhen (${Math.min(f + (s.V.plus || PLUS), s.krumen[id])})` }] : []; return f > 0 ? [{ a: 'mit', t: `Mitgehen (${f})` }, ...r, { a: 'aus', t: 'Aussteigen' }] : [{ a: 'mit', t: 'Schieben' }, ...r]; }
// true, sobald die Setzrunde vorbei ist
export function setze(s, a) {
  const id = s.reihe[0], o = optionen(s).find(x => x.a === a); if (!o) return false; s.reihe.shift(); const f = s.hoch - s.satz[id];
  if (a === 'aus') s.raus.push(id); else if (a === 'mit') zahl(s, id, Math.max(0, f)); else { zahl(s, id, f + (s.V.plus || PLUS)); s.hoch = Math.max(s.hoch, s.satz[id]); s.plus++; const i = s.dran.indexOf(id); s.reihe = [...s.dran.slice(i + 1), ...s.dran.slice(0, i)].filter(q => !s.raus.includes(q) && s.krumen[q] > 0 && s.satz[q] < s.hoch); }
  return s.reihe.length === 0 || drin(s).length === 1;
}
export function auszahlen(s) { const L = drin(s), klein = s.V.id === 'klein', m = Math[klein ? 'min' : 'max'](...L.map(i => s.keks[i])), w = L.filter(i => s.keks[i] === m)[0], allein = L.length === 1, bluff = allein && s.V.id !== 'blind' && (klein ? s.keks[w] >= 7 : s.keks[w] <= 4), topf = s.topf; s.krumen[w] += topf; s.topf = 0; s.siege[w]++; if (bluff) s.bluffs[w]++; return { w, allein, bluff, topf }; }
