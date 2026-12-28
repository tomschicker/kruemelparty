import { zieh } from './vorrat.js'; import * as L from '../logic/torte.js';
import { T, mat, ball, cone, cyl, part, torte } from './stage.js'; import { puppe, kopf } from './buehne.js'; import { beleben } from './figur.js'; import { kulisse } from './kulisse.js';
const SITZ = [[-11.7, 2.6], [11.7, 2.6], [-11.7, -2.8], [11.7, -2.8], [0, 8.1]];
function tablett(g, i) {
  if (!g.stage.r.flach) kulisse(g.stage, 'umgebung', { thema: 'himmel', w: 22, h: 13 });
  const st = g.stage, l = L.LEVELS[i], G = new T.Group(), wood = mat('#f3dcb4', { roughness: .8 }), R = mat('#e5324b', { roughness: .5 }), box = new T.BoxGeometry(1, 1, 1); G.userData.k = [];
  const s = new T.Shape(); s.moveTo(-L.W / 2, -L.H / 2); s.lineTo(L.W / 2, -L.H / 2); s.lineTo(L.W / 2, L.H / 2); s.lineTo(-L.W / 2, L.H / 2); s.closePath(); for (const h of l.holes) { const p = new T.Path(); p.absarc(h.x, -h.z, h.r, 0, 6.2832, true); s.holes.push(p); } const m = st.own(new T.Mesh(new T.ExtrudeGeometry(s, { depth: .4, bevelEnabled: false, curveSegments: 30 }), wood.clone())); m.rotation.x = -Math.PI / 2; m.position.y = -.4; m.receiveShadow = m.castShadow = true; G.add(m);
  for (const h of l.holes) { const t = part(G, new T.TorusGeometry(1, .07, 8, 36), mat('#2d1a3e'), h.x, .02, h.z, h.r, h.r, h.r, Math.PI / 2); t.castShadow = false; const d = part(G, cyl(), mat('#2d1a3e'), h.x, -.45, h.z, h.r * 1.02, .06, h.r * 1.02); d.castShadow = false; }
  for (const [x, z, w, h] of [[0, -L.H / 2 - .2, L.W + .8, .4], [0, L.H / 2 + .2, L.W + .8, .4], [-L.W / 2 - .2, 0, .4, L.H], [L.W / 2 + .2, 0, .4, L.H]]) part(G, box, R, x, .1, z, w, 1, h); for (const b of l.walls) part(G, box, mat('#c98344'), b.x, .4, b.z, b.w, .8, b.h);
  part(G, cyl(), mat('#ffffff', { roughness: .25 }), l.goal.x, .05, l.goal.z, 1.3, .1, 1.3); part(G, new T.TorusGeometry(1.15, .06, 8, 40), mat('#1f9d55'), l.goal.x, .11, l.goal.z, 1, 1, 1, Math.PI / 2); for (const c of l.save) { const f = part(G, cyl(), mat('#ffc93c'), c.x, .012, c.z, .6, .02, .6); f.castShadow = false; G.userData.k.push(f); }
  G.userData.ki = l.kirschen.map(c => { const q = new T.Group(); part(q, ball(), mat('#e5324b', { roughness: .15 }), 0, .45, 0, .34); part(q, new T.CylinderGeometry(.03, .03, .6, 6), mat('#1f9d55'), .1, .95, 0, 1, 1, 1, 0, 0, -.3); q.position.set(c.x, 0, c.z); G.add(q); return q; }); const t = G.userData.t = torte(L.SLICES); t.scale.setScalar(.86); t.position.set(l.start.x, 0, l.start.z); G.add(t); st.world.add(G); return G;
}
export function setup(g) { g.tw = [].concat(zieh('tablett', L.LEVELS.map((_, i) => i), g.kurz ? 1 : 3)); g.stage.frame([-13, 13, -7.4, 8.6, .8], { t: .12, b: .02 }, 1.12); g.tb = tablett(g, g.tw[0]); }
export async function play(g) {
  const st = g.stage, res = []; let q = 0; g.sound.music('ruhe');
  const wahl = g.tw; for (let q_ = 0; q_ < wahl.length; q_++) { const i = wahl[q_];
    if (q_) { st.clear(); g.tb = tablett(g, i); } const s = L.create(i, g.players), G = g.tb, t = G.userData.t, F = {}, A = {}; for (const p of g.players) { const [x, z] = SITZ[p.id], f = F[p.id] = puppe(g, p, 1.05); f.position.set(x, 0, z); f.rotation.y = Math.atan2(-x, -z + (z > 6 ? 16 : 0)) ; const a = A[p.id] = new T.Group(); a.userData.sch = null; part(a, cone(), mat(p.color), 0, 0, 1.2, .32, .7, .32, Math.PI / 2); a.position.set(x, .4, z); st.world.add(a); }
    g.hud(true, {}); g.info(s.L.name); g.padAll({ s: 'stick', title: 'Kippt das Tablett!', note: `Knopf halten: ${L.need(g.players.length)} von ${g.players.length} bremsen`, btn: 'Bremsen' });
    const draw = dt => {
      G.rotation.x = s.tz * .17; G.rotation.z = -s.tx * .17; t.position.x = s.x; t.position.z = s.z; if (s.down > 0) { const h = s.hole; t.position.set(h.x, -Math.pow(1.1 - s.down, 2) * 14, h.z); t.rotation.x += dt * 5; t.visible = s.down > .3; } else { t.visible = true; t.position.y = 0; t.rotation.x = 0; t.rotation.y += s.vx * dt * .25; } t.userData.st.forEach((e, k) => { e.visible = k < Math.max(1, s.slices); });
      s.kirschen.forEach((c, k) => { const m = G.userData.ki[k]; m.visible = !c.got; m.rotation.y += dt * 2; }); s.L.save.forEach((c, k) => { G.userData.k[k].material = mat((s.si ?? -1) >= k ? '#1f9d55' : '#ffc93c'); });
      for (const p of g.players) { const [x, y] = s.votes[p.id] || [0, 0], a = A[p.id], l = Math.hypot(x, y), f = F[p.id]; a.visible = l > .15; a.rotation.y = Math.atan2(x, y); a.scale.setScalar(.7 + l * .6); f.userData.squash = s.held[p.id] ? .7 : f.userData.squash; beleben(f, dt, 0); kopf(g, p.id, f, 2.35); }
    };
    draw(.016); await g.count(draw); let was = 0;
    await g.sim((inp, dt) => {
      const end = L.step(s, inp, dt); for (const e of s.ev) { g.sound.play({ dong: 'dong', halt: 'halt', loch: 'loch', kirsche: 'kirsche', saved: 'gut', neu: 'nimm', ziel: 'gross' }[e.k]); if (e.k === 'loch') { st.shake = .4; st.text(e.x, 1.5, e.z, s.slices ? 'Ein Stück weg!' : 'Autsch!', '#e5324b'); for (const p of g.humans) g.buzz(p.slot, 150); } if (e.k === 'kirsche') st.text(e.x, 1.5, e.z, 'Kirsche!', '#e5324b'); if (e.k === 'saved') st.text(e.x, 1.5, e.z, 'Zwischenstand!', '#1f9d55'); if (e.k === 'halt') { st.puff(s.x, .1, s.z, '#ffffff', 5); } }
      const h = Object.values(s.held).filter(Boolean).length; if (h !== was) { was = h; } g.info(`${s.L.name}: ${s.slices} von ${L.SLICES} Stücken${h ? `, ${h} bremsen` : ''}`); g.time(s.t); return end;
    }, draw);
    const n = L.stars(s); res.push(n); q += n; for (const p of g.players) g.stat(p.id, 'bremse', s.help[p.id]); g.big(s.done ? ['', 'Geschafft!', 'Lecker!', 'Perfekt!'][n] : 'Zeit ist um!', 1.8); g.sound.play(s.done ? 'tusch' : 'schlecht'); if (s.done) { t.position.set(s.L.goal.x, 0, s.L.goal.z); st.puff(s.L.goal.x, 1, s.L.goal.z, '#ffc93c', 14, 5); } g.padAll({ s: 'wait', title: s.done ? 'Torte serviert!' : 'Zeit ist um!', text: `${n} von 3 Sternen auf diesem Tablett` }); await g.wait(2.2, dt => { beleben(F[g.players[0].id], dt); });
  }
  const d = res.filter(Boolean).length; if (g.kurz) return { stars: q, title: q ? 'Torte serviert!' : 'Heute gibt es Krümel', text: `${q} von 3 Sternen` }; return { stars: Math.round(q / 3), title: d === 3 ? 'Alle Torten serviert!' : d ? `${d} von 3 Torten serviert` : 'Heute gibt es Krümel', text: `Zusammen ${q} von 9 Sternen` };
}
