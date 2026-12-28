// Kulissen: aufwendige, unbewegte Landschaften aus wenigen großen Netzen. Jedes Gerät baut sie selbst (spiegel.js schickt nur den Namen)
import { T } from './figur.js'; import { setGrob } from './bau.js'; import { stadion, rund, fussball } from './k-stadion.js'; import { suessland, stand, lok, wagen, boot } from './k-suessland.js'; import { piste, kistchen, golfbahn } from './k-bahnen.js'; import { lagerfeuer, kartoffel, parcours, pferd, lampe, bankhaus, suchlicht } from './k-neu.js'; import { gespenst } from './k-geister.js'; import { klavier, falltueren, theater } from './k-raten.js'; import { umgebung, glas } from './k-umgebung.js';
const BAUTEN = { stadion, rund, fussball, suessland, stand, lok, wagen, boot, piste, kistchen, golfbahn, umgebung, glas, lagerfeuer, kartoffel, parcours, pferd, lampe, bankhaus, suchlicht, gespenst, klavier, falltueren, theater };
export function kulisse(st, name, a = {}, vater) {
  const G = new T.Group(); G.userData = { kulisse: [name, a], sch: null }; if (!Object.hasOwn(BAUTEN, name)) return G; setGrob(st.schwach); BAUTEN[name](st, G, a); (vater || st.world).add(G); st.kulissen.push(G); return G;
}
