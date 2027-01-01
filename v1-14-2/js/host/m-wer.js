import { zieh } from './vorrat.js';
import { tally } from '../logic/wer.js'; import { FRAGEN } from '../logic/texte.js'; import { shuffle } from '../logic/util.js'; import { tisch } from './stage.js'; import { reihe } from './buehne.js'; import { abschnitt } from './wuerze.js';
export function setup(g) { tisch(g.stage, 19, 6); g.wr = reihe(g, g.players.map(p => p.id)); g.stage.frame([-9.6, 9.6, -2.5, 3.2, 6.2], { t: .34, b: .03 }, .45); g.idle = g.wr.draw; }
export async function play(g) {
  const ids = g.players.map(p => p.id), sum = Object.fromEntries(ids.map(i => [i, 0])), el = g.el, N = g.kurz ? 3 : 6, R = g.wr; g.sound.music('denk');
  for (let r = 0; r < N; r++) {
    const V0 = await abschnitt(g, r >> 1, R.draw), zeit = V0.zeit || 25, strom = V0.id === 'strom', q = zieh('wer', FRAGEN), votes = {}, info = el('p', { textContent: strom ? 'Stimmt anders ab als die meisten!' : 'Stimmt geheim auf euren Handys ab.' }); g.hud(true, {}, 'rechts'); g.sound.play('gut'); g.ui(el('div', { className: 'frage' }, el('small', { textContent: `Frage ${r + 1} von ${N}` }), el('h2', { textContent: q }), info));
    g.padAll({ s: 'opts', title: q, opts: g.players.map(p => ({ t: p.name, slot: p.id, animal: p.animal })), time: zeit, change: true });
    let rest = 1e9; await g.answers({ time: zeit, on: (p, d) => { if (d.a !== 'opt' || !g.players[d.i]) return; votes[p.slot] = g.players[d.i].id; g.sound.play('ready'); g.ch[p.slot].e.classList.add('da'); }, done: () => { const a = g.humans.filter(g.live); return a.length > 0 && a.every(p => p.slot in votes) && (rest = Math.min(rest, performance.now() + 900)) < performance.now(); }, draw: (dt, t) => { g.time(t); R.draw(dt); } });
    g.time(null); g.padAll({ s: 'wait', title: 'Und gewählt wurde …' }); g.sound.play('trommel'); info.textContent = 'Und gewählt wurde …'; await g.wait(1.5, R.draw); const T = tally(ids, votes, V0); for (const o of R.o) { o.soll = T.n[o.id] * .85; o.hop = T.win.includes(o.id); }
    for (const id of T.hit) { sum[id] += V0.mal || 1; if (!strom) g.stat(id, 'orakel', 1); } for (const id of T.win) g.stat(id, 'star', 1); const w = T.win.map(i => g.p(i).name); g.sound.play(w.length ? 'tusch' : 'schlecht'); if (w.length) g.stage.konfetti(25); info.textContent = w.length ? `${w.join(' und ')}! ${T.n[T.win[0]]} Stimmen${w.length > 1 ? ' für jeden' : ''}.` : 'Ihr seid euch überhaupt nicht einig!'; info.style.cssText = 'font:400 28px Titan;color:var(--rot)'; g.mark(() => false);
    g.padAll(p => ({ s: 'wait', title: T.hit.includes(p.slot) ? `${strom ? 'Gegen den Strom' : 'Du denkst wie die meisten'}: +${V0.mal || 1}` : w.length ? (strom ? 'Du bist mitgeschwommen' : 'Du siehst das anders') : 'Keine Mehrheit', text: w.length ? `Gewählt: ${w.join(' und ')}` : '' })); await g.wait(4, R.draw); for (const o of R.o) { o.soll = 0; o.hop = false; } await g.wait(.5, R.draw);
  }
  g.ui(); return { scores: sum };
}
