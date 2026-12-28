import { mat, ball, cyl, part, tisch, torte } from './stage.js';
import { figur, beleben } from './figur.js';
import { hyp } from '../logic/util.js';
import { T } from './stage.js';
export function kuchen(g, x, z) { const G = new T.Group(); part(G, cyl(), mat('#fdfdfd', { roughness: .25 }), 0, .12, 0, 2, .16, 2); part(G, cyl(), mat('#fdfdfd', { roughness: .25 }), 0, .4, 0, .5, .6, .5); part(G, cyl(), mat('#fdfdfd', { roughness: .25 }), 0, .74, 0, 1.9, .1, 1.9); const t = torte(8); t.scale.setScalar(1.7); t.position.y = .75; G.add(t); G.position.set(x, 0, z); g.add(G); return G; }
// Figur weich zu ihrer Regelposition führen
export function folge(f, e, dt, y = 0) { const k = 1 - Math.exp(-28 * dt), ox = f.position.x, oz = f.position.z; if (hyp(e.x - ox, e.z - oz) > 4) f.position.set(e.x, y, e.z); else { f.position.x += (e.x - ox) * k; f.position.z += (e.z - oz) * k; f.position.y = y; } let d = e.dir - f.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); f.rotation.y += d * Math.min(1, dt * 14); beleben(f, dt, hyp(e.vx, e.vz)); }
export function ring(c, r = .75) { const m = new T.Mesh(new T.RingGeometry(r * .78, r, 36), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = .03; m.userData.own = true; return m; }
export function puppe(g, p, s = .85, animal = p.animal) { const f = figur(animal, p.color); s *= g.sonder?.gross || 1; f.scale.setScalar(s); g.stage.world.add(f); f.add(ring(p.color, .8)); g.stage.tag(p.id, p.name, p.color, p.bot); return f; }
export const kopf = (g, id, f, y) => g.stage.tags.get(id).p.set(f.position.x, f.position.y + y, f.position.z);
// Alle in einer Reihe auf Zuckerwürfeltürmen
export function reihe(g, list, y0 = 0) {
  const st = g.stage, n = list.length, gap = Math.min(3.6, 17 / n), o = list.map((id, i) => { const p = g.p(id), x = (i - (n - 1) / 2) * gap, t = part(st.world, new T.BoxGeometry(1, 1, 1), mat('#ffffff', { roughness: .85 }), x, 0, .6, 2.1, .01, 2.1), r = part(st.world, new T.BoxGeometry(1, 1, 1), mat(p.color), x, 0, .6, 2.14, .01, 2.14); const f = puppe(g, p, 1.2); f.position.set(x, 0, .6); return { id, f, t, r, h: y0, soll: y0, jump: 0, v: 0, spin: 0 }; });
  return { o, draw(dt) { for (const e of o) { const alt = e.h; e.h += (e.soll - e.h) * Math.min(1, dt * 5); e.t.scale.y = Math.max(.01, e.h); e.t.position.y = e.h / 2; e.t.visible = e.r.visible = e.h > .04; e.r.scale.y = e.h > .3 ? .3 : .01; e.r.position.y = Math.max(0, e.h - .35); e.v -= 28 * dt; e.jump = Math.max(0, e.jump + e.v * dt); if (!e.jump) { if (e.hop) { e.v = 7.5; e.f.userData.squash = .6; } else e.v = 0; } e.f.position.y = e.h + e.jump; beleben(e.f, dt, 0); kopf(g, e.id, e.f, 2.75); void alt; } } };
}
export function podest(g, R) {
  tisch(g.stage, 19, 6); const by = [...R].reverse(), order = []; R.forEach((e, i) => i % 2 ? order.push(e.id) : order.unshift(e.id)); const w = reihe(g, order), max = Math.max(1, ...R.map(e => e.s)); g.stage.frame([-9.6, 9.6, -2.5, 3.2, 7.4], { t: .13, b: .27 }, .42);
  return { order, draw: w.draw, async auf() { g.sound.play('trommel'); await g.wait(1.3, w.draw); for (const e of by) { const o = w.o.find(x => x.id === e.id); o.soll = .5 + (4 - Math.min(4, e.place)) * .95 * (.6 + .4 * e.s / max); g.sound.play('gut'); await g.wait(.75, w.draw); } for (const e of R) if (!e.place) w.o.find(x => x.id === e.id).hop = true; } };
}
