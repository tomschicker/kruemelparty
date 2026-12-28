import { mitschrift } from './spiegel.js';
import * as L from '../logic/klecks.js'; import { rng } from '../logic/util.js';
import { T, mat, ball, cyl, part, tisch } from './stage.js'; import { folge, puppe, kopf } from './buehne.js';
export function setup(g) { g.stage.frame([-11.8, 11.8, -7.6, 7.6, 1.2], { t: .13 }); g.kd = tisch(g.stage, L.W, L.H, { plain: true, px: 36 }); g.kd.tex.generateMipmaps = false; g.kd.tex.minFilter = T.LinearFilter; }
export async function play(g) {
  const st = g.stage, sum = Object.fromEntries(g.players.map(p => [p.id, 0])), N = g.kurz ? 1 : 2; g.sound.music('wild');
  for (let r = 0; r < N; r++) {
    if (r) { st.clear(); setup(g); } const D = g.kd, x = mitschrift(D.canvas), X = v => (v + D.W / 2) * D.px, s = L.create(g.players, rng(Math.random() * 1e9)), F = {}, last = {}, drops = new Map(); let dirty = false, n = 0;
    x.save(); x.beginPath(); x.rect(X(-L.W / 2), (D.H - L.H) / 2 * D.px, L.W * D.px, L.H * D.px); x.clip(); const Z = v => (v + D.H / 2) * D.px;
    for (const e of s.ents) { F[e.id] = puppe(g, g.p(e.id), .95); F[e.id].position.set(e.x, 0, e.z); }
    g.hud(true, {}); g.info(N > 1 ? `Runde ${r + 1} von ${N}` : ''); g.padAll({ s: 'stick', title: 'Male alles voll!', note: 'Knopf: großer Klecks', btn: 'Klecks!', cd: L.CD });
    const draw = dt => {
      for (const e of s.ents) { const f = F[e.id]; folge(f, e, dt); const k = e.big ? 1.25 : .95; f.scale.setScalar(f.scale.x + (k - f.scale.x) * Math.min(1, dt * 8)); if (e.hit) f.rotation.y += dt * 20; kopf(g, e.id, f, e.big ? 2.7 : 2.15); if (e.fast && Math.random() < .3) st.puff(e.x, .2, e.z, '#ffffff', 1, 1); }
      for (const d of s.drops) { let m = drops.get(d.n); if (!m) { m = new T.Group(); if (d.k === 'big') { part(m, cyl(), mat('#c2183c', { roughness: .15 }), 0, .45, 0, .5, .8, .5); part(m, cyl(), mat('#ffffff'), 0, .95, 0, .53, .2, .53); } else for (const [a, b, c] of [[0, .3, 0], [.1, .85, .05]]) part(m, new T.BoxGeometry(.6, .5, .6), mat('#ffffff', { roughness: .9 }), a, b, c, 1, 1, 1, 0, b); m.position.set(d.x, 5, d.z); st.world.add(m); drops.set(d.n, m); } m.position.y += (Math.abs(Math.sin(s.t * 3)) * .3 - m.position.y) * Math.min(1, dt * 7); m.rotation.y += dt * 2; } for (const [k, m] of drops) if (!s.drops.some(d => d.n === k)) { m.removeFromParent(); drops.delete(k); }
      if (dirty && ++n % 2) { D.tex.needsUpdate = true; dirty = false; }
    };
    draw(.016); await g.count(draw); let sc = 0;
    await g.sim((inp, dt) => {
      const end = L.step(s, inp, dt);
      for (const e of s.ev) { const c = g.p(e.id)?.color; if (e.k === 'mal') { const l = last[e.id]; x.strokeStyle = c; x.lineCap = 'round'; x.lineWidth = e.r * 2 * D.px; x.beginPath(); x.moveTo(X(l ? l[0] : e.x), Z(l ? l[1] : e.z)); x.lineTo(X(e.x) + .01, Z(e.z)); x.stroke(); last[e.id] = [e.x, e.z]; dirty = true; } else if (e.k === 'klecks') { x.fillStyle = c; x.beginPath(); x.arc(X(e.x), Z(e.z), 2.2 * D.px, 0, 7); x.fill(); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28 + Math.random() * .3, q = 2 + Math.random() * .75; x.beginPath(); x.arc(X(e.x + Math.cos(a) * q), Z(e.z + Math.sin(a) * q), (.15 + Math.random() * .4) * D.px, 0, 7); x.fill(); } dirty = true; g.sound.play('klecks'); st.puff(e.x, .4, e.z, c, 14, 6); F[e.id].userData.squash = 1; } else if (e.k === 'weg') { g.buzz(e.id, 80); g.sound.play('bums', 6); } else if (e.k === 'hol') { g.sound.play('hol'); st.text(e.x, 2, e.z, e.what === 'big' ? 'Dicker Pinsel!' : 'Zuckerschub!', c); } }
      if ((sc += dt) > .25) { sc = 0; for (const e of s.ents) g.score(e.id, Math.round(L.share(s, e.id) * 100) + '%'); } g.time(s.t); return end;
    }, draw);
    x.restore(); g.big('Schluss!', 1.4); g.sound.play('ende'); for (const e of s.ents) { const v = Math.round(L.share(s, e.id) * 100); sum[e.id] += v; g.stat(e.id, 'klecks', v / N); g.score(e.id, v + '%'); } g.padAll(p => ({ s: 'wait', title: `${Math.round(L.share(s, p.slot) * 100)} Prozent`, text: 'der Tischdecke gehören dir' })); dirty = true; await g.wait(2.6, draw); void ball;
  }
  for (const k in sum) sum[k] = Math.round(sum[k] / N); return { scores: sum, unit: ' %' };
}
