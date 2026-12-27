// Tortenreise: Regeln des Brettspiels, ganz ohne Anzeige. Die Ansicht liefert nur Entscheidungen (wahl, duell) und zeigt Meldungen (melde)
import { shuffle } from './util.js';
const K = { s: 'start', p: 'plus', m: 'minus', e: 'ereignis', d: 'duell', k: 'katze', t: 'tunnel', o: 'schatz' };
export const FELDER = [...'sppepmpdpekptpmepdpepmpetpdm' + 'keome'].map(c => K[c]), RUND = 28, ABZWEIG = 6, EIN = 20;
export const NACH = FELDER.map((_, i) => i === ABZWEIG ? [7, 28] : i === FELDER.length - 1 ? [EIN] : i < RUND ? [(i + 1) % RUND] : [i + 1]);
const TUNNEL = [12, 24], STAENDE = [4, 8, 11, 13, 16, 18, 22, 25, 30];
export const PREIS = 10, RUNDEN = { kurz: 5, mittel: 8, lang: 12 };
// Lage der Felder auf dem Tisch: außen ein abgerundetes Rechteck, innen die Abkürzung
export const LAGE = (() => {
  const a = 9.9, b = 5.6, q = 2.7, P = []; for (let i = 0; i < 720; i++) { const t = i / 720 * Math.PI * 2 + Math.PI * .75, c = Math.cos(t), s = Math.sin(t); P.push([a * Math.sign(c) * Math.abs(c) ** (2 / q), b * Math.sign(s) * Math.abs(s) ** (2 / q)]); }
  const L = [0]; for (let i = 1; i <= 720; i++) { const [x, z] = P[i % 720], [u, v] = P[i - 1]; L.push(L[i - 1] + Math.hypot(x - u, z - v)); } const out = []; for (let k = 0, i = 0; k < RUND; k++) { while (L[i] < k / RUND * L[720]) i++; out.push(P[i % 720]); }
  const [x0, z0] = out[ABZWEIG], [x1, z1] = out[EIN], n = FELDER.length - RUND; for (let k = 1; k <= n; k++) { const t = k / (n + 1); out.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t + Math.sin(t * Math.PI) * 1.2]); } return out;
})();
// Wie viele Schritte bis zu einem Feld (für Computer und Anzeige)
export function weit(von, ziel) { let F = [von], n = 0; const da = new Set(F); while (F.length) { if (n && F.includes(ziel)) return n; n++; const G = []; for (const f of F) for (const x of NACH[f]) if (x === ziel || !da.has(x)) { da.add(x); G.push(x); } F = G; } return 99; }
export function neu(ids, runden, rnd) { const b = { runde: 1, runden, phase: 'spiel', i: 0, reihe: [], schritte: {}, stand: 8, tuete: [], war: [], sp: ids.map(id => ({ id, pos: 0, kekse: 10, torten: 0, siege: 0, pech: 0, ereignisse: 0, weite: 0, solo: 0 })) }; b.stand = shuffle([11, 13, 16, 18], rnd)[0]; return b; }
export const wer = (b, id) => b.sp.find(s => s.id === id), endspurt = b => b.runde > b.runden - 2;
export const tabelle = b => { const L = [...b.sp].sort((p, q) => q.torten - p.torten || q.kekse - p.kekse); return L.map(s => ({ id: s.id, place: L.findIndex(o => o.torten === s.torten && o.kekse === s.kekse), torten: s.torten, kekse: s.kekse })); };
const nimm = (s, n) => { const w = Math.min(s.kekse, n); s.kekse -= w; return w; };
function wandern(b, rnd) { const alt = b.stand, L = STAENDE.filter(f => f !== alt && b.sp.every(s => s.pos !== f)); b.stand = shuffle(L.length ? L : STAENDE.filter(f => f !== alt), rnd)[0]; return alt; }

// Ein ganzer Zug: Schritt für Schritt ziehen, unterwegs Start und Tortenstand, am Ende das Feld auslösen
export async function zug(b, id, n, { wahl, melde, duell }, rnd) {
  const s = wer(b, id);
  for (let rest = n; rest > 0; rest--) {
    const W = NACH[s.pos]; let z = W[0]; if (W.length > 1) z = W[await wahl('weg', { aussen: weit(W[0], b.stand), innen: weit(W[1], b.stand) }) ? 1 : 0]; s.pos = z; s.weite++; await melde({ k: 'schritt', id, rest: rest - 1 });
    if (z === 0) { s.kekse += 5; await melde({ k: 'start', id, n: 5 }); }
    if (z === b.stand) { if (s.kekse < PREIS) await melde({ k: 'arm', id, fehlt: PREIS - s.kekse }); else if (await wahl('torte', {})) { s.kekse -= PREIS; s.torten++; await melde({ k: 'torte', id }); const alt = wandern(b, rnd); await melde({ k: 'stand', id, alt }); } }
  }
  await feld(b, id, { melde, duell }, rnd);
}
export const EREIGNISSE = ['wind', 'tausch', 'regen', 'krise', 'schwung', 'umzug', 'marmelade', 'runde', 'fund'];
async function feld(b, id, { melde, duell }, rnd) {
  const s = wer(b, id), k = FELDER[s.pos], x2 = endspurt(b) ? 2 : 1, andere = b.sp.filter(o => o.id !== id);
  if (k === 'plus') { s.kekse += 3 * x2; await melde({ k, id, n: 3 * x2 }); } else if (k === 'schatz') { s.kekse += 6 * x2; await melde({ k, id, n: 6 * x2 }); }
  else if (k === 'minus') { s.pech++; await melde({ k, id, n: nimm(s, 3 * x2) }); }
  else if (k === 'katze') { s.pech++; const w = nimm(s, 5); await melde({ k, id, n: w }); }
  else if (k === 'tunnel') { s.pos = TUNNEL[s.pos === TUNNEL[0] ? 1 : 0]; await melde({ k, id }); }
  else if (k === 'duell' && andere.length) { const g = shuffle(andere, rnd).sort((p, q) => q.kekse - p.kekse)[rnd() < .5 ? 0 : rnd() * andere.length | 0]; await melde({ k, id, gegen: g.id }); const w = await duell(id, g.id), v = w === id ? g.id : id, n = nimm(wer(b, v), 5); wer(b, w).kekse += n; await melde({ k: 'duellende', id: w, von: v, n }); }
  else if (k === 'ereignis') {
    s.ereignisse++; const e = EREIGNISSE[rnd() * EREIGNISSE.length | 0], o = { k, id, e };
    if (e === 'regen') for (const q of b.sp) q.kekse += 3; else if (e === 'fund') s.kekse += 8;
    else if (e === 'krise') { const r = [...andere].sort((p, q) => q.kekse - p.kekse)[0]; if (r) { o.von = r.id; o.n = nimm(r, 5); s.kekse += o.n; } } else if (e === 'runde') { o.n = 0; for (const q of andere) { const w = nimm(q, 1); o.n += w; s.kekse += w; } }
    else if (e === 'tausch') { const q = andere[rnd() * andere.length | 0]; if (q) { [s.pos, q.pos] = [q.pos, s.pos]; o.mit = q.id; } } else if (e === 'umzug') o.alt = wandern(b, rnd);
    else if (e === 'schwung') for (let i = 0; i < 3; i++) s.pos = NACH[s.pos][0]; else if (e === 'marmelade') for (let i = 0; i < 3; i++) s.pos = zurueck(s.pos); else if (e === 'wind') for (const q of andere) for (let i = 0; i < 2; i++) q.pos = zurueck(q.pos);
    await melde(o);
  }
}
const zurueck = p => p === 28 ? ABZWEIG : p > 28 ? p - 1 : (p + RUND - 1) % RUND;
// Computer: Torte immer kaufen, sonst den kürzeren Weg zum Stand
export const denkt = (b, id, was, o) => was === 'torte' ? 1 : o.innen < o.aussen && wer(b, id).kekse >= PREIS - 3 ? 1 : 0;

// ---------- Minispiele ----------
// Vier Aufstellungen; "still" spielen nur Menschen
export const ART = { wild: ['kante', 'klecks', 'hockey', 'lauf', 'kiste', 'golf'], still: ['finger', 'menue', 'schaetz', 'gedanke', 'auktion', 'wer', 'flunker', 'maeuse'], team: ['fuss', 'voelker', 'fahne'], einer: ['katz', 'riese', 'orangen'], zusammen: ['torte', 'kueche'] };
export const AUFSTELLUNG = { wild: 'Alle gegen alle', still: 'Alle gegen alle', team: 'Rot gegen Blau', einer: 'Einer gegen alle', zusammen: 'Alle zusammen' };
// Jede Runde eine andere Aufstellung; ein Spiel kommt erst wieder, wenn die anderen seiner Art dran waren
export function naechstes(b, menschen, min, rnd) {
  const geht = a => ART[a].filter(m => menschen >= min(m)); let art = null; for (let i = 0; i < 12 && !art; i++) { if (!b.tuete.length) b.tuete = shuffle(['wild', 'still', 'einer', 'team', rnd() < .5 ? 'zusammen' : 'wild', 'einer'], rnd); const a = b.tuete.pop(); if (geht(a).length && !((a === 'einer' || a === 'team') && b.sp.length < 3) && !(a === b.letzte && i < 6)) art = a; }
  art ??= 'wild'; let L = geht(art).filter(m => !b.war.includes(m)); if (!L.length) { b.war = b.war.filter(m => !ART[art].includes(m)); L = geht(art); } const id = L[rnd() * L.length | 0]; b.war.push(id); b.letzte = art; let solo = null;
  if (art === 'einer') { const m = Math.min(...b.sp.map(s => s.solo)), Q = b.sp.filter(s => s.solo === m); solo = Q[rnd() * Q.length | 0]; solo.solo++; solo = solo.id; } return { id, art, solo };
}
// Aus dem Ergebnis werden Zusatzschritte und Kekse. dabei: wer mitgespielt hat (Computer schauen bei stillen Spielen zu)
export function lohn(b, art, r, dabei, solo) {
  const out = {}, setze = (id, platz, schritte, kekse) => { out[id] = { platz, schritte, kekse }; }; for (const s of b.sp) setze(s.id, null, 1, 3);
  if (art === 'zusammen') for (const id of b.sp.map(s => s.id)) setze(id, r.stars ? 0 : 1, r.stars, 2 + r.stars * 2);
  else if (art === 'team' || art === 'einer') for (const id of dabei) { const w = r.sieger.includes(id); if (r.sieger.length === 0) setze(id, 1, 1, 4); else if (art === 'team') setze(id, w ? 0 : 1, w ? 3 : 0, w ? 6 : 2); else setze(id, w ? 0 : 1, w ? (id === solo ? 4 : 2) : 0, w ? (id === solo ? 9 : 5) : 2); }
  else { const V = dabei.map(id => r.scores[id] ?? 0); for (const id of dabei) { const p = V.filter(v => v > (r.scores[id] ?? 0)).length; setze(id, p, [4, 2, 1, 0, 0][p], [8, 5, 3, 2, 2][p]); } }
  for (const s of b.sp) { s.kekse += out[s.id].kekse; if (out[s.id].platz === 0) s.siege++; } b.reihe = [...b.sp].map((s, i) => [s.id, out[s.id].platz ?? 9, i]).sort((p, q) => p[1] - q[1] || p[2] - q[2]).map(e => e[0]); b.schritte = Object.fromEntries(b.sp.map(s => [s.id, out[s.id].schritte])); return out;
}
// Am Ende zwei Bonustorten; bei Gleichstand bekommen alle Besten eine
export const EHREN = { siege: 'Meiste Minispiele gewonnen', pech: 'Größter Pechvogel', weite: 'Am weitesten gelaufen', ereignisse: 'Magnet für Ereignisse' };
export function bonus(b, rnd) { return shuffle(Object.keys(EHREN), rnd).filter(k => b.sp.some(s => s[k] > 0)).slice(0, 2).map(k => { const m = Math.max(...b.sp.map(s => s[k])), L = b.sp.filter(s => s[k] === m); for (const s of L) s.torten++; return { k, ids: L.map(s => s.id), n: m }; }); }
