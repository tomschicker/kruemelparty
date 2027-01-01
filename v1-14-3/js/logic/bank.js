// Bankraub der Mäuse: Es ist dunkel. Die Wache sieht nur, was ihr Lichtkegel trifft, und hört, wer rennt.
// Mäuse schleichen, tarnen sich als Karton, werfen Krümel als Köder oder legen den Stromkasten lahm
import { clamp, hyp, stick, drive, pushOut, toward } from './util.js';
export const W = 25, H = 14.6, R = .55, TIME = 75, LICHT = 2, SICHT = 2.7, TRESOR = { x: 10.2, z: 0, r: 2.1 }, LOCH = { x: -11, z: 0, r: 1.8 }, KASTEN = { x: -1, z: -6.5, r: 1.5 }, PODEST = [{ x: .3, z: 5.2 }, { x: .4, z: -3.2 }];
export const DINGE = [{ x: 3.4, z: -3.6, r: 1.2, k: 'palme' }, { x: 3.4, z: 3.6, r: 1.2, k: 'palme' }, { x: -3.6, z: 0, r: 1.3, k: 'tresen' }, { x: -4.4, z: -5.2, r: .9, k: 'saeule' }, { x: -4.4, z: 5.2, r: .9, k: 'saeule' }, { x: 7, z: -5.6, r: .9, k: 'saeule' }, { x: 7, z: 5.6, r: .9, k: 'saeule' }];
export const REGEL = { laden: .55, pause: 2.8, tempo: 7.2, bot: .66, laut: 3.7, lautBeute: 2.9, koeder: 5, aus: 4.5, neu: 20 };
export const ZIEL = { 1: 2, 2: 4, 3: 6, 4: 7 };
export function create(players, solo, rnd) {
  const A = players.filter(p => p.id !== solo), n = A.length, s = { t: TIME, rnd, ev: [], solo, ziel: ZIEL[n] || 7, beute: 0, sieg: null, spuren: [], koeder: [], strom: { aus: 0, lad: 6 }, dia: { ...PODEST[rnd() * 2 | 0], da: true, t: 0 }, licht: { x: 2, z: 0, vx: 0, vz: 0, cd: 1, an: 0 }, kisten: [], hirn: { bot: players.find(p => p.id === solo)?.bot, tt: 0, wen: null }, ents: A.map((p, i) => ({ id: p.id, bot: p.bot, x: -10.4, z: (i - (n - 1) / 2) * 1.7, vx: 0, vz: 0, dir: Math.PI / 2, hat: 0, still: 0, stun: 0, safe: 1.5, score: 0, got: 0, tt: rnd() * 2, halt: 0, cd: 0, weg: 0, dreh: 0, plan: '' })) };
  let v = 0; while (s.kisten.length < 11 && v++ < 400) { const x = -8 + rnd() * 16, z = (rnd() - .5) * 12.4; if (DINGE.every(d => hyp(d.x - x, d.z - z) > d.r + 1) && hyp(x - TRESOR.x, z - TRESOR.z) > 3.2 && hyp(x - KASTEN.x, z - KASTEN.z) > 2.4 && PODEST.every(q => hyp(q.x - x, q.z - z) > 1.8) && s.kisten.every(k => hyp(k.x - x, k.z - z) > 1.7)) s.kisten.push({ x, z, r: .62, ry: rnd() * 3 }); } return s;
}
export const karton = e => e.still > .35 && !e.stun;
// Sieht die Wache diesen Punkt gerade? Beim Alarm leuchtet kurz ein größerer Kreis auf
export const hell = (s, x, z) => !s.strom.aus && hyp(x - s.licht.x, z - s.licht.z) < (s.licht.an ? 4.6 : SICHT);
export const gesehen = (s, e) => !!e.stun || hell(s, e.x, e.z);
function spur(s, x, z, art, id) { s.spuren.push({ x, z, t: 1.8, art }); s.ev.push({ k: 'spur', art, id, x, z }); }
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt; const ev = (k, e, o) => s.ev.push({ k, id: e.id, x: e.x, z: e.z, ...o }), L = s.licht, S = s.strom, gi = s.hirn.bot || !inp[s.solo] ? waechter(s, dt) : inp[s.solo], [gx, gy] = stick(gi); L.cd = Math.max(0, L.cd - dt); L.an = Math.max(0, L.an - dt); drive(L, gx, gy, S.aus ? 2.4 : L.an ? 1 : L.laedt ? 2.6 : L.cd > 1.4 ? 4.6 : REGEL.tempo, 5, dt); L.x = clamp(L.x, -8.2, 8.6); L.z = clamp(L.z, -H / 2 + .8, H / 2 - .8);
  const wieder = S.aus > 0; S.aus = Math.max(0, S.aus - dt); S.lad = Math.max(0, S.lad - dt); if (wieder && !S.aus) s.ev.push({ k: 'licht', x: L.x, z: L.z });
  if (gi.press && !L.cd && !L.laedt && !S.aus) { L.laedt = REGEL.laden; s.ev.push({ k: 'laedt', id: s.solo, x: L.x, z: L.z }); }
  if (L.laedt && (L.laedt = Math.max(0, L.laedt - dt)) === 0) { L.cd = REGEL.pause; L.an = .5; let n = 0; for (const e of s.ents) if (!e.safe && !e.stun && hyp(e.x - L.x, e.z - L.z) < LICHT + .2) { n++; if (e.hat === 2) { s.dia.t = 3; } e.stun = 1.4; e.safe = 3; e.hat = 0; e.plan = ''; ev('erwischt', e, { war: karton(e) }); s.fang = (s.fang || 0) + 1; } s.ev.push({ k: 'blitz', id: s.solo, x: L.x, z: L.z, n }); }
  for (const q of s.spuren) q.t -= dt; s.spuren = s.spuren.filter(q => q.t > 0);
  for (const k of s.koeder) { k.t -= dt; if (k.t <= 0 && k.n) { k.n--; k.t = .4; spur(s, k.x + (s.rnd() - .5) * .8, k.z + (s.rnd() - .5) * .8, 'tapp', k.id); } } s.koeder = s.koeder.filter(k => k.n);
  if (!s.dia.da && s.dia.t && (s.dia.t = Math.max(0, s.dia.t - dt)) === 0) { Object.assign(s.dia, PODEST[s.rnd() * 2 | 0], { da: true }); s.ev.push({ k: 'dia', x: s.dia.x, z: s.dia.z }); }
  for (const e of s.ents) {
    for (const k of ['stun', 'safe', 'cd']) { const v = e[k]; e[k] = Math.max(0, e[k] - dt); if (k === 'stun' && v && !e.stun) { e.x = -10.4; e.vx = e.vz = 0; ev('zurueck', e); } } const i = e.bot || !inp[e.id] ? bot(s, e, dt) : inp[e.id], [x, y] = e.stun ? [0, 0] : stick(i), l = hyp(x, y); drive(e, x, y, e.hat ? 5 : 5.7, 11, dt); for (const d of DINGE) pushOut(e, d, d.r + R); for (const d of s.kisten) pushOut(e, d, d.r + R * .9); if (hyp(e.x - TRESOR.x, e.z - TRESOR.z) < TRESOR.r + R) pushOut(e, TRESOR, TRESOR.r + R); e.x = clamp(e.x, -W / 2 + R, W / 2 - R); e.z = clamp(e.z, -H / 2 + R, H / 2 - R); e.still = l < .15 ? e.still + dt : 0;
    // Wer rennt, macht Lärm; mit Beute klimpert es schon früher
    const v = hyp(e.vx, e.vz); e.leise = v < (e.hat ? REGEL.lautBeute : REGEL.laut); if (!e.leise && e.x > -8.6) { e.weg += v * dt; if (e.weg > (e.hat ? 1.7 : 2.1)) { e.weg = 0; spur(s, e.x, e.z, e.hat ? 'klimper' : 'tapp', e.id); } }
    if (i.press && !e.cd && !e.stun) { e.cd = REGEL.koeder; const X = clamp(e.x + Math.sin(e.dir) * 5, -W / 2 + 1, W / 2 - 1), Z = clamp(e.z + Math.cos(e.dir) * 5, -H / 2 + 1, H / 2 - 1); s.koeder.push({ x: X, z: Z, t: .65, n: 3, id: e.id }); ev('koeder', e, { zx: X, zz: Z }); }
    if (!e.stun && !S.lad && hyp(e.x - KASTEN.x, e.z - KASTEN.z) < KASTEN.r) { e.dreh += dt; if (e.dreh > .9) { S.aus = REGEL.aus; S.lad = REGEL.neu; L.laedt = 0; e.plan = ''; for (const o of s.ents) o.dreh = 0; ev('strom', e); } } else e.dreh = 0;
    if (!e.stun && !e.hat && hyp(e.x - TRESOR.x, e.z - TRESOR.z) < TRESOR.r + 1.1) { e.hat = 1; ev('nimm', e); } if (!e.stun && !e.hat && s.dia.da && hyp(e.x - s.dia.x, e.z - s.dia.z) < 1.05) { e.hat = 2; s.dia.da = false; s.dia.t = 0; ev('nimm', e, { dia: true }); }
    if (e.hat && hyp(e.x - LOCH.x, e.z - LOCH.z) < LOCH.r) { const w = e.hat; if (w === 2) s.dia.t = 9; e.hat = 0; e.plan = ''; e.score += w; s.beute += w; ev('beute', e, { n: s.beute, w }); }
  }
  for (const p of s.ents) for (const q of s.ents) if (p.id < q.id) { const d = toward(p, q); if (d.d < R * 1.9) { const o = (R * 1.9 - d.d) / 2; p.x -= d.x * o; p.z -= d.y * o; q.x += d.x * o; q.z += d.y * o; } }
  if (s.beute >= s.ziel) s.sieg = 'alle'; else if (s.t <= 0) s.sieg = 'solo'; return !!s.sieg;
}
// Die Computer-Wache weiß nur, was sie sieht und hört. Verschwindet eine Maus im Karton, merkt sie sich die Stelle
function waechter(s, dt) {
  const h = s.hirn, L = s.licht; h.tt -= dt; if (s.strom.aus) return { x: 0, y: 0 }; const da = s.ents.filter(e => !e.stun && !e.safe && e.x > -8.4 && e.x < 9 && gesehen(s, e)), lauf = da.filter(e => !karton(e));
  if (h.wen && da.includes(h.wen) && karton(h.wen) && !h.merk) h.merk = { x: h.wen.x, z: h.wen.z, t: s.rnd() < .55 ? 1.6 : 0 }; h.wen = lauf.sort((a, b) => (b.hat - a.hat) * 3 + hyp(a.x - L.x, a.z - L.z) - hyp(b.x - L.x, b.z - L.z))[0] || null; if (h.wen) h.merk = null; if (h.merk && (h.merk.t -= dt) <= 0) h.merk = null;
  if (!h.wen && !h.merk) { const q = s.spuren.filter(q => q.t > 1.5).at(-1); if (q && s.rnd() < .2) { h.x = clamp(q.x, -8, 8.6); h.z = q.z; h.tt = 1.3; } } if (h.tt <= 0) { h.tt = 1 + s.rnd() * 1.2; h.x = -6 + s.rnd() * 14; h.z = (s.rnd() - .5) * 11; }
  const z = h.wen || h.merk || h, d = toward(L, { x: (z.x ?? 0) + (z.vx || 0) * .3, z: (z.z ?? 0) + (z.vz || 0) * .3 }); return { x: d.x * Math.min(1, d.d) * REGEL.bot, y: d.y * Math.min(1, d.d) * REGEL.bot, press: (h.wen || h.merk) && d.d < 1.3 && !L.cd && s.rnd() < .055 };
}
// Wegentfernung auf einem Gitter, damit die Computer-Mäuse um alles herumfinden
function feld(s, z) { const g = .5, nx = W / g, nz = Math.round(H / g), D = new Float32Array((nx + 1) * (nz + 1)).fill(1e6), O = [...DINGE, ...s.kisten], zu = (x, y) => O.some(o => hyp(o.x - x, o.z - y) < o.r + R * .95) || Math.abs(y) > H / 2 - R, sx = Math.round((z.x + W / 2) / g), sz = Math.round((z.z + H / 2) / g), Q = [[sx, sz]]; D[sz * (nx + 1) + sx] = 0; while (Q.length) { const [a, b] = Q.shift(), d = D[b * (nx + 1) + a]; for (const [i, j, k] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [-1, 1, 1.42], [1, -1, 1.42], [-1, -1, 1.42]]) { const x = a + i, y = b + j; if (x < 1 || y < 1 || x >= nx || y >= nz || zu(x * g - W / 2, y * g - H / 2) || D[y * (nx + 1) + x] <= d + k) continue; D[y * (nx + 1) + x] = d + k; Q.push([x, y]); } } return (x, y) => D[clamp(Math.round((y + H / 2) / g), 0, nz) * (nx + 1) + clamp(Math.round((x + W / 2) / g), 0, nx)]; }
export function bot(s, e, dt) {
  e.tt -= dt; const L = s.licht, d = hyp(L.x - e.x, L.z - e.z); if (!s.strom.aus) { if (L.laedt && d < 3.4 && !e.stun) { const q = toward(L, e); return { x: q.x, y: q.y }; } if (e.halt > 0) { e.halt -= dt; return { x: 0, y: 0 }; } if (d < 5 && d > 1.9 && !e.safe && (L.vx * (e.x - L.x) + L.vz * (e.z - L.z) > 0 || d < 3) && s.rnd() < .16) { e.halt = .5 + s.rnd() * .9; return { x: 0, y: 0 }; } }
  s.felder ??= { tresor: feld(s, TRESOR), loch: feld(s, LOCH), kasten: feld(s, { x: KASTEN.x, z: KASTEN.z + .6 }), dia0: feld(s, PODEST[0]), dia1: feld(s, PODEST[1]) }; if (!e.plan && !e.hat) { const q = s.rnd(); e.plan = q < .22 && !s.strom.lad ? 'kasten' : q < .6 && s.dia.da ? 'dia' : 'tresor'; } if (e.plan === 'dia' && !s.dia.da && !e.hat || e.plan === 'kasten' && s.strom.lad) e.plan = 'tresor';
  const F = s.felder[e.hat ? 'loch' : e.plan === 'dia' ? (s.dia.z > 0 ? 'dia0' : 'dia1') : e.plan]; let best = 1e9, bx = 0, by = 0; for (let i = 0; i < 12; i++) { const w = i / 12 * 6.283, x = Math.cos(w), y = Math.sin(w), q = Math.hypot(e.x + x * 1.1 - L.x, e.z + y * 1.1 - L.z), v = F(e.x + x * 1.1, e.z + y * 1.1) + (s.strom.aus ? 0 : Math.max(0, 3.4 - q) * 2.2) + Math.sin(i * 2.1 + e.id * 1.7) * .3; if (v < best) { best = v; bx = x; by = y; } }
  const k = s.strom.aus || d > 9 ? .95 : e.hat ? .54 : d > 6 ? .8 : .6; return { x: bx * k, y: by * k, press: !e.cd && d < 5 && d > 2 && s.rnd() < .012 };
}
