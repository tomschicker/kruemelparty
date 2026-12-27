export const SPEISEN = [['keks', 'Keks'], ['kaese', 'Käse'], ['torte', 'Torte'], ['kirschen', 'Kirschen'], ['moehre', 'Möhre'], ['ei', 'Spiegelei'], ['apfel', 'Apfel'], ['eis', 'Eis'], ['donut', 'Donut']];
export const RUNDEN = 6, laenge = r => r + 3, zeit = n => 5 + n * 2.2, tempo = r => Math.max(.62, .95 - r * .06), karte = r => r < 2 ? 6 : 9;
export function bestellung(r, rnd) { const L = [], k = karte(r); while (L.length < laenge(r)) { const n = rnd() * k | 0; if (n !== L.at(-1)) L.push(n); } return L; }
export const werte = (soll, ist) => { const ok = soll.map((v, i) => ist?.[i] === v), n = ok.filter(Boolean).length; return { ok, n, pkt: n + (n === soll.length ? 2 : 0) }; };
