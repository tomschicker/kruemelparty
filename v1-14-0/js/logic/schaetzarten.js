// Verschiedene Arten zu schätzen: Regler, Zeitstrahl, Landkarte, Reihenfolge, Vergleich, Menge, Zeitgefühl, Anteil
import { shuffle } from './util.js'; import { FRAGEN } from './schaetzen.js';
export const ARTEN = ['zahl', 'regler', 'jahr', 'wo', 'ordnen', 'paare', 'menge', 'zeit', 'anteil'];
export const TITEL = { zahl: 'Zahl eintippen', regler: 'Schieberegler', jahr: 'Zeitreise', wo: 'Wo liegt das?', ordnen: 'Richtige Reihenfolge', paare: 'Was ist mehr?', menge: 'Wie viele sind im Glas?', zeit: 'Zeitgefühl', anteil: 'Augenmaß' };
// Frage = Wert | Einheit | kleinster | größter Wert auf dem Regler
export const REGLER = `Wie viel Prozent der Erdoberfläche sind von Wasser bedeckt?=71|%|0|100
Wie viel Prozent der Luft sind Stickstoff?=78|%|0|100
Wie viel Prozent der Luft sind Sauerstoff?=21|%|0|100
Aus wie viel Prozent Wasser besteht eine Gurke?=95|%|0|100
Aus wie viel Prozent Wasser besteht ein erwachsener Mensch ungefähr?=60|%|0|100
Wie viel Prozent von Deutschland sind ungefähr Wald?=32|%|0|100
Wie viel Prozent der Antarktis sind von Eis bedeckt?=98|%|0|100
Wie viel Prozent allen Wassers auf der Erde sind ungefähr Süßwasser?=3|%|0|100
Wie viel Prozent der Menschen sind ungefähr Linkshänder?=10|%|0|100
Wie viel Prozent der Energie verbraucht das Gehirn in Ruhe ungefähr?=20|%|0|100
Bei wie viel Grad schmilzt Schokolade ungefähr?=34|Grad|0|120
Wie heiß war die höchste je gemessene Lufttemperatur auf der Erde?=57|Grad|30|100
Wie kalt war es bei der tiefsten je gemessenen Temperatur in der Antarktis?=-89|Grad|-150|0
Um wie viel Grad steht der Schiefe Turm von Pisa ungefähr schief?=4|Grad|0|30
Wie schnell ist ein Gepard höchstens ungefähr?=110|Kilometer pro Stunde|20|220
Wie schnell rennt ein Strauß höchstens ungefähr?=70|Kilometer pro Stunde|10|150
Wie schnell ist ein Feldhase höchstens ungefähr?=70|Kilometer pro Stunde|10|150
Wie alt wurde Johann Sebastian Bach?=65|Jahre|20|110
Wie alt wurde Johann Wolfgang von Goethe?=82|Jahre|20|110
Wie alt wurde Wolfgang Amadeus Mozart?=35|Jahre|20|110
Wie alt wurde Königin Elisabeth die Zweite?=96|Jahre|40|120
Wie alt wurde der älteste Mensch, dessen Alter sicher belegt ist?=122|Jahre|80|160
Wie viele Tage dauert die Schwangerschaft einer Katze ungefähr?=65|Tage|10|250
Wie viele Zentimeter ist ein Fußballtor hoch?=244|Zentimeter|120|400
Wie viele Zentimeter ist ein Fußball im Durchmesser ungefähr?=22|Zentimeter|5|60
Wie viele Minuten braucht das Licht von der Sonne zur Erde ungefähr?=8|Minuten|1|60
Wie viele Knochen hat ein erwachsener Mensch?=206|Knochen|50|500
Wie viele Meter ist das Brandenburger Tor hoch?=26|Meter|5|100
Wie viele Meter hoch ist die Dresdner Frauenkirche?=91|Meter|20|200
Wie viele Meter hoch ist die Freiheitsstatue mit Sockel?=93|Meter|20|250`.split('\n').map(z => { const [, f, a, e, min, max] = /^(.+\?)=(-?\d+)\|(.+)\|(-?\d+)\|(-?\d+)$/.exec(z); return { f, a: +a, e, min: +min, max: +max }; });
// Aufsteigend sortierte Viererreihen
export const REIHEN = [
  ['Vom leichtesten zum schwersten', [['Maus', '20 Gramm'], ['Igel', '1 Kilo'], ['Dackel', '9 Kilo'], ['Wolf', '40 Kilo']]], ['Vom kleinsten zum größten Planeten', [['Merkur', '4.879 km'], ['Mars', '6.779 km'], ['Erde', '12.742 km'], ['Neptun', '49.244 km']]],
  ['Von der ältesten zur jüngsten Erfindung', [['Buchdruck', 'um 1450'], ['Dampflok', '1804'], ['Telefon', '1876'], ['Mikrowelle', '1946']]], ['Vom niedrigsten zum höchsten Berg', [['Brocken', '1.141 m'], ['Fichtelberg', '1.215 m'], ['Zugspitze', '2.962 m'], ['Mont Blanc', '4.806 m']]],
  ['Vom kürzesten zum längsten Fluss', [['Weser', '452 km'], ['Rhein', '1.230 km'], ['Donau', '2.850 km'], ['Nil', '6.650 km']]], ['Von der kleinsten zur größten Stadt', [['Zwickau', '87 Tausend'], ['Chemnitz', '250 Tausend'], ['Leipzig', '620 Tausend'], ['Hamburg', '1,9 Millionen']]],
  ['Vom kleinsten zum größten Land', [['Luxemburg', '2.586 km²'], ['Schweiz', '41.285 km²'], ['Deutschland', '357.600 km²'], ['Spanien', '505.990 km²']]], ['Vom ältesten zum jüngsten Spiel', [['Monopoly', '1935'], ['Uno', '1971'], ['Tetris', '1984'], ['Minecraft', '2011']]],
  ['Von der kürzesten zur längsten Schwangerschaft', [['Hamster', '16 Tage'], ['Katze', '65 Tage'], ['Mensch', '270 Tage'], ['Elefant', '660 Tage']]], ['Vom ältesten zum jüngsten Film', [['Schneewittchen', '1937'], ['König der Löwen', '1994'], ['Shrek', '2001'], ['Die Eiskönigin', '2013']]],
  ['Vom niedrigsten zum höchsten Bauwerk', [['Brandenburger Tor', '26 m'], ['Kölner Dom', '157 m'], ['Eiffelturm', '330 m'], ['Burj Khalifa', '828 m']]], ['Vom leichtesten zum schwersten Ball', [['Tischtennisball', '3 Gramm'], ['Tennisball', '58 Gramm'], ['Fußball', '430 Gramm'], ['Basketball', '620 Gramm']]],
  ['Von kalt nach heiß', [['Gefrierschrank', '−18 Grad'], ['Kühlschrank', '7 Grad'], ['Wohnzimmer', '21 Grad'], ['Menschlicher Körper', '37 Grad']]], ['Vom ältesten zum jüngsten Naschwerk', [['Coca-Cola', '1886'], ['Haribo', '1920'], ['Nutella', '1964'], ['Überraschungsei', '1974']]],
  ['Von langsam nach schnell', [['Schildkröte', 'unter 1 km/h'], ['Mensch beim Gehen', '5 km/h'], ['Pferd im Galopp', '60 km/h'], ['Gepard', '110 km/h']]], ['Vom wenigsten zum meisten Beine', [['Huhn', '2'], ['Hund', '4'], ['Biene', '6'], ['Spinne', '8']]],
  ['Von der Sonne aus nach außen', [['Venus', '2. Planet'], ['Erde', '3. Planet'], ['Jupiter', '5. Planet'], ['Saturn', '6. Planet']]], ['Vom ältesten zum jüngsten Internetdienst', [['Google', '1998'], ['Wikipedia', '2001'], ['YouTube', '2005'], ['Instagram', '2010']]],
].map(([f, L]) => ({ f: f + ' sortieren', L }));
// Vergleiche: vorne steht jeweils die richtige Antwort
export const PAARE2 = [['Was ist schwerer?', [['Nilpferd', 'Giraffe'], ['Basketball', 'Fußball'], ['Eisbär', 'Tiger'], ['Ein Liter Wasser', 'Ein Liter Öl'], ['Elefant', 'Nashorn'], ['Straußenei', 'Ananas']]], ['Was ist älter?', [['Coca-Cola', 'Nutella'], ['Freiheitsstatue', 'Eiffelturm'], ['Lego', 'Playmobil'], ['Micky Maus', 'Donald Duck'], ['YouTube', 'Instagram'], ['Milka', 'Haribo'], ['Kölner Dom', 'Neuschwanstein'], ['Fahrrad', 'Auto'], ['Fernseher', 'Computermaus']]], ['Was ist größer?', [['Spanien', 'Deutschland'], ['Österreich', 'Schweiz'], ['Italien', 'Griechenland'], ['Jupiter', 'Saturn'], ['Sachsen', 'Thüringen'], ['Österreich', 'Bayern'], ['Schweden', 'Norwegen'], ['Rügen', 'Usedom'], ['Grönland', 'Frankreich']]], ['Welche Stadt hat mehr Einwohner?', [['Leipzig', 'Dresden'], ['Hamburg', 'München'], ['Köln', 'Frankfurt'], ['Dresden', 'Chemnitz'], ['Stuttgart', 'Bremen'], ['Paris', 'Hamburg'], ['London', 'Berlin']]], ['Was ist schneller?', [['Wanderfalke im Sturzflug', 'Gepard'], ['Gepard', 'Löwe'], ['Hase', 'Mensch'], ['Licht', 'Schall'], ['Delfin', 'Mensch']]], ['Wer hat mehr Zähne?', [['Hund', 'Katze'], ['Hund', 'Mensch'], ['Mensch', 'Katze']]], ['Was ist länger?', [['Donau', 'Rhein'], ['Elbe', 'Weser'], ['Blauwal', 'Reisebus'], ['Ein Tag auf der Venus', 'Ein Tag auf der Erde'], ['Fußballfeld', 'Tennisplatz']]]].flatMap(([f, L]) => L.map(([a, b]) => ({ f, a, b })));
// Orte mit Breite und Länge
export const ORTE = Object.entries({ Berlin: [52.52, 13.4], Hamburg: [53.55, 9.99], München: [48.14, 11.58], Köln: [50.94, 6.96], 'Frankfurt am Main': [50.11, 8.68], Stuttgart: [48.78, 9.18], Dresden: [51.05, 13.74], Leipzig: [51.34, 12.37], Chemnitz: [50.83, 12.92], Zwickau: [50.72, 12.49], Plauen: [50.5, 12.14], Erfurt: [50.98, 11.03], Nürnberg: [49.45, 11.08], Hannover: [52.37, 9.73], Bremen: [53.08, 8.8], Rostock: [54.09, 12.14], Kiel: [54.32, 10.14], Magdeburg: [52.13, 11.63], Kassel: [51.31, 9.5], Freiburg: [48, 7.84], Saarbrücken: [49.24, 7], Aachen: [50.78, 6.08], Trier: [49.75, 6.64], Görlitz: [51.15, 14.99], Passau: [48.57, 13.46], Flensburg: [54.78, 9.44], Cottbus: [51.76, 14.33], Würzburg: [49.79, 9.95], Ulm: [48.4, 9.99], Regensburg: [49.02, 12.1], Dortmund: [51.51, 7.47], Münster: [51.96, 7.63], Konstanz: [47.66, 9.18], Wolfsburg: [52.42, 10.79], 'die Zugspitze': [47.42, 10.99], 'der Brocken': [51.8, 10.62], 'der Fichtelberg': [50.43, 12.95], 'Schloss Neuschwanstein': [47.56, 10.75], 'Kap Arkona': [54.68, 13.43], 'die Bastei in der Sächsischen Schweiz': [50.96, 14.07], Heidelberg: [49.41, 8.69], Lübeck: [53.87, 10.69] }).map(([o, [b, l]]) => ({ f: `Wo liegt ${o}?`, o, b, l }));
// Umriss von Deutschland, vereinfacht (Länge, Breite)
export const UMRISS = [[7, 53.35], [7.1, 53.6], [8, 53.7], [8.2, 53.4], [8.5, 53.55], [8.6, 53.88], [9.2, 53.87], [8.88, 54.05], [8.65, 54.3], [9, 54.5], [8.65, 54.9], [9.42, 54.82], [10, 54.6], [10.05, 54.42], [10.2, 54.35], [10.9, 54.35], [11.15, 54.42], [10.8, 54], [11.4, 53.95], [12.1, 54.18], [12.5, 54.47], [13.05, 54.38], [13.4, 54.68], [13.7, 54.3], [13.75, 54.15], [14.22, 53.92], [14.28, 53.7], [14.42, 53.3], [14.15, 52.95], [14.63, 52.6], [14.55, 52.3], [14.75, 52.05], [14.6, 51.8], [14.75, 51.55], [15.04, 51.28], [14.82, 50.87], [14.35, 51.02], [13.9, 50.78], [13.3, 50.6], [12.95, 50.4], [12.5, 50.38], [12.3, 50.18], [12.1, 50.3], [12.2, 50.1], [12.55, 49.9], [12.4, 49.75], [12.7, 49.4], [13.1, 49.25], [13.4, 48.98], [13.83, 48.78], [13.5, 48.55], [13.4, 48.35], [12.8, 48.17], [12.95, 47.95], [13, 47.7], [13.05, 47.48], [12.75, 47.65], [12.2, 47.6], [11.6, 47.58], [11.2, 47.4], [10.9, 47.5], [10.45, 47.55], [10.2, 47.28], [10.08, 47.52], [9.7, 47.55], [9.2, 47.67], [8.6, 47.72], [8.4, 47.58], [7.6, 47.58], [7.55, 48], [7.8, 48.5], [8.2, 48.97], [7.6, 49.08], [7, 49.13], [6.6, 49.3], [6.37, 49.47], [6.5, 49.8], [6.13, 50.1], [6.3, 50.5], [6.02, 50.75], [6.1, 51.12], [6.2, 51.45], [5.97, 51.82], [6.4, 51.85], [6.75, 51.92], [6.72, 52.1], [7.05, 52.25], [7.02, 52.42], [6.7, 52.52], [6.75, 52.64], [7.05, 52.66], [7.18, 53], [7.2, 53.25]];
export const KASTEN = { l0: 5.5, l1: 15.4, b0: 47, b1: 55.2 }, zuKarte = (b, l) => [(l - KASTEN.l0) / (KASTEN.l1 - KASTEN.l0), (KASTEN.b1 - b) / (KASTEN.b1 - KASTEN.b0)], vonKarte = (x, y) => [KASTEN.b1 - y * (KASTEN.b1 - KASTEN.b0), KASTEN.l0 + x * (KASTEN.l1 - KASTEN.l0)];
export const km = (b, l, c, m) => { const r = Math.PI / 180, p = Math.sin((c - b) * r / 2) ** 2 + Math.cos(b * r) * Math.cos(c * r) * Math.sin((m - l) * r / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(p))); };
export const JAHRE = FRAGEN.filter(q => q.e === 'Jahr'), ZAHLEN = FRAGEN.filter(q => q.e !== 'Jahr');
// Reglerbereich so legen, dass die Antwort nicht immer in der Mitte steht
export const spanne = (a, rnd) => { const s = a > 1850 ? 120 : a > 1600 ? 320 : 700, lo = Math.round((a - s * (.15 + rnd() * .7)) / 10) * 10; return [lo, Math.min(2026, lo + s)]; };
// Vertauschungen gegenüber der richtigen Reihenfolge: 0 bis 6
export const fehler = o => { let n = 0; for (let i = 0; i < o.length; i++) for (let j = 0; j < i; j++) if (o[j] > o[i]) n++; return n; };
export const lesen = (t, n) => { const o = String(t).split(',').map(Number); return o.length === n && new Set(o).size === n && o.every(v => Number.isInteger(v) && v >= 0 && v < n) ? o : null; };
// Abstände in Punkte: der Nächste 3, dann 2, dann 1; genau getroffen 2 extra
export function punkteFuer(D) { const L = Object.entries(D).filter(([, d]) => d !== null && isFinite(d)).map(([id, d]) => ({ id: +id, d })).sort((a, b) => a.d - b.d); return L.map(e => { const platz = L.findIndex(o => o.d === e.d); return { ...e, platz, pkt: Math.max(0, 3 - platz) + (e.d === 0 ? 2 : 0) }; }); }
export const folge = (n, rnd) => { const L = []; while (L.length < n) { const t = shuffle(ARTEN, rnd); if (L.length && t[0] === L[L.length - 1]) t.push(t.shift()); L.push(...t); } return L.slice(0, n); };
