// Tortenreise: Regeln des Brettspiels, ganz ohne Anzeige. Die Ansicht liefert nur Entscheidungen (wahl, duell) und zeigt Meldungen (melde)
import { shuffle } from './util.js'; import { LAGE, NACH, RUND, BURG_AN, HAFEN_AN, HAFEN_AB, stelleKarte } from './welt.js';
export { LAGE, NACH, RUND, BURG_AN, HAFEN_AN, HAFEN_AB };
const K = { s: 'start', l: 'laden', b: 'bahnhof', p: 'plus', e: 'ereignis', x: 'kanone', m: 'minus', r: 'rutsche', d: 'duell', v: 'vulkan', g: 'rad', k: 'katze', o: 'schatz', h: 'geist', i: 'spiegel' };
export const INSELN = {
  suess: { name: 'Süßland', text: 'Keksdorf, Eisberg, Schokovulkan und Katzenburg', felder: 'slbpepxmpbrmdp' + 'pepvbmvplgpdebgmepmdpmpep' + 'pkmoke', gebiete: { dorf: 'Keksdorf', wald: 'Zuckerwald', eis: 'Eisberg', vulkan: 'Schokovulkan', markt: 'Jahrmarkt', hafen: 'Hafen', burg: 'Katzenburg' }, info: {} },
  geister: { name: 'Geisterschloss', text: 'Nacht, Geisterbahn, Spiegelkabinett und ein freches Gespenst', felder: 'slhpbpedpbrmip' + 'pepvbmvphgpxbilphpmdpepmp' + 'pkhoke', gebiete: { dorf: 'Geistertor', wald: 'Fledermauswald', eis: 'Rabenfels', vulkan: 'Hexenküche', markt: 'Spukjahrmarkt', hafen: 'Nebelmoor', burg: 'Geisterschloss' }, info: { plus: ['Kürbisbeet', 'Drei Kekse unter dem Kürbis'], minus: ['Spinnennetz', 'Drei Kekse bleiben kleben, ab in den Schlossschatz'], ereignis: ['Geisterkiste', 'Eine Überraschung, passend zum Gebiet'], katze: ['Vampirkatze', 'Sie schnappt fünf Kekse für ihren Schatz'], schatz: ['Schlossschatz', 'Alles, was die anderen verloren haben, gehört dir'], bahnhof: ['Geisterbahnhof', 'Der Geisterzug bringt dich zum nächsten Bahnhof'], rutsche: ['Drachenrutsche', 'Den Rabenfels hinunter, drei Felder weiter'], vulkan: ['Hexenkessel', 'Kocht über: Alle in der Hexenküche verlieren drei Kekse'], kanone: ['Hexenbesen', 'Fliegt dich kurz vor die goldene Torte'] } },
};
// Werte der gerade gewählten Insel
export let INSEL, FELDER, GEBIETE, FELDINFO, BAHN;
export function stelleInsel(id) { if (!INSELN[id]) id = 'suess'; stelleKarte(id); if (id === INSEL) return; const n = INSELN[id]; INSEL = id; FELDER = [...n.felder].map(c => K[c]); GEBIETE = n.gebiete; const da = new Set(FELDER); FELDINFO = Object.fromEntries(Object.entries({ ...INFO, ...n.info }).filter(([k]) => da.has(k))); BAHN = FELDER.map((f, i) => f === 'bahnhof' ? i : -1).filter(i => i >= 0); }
// Sechs Gebiete, jedes mit eigener Landschaft und eigenen Ereignissen
export const gebiet = i => i >= RUND ? 'burg' : i < 3 || i > 35 ? 'dorf' : i < 8 ? 'wald' : i < 14 ? 'eis' : i < 22 ? 'vulkan' : i < 30 ? 'markt' : 'hafen';
const INFO = { start: ['Start', 'Fünf Kekse jedes Mal, wenn du vorbeikommst'], plus: ['Keksbaum', 'Drei Kekse pflücken'], minus: ['Krümelloch', 'Drei Kekse fallen in den Katzenschatz'], ereignis: ['Geschenk', 'Eine Überraschung, passend zum Gebiet'], duell: ['Arena', 'Wer reagiert schneller? Es geht um fünf Kekse'], katze: ['Katze', 'Sie schnappt fünf Kekse für ihren Schatz'], schatz: ['Katzenschatz', 'Alles, was die anderen verloren haben, gehört dir'], bahnhof: ['Bahnhof', 'Der Krümelexpress bringt dich zum nächsten Bahnhof'], laden: ['Laden', 'Würfel und Glöckchen kaufen'], rad: ['Glücksrad', 'Einmal drehen, sechs Möglichkeiten'], rutsche: ['Rutschbahn', 'Den Eisberg hinunter, drei Felder weiter'], vulkan: ['Vulkan', 'Bricht aus: Alle im Vulkangebiet verlieren drei Kekse'], kanone: ['Zuckerkanone', 'Schießt dich kurz vor die goldene Torte'], geist: ['Friedhof', 'Schick das Gespenst zu jemand anderem'], spiegel: ['Spiegelkabinett', 'Wähle einen von drei Spiegeln'] };
stelleInsel('suess');
export const DINGE = { doppel: { name: 'Doppelwürfel', preis: 4, text: 'Zwei Würfel auf einmal' }, wunsch: { name: 'Wunschwürfel', preis: 6, text: 'Du bestimmst die Zahl' }, glocke: { name: 'Katzenglöckchen', preis: 3, text: 'Schützt einmal vor Verlust' } };
export const RAD = [{ t: '+8', n: 8 }, { t: '−3', n: -3 }, { t: 'Alle +2', alle: 2 }, { t: 'Glöckchen', ding: 'glocke' }, { t: '+4', n: 4 }, { t: 'Torte für 5', gut: true }];
export const STAENDE = [3, 5, 8, 14, 16, 21, 24, 31, 34, 36];
export const PREIS = 10, FAEHRE = 3, RUNDEN = { kurz: 5, mittel: 8, lang: 12 }, preis = s => s.gut ? 5 : PREIS;
// Wie viele Schritte bis zu einem Feld (für Computer und Anzeige)
export function weit(von, ziel) { let F = [von], n = 0; const da = new Set(F); while (F.length) { if (n && F.includes(ziel)) return n; n++; const G = []; for (const f of F) for (const x of NACH[f]) if (x === ziel || !da.has(x)) { da.add(x); G.push(x); } F = G; } return 99; }
export const wer = (b, id) => b.sp.find(s => s.id === id), endspurt = b => b.runde > b.runden - 2;
// Die Torte steht immer so, dass mehrere sie bald erreichen können
function platzieren(b, rnd) { const L = STAENDE.filter(f => f !== b.stand && b.sp.every(s => s.pos !== f)).map(f => { const W = b.sp.map(s => weit(s.pos, f)); return [f, Math.abs(W.reduce((a, w) => a + w, 0) / W.length - 10) + (Math.min(...W) < 3 ? 5 : 0)]; }).sort((p, q) => p[1] - q[1]); b.stand = shuffle(L.slice(0, 3), rnd)[0][0]; }
export const spieler = id => ({ id, pos: 0, kekse: 10, torten: 0, siege: 0, pech: 0, ereignisse: 0, weite: 0, solo: 0, ding: null, gut: false });
export function neu(ids, runden, rnd, insel = 'suess') { stelleInsel(insel); const b = { v: 2, insel: INSEL, runde: 1, runden, phase: 'spiel', i: 0, reihe: [], schritte: {}, stand: -1, topf: 5, tuete: [], war: [], sp: ids.map(spieler) }; if (INSEL === 'geister') b.geist = ids[rnd() * ids.length | 0]; platzieren(b, rnd); return b; }
export const tabelle = b => { const L = [...b.sp].sort((p, q) => q.torten - p.torten || q.kekse - p.kekse); return L.map(s => ({ id: s.id, place: L.findIndex(o => o.torten === s.torten && o.kekse === s.kekse), torten: s.torten, kekse: s.kekse })); };
const nimm = (s, n) => { const w = Math.min(s.kekse, n); s.kekse -= w; return w; };
function wandern(b, rnd) { const alt = b.stand; platzieren(b, rnd); return alt; }
// Verlorenes landet im Katzenschatz; ein Glöckchen schützt einmal
function verlust(b, s, n) { if (s.ding === 'glocke') { s.ding = null; return { n: 0, glocke: true }; } const w = nimm(s, n); b.topf += w; return { n: w }; }

// Vor dem Wurf: Darf ein Ding eingesetzt werden? Liefert {art} oder {art:'wunsch', n}
export async function vorher(b, id, { wahl }) { const s = wer(b, id), d = s.ding; if (d !== 'doppel' && d !== 'wunsch') return { art: 'normal' }; if (!await wahl('ding', { ding: d })) return { art: 'normal' }; s.ding = null; if (d === 'doppel') return { art: 'doppel' }; return { art: 'wunsch', n: 1 + await wahl('zahl', {}) }; }
// Ein ganzer Zug: Schritt für Schritt ziehen, unterwegs Start und Tortenstand, am Ende das Feld auslösen
export async function zug(b, id, n, { wahl, melde, duell }, rnd) {
  const s = wer(b, id); stelleInsel(b.insel); if (b.geist === id) await melde({ k: 'spuk', id, ...verlust(b, s, SPUK) });
  for (let rest = n; rest > 0; rest--) {
    const W = NACH[s.pos], von = s.pos; let z = W[0]; if (von === BURG_AN || (von === HAFEN_AN && s.kekse >= FAEHRE)) { if (await wahl(von === BURG_AN ? 'burg' : 'faehre', { aussen: weit(W[0], b.stand) + 1, innen: weit(W[1], b.stand) + (W[1] === b.stand ? 0 : 1), topf: b.topf })) { z = W[1]; if (von === HAFEN_AN) { s.kekse -= FAEHRE; b.topf += FAEHRE; } } }
    s.pos = z; s.weite++; await melde({ k: 'schritt', id, von, rest: rest - 1 });
    if (b.geist === id) { const o = b.sp.find(q => q !== s && q.pos === z); if (o) { b.geist = o.id; await melde({ k: 'sprung', id, zu: o.id }); } } // beim Überholen springt das Gespenst über
    if (z === 0) { s.kekse += 5; await melde({ k: 'start', id, n: 5 }); }
    if (z === b.stand) { const p = preis(s); if (s.kekse < p) await melde({ k: 'arm', id, fehlt: p - s.kekse }); else if (await wahl('torte', { preis: p })) { s.kekse -= p; s.gut = false; s.torten++; await melde({ k: 'torte', id }); const alt = wandern(b, rnd); await melde({ k: 'stand', id, alt }); } }
  }
  await feld(b, id, { wahl, melde, duell }, rnd);
}
// Ereignisse je Gebiet
export const EREIGNISSE = { dorf: ['runde', 'regen'], wald: ['fund', 'wind'], eis: ['fund', 'wind'], vulkan: ['krise', 'umzug'], markt: ['tausch', 'regen'], hafen: ['schwung', 'marmelade', 'umzug'], burg: ['fund', 'tausch'] };
async function feld(b, id, { wahl, melde, duell }, rnd) {
  const s = wer(b, id), k = FELDER[s.pos], x2 = endspurt(b) ? 2 : 1, andere = b.sp.filter(o => o.id !== id);
  if (k === 'plus') { s.kekse += 3 * x2; await melde({ k, id, n: 3 * x2 }); }
  else if (k === 'minus') { s.pech++; await melde({ k, id, ...verlust(b, s, 3 * x2) }); }
  else if (k === 'katze') { s.pech++; await melde({ k, id, ...verlust(b, s, 5) }); }
  else if (k === 'schatz') { const n = b.topf + 3; b.topf = 0; s.kekse += n; await melde({ k, id, n }); }
  else if (k === 'vulkan') { const L = b.sp.filter(o => gebiet(o.pos) === 'vulkan').map(o => { o.pech++; return { id: o.id, ...verlust(b, o, 3 * x2) }; }); await melde({ k, id, L }); }
  else if (k === 'bahnhof') { const von = s.pos, i = BAHN.indexOf(von), z = BAHN[(i + 1) % BAHN.length], rund = z < von; s.pos = z; if (rund) s.kekse += 5; await melde({ k, id, von, rund }); }
  else if (k === 'rutsche') { const von = s.pos; for (let i = 0; i < 3; i++) s.pos = NACH[s.pos][0]; s.kekse += 2; await melde({ k, id, von, n: 2 }); }
  else if (k === 'kanone') { const von = s.pos; s.pos = zurueck(zurueck(b.stand)); await melde({ k, id, von }); }
  else if (k === 'geist' && andere.length) { const L = andere.map(o => o.id), w = await wahl('geist', { L }), zu = L.includes(w) ? w : L[0]; b.geist = zu; s.kekse += 2; await melde({ k, id, zu, n: 2 }); }
  else if (k === 'spiegel') { const w = await wahl('spiegel', {}), was = shuffle(['gold', 'weg', 'zerr'], rnd)[w === 1 || w === 2 ? w : 0], o = { k, id, was, spiegel: w, von: s.pos }; if (was === 'gold') s.kekse += 7; else if (was === 'weg') for (let i = 0; i < 4; i++) s.pos = NACH[s.pos][0]; else Object.assign(o, verlust(b, s, 3)); await melde(o); }
  else if (k === 'laden') { if (s.ding || s.kekse < 3) await melde({ k: 'ladenzu', id, voll: !!s.ding }); else { const w = await wahl('laden', { kekse: s.kekse }); if (w && DINGE[w] && s.kekse >= DINGE[w].preis) { s.kekse -= DINGE[w].preis; s.ding = w; await melde({ k: 'gekauft', id, ding: w }); } } }
  else if (k === 'rad') { const i = rnd() * RAD.length | 0, r = RAD[i], o = { k, id, i }; if (r.alle) for (const q of b.sp) q.kekse += r.alle; else if (r.ding) { if (s.ding) { s.kekse += 3; o.statt = 3; } else s.ding = r.ding; } else if (r.gut) s.gut = true; else if (r.n > 0) s.kekse += r.n; else Object.assign(o, verlust(b, s, -r.n)); await melde(o); }
  else if (k === 'duell' && andere.length) { const g = shuffle(andere, rnd).sort((p, q) => q.kekse - p.kekse)[rnd() < .5 ? 0 : rnd() * andere.length | 0]; await melde({ k, id, gegen: g.id }); const w = await duell(id, g.id), v = w === id ? g.id : id, n = nimm(wer(b, v), 5); wer(b, w).kekse += n; await melde({ k: 'duellende', id: w, von: v, n }); }
  else if (k === 'ereignis') {
    s.ereignisse++; const E = EREIGNISSE[gebiet(s.pos)], e = E[rnd() * E.length | 0], o = { k, id, e, von: s.pos };
    if (e === 'regen') for (const q of b.sp) q.kekse += 3; else if (e === 'fund') s.kekse += 8;
    else if (e === 'krise') { const r = [...andere].sort((p, q) => q.kekse - p.kekse)[0]; if (r) { o.geber = r.id; o.n = nimm(r, 5); s.kekse += o.n; } } else if (e === 'runde') { o.n = 0; for (const q of andere) { const w = nimm(q, 2); o.n += w; s.kekse += w; } }
    else if (e === 'tausch') { const q = andere[rnd() * andere.length | 0]; if (q) { [s.pos, q.pos] = [q.pos, s.pos]; o.mit = q.id; } } else if (e === 'umzug') o.alt = wandern(b, rnd);
    else if (e === 'schwung') for (let i = 0; i < 3; i++) s.pos = NACH[s.pos][0]; else if (e === 'marmelade') for (let i = 0; i < 3; i++) s.pos = zurueck(s.pos); else if (e === 'wind') for (const q of andere) for (let i = 0; i < 2; i++) q.pos = zurueck(q.pos);
    await melde(o);
  }
}
export const SPUK = 2; // so viele Kekse klaut das Gespenst vor jedem Zug
// Trostpflaster vor jeder Runde: Wer ganz hinten liegt, bekommt Kekse, im Endspurt dazu einen Doppelwürfel
export function trost(b) { if (b.runde < 2 || b.sp.length < 2) return null; const T = tabelle(b), l = T[T.length - 1]; if (T[0].torten === l.torten && T[0].kekse - l.kekse < 6) return null; const s = wer(b, l.id); s.kekse += 4; const ding = endspurt(b) && !s.ding ? 'doppel' : null; if (ding) s.ding = ding; return { id: l.id, n: 4, ding }; }
export const zurueck = p => p === RUND ? BURG_AN : p > RUND ? p - 1 : (p + RUND - 1) % RUND;
// Computer: Torte immer kaufen, Schatz und Fähre nur, wenn es sich lohnt
export function denkt(b, id, was, o) {
  const s = wer(b, id), d = weit(s.pos, b.stand), reich = s.kekse >= preis(s) - 3; if (was === 'torte') return 1; if (was === 'geist') return [...b.sp].filter(o => o.id !== id).sort((p, q) => q.torten - p.torten || q.kekse - p.kekse)[0].id; if (was === 'spiegel') return (b.runde + id) % 3; if (was === 'burg') return b.topf >= 12 || (reich && o.innen < o.aussen) ? 1 : 0; if (was === 'faehre') return reich && s.kekse >= preis(s) + FAEHRE && o.innen < o.aussen ? 1 : 0;
  if (was === 'laden') return s.kekse >= PREIS + 6 ? 'wunsch' : s.kekse >= PREIS + 3 ? 'glocke' : null; const w = d - (b.schritte[id] || 0); if (was === 'ding') return o.ding === 'doppel' ? (d > 5 ? 1 : 0) : reich && w >= 1 && w <= 6 ? 1 : 0; if (was === 'zahl') return Math.max(1, Math.min(6, w)) - 1; return 0;
}

// ---------- Minispiele ----------
// Vier Aufstellungen; "still" spielen nur Menschen
export const ART = { wild: ['kegel', 'korb', 'ski', 'eis', 'surf', 'tanz', 'stuhl', 'angel', 'matte', 'schlacht', 'kartoffel', 'kissen', 'dunkel', 'kante', 'klecks', 'hockey', 'lauf', 'kiste', 'golf'], still: ['finger', 'menue', 'schaetz', 'gedanke', 'auktion', 'wer', 'flunker', 'maeuse', 'musik', 'quatsch', 'panto'], team: ['fuss', 'voelker', 'fahne', 'kostuem', 'tennis', 'tau'], einer: ['katz', 'riese', 'orangen', 'bank'], zusammen: ['torte', 'kueche', 'bombe'] };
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
