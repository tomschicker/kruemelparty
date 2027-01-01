// Gemeinsamer Ablauf für Bewegungsspiele: Figuren aufstellen, herunterzählen, Schritte rechnen, zeichnen
import { ANIMALS } from '../look.js'; import { TEAMS } from '../logic/team.js'; import { ring } from './buehne.js'; import { tuetenspiel, gross } from './wuerze.js'; import { folge, puppe, kopf, krone } from './buehne.js';
// Mannschaft: Farbe des Pullis zeigt das Team, Zusatzspieler bekommen freie Tiere
export function mannschaft(g, L) { const frei = ANIMALS.map(a => a[0]).filter(a => !g.players.some(p => p.animal === a)); return Object.fromEntries(L.map(e => { const p = g.p(e.id); return [e.id, { id: e.id, team: e.team, bot: e.bot, name: p ? p.name : ['Toffee', 'Nougat'][e.id - 5] || 'Computer', animal: p ? p.animal : frei.shift() || 'maus', color: TEAMS[e.team].c }]; })); }
export async function arena(g, { s, step, P, scale = 1, hoehe = 2.2, y, extra, ereignis, stand, pose, bereit, ohneKrone, feld = [15, 9] }) {
  const tu = tuetenspiel(g, s, feld);
  const st = g.stage, F = {}; for (const t of [...st.tags.keys()]) st.untag(t); for (const e of s.ents) { const f = F[e.id] = puppe(g, P[e.id], scale); f.position.set(e.x, 0, e.z); f.rotation.y = e.dir || 0; } bereit?.(F);
  const draw = dt => { for (const e of s.ents) { const f = F[e.id]; folge(f, e, dt, y ? y(e) : 0); pose?.(e, f, dt); kopf(g, e.id, f, hoehe * scale * gross(g)); } extra?.(dt, F); tu?.bild(dt); if (!ohneKrone && !st.schwach) krone(g, F, dt); }; draw(.016); await g.count(draw);
  await g.sim((inp, dt) => { const ende = step(s, inp, dt); tu?.schritt(dt); for (const e of s.ev) ereignis(e, F, P[e.id]); stand?.(dt); return ende; }, draw); return { F, draw };
}
export { ring };
