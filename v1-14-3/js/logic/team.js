import { shuffle } from './util.js';
export const TEAMS = [{ n: 'Rot', c: '#e5324b' }, { n: 'Blau', c: '#2474e5' }];
// Menschen gleichmäßig verteilen, Computer füllen auf; bei ungerader Zahl hilft ein zusätzlicher Computer (Nummer ab 5)
export function teams(players, rnd) {
  // hilfe (0..1) sagt, wer gerade schwächer ist: Starke und Schwache kommen möglichst zusammen
  const n = [0, 0], h = [0, 0], M = shuffle(players.filter(p => !p.bot), rnd).sort((a, b) => (b.hilfe || 0) - (a.hilfe || 0)), out = []; for (const p of [...M, ...players.filter(p => p.bot)]) { const t = n[0] === n[1] ? (h[0] === h[1] ? (rnd() < .5 ? 0 : 1) : h[0] < h[1] ? 0 : 1) : n[0] < n[1] ? 0 : 1; h[t] += p.hilfe || 0; n[t]++; out.push({ id: p.id, bot: p.bot, team: t, nr: n[t] - 1 }); }
  if (n[0] !== n[1]) { const t = n[0] < n[1] ? 0 : 1; out.push({ id: 5, bot: true, team: t, nr: n[t], extra: true }); } return out;
}
// Endstand in Punkte: Sieg 6, Unentschieden 4, Niederlage 2, dazu eigene Treffer
export const teamPunkte = (L, tore, eigen) => Object.fromEntries(L.filter(e => !e.extra).map(e => [e.id, (tore[e.team] > tore[1 - e.team] ? 6 : tore[0] === tore[1] ? 4 : 2) + (eigen(e.id) || 0)]));
