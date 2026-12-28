import { zieh } from './vorrat.js';
import { mitschrift } from './spiegel.js';
import * as L from '../logic/krakel.js'; import { WORDS } from '../logic/texte.js'; import { shuffle } from '../logic/util.js'; import { tisch } from './stage.js'; import { strich, bild } from '../look.js'; import { annehmen } from '../logic/striche.js';
const TIME = 70, MAL = ['', 'Male mit der anderen Hand!', 'Nur gerade Striche!', 'Nur Kreise und Bögen!', 'Ohne abzusetzen!', 'Male alles winzig klein!', 'Schließ beim ersten Strich die Augen!', 'Male auf dem Kopf!', 'Nur zehn Striche!', 'Fang mit dem kleinsten Teil an!'];
export function setup(g) { tisch(g.stage, 22, 14); g.stage.frame([-11.8, 11.8, -7.6, 7.6, 1]); }
const next = n => zieh('wort', WORDS, n);
export async function play(g) {
  const sum = Object.fromEntries(g.players.map(p => [p.id, 0])), el = g.el; g.sound.music('denk');
  const reihe = shuffle(g.players), zwei = g.players.length === 2; for (const D of zwei ? [...reihe, ...reihe] : reihe) {
    if (!g.live(g.humans.find(h => h.slot === D.id))) continue; let pick = null; const opts = next(3), regel = Math.random() < .55 ? zieh('malregel', MAL.slice(1)) : ''; g.hud(true, sum, 'rechts'); g.mark(id => id === D.id); g.ui(el('div', { className: 'frage', style: 'top:36%' }, el('h2', { textContent: `${D.name} malt` }), el('p', { textContent: regel ? `Malregel: ${regel}` : 'und sucht sich gerade ein Wort aus.' })));
    g.padAll(p => p.slot === D.id ? { s: 'opts', title: 'Was malst du?', opts: opts.map(o => ({ t: L.word(o) })), time: 12 } : { s: 'wait', title: `${D.name} malt gleich`, text: 'Mach dich bereit zum Raten.' }); await g.answers({ time: 12, on: (p, d) => { if (p.slot === D.id && d.a === 'opt' && opts[d.i]) pick = opts[d.i]; }, done: () => pick }); pick ??= opts[0];
    const cv = el('canvas', { className: 'blatt', width: 900, height: 900 }), x = mitschrift(cv), hin = el('div', { className: 'hin' }), tips = el('div', { className: 'tipps' }); let S = [], solved = [], hs = ''; const guess = g.players.filter(p => p !== D), row = {};
    for (const p of guess) { row[p.id] = el('div', { style: '--c:' + p.color }, el('b', { textContent: p.name }), el('span', { textContent: '…' })); tips.append(row[p.id]); } g.ui(el('div', { className: 'krakel' + (g.lokal() ? ' mitlokal' : '') }, cv, el('aside', {}, el('h2', { textContent: `${D.name} malt. Was ist das?` }), regel && el('p', { className: 'malregel', textContent: `Regel: ${regel}` }), hin, tips)));
    const all = () => bild(x, S, 900); all();
    g.padAll(p => p.slot === D.id ? { s: 'draw', word: L.word(pick), time: TIME, regel } : { s: 'guess', time: TIME }); let gone = 0;
    await g.answers({
      time: TIME, on: (p, d) => {
        if (p.slot === D.id && d.a === 'z') { const n = S.find(o => o.i === d.i)?.p.length || 0, e = annehmen(S, d); if (e === 'alle') all(); else if (e) strich(x, e, 900, n); return; }
        if (d.a !== 'g' || p.slot === D.id || solved.includes(p.slot) || typeof d.t !== 'string') return; const t = d.t.slice(0, 40), r = L.check(t, pick), R = row[p.slot];
        if (r === 'ja') { const n = L.guessPoints(solved.length); solved.push(p.slot); sum[p.slot] += n; sum[D.id] += zwei ? n : 1; g.stat(p.slot, 'raten', 1); g.stat(D.id, 'maler', 1); R.className = 'ja'; R.lastChild.textContent = `hat es! +${n}`; g.score(p.slot, sum[p.slot]); g.score(D.id, sum[D.id]); g.sound.play('gross'); g.upd(p.slot, { msg: `Richtig! +${n} Punkte`, done: true }); g.buzz(p.slot, [40, 40, 40]); } else { R.lastChild.textContent = t; g.sound.play('tap'); g.upd(p.slot, { msg: r === 'fast' ? `„${t}“ ist ganz nah dran!` : `„${t}“ ist es nicht.` }); }
      }, done: () => solved.length >= guess.filter(p => g.live(g.humans.find(h => h.slot === p.id))).length && solved.length > 0,
      draw: (dt, t) => { g.time(t); const h = L.hint(pick, t, TIME).join(''); if (h !== hs) { hs = h; hin.textContent = h.replace(/ /g, '\u2003'); for (const p of guess) g.upd(p.id, { hint: h.replace(/ /g, '\u2003') }); } gone += g.live(g.humans.find(h => h.slot === D.id)) ? -gone : dt; if (gone > 15) throw_(solved); },
    }).catch(e => { if (e !== WEG) throw e; });
    hin.textContent = L.word(pick); g.time(null); g.sound.play(solved.length ? 'tusch' : 'schlecht'); g.big(L.word(pick) + '!', 2.2); g.padAll({ s: 'wait', title: `Es war: ${L.word(pick)}`, text: solved.length ? `${solved.length} von ${guess.length} haben es erraten.` : 'Niemand hat es erraten.' }); await g.wait(3.4);
  }
  g.ui(); return { scores: sum };
}
const WEG = new Error('Maler ist weg'); function throw_() { throw WEG; }
