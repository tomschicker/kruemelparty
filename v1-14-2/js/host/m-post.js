import { zieh } from './vorrat.js';
import { mitschrift } from './spiegel.js';
import * as L from '../logic/post.js'; import { word, check } from '../logic/krakel.js'; import { WORDS } from '../logic/texte.js'; import { shuffle } from '../logic/util.js'; import { annehmen } from '../logic/striche.js'; import { bild } from '../look.js'; import { tisch } from './stage.js'; import { v } from './wuerze.js';
export function setup(g) { tisch(g.stage, 22, 14); g.stage.frame([-11.8, 11.8, -7.6, 7.6, 1]); }
export async function play(g) {
  const ids = g.players.map(p => p.id), n = ids.length, el = g.el, sum = Object.fromEntries(ids.map(i => [i, 0])), name = id => g.p(id).name; g.sound.music('ruhe');
  const H = zieh('wort', WORDS, n).map(w => ({ roh: w, wort: word(w), seiten: [] })), schild = (t, s) => g.ui(el('div', { className: 'frage', style: 'top:34%' }, el('h2', { textContent: t }), el('p', { textContent: s })));
  for (let st = 0; st < n; st++) {
    const V0 = v(g) || {}, mal = L.malt(st), S = {}, X = {}, fertig = new Set(), zeit = mal ? V0.malzeit || L.MALZEIT : L.TEXTZEIT; g.hud(true, {}, 'rechts'); schild(mal ? 'Alle malen!' : 'Alle beschreiben!', `Schritt ${st + 1} von ${n}. ${mal ? `Malt, was auf eurem Handy steht. ${V0.regel || ''}` : 'Schreibt auf, was ihr seht.'}`); g.sound.play('gut');
    for (const p of g.humans) { const vl = L.vorlage(H[L.heftVon(ids, p.slot, st)]); S[p.slot] = []; if (mal) g.pad(p.slot, { s: 'draw', word: vl.text, time: zeit, fertig: true, regel: V0.regel }); else g.pad(p.slot, { s: 'text', time: zeit }, vl.bild); }
    await g.answers({ time: zeit + 1, on: (p, d) => { const i = p.slot; if (mal && d.a === 'z') { annehmen(S[i], d); return; } if (mal && d.a === 'ok') fertig.add(i); else if (!mal && d.a === 't' && typeof d.t === 'string' && !fertig.has(i)) { X[i] = d.t.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 40); if (d.entwurf) return; fertig.add(i); } else return; g.ch[i].e.classList.add('da'); g.sound.play('ready'); }, done: () => { const a = g.humans.filter(g.live); return a.length > 0 && a.every(p => fertig.has(p.slot)); }, draw: (dt, t) => g.time(Math.max(0, t - 1)) });
    for (const id of ids) H[L.heftVon(ids, id, st)].seiten.push(mal ? { wer: id, bild: S[id] || [] } : { wer: id, text: X[id] || 'Keine Ahnung!' });
  }
  g.time(null); schild('Und jetzt die Auflösung!', 'Schaut alle aufs iPad.'); g.padAll({ s: 'wait', title: 'Und jetzt die Auflösung!' }); await g.wait(2.4);
  for (const [i, h] of H.entries()) {
    const R = el('div', { className: 'kette' }), sag = el('h2', { textContent: `Am Anfang stand: ${h.wort}` }); g.info(`Heft ${i + 1} von ${n}`); g.ui(el('div', { className: 'postweg' }, sag, R)); g.sound.play('nimm'); await g.wait(1.8);
    for (const s of h.seiten) { const k = el('figure', { style: '--c:' + g.p(s.wer).color }); if (s.bild) { const c = el('canvas', { width: 520, height: 520 }); bild(mitschrift(c), s.bild, 520); k.append(c, el('figcaption', { textContent: name(s.wer) })); } else { const ok = check(s.text, h.roh) === 'ja'; k.append(el('blockquote', { textContent: s.text }), el('figcaption', { textContent: name(s.wer) + (ok ? ' +2' : '') })); if (ok) { k.className = 'ja'; sum[s.wer] += 2; } } R.append(k); g.sound.play(k.className ? 'gross' : 'hol'); await g.wait(s.bild ? 2.8 : 2.4); }
    await g.wait(1.6);
  }
  const V = {}; g.info(''); schild('Wessen Werk war am lustigsten?', 'Stimmt geheim ab. Jede Stimme bringt 2 Punkte.'); g.padAll(p => ({ s: 'opts', title: 'Wessen Werk war am lustigsten?', time: 20, change: true, opts: g.players.filter(q => q.id !== p.slot).map(q => ({ t: q.name, slot: q.id, animal: q.animal })) })); let rest = 0;
  await g.answers({ time: 20, on: (p, d) => { const q = g.players.filter(x => x.id !== p.slot)[d.i]; if (d.a === 'opt' && q) { V[p.slot] = q.id; g.ch[p.slot].e.classList.add('da'); g.sound.play('ready'); } }, done: () => { const a = g.humans.filter(g.live); return a.length > 0 && a.every(p => p.slot in V) && ++rest > 40; }, draw: (dt, t) => g.time(t) });
  for (const v of Object.values(V)) { sum[v] += 2; g.stat(v, 'herz', 1); } g.ui(); return { scores: sum };
}
