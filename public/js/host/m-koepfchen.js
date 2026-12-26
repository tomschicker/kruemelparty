// Ruhige Spiele: Finger weg, Krümeldieb, Flunkerrunde, Tortenauktion, Gleicher Gedanke
import * as L from '../logic/koepfchen.js'; import { PAARE, KURIOS, GEDANKEN } from '../logic/texte2.js'; import * as Q from '../logic/schaetzen.js'; import { check, norm } from '../logic/krakel.js'; import { shuffle } from '../logic/util.js'; import { speise } from '../look.js'; import { tisch } from './stage.js'; import { reihe } from './buehne.js';
const vorrat = {}, zieh = (k, A) => { if (!vorrat[k]?.length) vorrat[k] = shuffle(A); return vorrat[k].pop(); }, null_ = g => Object.fromEntries(g.players.map(p => [p.id, 0]));
const sauber = t => t.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 40), pkt = n => `${n} ${n === 1 || n === -1 ? 'Punkt' : 'Punkte'}`;
const buehne = (oben, hoch = 3.6) => g => { tisch(g.stage, 19, 6); g.wr = reihe(g, g.players.map(p => p.id)); g.stage.frame([-9.6, 9.6, -2.5, 3.2, hoch], { t: oben, b: .02 }, .48); g.idle = g.wr.draw; };
const karte = (g, klein, gross, ...mehr) => { const T = g.el('h2', { textContent: gross }), I = g.el('p'); g.ui(g.el('div', { className: 'frage' }, g.el('small', { textContent: klein }), T, I, ...mehr)); return { T, I }; };
const alle = (g, da) => { const a = g.humans.filter(g.live); return a.length > 0 && a.every(p => da(p.slot)); };
// Alle tippen gleichzeitig; pruef darf eine Antwort ablehnen
async function tippen(g, { titel, text, zeit, pruef, seite = 'tippen' }) { const X = {}; g.padAll({ s: seite, title: titel, text, time: zeit }); g.mark(() => false); await g.answers({ time: zeit + .6, on: (p, d) => { if (d.a !== 't' || typeof d.t !== 'string') return; const t = sauber(d.t); if (!t) { if (d.entwurf && !X[p.slot]?.fest) delete X[p.slot]; return; } if (!d.entwurf) { const nein = pruef?.(t, p.slot); if (nein) { g.upd(p.slot, { nein: [nein, Math.random()] }); return; } g.upd(p.slot, { ok: true }); g.ch[p.slot]?.e.classList.add('da'); g.sound.play('ready'); X[p.slot] = { t, fest: true }; } else if (!X[p.slot]?.fest) X[p.slot] = { t }; }, done: () => alle(g, i => X[i]?.fest), draw: (dt, t) => { g.time(Math.max(0, t - .6)); g.wr.draw(dt); } }); g.time(null); g.mark(() => false); const r = {}; for (const k in X) if (X[k].fest || !pruef?.(X[k].t, +k)) r[k] = X[k].t; return r; }

export const finger = {
  setup: buehne(.52),
  async play(g) {
    const R = g.wr, F = L.folge(Math.random), sum = null_(g); g.hud(true, sum, 'rechts'); g.sound.music('wild'); const bild = g.el('img', { alt: '' }), box = g.el('div', { className: 'gang' }, bild), k = karte(g, 'Finger weg!', 'Bereit?', box); bild.style.visibility = 'hidden'; g.padAll({ s: 'stick', nur: true, title: 'Nur Essbares!', note: 'Alles andere: Finger weg', btn: 'Schnapp!' }); await g.count(R.draw); const alt = Object.fromEntries(g.humans.map(p => [p.slot, p.in.c]));
    const taps = () => { const L2 = []; for (const p of g.humans) if (g.live(p) && p.in.c !== alt[p.slot]) { alt[p.slot] = p.in.c; L2.push(p.slot); } return L2; };
    for (const [i, e] of F.entries()) {
      k.T.textContent = '…'; bild.style.visibility = 'hidden'; await g.wait(e.pause, dt => { taps(); R.draw(dt); }); bild.src = speise(e.k); bild.style.visibility = ''; k.T.textContent = e.gut ? '' : ''; k.T.textContent = `${i + 1} von ${F.length}`; g.sound.play('nimm'); const da = []; let t = 0;
      await g.loop(dt => { t += dt; R.draw(dt); for (const id of taps()) if (!da.includes(id)) { const n = L.griff(e.gut, da.length); da.push(id); sum[id] += n; g.score(id, sum[id]); const f = R.o.find(o => o.id === id), p = g.p(id); g.stage.text(f.f.position.x, 3.1, .6, n > 0 ? `+${n}` : `${n} Igitt!`, n > 0 ? p.color : '#e5324b'); g.sound.play(n > 0 ? 'punkt' : 'schlecht'); g.buzz(id, n > 0 ? 25 : 200); if (n > 0) { g.stat(id, 'finger', 1); f.v = 7; f.jump = .01; } else f.f.userData.squash = 1.4; } return t >= e.zeig; });
    } bild.style.visibility = 'hidden'; k.T.textContent = 'Satt!'; g.sound.play('ende'); g.padAll(p => ({ s: 'wait', title: pkt(sum[p.slot]), text: 'Schau aufs iPad' })); await g.wait(1.4, R.draw); g.ui(); return { scores: sum };
  },
};
export const dieb = {
  setup: buehne(.4, 5.4),
  async play(g) {
    const R = g.wr, ids = g.players.map(p => p.id), sum = null_(g), N = 3; g.sound.music('denk'); let wer = shuffle(ids);
    for (let r = 0; r < N; r++) {
      const d = wer[r % wer.length], P = shuffle(zieh('paar', PAARE)), reih = shuffle(ids); g.hud(true, sum, 'rechts'); g.mark(() => false); const k = karte(g, `Runde ${r + 1} von ${N}`, 'Schaut heimlich auf euer Wort'); k.I.textContent = 'Einer hat ein anderes Wort als alle anderen. Vielleicht du?'; for (const p of g.humans) g.pad(p.slot, { s: 'poker', wort: P[p.slot === d ? 1 : 0] }); for (const id of ids) g.upd(id, { note: 'Merk dir dein Wort', opts: [{ a: 'ok', t: 'Gemerkt' }], zug: 1 }); const ok = new Set();
      await g.answers({ time: 25, on: (p, a) => { if (a.a === 'opt' && a.zug === 1) { ok.add(p.slot); g.ch[p.slot].e.classList.add('da'); g.sound.play('ready'); } }, done: () => alle(g, i => ok.has(i)), draw: (dt, t) => { g.time(t); R.draw(dt); } }); let zug = 1;
      for (let q = 0; q < (ids.length < 5 ? 2 : 1); q++) for (const id of reih) { const h = g.humans.find(x => x.slot === id); if (!g.live(h)) continue; zug++; let weiter = false, weg = 0; g.mark(i => i === id); k.T.textContent = `${g.p(id).name}, sag etwas zu deinem Wort`; k.I.textContent = 'Laut, ein Wort oder ein kurzer Satz. Aber verrate nicht zu viel!'; g.sound.play('gut'); for (const o of R.o) o.hop = o.id === id; for (const i of ids) g.upd(i, i === id ? { note: 'Du bist dran! Sag laut etwas dazu.', opts: [{ a: 'ok', t: 'Fertig' }], zug } : { note: `${g.p(id).name} beschreibt gerade …`, opts: [], zug }); g.buzz(id, 60);
        await g.answers({ time: 25, on: (p, a) => { if (p.slot === id && a.a === 'opt' && a.zug === zug) weiter = true; }, done: () => weiter || weg > 4, draw: (dt, t) => { weg = g.live(h) ? 0 : weg + dt; g.time(t); R.draw(dt); } }); }
      for (const o of R.o) o.hop = false; g.mark(() => false); k.T.textContent = 'Wer ist der Krümeldieb?'; k.I.textContent = 'Besprecht euch kurz und stimmt dann geheim ab.'; const V = {}; g.padAll(p => ({ s: 'opts', title: 'Wer hat ein anderes Wort?', time: 40, change: true, opts: g.players.filter(x => x.id !== p.slot).map(x => ({ t: x.name, slot: x.id, animal: x.animal })) })); let rest = 0;
      await g.answers({ time: 40, on: (p, a) => { const x = g.players.filter(y => y.id !== p.slot)[a.i]; if (a.a === 'opt' && x) { V[p.slot] = x.id; g.ch[p.slot].e.classList.add('da'); g.sound.play('ready'); } }, done: () => alle(g, i => i in V) && ++rest > 40, draw: (dt, t) => { g.time(t); R.draw(dt); } }); g.time(null); g.mark(() => false);
      const e = L.dieb(ids, d, V); k.T.textContent = 'Der Krümeldieb war …'; k.I.textContent = ''; g.padAll({ s: 'wait', title: 'Der Krümeldieb war …' }); g.sound.play('trommel'); for (const o of R.o) o.soll = e.n[o.id] * .7; await g.wait(2, R.draw); k.T.textContent = `${g.p(d).name}! ${e.gefasst ? 'Erwischt!' : 'Entkommen!'}`; k.I.textContent = `Das Wort war „${P[0]}“, der Dieb hatte „${P[1]}“.`; g.sound.play(e.gefasst ? 'tusch' : 'fang'); for (const o of R.o) o.hop = e.gefasst ? o.id !== d : o.id === d; for (const i of ids) { sum[i] += e.pkt[i]; g.score(i, sum[i]); if (i !== d && V[i] === d) g.stat(i, 'spuer', 1); if (e.pkt[i]) g.stage.text(R.o.find(o => o.id === i).f.position.x, 4.6, .6, `+${e.pkt[i]}`, g.p(i).color); }
      g.padAll(p => ({ s: 'wait', title: p.slot === d ? (e.gefasst ? 'Du warst es! Erwischt.' : 'Du warst es! Entkommen!') : V[p.slot] === d ? 'Richtig getippt!' : 'Knapp vorbei', text: `+${pkt(e.pkt[p.slot])}` })); await g.wait(5, R.draw); for (const o of R.o) { o.hop = false; o.soll = 0; }
    } g.ui(); return { scores: sum };
  },
};
export const flunker = {
  setup: buehne(.5, 3.4),
  async play(g) {
    const R = g.wr, ids = g.players.map(p => p.id), sum = null_(g), N = 5; g.sound.music('denk');
    for (let r = 0; r < N; r++) {
      const q = zieh('kurios', KURIOS), liste = g.el('div', { className: 'antworten' }); g.hud(true, sum, 'rechts'); const k = karte(g, `Frage ${r + 1} von ${N}`, q.f, liste); k.I.textContent = 'Denkt euch eine falsche Antwort aus, die echt klingt.'; g.sound.play('gut'); const X = await tippen(g, { titel: q.f, text: 'Erfinde eine glaubwürdige Flunkerei', zeit: 50, pruef: t => check(t, q.a) === 'ja' ? 'Das stimmt ja wirklich! Denk dir etwas Falsches aus.' : '' }), A = L.antworten(q.a, X, Math.random), W = {};
      k.I.textContent = 'Welche Antwort ist die echte?'; liste.replaceChildren(...A.map((a, i) => g.el('div', {}, g.el('b', { textContent: 'ABCDEF'[i] }), g.el('span', { textContent: a.t })))); g.padAll(p => ({ s: 'opts', title: 'Welche Antwort ist echt?', time: 30, change: true, opts: A.map((a, i) => ({ t: `${'ABCDEF'[i]}: ${a.t}`, nr: i, mein: a.von.includes(p.slot) })).filter(o => !o.mein).map(({ t, nr }) => ({ t, nr })) })); let rest = 0;
      await g.answers({ time: 30, on: (p, d) => { const a = A.map((x, i) => i).filter(i => !A[i].von.includes(p.slot))[d.i]; if (d.a === 'opt' && a !== undefined) { W[p.slot] = a; g.ch[p.slot].e.classList.add('da'); g.sound.play('ready'); } }, done: () => alle(g, i => i in W) && ++rest > 40, draw: (dt, t) => { g.time(t); R.draw(dt); } }); g.time(null); g.mark(() => false); const e = L.flunkern(ids, A, W); g.padAll({ s: 'wait', title: 'Und die Wahrheit ist …' }); g.sound.play('trommel'); k.I.textContent = 'Und die Wahrheit ist …'; await g.wait(1.6, R.draw);
      A.forEach((a, i) => { const z = liste.children[i], rein = ids.filter(j => W[j] === i).map(j => g.p(j).name); if (a.wahr) z.className = 'ja'; z.append(g.el('small', { textContent: [a.wahr ? 'Echt!' : `Geflunkert von ${a.von.map(j => g.p(j).name).join(', ')}.`, rein.length ? `Gewählt von ${rein.join(', ')}.` : ''].join(' ') })); }); k.I.textContent = `${A.find(a => a.wahr).t} stimmt!`; g.sound.play('tusch'); for (const i of ids) { sum[i] += e.pkt[i]; g.score(i, sum[i]); if (e.rein[i]) g.stat(i, 'flunker', e.rein[i]); if (e.pkt[i]) g.stage.text(R.o.find(o => o.id === i).f.position.x, 3.1, .6, `+${e.pkt[i]}`, g.p(i).color); } for (const o of R.o) o.hop = A[W[o.id]]?.wahr;
      g.padAll(p => ({ s: 'wait', title: A[W[p.slot]]?.wahr ? 'Richtig erkannt!' : 'Reingefallen!', text: `+${pkt(e.pkt[p.slot])}${e.rein[p.slot] ? `, ${e.rein[p.slot]} Mal reingelegt` : ''}` })); await g.wait(6, R.draw); for (const o of R.o) o.hop = false;
    } g.ui(); return { scores: sum };
  },
};
export const auktion = {
  setup: buehne(.5, 4),
  async play(g) {
    const R = g.wr, ids = g.players.map(p => p.id), geld = Object.fromEntries(ids.map(i => [i, L.TALER])), wert = null_(g), PK = L.pakete(Math.random); g.sound.music('denk'); let spion = shuffle(ids);
    for (const [r, [was, w, hin]] of PK.entries()) {
      const sp = spion[r % spion.length], G = {}, paket = g.el('div', { className: 'paket' }, g.el('i'), g.el('b', { textContent: '?' })); g.hud(true, Object.fromEntries(ids.map(i => [i, `${geld[i]} T`])), 'rechts'); const k = karte(g, `Paket ${r + 1} von ${PK.length}`, hin, paket); k.I.textContent = `Bietet geheim! ${g.p(sp).name} durfte heimlich hineinschauen.`; g.sound.play('hol');
      g.padAll(p => ({ s: 'gebot', max: geld[p.slot], time: 25, title: hin, text: p.slot === sp ? `Nur du weißt es: ${was}, ${w} ${Math.abs(w) === 1 ? 'Punkt' : 'Punkte'}!` : `${g.p(sp).name} hat hineingeschaut. Kannst du dem Gesicht trauen?` })); await g.answers({ time: 25.6, on: (p, d) => { if (d.a === 'opt' && Number.isInteger(d.v) && d.v >= 0 && d.v <= geld[p.slot] && !(p.slot in G)) { G[p.slot] = d.v; g.ch[p.slot].e.classList.add('da'); g.sound.play('ready'); } }, done: () => alle(g, i => i in G), draw: (dt, t) => { g.time(Math.max(0, t - .6)); R.draw(dt); } }); g.time(null); g.mark(() => false);
      g.padAll({ s: 'wait', title: 'Zum Ersten, zum Zweiten …' }); k.T.textContent = 'Zum Ersten, zum Zweiten …'; k.I.textContent = ''; g.sound.play('trommel'); const mx = Math.max(1, ...Object.values(G)); for (const o of R.o) { o.soll = (G[o.id] || 0) / mx * 1.3; g.stage.text(o.f.position.x, .7, 2.3, `${G[o.id] || 0} Taler`, g.p(o.id).color); } await g.wait(2, R.draw); const z = L.zuschlag(G); paket.className = 'paket auf'; paket.lastChild.textContent = was;
      if (z.wer === null) { k.T.textContent = z.grund === 'keiner' ? 'Keiner wollte es haben' : 'Gleich viel geboten, Paket kaputt!'; k.I.textContent = `Drin war: ${was} (${w > 0 ? '+' : ''}${w})`; g.sound.play(z.grund === 'keiner' ? 'away' : 'bruch'); }
      else { geld[z.wer] -= z.preis; wert[z.wer] += w; k.T.textContent = `${g.p(z.wer).name} zahlt ${z.preis} und bekommt: ${was}!`; k.I.textContent = w > 0 ? `+${pkt(w)}` : w < 0 ? `${pkt(w)}, au weia!` : 'Null Punkte'; g.sound.play(w > 5 ? 'tusch' : w > 0 ? 'gross' : 'schlecht'); if (w > 5) g.stage.konfetti(35); const o = R.o.find(x => x.id === z.wer); o.hop = w > 0; if (w <= 0) o.f.userData.squash = 1.5; g.score(z.wer, `${geld[z.wer]} T`); }
      g.padAll(p => ({ s: 'wait', title: z.wer === p.slot ? `${was}: ${w > 0 ? '+' : ''}${pkt(w)}` : 'Das Paket ist weg', text: `Du hast ${wert[p.slot]} Punkte und ${geld[p.slot]} Taler.` })); await g.wait(3.6, R.draw); for (const o of R.o) { o.soll = 0; o.hop = false; }
    } g.ui(); return { scores: Object.fromEntries(ids.map(i => [i, L.endwert(wert[i], geld[i])])) };
  },
};
export const gedanke = {
  setup: buehne(.46, 4),
  async play(g) {
    const R = g.wr, ids = g.players.map(p => p.id), sum = null_(g), N = 7; g.sound.music('denk');
    for (let r = 0; r < N; r++) {
      const q = zieh('gedanke', GEDANKEN), liste = g.el('div', { className: 'antworten' }); g.hud(true, sum, 'rechts'); const k = karte(g, `Stichwort ${r + 1} von ${N}`, q, liste); k.I.textContent = 'Was schreiben die anderen? Schreib dasselbe!'; g.sound.play('gut'); const X = await tippen(g, { titel: q, text: 'Schreib das Erste, was dir einfällt', zeit: 25 }), G = L.gruppen(X), P = L.gleichPunkte(G); g.sound.play('trommel'); g.padAll({ s: 'wait', title: 'Mal sehen …' }); await g.wait(1.2, R.draw);
      const beste = G[0]?.wer.length || 0; liste.replaceChildren(...G.map(a => g.el('div', { className: a.wer.length > 1 ? 'ja' : '' }, g.el('b', { textContent: a.wer.length + 'x' }), g.el('span', { textContent: a.t }), g.el('small', { textContent: a.wer.map(i => g.p(i).name).join(', ') })))); k.I.textContent = beste === ids.length && beste > 1 ? 'Alle dasselbe! Unheimlich!' : beste > 1 ? 'Zwei Köpfe, ein Gedanke!' : 'Heute denkt jeder für sich.'; g.sound.play(beste > 1 ? 'tusch' : 'schlecht'); if (beste === ids.length && beste > 1) g.stage.konfetti(50);
      for (const i of ids) { const n = P[i] || 0; sum[i] += n; g.score(i, sum[i]); if (n) { g.stat(i, 'gleich', 1); g.stage.text(R.o.find(o => o.id === i).f.position.x, 3.2, .6, `+${n}`, g.p(i).color); } R.o.find(o => o.id === i).hop = n > 0; } g.padAll(p => ({ s: 'wait', title: P[p.slot] ? `+${pkt(P[p.slot])}` : 'Ganz allein gedacht', text: X[p.slot] ? `Du hast „${X[p.slot]}“ geschrieben.` : '' })); await g.wait(4.2, R.draw); for (const o of R.o) o.hop = false;
    } g.ui(); return { scores: sum }; void norm;
  },
};
export const schaetz = {
  setup: buehne(.42, 4.8),
  async play(g) {
    const R = g.wr, st = g.stage, ids = g.players.map(p => p.id), sum = null_(g), N = Q.RUNDEN, weg = () => { for (const i of ids) st.untag('z' + i); }; g.sound.music('denk');
    for (let r = 0; r < N; r++) {
      const q = zieh('schaetz', Q.FRAGEN), wie = n => Q.zeig(n, q.e), einheit = q.e === 'Jahr' ? '' : ' ' + q.e; g.hud(true, sum, 'rechts'); const k = karte(g, `Frage ${r + 1} von ${N}`, q.f); k.I.textContent = q.e === 'Jahr' ? 'Tippt eine Jahreszahl ein.' : `Tippt eure Zahl ein, in ${q.e === 'Grad unter null' ? 'Grad' : { Staaten: 'ganzen Zahlen', Inseln: 'ganzen Zahlen', Sprachen: 'ganzen Zahlen', Knochen: 'ganzen Zahlen', Tasten: 'ganzen Zahlen', Stufen: 'ganzen Zahlen', Jahre: 'Jahren', Tage: 'Tagen', Monate: 'Monaten', Meter: 'Metern', Kilometer: 'Kilometern', Zentimeter: 'Zentimetern', Quadratkilometer: 'Quadratkilometern', 'Millionen Kilometer': 'Millionen Kilometern' }[q.e] || q.e}.`; g.sound.play('gut');
      const T = await tippen(g, { titel: q.f, text: q.e, zeit: 40, seite: 'zahl' }), X = Object.fromEntries(Object.entries(T).map(([i, t]) => [i, Q.lies(t)])), L = Q.wertung(q.a, X);
      g.padAll({ s: 'wait', title: 'Alle Zahlen sind da!', text: 'Schau aufs iPad' }); k.I.textContent = 'Das habt ihr geschätzt …'; for (const i of ids) { const t = st.tag('z' + i, X[i] == null ? '–' : wie(X[i]), g.p(i).color), o = R.o.find(o => o.id === i); t.el.classList.add('wert', 'klein'); t.p.set(o.f.position.x, .55, 2.5); } g.sound.play('trommel'); await g.wait(2.4, R.draw);
      k.T.textContent = `${wie(q.a)}${einheit}`; k.I.textContent = q.f; const max = L.length; for (const e of L) { const o = R.o.find(o => o.id === e.id); o.soll = e.platz === 0 ? 1.7 : Math.max(0, 1.1 - e.platz * .35); o.hop = e.platz === 0; sum[e.id] += e.pkt; g.score(e.id, sum[e.id]); if (e.platz === 0) g.stat(e.id, 'schaetz', 1); if (e.pkt) st.text(o.f.position.x, 4.9 - e.platz * .5, .6, `+${e.pkt}`, g.p(e.id).color); } void max;
      const voll = L.some(e => e.d === 0); g.sound.play(L.length ? 'tusch' : 'schlecht'); if (voll) { st.konfetti(60); g.big('Volltreffer!', 1.6); } g.padAll(p => { const e = L.find(e => e.id === p.slot); return { s: 'wait', title: !e ? 'Keine Zahl abgegeben' : e.d === 0 ? 'Volltreffer!' : e.platz === 0 ? 'Am nächsten dran!' : `${punkteText(e.d, wie, q.e)} daneben`, text: `Richtig: ${wie(q.a)}${einheit}${e ? `. +${pkt(e.pkt)}` : ''}` }; });
      await g.wait(5, R.draw); weg(); for (const o of R.o) { o.soll = 0; o.hop = false; }
    } g.ui(); return { scores: sum };
  },
};
const punkteText = (d, wie, e) => e === 'Jahr' ? `${d} ${d === 1 ? 'Jahr' : 'Jahre'}` : Q.zeig(d, '');
