import * as L from '../logic/krakel.js'; import { WORDS } from '../logic/texte.js'; import { shuffle } from '../logic/util.js'; import { tisch } from './stage.js';
const C = ['#22182c', '#e5324b', '#2474e5', '#1f9d55', '#ffc21a', '#f58a07', '#8b5a34', '#f28ca0'], TIME = 70; let pool = [];
export function setup(g) { tisch(g.stage, 22, 14); g.stage.frame([-11.8, 11.8, -7.6, 7.6, 1]); }
const next = n => { if (pool.length < n) pool = shuffle(WORDS); return pool.splice(0, n); };
export async function play(g) {
  const sum = Object.fromEntries(g.players.map(p => [p.id, 0])), el = g.el; g.sound.music('denk');
  for (const D of shuffle(g.players)) {
    if (!g.live(g.humans.find(h => h.slot === D.id))) continue; let pick = null; const opts = next(3); g.hud(true, sum, 'rechts'); g.mark(id => id === D.id); g.ui(el('div', { className: 'frage', style: 'top:36%' }, el('h2', { textContent: `${D.name} malt` }), el('p', { textContent: 'und sucht sich gerade ein Wort aus.' })));
    g.padAll(p => p.slot === D.id ? { s: 'opts', title: 'Was malst du?', opts: opts.map(o => ({ t: L.word(o) })), time: 12 } : { s: 'wait', title: `${D.name} malt gleich`, text: 'Mach dich bereit zum Raten.' }); await g.answers({ time: 12, on: (p, d) => { if (p.slot === D.id && d.a === 'opt' && opts[d.i]) pick = opts[d.i]; }, done: () => pick }); pick ??= opts[0];
    const cv = el('canvas', { className: 'blatt', width: 900, height: 900 }), x = cv.getContext('2d'), hin = el('div', { className: 'hin' }), tips = el('div', { className: 'tipps' }); let S = [], solved = [], hs = ''; const guess = g.players.filter(p => p !== D), row = {};
    for (const p of guess) { row[p.id] = el('div', { style: '--c:' + p.color }, el('b', { textContent: p.name }), el('span', { textContent: '…' })); tips.append(row[p.id]); } g.ui(el('div', { className: 'krakel' }, cv, el('aside', {}, el('h2', { textContent: `${D.name} malt. Was ist das?` }), hin, tips)));
    const line = s => { x.strokeStyle = C[s.c]; x.lineWidth = s.w * .9; x.lineCap = x.lineJoin = 'round'; const p = s.p; x.beginPath(); const a = Math.max(0, s.d - 2); x.moveTo(p[a] * .9, p[a + 1] * .9); for (let i = a; i < p.length; i += 2) x.lineTo(p[i] * .9 + .01, p[i + 1] * .9); x.stroke(); s.d = p.length; }, all = () => { x.fillStyle = '#fff'; x.fillRect(0, 0, 900, 900); for (const s of S) { s.d = 0; line(s); } }; all();
    g.padAll(p => p.slot === D.id ? { s: 'draw', word: L.word(pick), time: TIME } : { s: 'guess', time: TIME }); let gone = 0;
    await g.answers({
      time: TIME, on: (p, d) => {
        if (p.slot === D.id && d.a === 'z') { if (d.k === 'u') { S.pop(); all(); } else if (d.k === 'c') { S = []; all(); } else if (d.k === 'p' && Array.isArray(d.p) && d.p.length <= 1200 && d.p.length % 2 === 0 && S.length < 800) { const v = d.p.map(n => Math.max(-50, Math.min(1050, +n || 0))); let s = S.find(o => o.i === d.i); if (!s) { s = { i: d.i, c: C[d.c] ? d.c : 0, w: d.w > 20 ? 42 : 14, p: [], d: 0 }; S.push(s); } s.p.push(...v); line(s); } return; }
        if (d.a !== 'g' || p.slot === D.id || solved.includes(p.slot) || typeof d.t !== 'string') return; const t = d.t.slice(0, 40), r = L.check(t, pick), R = row[p.slot];
        if (r === 'ja') { const n = L.guessPoints(solved.length); solved.push(p.slot); sum[p.slot] += n; sum[D.id] += 1; g.stat(p.slot, 'raten', 1); g.stat(D.id, 'maler', 1); R.className = 'ja'; R.lastChild.textContent = `hat es! +${n}`; g.score(p.slot, sum[p.slot]); g.score(D.id, sum[D.id]); g.sound.play('gross'); g.upd(p.slot, { msg: `Richtig! +${n} Punkte`, done: true }); g.buzz(p.slot, [40, 40, 40]); } else { R.lastChild.textContent = t; g.sound.play('tap'); g.upd(p.slot, { msg: r === 'fast' ? `„${t}“ ist ganz nah dran!` : `„${t}“ ist es nicht.` }); }
      }, done: () => solved.length >= guess.filter(p => g.live(g.humans.find(h => h.slot === p.id))).length && solved.length > 0,
      draw: (dt, t) => { g.time(t); const h = L.hint(pick, t, TIME).join(''); if (h !== hs) { hs = h; hin.textContent = h.replace(/ /g, '\u2003'); for (const p of guess) g.upd(p.id, { hint: h.replace(/ /g, '\u2003') }); } gone += g.live(g.humans.find(h => h.slot === D.id)) ? -gone : dt; if (gone > 15) throw_(solved); },
    }).catch(e => { if (e !== WEG) throw e; });
    hin.textContent = L.word(pick); g.time(null); g.sound.play(solved.length ? 'tusch' : 'schlecht'); g.big(L.word(pick) + '!', 2.2); g.padAll({ s: 'wait', title: `Es war: ${L.word(pick)}`, text: solved.length ? `${solved.length} von ${guess.length} haben es erraten.` : 'Niemand hat es erraten.' }); await g.wait(3.4);
  }
  g.ui(); return { scores: sum };
}
const WEG = new Error('Maler ist weg'); function throw_() { throw WEG; }
