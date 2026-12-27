// Chaosküche: Der Auftrag steht auf deinem Handy, der Knopf dafür meist auf einem anderen.
import { shuffle } from './util.js';
export const DINGE = `Mehl|Mehl rein!;Zucker|Zucker streuen!;Eier|Eier aufschlagen!;Butter|Butter schmelzen!;Milch|Milch eingießen!;Salz|Eine Prise Salz!;Zimt|Zimt drüber!;Nudeln|Nudeln kochen!;Reis|Reis waschen!;Zwiebel|Zwiebel hacken!;Kochlöffel|Mit dem Kochlöffel rühren!;Schneebesen|Mit dem Schneebesen schlagen!;Nudelholz|Teig mit dem Nudelholz rollen!;Sieb|Alles durchs Sieb!;Reibe|Käse über die Reibe!;Messer|Messer wetzen!;Pfanne|Pfanne schwenken!;Deckel|Deckel drauf!;Ofen|Ofen vorheizen!;Kühlschrank|Kühlschrank zu!;Wasserhahn|Wasserhahn aufdrehen!;Spülmaschine|Spülmaschine an!;Müll|Müll rausbringen!;Dunstabzug|Dunstabzug an!;Gurke|Gurke schälen!;Tomate|Tomate schneiden!;Karotte|Karotte raspeln!;Kartoffel|Kartoffel stampfen!;Honig|Honig träufeln!;Sahne|Sahne steif schlagen!;Schokolade|Schokolade naschen!;Vanille|Vanille auskratzen!;Hefe|Hefe zerbröseln!;Petersilie|Petersilie zupfen!;Knoblauch|Knoblauch pressen!;Zitrone|Zitrone ausquetschen!;Topflappen|Topflappen holen!;Schürze|Schürze umbinden!;Eieruhr|Eieruhr stellen!;Serviette|Serviette falten!`.split(';').map(z => { const [name, ruf] = z.split('|'); return { name, ruf }; });
export const GERICHTE = ['Pfannkuchen', 'Nudelauflauf', 'Hochzeitstorte'], VOLL = 8;
export const ziel = (n, stufe) => [6 + 3 * n, 7 + 4 * n, 8 + 5 * n][stufe], frist = stufe => [14, 12, 10][stufe], tasten = n => n === 2 ? 6 : n === 3 ? 5 : 4;
export function create(ids, stufe, rnd) {
  const k = tasten(ids.length), L = shuffle(DINGE, rnd), s = { ids, stufe, rnd, ziel: ziel(ids.length, stufe), fertig: 0, hitze: 0, ev: [], brett: {}, auftrag: {}, taten: Object.fromEntries(ids.map(i => [i, 0])) };
  ids.forEach((id, i) => { s.brett[id] = L.slice(i * k, i * k + k); }); for (const id of ids) neu(s, id); return s;
}
function neu(s, id, da = () => true) {
  const alle = s.ids.filter(da).flatMap(o => s.brett[o].map(d => ({ o, d }))).filter(e => !Object.values(s.auftrag).some(a => a?.d === e.d)), fremd = alle.filter(e => e.o !== id), eigen = alle.filter(e => e.o === id), L = fremd.length && (s.rnd() < .8 || !eigen.length) ? fremd : eigen;
  const w = L[s.rnd() * L.length | 0]; s.auftrag[id] = w ? { d: w.d, o: w.o, t: frist(s.stufe), max: frist(s.stufe), nr: (s.auftrag[id]?.nr || 0) + 1 } : null;
}
export function press(s, id, i, da) {
  const d = s.brett[id]?.[i]; if (!d) return null; const fuer = s.ids.find(o => s.auftrag[o]?.d === d);
  if (fuer === undefined) { s.hitze += .5; s.ev.push({ k: 'falsch', id }); return false; }
  s.fertig++; s.taten[id]++; s.ev.push({ k: 'gut', id, fuer, d }); s.auftrag[fuer].d = null; neu(s, fuer, da); return true;
}
// 'gut' = Gericht fertig, 'aus' = übergekocht
export function step(s, dt, da = () => true) {
  for (const id of s.ids) { const a = s.auftrag[id]; if (!da(id)) continue; if (!a || !da(a.o)) { neu(s, id, da); continue; } a.t -= dt; if (a.t <= 0) { s.hitze++; s.ev.push({ k: 'spaet', id }); a.d = null; neu(s, id, da); } }
  return s.fertig >= s.ziel ? 'gut' : s.hitze >= VOLL ? 'aus' : null;
}
