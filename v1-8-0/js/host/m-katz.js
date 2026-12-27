import * as L from '../logic/katz.js'; import { shuffle, rng } from '../logic/util.js';
import { T, mat, ball, cyl, part, tisch, kanne, tasse, dose, vase, keks, kaese } from './stage.js';
import { ohren } from './figur.js'; import { folge, puppe, kopf, ring } from './buehne.js';
export function setup(g) {
  const st = g.stage, w = st.world; tisch(st, L.W, L.H); st.frame([-11.8, 11.8, -7.6, 7.6, 1.4], { t: .12 }, 1.1);
  for (const p of L.PROPS) p.k === 'kanne' ? kanne(w, p.x, p.z, 1) : p.k === 'tasse' ? tasse(w, p.x, p.z, .9, p.x < 0 ? '#e5324b' : '#1f9d55') : p.k === 'zucker' ? dose(w, p.x, p.z, 1) : vase(w, p.x, p.z, 1);
  const B = mat('#c98344', { roughness: .8 }); part(w, ball(), B, -11.1, .7, 0, 1.25, 1.5, 2.7); for (const z of [-1.3, 0, 1.3]) part(w, ball(), mat('#e8b070'), -11, 1.95 - Math.abs(z) * .22, z, .5, .14, .18, 0, .5); part(w, cyl(), mat('#2d1a3e'), -9.95, .55, 0, .85, .5, .75, 0, 0, Math.PI / 2 - .25);
  const m = st.own(new T.Mesh(new T.CircleGeometry(L.HOLE.r, 40), new T.MeshBasicMaterial({ color: '#ffc93c' }))); m.rotation.x = -Math.PI / 2; m.position.set(L.HOLE.x, .02, 0); w.add(m); const r = ring('#2d1a3e', L.HOLE.r + .1); r.geometry.dispose(); r.geometry = new T.RingGeometry(L.HOLE.r - .05, L.HOLE.r + .1, 40); r.position.set(L.HOLE.x, .03, 0); w.add(r);
}
export async function play(g) {
  const sum = Object.fromEntries(g.players.map(p => [p.id, 0])), hum = shuffle(g.players.filter(p => !p.bot).map(p => p.id)); let cats = hum; if (g.solo !== null && g.solo !== undefined) cats = [g.solo]; else if (hum.length === 1) cats = [g.players.find(p => p.bot).id, hum[0]]; // allein: einmal Maus, einmal Katze
  const st = g.stage; g.sound.music('wild'); let sieger = null;
  for (let r = 0; r < cats.length; r++) {
    const cat = cats[r], C = g.p(cat), s = L.create(g.players, cat, rng(Math.random() * 1e9)), F = {}, items = new Map(); for (const t of [...st.tags.keys()]) st.untag(t);
    for (const e of s.ents) { const p = g.p(e.id), f = puppe(g, p, e.cat ? 1.4 : .82, e.cat ? 'katze' : p.animal); if (!e.cat) ohren(f); f.position.set(e.x, 0, e.z); F[e.id] = f; const c = tasse(st.world, 0, 0, .95, p.color, true); c.visible = false; f.userData.cup = c; }
    g.hud(true, sum); const ziel = g.solo !== null && g.solo !== undefined && L.ZIEL[g.players.length - 1], beute = () => s.ents.filter(e => !e.cat).reduce((a, e) => a + e.score, 0), stand = () => g.info(ziel ? `${C.name} ist die Katze. Mäuse: ${beute()} von ${ziel} Punkten` : `${C.name} ist die Katze`); stand(); let geschafft = false; g.mark(id => id === cat);
    g.padAll(p => p.slot === cat ? { s: 'stick', title: 'Du bist die Katze!', note: 'Fang die Mäuse', btn: 'Springen', cd: 1.9 } : { s: 'stick', title: `Vorsicht vor ${C.name}!`, note: 'Bring Kekse ins Mauseloch links', btn: 'Flitzen', cd: 2.4 });
    const draw = dt => {
      for (const e of s.ents) { const f = F[e.id], c = f.userData.cup; folge(f, e, dt, e.cat && e.dash ? Math.sin((1 - e.dash / .32) * Math.PI) * 1.1 : 0); f.visible = !e.cup && !(e.safe > 0 && !e.cat && s.t < s.time - 2 && Math.sin(s.t * 26) > .3); c.visible = !!e.cup; if (e.cup) { c.position.set(e.x + (e.help ? Math.sin(s.t * 50) * .07 : 0), 0, e.z); c.rotation.z = e.help ? Math.sin(s.t * 40) * .08 : Math.max(0, Math.sin(s.t * 6)) * .05; } if (e.cat && e.gloat) f.rotation.y += dt * 14; kopf(g, e.id, f, e.cat ? 3 : e.cup ? 1.7 : 1.9); }
      for (const o of s.items) { let m = items.get(o.n); if (!m) { m = o.k === 'keks' ? keks() : kaese(); st.world.add(m); items.set(o.n, m); m.scale.setScalar(.01); m.rotation.y = o.n; } m.scale.setScalar(m.scale.x + (1 - m.scale.x) * Math.min(1, dt * 8)); const by = o.by !== null && F[o.by]; if (by) { m.position.set(by.position.x, 1.75 + by.position.y, by.position.z); m.rotation.x = 0; } else m.position.set(o.x, m.position.y + ((o.k === 'kaese' && o.team ? .15 : 0) - m.position.y) * Math.min(1, dt * 12), o.z); }
      for (const [n, m] of items) if (!s.items.some(o => o.n === n)) { m.removeFromParent(); items.delete(n); }
    };
    draw(.016); await g.count(draw);
    await g.sim((inp, dt) => {
      const end = L.step(s, inp, dt);
      for (const e of s.ev) { const p = g.p(e.id); if (e.k === 'punkt') { g.sound.play(e.n > 1 ? 'gross' : 'punkt'); st.text(e.x, 2, e.z, '+' + e.n, p.color); g.buzz(e.id, 40); } else if (e.k === 'fang') { g.sound.play('fang'); st.shake = .35; st.puff(e.x, .6, e.z); st.text(e.x, 2.4, e.z, 'Erwischt!', '#2d1a3e'); g.buzz(e.id, [90, 50, 90]); g.buzz(cat, 40); } else if (e.k === 'frei') { g.sound.play('frei'); st.puff(e.x, .8, e.z, p.color); if (e.by !== undefined) { g.stat(e.by, 'retter', 1); st.text(e.x, 2, e.z, 'Befreit!', g.p(e.by).color); } } else if (['nimm', 'flitz', 'sprung'].includes(e.k)) g.sound.play(e.k); else if (e.k === 'pack') g.sound.play('nimm'); }
      for (const e of s.ents) { g.score(e.id, sum[e.id] + e.score); if (e.cat) continue; const c = e.hold && s.items.find(o => o.n === e.hold); g.upd(e.id, { note: e.cup ? 'Gefangen! Ruf um Hilfe!' : c ? (c.team > 1 ? 'Zusammen ab ins Mauseloch!' : 'Zu schwer allein. Ruf jemanden!') : e.carry ? 'Ab ins Mauseloch!' : 'Bring Kekse ins Mauseloch links', btn: c ? 'Loslassen' : 'Flitzen' }); }
      stand(); g.time(s.t); geschafft = !!ziel && beute() >= ziel; return end || geschafft;
    }, draw);
    if (ziel) sieger = g.players.map(p => p.id).filter(id => (id === cat) !== geschafft); g.big(!ziel ? 'Schluss!' : geschafft ? 'Mäuse gewinnen!' : 'Die Katze gewinnt!', ziel ? 1.8 : .9); g.sound.play('ende'); for (const e of s.ents) { sum[e.id] += e.score; if (e.cat) g.stat(e.id, 'pfote', e.got); else g.stat(e.id, 'kekse', e.got); }
    g.padAll({ s: 'wait', title: 'Runde vorbei', text: r < cats.length - 1 ? `Gleich ist ${g.p(cats[r + 1]).name} die Katze.` : '' }); await g.wait(1.8, draw);
    for (const f of Object.values(F)) { f.removeFromParent(); f.userData.cup.removeFromParent(); } for (const m of items.values()) m.removeFromParent();
  }
  return { scores: sum, ...(sieger && { sieger }) };
}
