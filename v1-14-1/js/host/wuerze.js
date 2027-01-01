// Zieht vor jeder Partie Schauplatz, Sonderregel und Varianten, so dass sich nichts schnell wiederholt
import { SONDER, ORTE, passende, stelle, tueten, tuetenSchritt, TUETE } from '../logic/sonder.js'; import { store } from '../net.js'; import { rng, shuffle } from '../logic/util.js'; import { zieh } from './vorrat.js'; import { T, mat, ball, part } from './stage.js';
import { BAELLE } from '../logic/fuss.js'; import { ARTEN as VO } from '../logic/voelker.js'; import { ARTEN as HO } from '../logic/hockey.js'; import { ARTEN as RI } from '../logic/riese.js'; import { ARTEN as OR } from '../logic/orangen.js'; import { ARTEN as SC } from '../logic/schlacht.js'; import { ARTEN as KA } from '../logic/kartoffel.js'; import { ARTEN as KI } from '../logic/kissen.js'; import { ARTEN as KL } from '../logic/klecks.js'; import { PLATTEN } from '../logic/kante.js'; import { LAEUFE } from '../logic/lauf.js'; import * as RU from '../logic/ruhe.js'; import { ansage } from './ding.js';
const VAR = { fuss: BAELLE, voelker: VO, hockey: HO, riese: RI, orangen: OR, schlacht: SC, kartoffel: KA, kissen: KI, klecks: KL, kante: PLATTEN, lauf: LAEUFE, poker: RU.POKER, dieb: RU.DIEB, flunker: RU.FLUNKER, auktion: RU.AUKTION, gedanke: RU.GEDANKE, wer: RU.WER, post: RU.POST, maeuse: RU.MAEUSE, panto: RU.PANTO, kostuem: RU.KOSTUEM, quatsch: RU.QUATSCH }, BELAG = ['rasen', 'schnee', 'sand', 'neon', 'herbst'], STADION = ['fuss', 'voelker', 'fahne', 'hockey'];
export function wuerzen(g, id, thema) {
  const neu = store.get('kennt-' + id) !== '1'; store.set('kennt-' + id, '1'); const S = passende(id); g.sonder = !neu && S.length && Math.random() < .62 ? zieh('sonder-' + id, S) : null; stelle(g.sonder); g.vs = null; if (VAR[id]) { const L = VAR[id].filter(a => g.players.length > 2 || a.ab !== 3), n = Math.min(3, L.length); g.vs = [].concat(zieh('var-' + id, L, n)); if (neu) g.vs = [L[0], ...shuffle(L.slice(1))].slice(0, 3); }
  g.belag = STADION.includes(id) ? (g.sonder?.id === 'eis' ? 'schnee' : zieh('belag', BELAG)) : null; const O = ORTE[id]; g.ort = O ? (g.sonder?.thema || zieh('ort-' + id, O)) : thema; const z = g.zwang; if (z) { // nur zum Testen
    if ('sonder' in z) stelle(g.sonder = SONDER.find(s => s.id === z.sonder) || null); if (z.v && VAR[id]) g.vs = [VAR[id].find(a => a.id === z.v), ...VAR[id]]; if (z.ort) g.ort = z.ort; if (z.belag) g.belag = z.belag; }
  return id === 'kante' ? null : g.ort;
}
// Zeilen für die Regelkarte
export const heute = g => [g.vs && g.vs[0].id !== 'normal' && !['ring', 'bunt'].includes(g.vs[0].id) && g.vs[0], g.sonder].filter(Boolean).map(v => [v.name, v.text]);
export const v = (g, r = 0) => g.vs ? g.vs[r % g.vs.length] : undefined;
// Ruhige Spiele: Variante des Abschnitts holen und ansagen, wenn sie neu ist
export async function abschnitt(g, i, draw, klein = 'Neue Regel') { const V = v(g, i) || { id: 'normal' }; if (i > 0 && V.id !== 'normal' && v(g, i - 1) !== V) await ansage(g, klein, V, draw, 2.6); return V; }
export const gross = g => g.sonder?.gross || 1;
export { SONDER, stelle };
// Wundertüten in der Arena
export function tuetenspiel(g, s, feld) {
  if (!g.sonder?.tueten) return null; const st = g.stage, q = tueten(feld[0], feld[1], rng(Math.random() * 1e9)), G = new T.Group(); part(G, new T.BoxGeometry(1, 1, 1), mat('#8e44c9', { roughness: .4 }), 0, .5, 0, .8, 1, .5); for (let i = 0; i < 6; i++) part(G, ball(), mat(['#ff5d75', '#ffd23f', '#6cc3ff', '#7bd88f', '#ff8fb8', '#ffb03d'][i]), Math.cos(i * 1.047) * .26, 1.08, Math.sin(i * 1.047) * .16, .15); part(G, ball(), mat('#ffd23f'), 0, .5, .27, .2, .2, .05); G.visible = false; st.world.add(G); let z = 0;
  return { schritt(dt) { tuetenSchritt(q, s.ents, dt); for (const e of q.ev) { if (e.k === 'da') { g.sound.play('hol'); st.puff(e.x, .6, e.z, '#c9a8ff', 10, 3); st.text(e.x, 2.4, e.z, 'Wundertüte!', '#8e44c9'); } else { g.sound.play('gross'); st.puff(e.x, .8, e.z, '#ffd23f', 16, 5); st.text(e.x, 3, e.z, TUETE[e.art], g.p(e.id)?.color || '#8e44c9'); g.buzz(e.id, 80); } } }, bild(dt) { z += dt; G.visible = !!q.d; if (q.d) { G.position.set(q.d.x, .15 + Math.abs(Math.sin(z * 3)) * .35, q.d.z); G.rotation.y = z * 1.8; } for (const e of s.ents) if (e.wt > 0 && Math.random() < dt * 9) st.puff(e.x, .3, e.z, e.tempo > 1.2 ? '#ffd23f' : e.tempo < .8 ? '#b8703a' : '#bfeaff', 1, 1.5); } };
}
