// KP_BASIS setzt die jeweilige Seite, sie zeigt auf den Hauptordner
export const BASIS = new URL(window.KP_BASIS || './', location.href.split('#')[0]).href;
// Farben und Figuren, gemeinsam für iPad und Handy
export const COLORS = [{ n: 'Rot', c: '#e5324b' }, { n: 'Blau', c: '#2474e5' }, { n: 'Grün', c: '#1f9d55' }, { n: 'Lila', c: '#8e44c9' }, { n: 'Orange', c: '#f58a07' }];
export const ANIMALS = [['maus', 'Maus'], ['hase', 'Hase'], ['igel', 'Igel'], ['frosch', 'Frosch'], ['ente', 'Ente'], ['schwein', 'Schwein'], ['baer', 'Bär'], ['fuchs', 'Fuchs']];
export const pic = a => `${BASIS}img/${ANIMALS.some(x => x[0] === a) ? a : 'maus'}.png`;
// Malen, gemeinsam für iPad und Handy. s: {c Farbe, w Breite, p [x,y,...] in Tausendsteln}, px: Kantenlänge
export const STIFTE = ['#22182c', '#e5324b', '#2474e5', '#1f9d55', '#ffc21a', '#f58a07', '#8b5a34', '#f28ca0'];
export function strich(x, s, px, from = 0) { x.strokeStyle = STIFTE[s.c]; x.lineWidth = s.w * px / 1000; x.lineCap = x.lineJoin = 'round'; const p = s.p, k = px / 1000, a = Math.max(0, from - 2); x.beginPath(); x.moveTo(p[a] * k, p[a + 1] * k); for (let i = a; i < p.length; i += 2) x.lineTo(p[i] * k + .01, p[i + 1] * k); x.stroke(); }
export function bild(x, S, px) { x.fillStyle = '#fff'; x.fillRect(0, 0, px, px); for (const s of S) strich(x, s, px); }
export const speise = n => `${BASIS}img/speise-${n}.png`;
