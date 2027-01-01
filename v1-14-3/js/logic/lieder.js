// Musik-Raten: überlieferte oder längst gemeinfreie Melodien als Noten. Schreibweise: Ton[Halbton][Oktave][:Länge in Schlägen]
import { shuffle } from './util.js';
const N = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, h: 11 };
export function noten(t) { return t.trim().split(/\s+/).map(w => { const m = /^([cdefgah-])([#b]?)(\d?)(?::([\d.]+))?$/.exec(w); if (!m) throw new Error('Note ' + w); return { m: m[1] === '-' ? null : N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+(m[3] || 5) + 0), d: +(m[4] || 1) }; }); }
const L = (name, art, bpm, t) => ({ name, art, bpm, t });
export const LIEDER = [
  L('Alle meine Entchen', 'kinder', 150, 'c d e f g:2 g:2 a a a a g:4 a a a a g:4 f f f f e:2 e:2 d d d d c:4'),
  L('Hänschen klein', 'kinder', 140, 'g e e:2 f d d:2 c d e f g g g:2 g e e:2 f d d:2 c e g g c:4'),
  L('Bruder Jakob', 'kinder', 140, 'c d e c c d e c e f g:2 e f g:2 g:.5 a:.5 g:.5 f:.5 e c g:.5 a:.5 g:.5 f:.5 e c c g4 c:2 c g4 c:2'),
  L('Alle Vögel sind schon da', 'kinder', 120, 'c:1.5 e:.5 g c6 a c6:.5 a:.5 g:2 f:1.5 g:.5 e c d:2 c:2'),
  L('Fuchs, du hast die Gans gestohlen', 'kinder', 170, 'c d e f g g g g a f c6 a g:4 a f c6 a g:4'),
  L('Kuckuck, Kuckuck, ruft’s aus dem Wald', 'kinder', 150, 'g e:2 g e:2 d c d c:3 d d e f:2 d e e f g:2 e'),
  L('Summ, summ, summ', 'kinder', 130, 'g f e:2 d:.5 e:.5 f:.5 d:.5 c:2 e:.5 f:.5 g:.5 e:.5 d:.5 e:.5 f:.5 d:.5 e:.5 f:.5 g:.5 e:.5 d:.5 e:.5 f:.5 d:.5 g f e:2 d:.5 e:.5 f:.5 d:.5 c:2'),
  L('Morgen kommt der Weihnachtsmann', 'winter', 130, 'c c g g a a g:2 f f e e d d c:2'),
  L('Old MacDonald hat ’ne Farm', 'kinder', 160, 'c c c g4 a4 a4 g4:2 e e d d c:3'),
  L('London Bridge', 'welt', 140, 'g:1.5 a:.5 g f e f g:2 d e f:2 e f g:2'),
  L('Zum Geburtstag viel Glück', 'welt', 120, 'g4:.75 g4:.25 a4 g4 c h4:2 g4:.75 g4:.25 a4 g4 d c:2 g4:.75 g4:.25 g e c h4 a4 f:.75 f:.25 e c d c:2'),
  L('O when the Saints', 'welt', 170, '- c e f g:5 c e f g:5 c e f g:2 e:2 c:2 e:2 d:4'),
  L('Yankee Doodle', 'welt', 180, 'c c d e c e d:2 c c d e c:2 h4:2 c c d e f e d c h4 g4 a4 h4 c:2 c:2'),
  L('La Cucaracha', 'welt', 200, 'c:.5 c:.5 c:.5 f:1.5 a c:.5 c:.5 c:.5 f:1.5 a:2 f:1.5 f:.5 e:.5 e:.5 d:.5 d:.5 c:2'),
  L('Korobuschka (bekannt aus Tetris)', 'welt', 150, 'e:1 h4:.5 c:.5 d:1 c:.5 h4:.5 a4:1 a4:.5 c:.5 e:1 d:.5 c:.5 h4:1.5 c:.5 d:1 e:1 c:1 a4:1 a4:2'),
  L('O Tannenbaum', 'winter', 110, 'g4 c:.75 c:.25 c:1.5 d:.5 e:.75 e:.25 e:1.5 e:.5 d:.5 e:.5 f h4 d c'),
  L('Stille Nacht', 'winter', 90, 'g:1.5 a:.5 g e:3 g:1.5 a:.5 g e:3 d6:2 d6 h:3 c6:2 c6 g:3'),
  L('Jingle Bells', 'winter', 190, 'e e e:2 e e e:2 e g c:1.5 d:.5 e:4 f f f:1.5 f:.5 f e e e:.5 e:.5 e d d e d:2 g:2'),
  L('We wish you a merry Christmas', 'winter', 170, 'g4 c c:.5 d:.5 c:.5 h4:.5 a4 a4 a4 d d:.5 e:.5 d:.5 c:.5 h4 g4 g4 e e:.5 f:.5 e:.5 d:.5 c a4 g4:.5 g4:.5 a4 d h4 c:2'),
  L('O du fröhliche', 'winter', 110, 'g:2 a:2 g:1.5 f:.5 e f g:4 g:2 a:2 g:1.5 f:.5 e f g:4'),
  L('Der Mond ist aufgegangen', 'abend', 100, 'c d c f e d c:3 e e e a g f e:3'),
  L('Guten Abend, gut’ Nacht', 'abend', 100, 'e:.5 e:.5 g:1.5 e:.5 e g:2 e:.5 g:.5 c6 h:1.5 a:.5 a g d:.5 e:.5 f d d:.5 e:.5 f:2 d:.5 f:.5 h:.5 a:.5 g h c6:2'),
  L('Freude, schöner Götterfunken', 'klassik', 130, 'e e f g g f e d c c d e e:1.5 d:.5 d:2 e e f g g f e d c c d e d:1.5 c:.5 c:2'),
  L('Für Elise', 'klassik', 140, 'e6:.5 d#6:.5 e6:.5 d#6:.5 e6:.5 h:.5 d6:.5 c6:.5 a:1.5 c:.5 e:.5 a:.5 h:1.5 e:.5 g#:.5 h:.5 c6:1.5'),
  L('Beethovens Fünfte (Ta-ta-ta-taaa)', 'klassik', 200, '-:.5 g:.5 g:.5 g:.5 eb:4 -:.5 f:.5 f:.5 f:.5 d:4'),
  L('Eine kleine Nachtmusik', 'klassik', 140, 'g:1 -:.5 d:.5 g:1 -:.5 d:.5 g:.5 d:.5 g:.5 h:.5 d6:1 - c6:1 -:.5 a:.5 c6:1 -:.5 a:.5 c6:.5 a:.5 f#:.5 a:.5 d:1'),
  L('Der Frühling von Vivaldi', 'klassik', 120, 'e:.5 g#:.5 g#:.5 g#:.5 f#:.25 e:.25 h:1.5 h:.25 a:.25 g#:.5 g#:.5 g#:.5 f#:.25 e:.25 h:1.5'),
  L('Can-Can', 'klassik', 170, 'c:2 d:.5 f:.5 e:.5 d:.5 g g g:.5 a:.5 e:.5 f:.5 d d d:.5 f:.5 e:.5 d:.5 c:.5 c6:.5 h:.5 a:.5 g:.5 f:.5 e:.5 d:.5 c:1'),
  L('Türkischer Marsch', 'klassik', 130, 'h:.25 a:.25 g#:.25 a:.25 c6:1 d6:.25 c6:.25 h:.25 c6:.25 e6:1 f6:.25 e6:.25 d#6:.25 e6:.25 h6:.25 a6:.25 g#6:.25 a6:.25 h6:.25 a6:.25 g#6:.25 a6:.25 c7:1'),
  L('In der Halle des Bergkönigs', 'klassik', 140, 'h4:.5 c#:.5 d:.5 e:.5 f#:.5 d:.5 f#:1 f:.5 c#:.5 f:1 e:.5 c:.5 e:1 h4:.5 c#:.5 d:.5 e:.5 f#:.5 d:.5 f#:.5 h:.5 a:.5 f#:.5 d:.5 f#:.5 a:2'),
  L('Schwanensee', 'klassik', 110, 'f#:2 h4:.5 c#:.5 d:.5 e:.5 f#:1.5 d:.5 f#:1.5 d:.5 f#:1.5 h4:.5 d:.5 h4:.5 g4:.5 d:.5 h4:2'),
  L('Hochzeitsmarsch (Treulich geführt)', 'klassik', 100, 'g4 c:.75 c:.25 c:2 g4 d:.75 h4:.25 c:2 g4 c:.75 f:.25 f e:.75 d:.25 c h4:.75 c:.25 d:2'),
];
// Vier Antworten: möglichst aus derselben Ecke, damit es nicht zu leicht ist
export function antworten(l, rnd) { const gleich = shuffle(LIEDER.filter(x => x !== l && x.art === l.art), rnd), rest = shuffle(LIEDER.filter(x => x !== l && x.art !== l.art), rnd); return shuffle([l, ...[...gleich.slice(0, 2), ...rest, ...gleich.slice(2)].slice(0, 3)], rnd); }
export const dauer = l => noten(l.t).reduce((a, n) => a + n.d, 0) * 60 / l.bpm;
export const punkte = (t, D) => t < D * .3 ? 3 : t < D * .75 ? 2 : 1;
// Gemeine Spielarten, richtig erkannt gibt es einen Punkt extra
export const SPIELARTEN = [{ id: 'flott', name: 'Schnellpolka', text: 'fast doppelt so schnell' }, { id: 'lahm', name: 'Schneckentempo', text: 'ganz, ganz langsam' }, { id: 'rueck', name: 'Rückwärts', text: 'von hinten nach vorn gespielt' }, { id: 'luecke', name: 'Kaputtes Klavier', text: 'jeder dritte Ton fehlt' }, { id: 'huepf', name: 'Hüpfende Oktaven', text: 'mal hoch, mal tief' }];
export function verwandle(N, art) { if (art === 'rueck') return [...N].reverse(); if (art === 'luecke') return N.map((n, i) => i % 3 === 2 ? { ...n, m: null } : n); if (art === 'huepf') return N.map((n, i) => n.m === null ? n : { ...n, m: Math.max(55, Math.min(88, n.m + (i % 2 ? 12 : 0))) }); return N; }
