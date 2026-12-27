import * as L from '../logic/maeuse.js'; import { rng } from '../logic/util.js'; import { T, mat, ball, cyl, part, tisch, kaese } from './stage.js'; import { figur, beleben } from './figur.js'; import { ring } from './buehne.js';
// Eine Maus als ein einziges Netz: zwanzig Stück bleiben so auch für ältere iPads leicht
let netz; const stoff = new T.MeshStandardMaterial({ vertexColors: true, roughness: .65 });
export function mausNetz() {
  if (netz) return netz; const S = new T.SphereGeometry(1, 14, 10), P = [], N = [], C = [], K = [], add = (c, x, y, z, a, b = a, d = a) => { K.push([c, x, y, z, a, b, d]); const g = S.clone().toNonIndexed(), k = new T.Color(c); g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion(), new T.Vector3(a, b, d))); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(k.r, k.g, k.b); };
  add('#a9a3b5', 0, .45, -.1, .42, .42, .55); add('#a9a3b5', 0, .72, .42, .36, .33, .38); add('#ffffff', 0, .62, .7, .17, .13, .14); add('#f0677f', 0, .66, .84, .07); for (const s of [-1, 1]) { add('#a9a3b5', s * .32, 1.04, .3, .23, .23, .08); add('#f7a6b4', s * .32, 1.04, .36, .15, .15, .05); add('#22182c', s * .15, .82, .7, .06, .08, .05); add('#f28ca0', s * .24, .06, .1, .12, .07, .2); } for (let i = 0; i < 13; i++) add('#f28ca0', Math.sin(i * .35) * .12, .2 + i * .027, -.6 - i * .07, .055);
  netz = new T.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) netz.setAttribute(k, new T.Float32BufferAttribute(a, 3)); netz.userData.baelle = K; return netz;
}
export function setup(g) { const st = g.stage; tisch(st, L.W, L.H); st.frame([-11.8, 11.8, -7.6, 7.6, 1], { t: .13 }, 1.12); for (const t of L.TELLER) { part(st.world, cyl(), mat('#ffffff', { roughness: .25 }), t.x, .05, t.z, 1.5, .1, 1.5); part(st.world, new T.TorusGeometry(1.35, .06, 8, 40), mat('#5b5f97'), t.x, .11, t.z, 1, 1, 1, Math.PI / 2); const k = kaese(); k.scale.setScalar(.62); k.position.set(t.x, .1, t.z); st.world.add(k); } }
export async function play(g) {
  const st = g.stage, ids = g.players.map(p => p.id), sum = Object.fromEntries(ids.map(i => [i, 0])), N = g.kurz ? 1 : 2; g.sound.music('denk');
  for (let r = 0; r < N; r++) {
    const s = L.create(ids, rng(Math.random() * 1e9)), G = mausNetz(), M = s.ms.map(m => { const o = new T.Mesh(G, stoff); o.castShadow = true; o.position.set(m.x, 0, m.z); o.rotation.y = m.dir; st.world.add(o); return o; }), F = {}; let t = 0; for (const p of g.players) { const f = F[p.id] = figur(p.animal, p.color); f.add(ring(p.color, .8)); f.visible = false; st.world.add(f); }
    g.hud(true, {}); g.info(`Runde ${r + 1} von ${N}: Wer ist wer?`); g.padAll({ s: 'stick', title: 'Finde deine Maus!', note: 'Besuche heimlich alle vier Käseteller', btn: 'Enttarnen', cd: 4 });
    const draw = dt => { t += dt; for (const f of Object.values(F)) f.visible = false; for (const p of g.players) st.tag(p.id, p.name, p.color).hide = true; s.ms.forEach((m, i) => { const o = M[i], v = Math.hypot(m.vx, m.vz), k = 1 - Math.exp(-28 * dt); o.position.x += (m.x - o.position.x) * k; o.position.z += (m.z - o.position.z) * k; o.position.y = Math.abs(Math.sin(t * 11 + i)) * .1 * Math.min(1, v); let d = m.dir - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * Math.min(1, dt * 12); o.visible = !m.zeig; if (m.zeig) { const f = F[m.farbe]; f.visible = true; f.position.copy(o.position); f.rotation.y = o.rotation.y; beleben(f, dt, v); const q = st.tags.get(m.farbe); q.hide = false; q.p.set(o.position.x, 2.4, o.position.z); } }); };
    draw(.016); await g.count(draw);
    await g.sim((inp, dt) => {
      const end = L.step(s, inp, dt); for (const e of s.ev) {
        if (e.k === 'happs') { g.buzz(e.id, 60); g.upd(e.id, { note: e.n === 4 ? 'Alle Teller! Neue Runde: +1 je Teller' : `Käseteller ${e.n} von 4 geschafft` }); }
        else if (e.k === 'irrtum') { g.sound.play('schlecht'); st.text(e.x, 1.8, e.z, 'Falsche Maus!', g.p(e.id).color); st.puff(e.x, .6, e.z, g.p(e.id).color); g.buzz(e.id, 150); g.upd(e.id, { title: 'Das war eine echte Maus!' }); }
        else if (e.k === 'enttarnt') { g.sound.play('fang'); st.shake = .3; st.puff(e.x, .8, e.z, g.p(e.wen).color, 14, 5); st.text(e.x, 2.8, e.z, `${g.p(e.id).name} enttarnt ${g.p(e.wen).name}!`, g.p(e.id).color); g.stat(e.id, 'spion', 1); g.buzz(e.wen, [90, 50, 90]); g.buzz(e.id, 50); g.upd(e.id, { title: 'Volltreffer!' }); g.upd(e.wen, { title: 'Enttarnt! Du bist eine neue Maus', note: 'Such dich auf dem Tisch', cd: 4 }); }
      } g.time(s.t); return end; }, draw);
    g.big('Aufgeflogen!', 2); g.sound.play('ende'); for (const id of ids) { sum[id] += s.sp[id].score; const m = L.maus(s, id); m.zeig = 9; m.farbe = id; m.vx = m.vz = 0; g.score(id, sum[id]); } g.padAll(p => ({ s: 'wait', title: `${s.sp[p.slot].score} ${s.sp[p.slot].score === 1 ? 'Punkt' : 'Punkte'}`, text: `${s.sp[p.slot].satt} Käseteller, ${s.sp[p.slot].fang} enttarnt` })); await g.wait(3.2, draw); for (const o of M) o.removeFromParent(); for (const f of Object.values(F)) f.removeFromParent();
  }
  return { scores: sum };
}
