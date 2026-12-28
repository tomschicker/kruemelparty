import * as L from '../logic/kante.js'; import { rng, hyp } from '../logic/util.js';
import { T, mat, ball, cyl, part } from './stage.js'; import { folge, puppe, kopf } from './buehne.js'; import { beleben } from './figur.js'; import { kulisse } from './kulisse.js'; import { v } from './wuerze.js'; import { ansage } from './ding.js'; import { zieh } from './vorrat.js'; import { ORTE } from '../logic/sonder.js';
const PLATTE = { himmel: ['#eaf6fb', '#6cc3e0'], vulkan: ['#fff1e2', '#f0835a'], eis: ['#ffffff', '#7fb8f2'], all: ['#f0ecff', '#8f7fe0'], strand: ['#fff8e6', '#ff9f5e'] };
const RAD = [7.4, 6.2, 5, 3.8, 2.6];
function platte(st, thema = 'himmel', V = {}) {
  if (!st.r.flach) kulisse(st, 'umgebung', { thema, w: 16, h: 15 });
  const rings = RAD.map((r, i) => { // Ringe mit Deckel, Außen- und Innenwand, damit einzelne wegbrechen können
    const q = RAD[i + 1] || 0, G = new T.Group(), M = new T.MeshStandardMaterial({ color: (PLATTE[thema] || PLATTE.himmel)[i % 2 ? 0 : 1], roughness: .85, side: T.DoubleSide }), add = (g, y, rx) => { const m = st.own(new T.Mesh(g, M)); m.position.y = y; m.rotation.x = rx; m.castShadow = m.receiveShadow = true; G.add(m); };
    add(q ? new T.RingGeometry(q, r - .02, 72) : new T.CircleGeometry(r - .02, 72), 0, -Math.PI / 2); add(new T.CylinderGeometry(r - .02, r - .02, .85, 72, 1, true), -.425, 0); if (q) add(new T.CylinderGeometry(q, q, .85, 72, 1, true), -.425, 0); st.world.add(G); return G; });
  part(rings[4], cyl(), mat(V.id === 'loch' ? '#1c0f2e' : V.id === 'magnet' ? '#8e44c9' : '#e5324b'), 0, .06, 0, V.id === 'loch' ? 1.5 : V.id === 'magnet' ? 2 : 1.1, .02, V.id === 'loch' ? 1.5 : V.id === 'magnet' ? 2 : 1.1); if (V.id === 'loch') part(rings[4], new T.TorusGeometry(1.55, .14, 10, 40), mat('#ff8fb8'), 0, .08, 0, 1, 1, 1, Math.PI / 2); part(rings[4], cyl(), mat('#c98344'), 0, -3.4, 0, .9, 5.2, .9); return rings;
}
export function setup(g) { g.stage.frame([-9.6, 9.6, -8.2, 8.6, 1.2], { t: .13, b: .02 }); g.kr = platte(g.stage, g.ort, v(g)); }
export async function play(g) {
  const sum = Object.fromEntries(g.players.map(p => [p.id, 0])), st = g.stage, N = g.kurz ? 1 : 3; g.sound.music('wild');
  for (let r = 0; r < N; r++) {
    const V = v(g, r); if (r) { st.clear(); g.kr = platte(st, g.sonder?.thema || zieh('ort-kante', ORTE.kante), V); g.hud(true, sum); await ansage(g, `Runde ${r + 1} von ${N}`, V, null, 2); } const holz = V.id === 'kreisel' ? new T.Group() : null; if (holz) { part(holz, cyl(), mat('#e0a563'), 0, .5, 0, .32, L.R0 * 1.7, .32, Math.PI / 2); for (const q of [-1, 1]) { part(holz, cyl(), mat('#e5324b'), 0, .5, q * L.R0 * .95, .14, 1.2, .14, Math.PI / 2); part(holz, ball(), mat('#e5324b'), 0, .5, q * (L.R0 * .95 + .6), .2); } st.world.add(holz); } const s = L.create(g.players, rng(Math.random() * 1e9), V), F = {}, S = {}, cubes = new Map(), rings = g.kr; let broke = 0;
    for (const e of s.ents) { const p = g.p(e.id); F[e.id] = puppe(g, p, 1.05); F[e.id].position.set(e.x, 0, e.z); const u = S[e.id] = new T.Group(); part(u, cyl(), mat('#ffffff', { roughness: .25 }), 0, -.1, 0, 1.15, .12, 1.15); part(u, ball(), mat(p.color), 0, -.25, 0, .8, .25, .8); u.visible = false; st.world.add(u); }
    g.hud(true, sum); g.info(N > 1 ? `Runde ${r + 1} von ${N}` : ''); g.padAll({ s: 'stick', title: 'Schubs sie runter!', note: 'Bleib auf dem Tisch', btn: 'Rempeln', cd: 1.5 });
    const draw = dt => {
      const tz = -s.kx * .02, tx = s.kz * .02; if (V.id === 'kipp') rings.forEach((w, i) => { if (i >= broke) { w.rotation.x = tx; w.rotation.z = tz; } }); if (holz) { holz.rotation.y = s.hw; holz.scale.z = Math.max(.3, s.R / L.R0); }
      for (const e of s.ents) { const f = F[e.id], u = S[e.id]; if (e.out && !e.rim) { f.position.x += e.vx * dt * .5; f.position.z += e.vz * dt * .5; f.position.y = -16 * e.fall * e.fall; f.rotation.x += dt * 7; } else if (e.rim) { if (!u.visible) { u.visible = true; f.rotation.x = 0; f.position.set(e.x, 0, e.z); st.puff(e.x, .3, e.z); } folge(f, e, dt, .1 + Math.sin(s.t * 3 + e.id) * .12); u.position.copy(f.position); } else { folge(f, e, dt, e.x * Math.sin(tz) - e.z * Math.sin(tx)); if (e.dash) f.userData.body.rotation.x = .5; } kopf(g, e.id, f, 2.35); st.tags.get(e.id).hide = e.out && !e.rim; }
      for (const c of s.cubes) { let m = cubes.get(c.n); if (!m) { m = part(st.world, new T.BoxGeometry(.7, .7, .7), mat('#ffffff', { roughness: .9 }), c.x, .6, c.z, 1); cubes.set(c.n, m); } m.position.set(c.x, .6, c.z); m.rotation.x += dt * 9; m.rotation.z += dt * 7; } for (const [n, m] of cubes) if (!s.cubes.some(c => c.n === n)) { st.puff(m.position.x, .6, m.position.z, '#ffffff', 5); m.removeFromParent(); cubes.delete(n); }
      const w = rings[broke]; if (w && broke < 4) { w.position.x = s.warn ? Math.sin(s.t * 70) * .07 : 0; w.position.z = s.warn ? Math.cos(s.t * 61) * .07 : 0; } if (s.R < L.MIN) rings[4].scale.set(s.R / L.MIN, 1, s.R / L.MIN);
    };
    draw(.016); await g.count(draw); let warn = false;
    await g.sim((inp, dt) => {
      const end = L.step(s, inp, dt); if (s.warn !== warn) { warn = s.warn; if (warn) g.sound.play('warn'); }
      for (const e of s.ev) { if (e.k === 'bums') { g.sound.play('bums', e.v); if (e.v > 8) { st.shake = .3; st.puff(e.x, .9, e.z, '#ffffff', 6); } } else if (e.k === 'sturz') { g.sound.play('sturz'); g.buzz(e.id, 250); st.text(e.x, 1.5, e.z, 'Uaaah!', g.p(e.id).color); g.upd(e.id, { title: 'Runtergefallen!', note: 'Wirf Zuckerwürfel auf die anderen', btn: 'Werfen', cd: 1.7 }); } else if (e.k === 'bruch') { const m = rings[broke++]; g.sound.play('bruch'); st.shake = .7; if (m) { let v = 0; st.add(m, 1.6, (q, d) => { v += 26 * d; m.position.y -= v * d; m.rotation.x += d * .25; }); } } else if (e.k === 'treffer') { g.sound.play('bums', 8); g.buzz(e.id, 50); } else if (e.k === 'rempel') g.sound.play('flitz'); else if (e.k === 'holz') { g.sound.play('bums', 9); st.puff(e.x, .8, e.z, '#e0a563', 7, 4); g.buzz(e.id, 60); } else if (e.k === 'wurf') g.sound.play('wurf'); }
      return end;
    }, draw);
    const P = L.points(s), w = s.ents.find(e => !e.out); for (const e of s.ents) { sum[e.id] += P[e.id]; g.score(e.id, sum[e.id]); g.stat(e.id, 'rempel', e.hits); } g.big(w ? `${g.p(w.id).name}!` : 'Alle weg!', 1.8); g.sound.play('tusch'); if (w) { F[w.id].rotation.x = 0; w.vx = w.vz = 0; w.dir = 0; } g.padAll(p => ({ s: 'wait', title: w?.id === p.slot ? 'Du bleibst oben!' : 'Runde vorbei', text: `${sum[p.slot]} Punkte` }));
    let t = 0; await g.wait(2, dt => { t += dt; draw(dt); for (const e of s.ents) if (e.out) e.fall += dt; if (w) F[w.id].position.y = Math.abs(Math.sin(t * 7)) * .8; }); void hyp; void beleben;
  }
  return { scores: sum };
}
