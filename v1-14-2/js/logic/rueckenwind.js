// Rückenwind: Wer seltener gewinnt, bekommt etwas Tempo und Bonuspunkte. Passt sich nach jedem Spiel an, damit jeder gewinnen kann
import { clamp } from './util.js';
export const frisch = () => ({ m: .5, ohne: 0, n: 0 }); // m: mittlerer Platz (0 = immer vorn, 1 = immer hinten), ohne: Spiele seit dem letzten Sieg
export const staerke = (k, extra) => extra ? 1 : k && k.n > 1 ? clamp((k.m - .45) / .4, 0, 1) : 0;
// Faktor auf die eigenen Punkte: bis 1,3, nach drei Spielen ohne Sieg wächst er weiter. "extra" ist die von Hand eingeschaltete Hilfe
export const faktor = (k, extra) => 1 + .3 * staerke(k, extra) + Math.min(.75, .14 * Math.max(0, (k?.ohne || 0) - 2)) + (extra ? .15 : 0);
// Bonuspunkte aus dem Ergebnis berechnen, liefert {id: Bonus}; nur ganze Punkte und nie für den, der ohnehin klar vorn liegt
export function bonus(scores, K, extra = {}) { const V = Object.values(scores), top = Math.max(0, ...V), out = {}; for (const id in scores) { const s = scores[id], f = faktor(K[id], extra[id]) - 1; if (f <= 0 || top <= 0) continue; const b = Math.round(Math.max(0, s) * f + top * .1 * staerke(K[id], extra[id])), v = V.filter(x => x > s).length ? b : 0; if (v > 0) out[id] = v; } return out; }
// Nach dem Spiel dazulernen: ergebnis = {id: Punkte} oder Siegerliste
export function lerne(K, ids, werte, sieger) { const n = ids.length; if (n < 2) return K; for (const id of ids) { const k = K[id] ||= frisch(), p = sieger ? (sieger.includes(id) ? 0 : 1) : ids.filter(o => werte[o] > werte[id]).length / (n - 1), sieg = sieger ? sieger.includes(id) : p === 0; k.m += ((sieger ? .25 + p * .5 : p) - k.m) * .3; k.ohne = sieg ? 0 : k.ohne + 1; k.n++; } return K; }
