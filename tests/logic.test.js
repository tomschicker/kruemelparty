import test from 'node:test'; import assert from 'node:assert/strict';
import { rng, hyp } from '../public/js/logic/util.js';
import * as K from '../public/js/logic/katz.js'; import * as T from '../public/js/logic/kante.js'; import * as C from '../public/js/logic/klecks.js'; import * as TO from '../public/js/logic/torte.js';
import * as KR from '../public/js/logic/krakel.js'; import { tally } from '../public/js/logic/wer.js'; import * as P from '../public/js/logic/party.js'; import { WORDS, FRAGEN } from '../public/js/logic/texte.js';
const DT = 1 / 60, five = bot => [0, 1, 2, 3, 4].map(id => ({ id, bot })), ok = v => Number.isFinite(v);
const run = (s, step, inp, max = 200) => { let t = 0; while (t < max) { t += DT; if (step(s, typeof inp === 'function' ? inp(s) : inp, DT)) return t; for (const e of s.ents || [s]) assert.ok(ok(e.x) && ok(e.z) && ok(e.vx), 'NaN'); } throw new Error('endet nicht'); };

test('Katz: Runden enden, bleiben im Feld und sind halbwegs ausgewogen', () => {
  let cat = 0, mice = 0, big = 0; for (let i = 0; i < 20; i++) { const s = K.create(five(true), i % 5, rng(i)), end = run(s, (a, b, c) => { const r = K.step(a, b, c); for (const e of a.ents) assert.ok(Math.abs(e.x) <= K.W / 2 && Math.abs(e.z) <= K.H / 2); big += a.ev.filter(e => e.n === 3).length; return r; }, {}); assert.ok(Math.abs(end - K.TIME) < .1); for (const e of s.ents) e.cat ? cat += e.score : mice += e.score / 4; }
  console.log('Katze ⌀', cat / 20, 'Maus ⌀', mice / 20, 'Käse-Anteile', big); assert.ok(cat / 20 > 3 && cat / 20 < 14 && mice / 20 > 1.5);
});
test('Katz: Käse kriecht allein und rollt zu zweit, Gefangene werden befreit', () => {
  const go = n => { const s = K.create(five(false), 4, rng(1)), c = s.items.find(i => i.k === 'kaese'); s.ents[4].x = 10; s.ents[4].z = 6; for (let i = 0; i < n; i++) Object.assign(s.ents[i], { x: c.x - 1.2, z: c.z + (i ? .6 : -.6), safe: 99 }); const x = c.x, inp = {}; for (let i = 0; i < 5; i++) inp[i] = { x: i < n ? -1 : 0, y: 0 }; for (let i = 0; i < 60; i++) K.step(s, inp, DT); return x - c.x; };
  assert.ok(go(1) < 1); assert.ok(go(2) > 2.5);
  const s = K.create(five(false), 4, rng(2)); s.ents[4].x = 10; Object.assign(s.ents[0], { x: 0, z: 5, cup: 9 }); Object.assign(s.ents[1], { x: 1, z: 5 }); const inp = Object.fromEntries([0, 1, 2, 3, 4].map(i => [i, { x: 0, y: 0 }])); for (let i = 0; i < 60; i++) K.step(s, inp, DT); assert.equal(s.ents[0].cup, 0); assert.equal(s.ents[1].freed, 1);
});
test('Katz: Berührung fängt, im Mauseloch ist man sicher', () => {
  const s = K.create(five(false), 4, rng(3)), inp = Object.fromEntries([0, 1, 2, 3, 4].map(i => [i, { x: 0, y: 0 }])); for (const e of s.ents) e.safe = 0; Object.assign(s.ents[0], { x: 0, z: 5 }); Object.assign(s.ents[4], { x: .5, z: 5 }); K.step(s, inp, DT); assert.ok(s.ents[0].cup > 0); assert.equal(s.ents[4].score, 1);
  Object.assign(s.ents[1], { x: K.HOLE.x, z: 0 }); inp[4] = { x: -1, y: 0 }; for (let i = 0; i < 300; i++) K.step(s, inp, DT); assert.equal(s.ents[1].cup, 0);
});
test('Tischkante: endet in vernünftiger Zeit, Punkte passen', () => {
  let sum = 0; for (let i = 0; i < 20; i++) { const s = T.create(five(true), rng(i)), t = run(s, T.step, {}); sum += t; assert.ok(s.order.length >= 4); const p = T.points(s); assert.equal(p[s.order[0]], 0); assert.equal(new Set(s.order).size, s.order.length); }
  console.log('Tischkante ⌀ s', sum / 20); assert.ok(sum / 20 > 8 && sum / 20 < 50);
  const idle = T.create(five(false), rng(1)); assert.ok(run(idle, T.step, Object.fromEntries([0, 1, 2, 3, 4].map(i => [i, { x: 0, y: 0 }]))) < 60);
});
test('Kleckerei: Zählung stimmt mit dem Raster überein', () => {
  const s = C.create(five(true), rng(4)); run(s, C.step, {}); const n = [0, 0, 0, 0, 0, 0]; for (const v of s.grid) n[v]++; for (let i = 0; i < 5; i++) assert.equal(s.count[i], n[i + 1]); const f = 1 - n[0] / s.grid.length; console.log('bekleckert', f.toFixed(2), [0, 1, 2, 3, 4].map(i => C.share(s, i).toFixed(2)).join(' ')); assert.ok(f > .5);
});
test('Tortentransport: jedes Tablett ist lösbar, auch gemeinsam im Takt', () => {
  TO.LEVELS.forEach((L, li) => {
    const N = .25, gw = TO.W / N, gh = TO.H / N, bad = (x, z, m = .12) => Math.abs(x) > TO.W / 2 - TO.R || Math.abs(z) > TO.H / 2 - TO.R || L.walls.some(b => hyp(Math.max(0, Math.abs(x - b.x) - b.w / 2), Math.max(0, Math.abs(z - b.z) - b.h / 2)) < TO.R + .05) || L.holes.some(h => hyp(h.x - x, h.z - z) < h.r * .85 + m);
    const at = (x, z) => [Math.round((x + TO.W / 2) / N), Math.round((z + TO.H / 2) / N)], pos = (a, b) => [a * N - TO.W / 2, b * N - TO.H / 2];
    const field = (tx, tz) => { const [gx, gz] = at(tx, tz), D = new Float32Array((gw + 1) * (gh + 1)).fill(1e9), q = [[gx, gz]]; D[gz * (gw + 1) + gx] = 0; while (q.length) { const [a, b] = q.shift(), d = D[b * (gw + 1) + a]; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + i, z = b + j; if (x < 0 || z < 0 || x > gw || z > gh) continue; const k = z * (gw + 1) + x; if (D[k] < 1e9 || bad(...pos(x, z), .25)) continue; D[k] = d + 1; q.push([x, z]); } } return D; };
    const D = field(L.goal.x, L.goal.z), val = (x, z) => { const [a, b] = at(x, z); return D[b * (gw + 1) + a] ?? 1e9; }; assert.ok(val(L.start.x, L.start.z) < 1e9, 'kein Weg in ' + L.name);
    for (const c of [...L.kirschen, ...L.save]) { let m = 1e9; for (let i = 0; i < 40; i++) for (const r of [0, .5, 1]) m = Math.min(m, val(c.x + Math.cos(i / 40 * 6.28) * r, c.z + Math.sin(i / 40 * 6.28) * r)); assert.ok(m < 1e9, 'Kirsche unerreichbar ' + L.name); }
    const s = TO.create(li, five(false)); const t = run(s, TO.step, s => { let b = 1e9, tx = L.goal.x, tz = L.goal.z; for (let i = 0; i < 32; i++) for (const r of [.5, 1]) { const x = s.x + Math.cos(i / 32 * 6.283) * r, z = s.z + Math.sin(i / 32 * 6.283) * r, v = val(x, z) - r; if (v < b) { b = v; tx = x; tz = z; } } const dx = tx - s.x, dz = tz - s.z, d = hyp(dx, dz) || 1, wx = dx / d * 2.6 - s.vx, wz = dz / d * 2.6 - s.vz, i = { x: wx, y: wz, b: hyp(s.vx, s.vz) > 3.2 }; return Object.fromEntries([0, 1, 2, 3, 4].map(k => [k, i])); });
    console.log(L.name, 'Autopilot', t.toFixed(1), 's, Stücke', s.slices, 'fertig', s.done); assert.equal(s.done, 1);
  });
});
test('Tortentransport: erst die Hälfte bremst', () => { const s = TO.create(0, five(false)), i = n => Object.fromEntries([0, 1, 2, 3, 4].map(k => [k, { x: 0, y: 0, b: k < n }])); TO.step(s, i(2), DT); assert.equal(s.brake, false); TO.step(s, i(3), DT); assert.equal(s.brake, true); });
test('Raten verzeiht Artikel, Umlaute und Tippfehler, aber nicht alles', () => {
  for (const g of ['Schneemann', 'der schneeman', 'SCHNEEMANN!', ' schnee mann']) assert.equal(KR.check(g, 'Schneemann'), 'ja', g);
  assert.equal(KR.check('zahnbuerste', 'Zahnbürste'), 'ja'); assert.equal(KR.check('Zahnburste', 'Zahnbürste'), 'ja'); assert.equal(KR.check('Klo', 'Toilette|Klo|WC'), 'ja');
  assert.equal(KR.check('Hund', 'Mond|Halbmond'), 'nein' === KR.check('Hund', 'Mond|Halbmond') ? 'nein' : 'fast'); assert.notEqual(KR.check('Hose', 'Hase|Kaninchen'), 'ja'); assert.equal(KR.check('', 'Hase'), 'nein'); assert.notEqual(KR.check('schnee', 'Schneemann'), 'ja');
  assert.equal(KR.hint('Eis am Stiel', 60, 60).join(''), '___ __ _____'); assert.equal(KR.hint('Igel', 5, 60).join(''), 'Ig__');
});
test('Kein Ratewort wird mit einem anderen verwechselt', () => { for (const a of WORDS) for (const b of WORDS) if (a !== b) for (const g of a.split('|')) if (KR.check(g, b) === 'ja') assert.fail('Verwechslung: ' + g + ' -> ' + b); assert.ok(WORDS.length >= 110); assert.equal(new Set(FRAGEN).size, FRAGEN.length); assert.ok(FRAGEN.length >= 50); });
test('Abstimmung: Mehrheit, Gleichstand, keine Mehrheit', () => { assert.deepEqual(tally([0, 1, 2, 3, 4], { 0: 1, 1: 1, 2: 1, 3: 2, 4: 0 }).win, [1]); assert.deepEqual(tally([0, 1, 2, 3], { 0: 1, 1: 1, 2: 0, 3: 0 }).win, [0, 1]); assert.deepEqual(tally([0, 1, 2], { 0: 1, 1: 2, 2: 0 }), { n: { 0: 1, 1: 1, 2: 1 }, win: [], hit: [] }); assert.deepEqual(tally([0, 1, 2], { 0: 99 }).win, []); });
test('Wertung und Partyablauf', () => {
  assert.deepEqual(P.rank({ 0: 7, 1: 9, 2: 7 }).map(e => [e.id, e.pts]), [[1, 5], [0, 4], [2, 4]]);
  for (let i = 0; i < 30; i++) { assert.equal(P.playlist('kurz', 5, rng(i)).length, 4); const l = P.playlist('lang', 5, rng(i)); assert.equal(new Set(l).size, 6); const two = P.playlist('lang', 2, rng(i)); assert.ok(!two.includes('krakel') && !two.includes('wer') && two.length === 4); }
  const a = P.awards({ 0: { kekse: 9, klecks: 30 }, 1: { klecks: 40 }, 2: {} }, [0, 1, 2]); assert.equal(a[0].title, 'Oberster Keksdieb'); assert.equal(a[1].title, 'Größter Kleckerer'); assert.ok(a[2].title); assert.equal(new Set(Object.values(a).map(x => x.title)).size, 3);
});
