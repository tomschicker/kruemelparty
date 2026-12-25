import { shuffle } from './util.js';
export const MODES = {
  katz: { name: 'Katz und Mäuse', art: 'Einer gegen alle', min: 1, bots: true, color: '#ff7a3d', text: 'Klau Kekse und Käse und bring sie ins Mauseloch. Jeder ist einmal die Katze.', how: ['Laufen mit dem Steuerkreis', 'Knopf: flitzen. Als Katze: springen', 'Großen Käse schafft ihr nur zu zweit', 'Wer unter der Tasse sitzt, wird durch Hinlaufen befreit'] },
  kante: { name: 'Tischkante', art: 'Alle gegen alle', min: 1, bots: true, color: '#e63950', text: 'Schubs die anderen vom Tisch, bevor er dir unter den Füßen wegbröckelt.', how: ['Laufen mit dem Steuerkreis', 'Knopf: rempeln', 'Runtergefallen? Mit dem Knopf Zuckerwürfel werfen'] },
  klecks: { name: 'Kleckerei', art: 'Alle gegen alle', min: 1, bots: true, color: '#2b7de9', text: 'Färb so viel Tischdecke wie möglich in deiner Farbe ein.', how: ['Einfach loslaufen, du malst von selbst', 'Knopf: großer Klecks, schubst andere weg', 'Marmelade macht den Pinsel dicker, Zucker macht schnell'] },
  torte: { name: 'Tortentransport', art: 'Alle zusammen', min: 1, bots: false, coop: true, color: '#19a974', text: 'Kippt gemeinsam das Tablett und bringt die Torte heil auf den Teller.', how: ['Der Steuerkreis kippt das Tablett, alle zählen gleich viel', 'Knopf halten: Die Hälfte von euch muss drücken, dann bremst die Torte', 'Drei Kirschen bringen einen Extrastern'] },
  krakel: { name: 'Krakelei', art: 'Malen und raten', min: 3, bots: false, color: '#9a4fd0', text: 'Einer malt auf dem Handy, die anderen tippen, was es sein soll.', how: ['Such dir ein Wort aus und mal es mit dem Finger', 'Raten: Antwort ins Handy tippen, Tippfehler sind egal', 'Wer schneller ist, bekommt mehr Punkte'] },
  wer: { name: 'Wer von uns?', art: 'Geheime Abstimmung', min: 3, bots: false, color: '#f0a500', text: 'Stimmt geheim ab, auf wen die Frage am besten passt.', how: ['Frage lesen und auf dem Handy einen Namen antippen', 'Punkte gibt es, wenn du so denkst wie die meisten', 'Niemand sieht, wer wen gewählt hat'] },
  kueche: { name: 'Chaosküche', art: 'Alle zusammen', min: 2, bots: false, coop: true, color: '#d6336c', text: 'Kocht drei Gerichte, bevor der Topf überkocht. Ruft laut, was ihr braucht!', how: ['Oben auf deinem Handy steht ein Auftrag', 'Den Knopf dafür hat meistens jemand anderes, also ruf ihn laut', 'Hörst du deinen Knopf, drück ihn schnell', 'Zu spät oder falsch gedrückt heizt den Topf auf'] },
  poker: { name: 'Kekspoker', art: 'Bluffen um Krümel', min: 2, bots: false, color: '#7b4a2d', text: 'Nur du kennst deinen Keks. Der höchste gewinnt, außer alle anderen steigen aus.', how: ['Halte die Tasse gedrückt, dann siehst du deinen Keks (1 bis 10)', 'Reihum: mitgehen, erhöhen oder aussteigen', 'Wer überzeugend blufft, gewinnt auch mit einer 2'] },
  menue: { name: 'Merkmenü', art: 'Alle gegen alle', min: 1, bots: false, color: '#0f8b8d', text: 'Merk dir die Bestellung und tipp sie in der richtigen Reihenfolge nach.', how: ['Erst aufs iPad schauen, dann auf dem Handy tippen', 'Jede richtige Stelle bringt einen Punkt, alles richtig zwei extra', 'Die Bestellung wird jede Runde länger'] },
  maeuse: { name: 'Unter Mäusen', art: 'Tarnen und enttarnen', min: 2, bots: false, color: '#5b5f97', text: 'Du bist eine von zwanzig gleichen Mäusen. Finde dich, bleib unauffällig und enttarne die anderen.', how: ['Finde deine Maus: beweg dich und schau genau hin', 'Besuche heimlich alle vier Käseteller: je 1 Punkt', 'Knopf: die Maus neben dir enttarnen, 3 Punkte', 'Erwischst du eine echte Maus, verrätst du dich selbst'] },
  post: { name: 'Stille Post', art: 'Malen und beschreiben', min: 3, bots: false, color: '#c2185b', text: 'Erst malen, dann beschreiben, dann wieder malen. Am Ende seht ihr, was daraus geworden ist.', how: ['Alle spielen gleichzeitig, jeder auf seinem Handy', 'Mal, was dasteht, oder schreib, was du siehst', 'Zum Schluss wählt ihr das lustigste Werk'] },
};
// Ungefähre Minuten je Modus, damit der Partyabend nicht ausufert
const MIN = { katz: 5, kante: 3, klecks: 3, torte: 4, krakel: 6, wer: 3, kueche: 3, poker: 4, menue: 3, maeuse: 3, post: 6 }, STILL = ['krakel', 'wer', 'poker', 'menue', 'post'], MALEN = ['krakel', 'post'];
export function playlist(len, humans, rnd = Math.random) {
  const n = len === 'kurz' ? 4 : 6, ok = shuffle(Object.keys(MODES).filter(m => humans >= MODES[m].min && (len !== 'kurz' || MIN[m] <= 4)), rnd), take = [];
  for (const m of ok) if (!(MALEN.includes(m) && take.some(t => MALEN.includes(t)))) take.push(m); // höchstens ein langes Malspiel
  const still = take.filter(m => STILL.includes(m)), wild = take.filter(m => !STILL.includes(m)), q = Math.min(still.length, Math.max(Math.floor(n / 2), n - wild.length)), a = wild.slice(0, n - q), b = still.slice(0, q), out = [];
  while (a.length || b.length) { if (a.length) out.push(a.shift()); if (b.length) out.push(b.shift()); } return out;
}
// Platzpunkte 5,4,3,2,1; Gleichstand bekommt den besseren Platz
export function rank(scores) { const v = Object.entries(scores).map(([id, s]) => ({ id: +id, s })).sort((a, b) => b.s - a.s); return v.map(e => { const place = v.findIndex(o => o.s === e.s); return { ...e, place, pts: Math.max(1, 5 - place) }; }); }
export const TITLES = {
  kekse: ['Oberster Keksdieb', 'Kekse stibitzt'], pfote: ['Schnellste Pfote', 'Mäuse erwischt'], retter: ['Tassenheber der Herzen', 'Freunde befreit'], rempel: ['Rempelkönig', 'Rempler gelandet'],
  klecks: ['Größter Kleckerer', 'Prozent bekleckert'], bremse: ['Fels am Tablett', 'Sekunden gebremst'], raten: ['Schnellster Rater', 'Bilder erkannt'], maler: ['Meisterwerk am Kühlschrank', 'Treffer als Maler'], orakel: ['Familienorakel', 'Mal richtig gelegen'], star: ['Gesprächsthema des Abends', 'Mal gewählt'],
  koch: ['Sternekoch', 'Handgriffe erledigt'], bluff: ['Pokerface', 'Mal erfolgreich geblufft'], merk: ['Elefantengedächtnis', 'Speisen gemerkt'], spion: ['Meisterdetektiv', 'Mäuse enttarnt'], herz: ['Lieblingskünstler', 'Stimmen fürs lustigste Werk'],
};
const LAST = ['Gute Seele der Party', 'Kuchenprüfer vom Dienst', 'Bester im Sitzen', 'Held der Herzen', 'Schönstes Lachen'];
// Jeder bekommt genau einen Titel: zuerst die deutlichsten Bestwerte
export function awards(stats, ids) {
  const all = []; for (const k in TITLES) { const v = ids.map(id => ({ id, n: Math.round(stats[id]?.[k] || 0) })).sort((a, b) => b.n - a.n); if (v[0] && v[0].n > 0) v.forEach((e, i) => { if (e.n === v[0].n) all.push({ id: e.id, k, n: e.n, lead: (e.n - (v.find(o => o.n < e.n)?.n || 0)) / e.n }); }); }
  all.sort((a, b) => b.lead - a.lead); const out = {}, used = new Set(); for (const a of all) if (!out[a.id] && !used.has(a.k)) { used.add(a.k); out[a.id] = { title: TITLES[a.k][0], sub: `${a.n} ${TITLES[a.k][1]}` }; }
  let i = 0; for (const id of ids) out[id] ??= { title: LAST[i++ % LAST.length], sub: 'einstimmig beschlossen' }; return out;
}
