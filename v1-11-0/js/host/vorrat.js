// Zieht Fragen und Wörter so, dass erst alles einmal dran war, auch über mehrere Spielabende hinweg
import { store } from '../net.js'; import { shuffle } from '../logic/util.js';
const kurz = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }, text = e => typeof e === 'string' ? e : e.f || (Array.isArray(e) ? e.join() : JSON.stringify(e));
export function zieh(name, alle, n = 1) {
  let war; try { war = new Set(JSON.parse(store.get('dran-' + name) || '[]')); } catch { war = new Set(); } let frei = alle.filter(e => !war.has(kurz(text(e)))); const out = [];
  while (out.length < n) { if (!frei.length) { war = new Set(out.map(e => kurz(text(e)))); frei = alle.filter(e => !out.includes(e)); if (!frei.length) break; } const e = shuffle(frei)[0]; out.push(e); frei.splice(frei.indexOf(e), 1); war.add(kurz(text(e))); }
  store.set('dran-' + name, JSON.stringify([...war])); return n === 1 ? out[0] : out;
}
