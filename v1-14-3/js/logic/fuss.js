// Tischfußball: laufen, schießen, grätschen
import { clamp, hyp, stick, drive, toward } from './util.js';
export const W = 26, H = 15.4, TOR = 2.8, R = .62, B = .45, TIME = 60;
export const BAELLE = [{ id: 'normal', name: 'Klassischer Ball', text: 'Laufen, schießen, grätschen' }, { id: 'flummi', name: 'Flummi', text: 'Der Ball hört gar nicht mehr auf zu hüpfen', reib: .22, bande: -1.02 }, { id: 'gross', name: 'Wasserball', text: 'Riesig und langsam', b: .85, reib: 1.05, schuss: 17 }, { id: 'gold', name: 'Goldener Ball', text: 'Leuchtet er golden, zählt das Tor doppelt', gold: true }, { id: 'kanone', name: 'Kanonenkugel', text: 'Schüsse wie Raketen', schuss: 29, reib: .8 }];
const platz = e => { const s = e.team ? 1 : -1; return [[s * 3, 0], [s * 7.2, (e.id % 2 ? 1 : -1) * 3.8], [s * 11.2, 0]][Math.min(2, e.nr)]; };
export function create(L, rnd, V = BAELLE[0]) { const s = { t: TIME, rnd, V, schuh: null, sz: 9, gg: false, b: V.b || B, gold: false, ev: [], tore: [0, 0], frei: 0, ball: { x: 0, z: 0, vx: 0, vz: 0, last: null }, ents: L.map(p => ({ ...p, vx: 0, vz: 0, cd: 0, dash: 0, stun: 0, tor: 0, r: R })) }; auf(s); return s; }
function auf(s) { for (const e of s.ents) { [e.x, e.z] = platz(e); e.vx = e.vz = e.dash = e.stun = 0; e.dir = e.team ? -Math.PI / 2 : Math.PI / 2; } Object.assign(s.ball, { x: 0, z: 0, vx: 0, vz: 0, last: null, von: null, vt: 0, px: 0, pz: 0, steht: 0, feuer: 0, eff: 0 }); }
export function step(s, inp, dt) {
  s.ev.length = 0; const b = s.ball, ev = (k, e, o) => s.ev.push({ k, id: e.id, x: e.x, z: e.z, ...o });
  if (s.frei > 0) { s.frei -= dt; b.x += b.vx * dt * .3; if (s.frei <= 0) auf(s); return s.t <= 0 && s.frei <= 0; } s.t -= dt; if (s.t <= 0 && s.verl && !s.gg && s.tore[0] === s.tore[1]) { s.gg = true; s.t = 25; s.ev.push({ k: 'golden' }); } b.feuer = Math.max(0, b.feuer - dt); b.eff = Math.max(0, b.eff - dt);
  if (!s.schuh && (s.sz -= dt) <= 0) { s.schuh = { x: (s.rnd() - .5) * 14, z: (s.rnd() < .5 ? -1 : 1) * (3 + s.rnd() * 3) }; s.ev.push({ k: 'schuh', ...s.schuh }); } if (s.V.gold) s.gold = Math.sin(s.t * .42) > .25;
  for (const e of s.ents) {
    e.cd = Math.max(0, e.cd - dt); e.dash = Math.max(0, e.dash - dt); e.stun = Math.max(0, e.stun - dt); const i = e.bot || !inp[e.id] ? bot(s, e) : inp[e.id], [x, y] = e.stun ? [0, 0] : stick(i); drive(e, e.dash ? Math.sin(e.dir) : x, e.dash ? Math.cos(e.dir) : y, e.dash ? 12.5 : 6.9, e.dash ? 25 : 10, dt);
    e.x = clamp(e.x, -W / 2 + R, W / 2 - R); e.z = clamp(e.z, -H / 2 + R, H / 2 - R); const d = toward(e, b); if (s.schuh && !e.stun && hyp(e.x - s.schuh.x, e.z - s.schuh.z) < 1.1) { s.schuh = null; s.sz = 12; e.feuer = true; ev('hatschuh', e); }
    if (b.eff && b.von === e && !e.dash && hyp(x, y) > .4) { const v = hyp(b.vx, b.vz), q = (b.vx * y - b.vz * x) / (v || 1), w = Math.max(-1, Math.min(1, q)) * 1.9 * dt, c = Math.cos(w), n = Math.sin(w); [b.vx, b.vz] = [b.vx * c - b.vz * n, b.vx * n + b.vz * c]; } // Effet: nach dem Schuss den Kreis zur Seite halten
    if (i.press && !e.cd && !e.stun) { if (d.d < 1.75) { e.cd = .45; const a = e.dir, volley = hyp(b.vx, b.vz) > 9 && b.last !== e, feuer = !!e.feuer; e.feuer = false; const vs = (s.V.schuss || 20) * (feuer ? 1.4 : volley ? 1.25 : 1); b.vx = Math.sin(a) * vs; b.vz = Math.cos(a) * vs; b.x = e.x + Math.sin(a) * 1.1; b.z = e.z + Math.cos(a) * 1.1; b.last = b.von = e; b.vt = s.t; b.eff = .7; b.feuer = feuer ? 1.6 : 0; ev('schuss', e, { volley, feuer }); } else { e.cd = 1.8; e.dash = .26; ev('flitz', e); } }
    if (d.d < R + s.b && b.feuer && b.von?.team !== e.team && !e.stun) { e.stun = .8; e.vx = b.vx * .5; e.vz = b.vz * .5; ev('bums', e); }
    if (d.d < R + s.b && !(b.feuer && e.stun)) { const v = Math.max(1.2, hyp(e.vx, e.vz) * 1.12); b.x = e.x + d.x * (R + s.b); b.z = e.z + d.y * (R + s.b); const q = b.vx * d.x + b.vz * d.y; if (q < v) { b.vx += d.x * (v - q); b.vz += d.y * (v - q); } b.vx += (e.vx - b.vx) * .12; b.vz += (e.vz - b.vz) * .12; b.last = e; }
  }
  for (const p of s.ents) for (const q of s.ents) if (p.id < q.id) { const d = toward(p, q); if (d.d >= R * 2) continue; const o = (R * 2 - d.d) / 2; p.x -= d.x * o; p.z -= d.y * o; q.x += d.x * o; q.z += d.y * o; for (const [a, v] of [[p, q], [q, p]]) if (a.dash && a.team !== v.team && !v.stun) { v.stun = .7; ev('bums', v); } }
  // Steckt der Ball zwischen Spielern oder an der Bande fest, springt er Richtung Feldmitte frei
  const rand = Math.abs(b.z) > H / 2 - 1.5 || Math.abs(b.x) > W / 2 - 1.3; if (!rand && hyp(b.x - b.px, b.z - b.pz) > 1.6) { b.px = b.x; b.pz = b.z; b.steht = 0; } else if ((b.steht += dt) > 2.2 && s.ents.some(e => hyp(e.x - b.x, e.z - b.z) < 1.8)) { b.steht = 0; const a = Math.atan2(-b.x, -b.z) + (s.rnd() - .5) * 2.4; b.vx = Math.sin(a) * 15; b.vz = Math.cos(a) * 15; b.z = clamp(b.z, -H / 2 + 1.6, H / 2 - 1.6); s.ev.push({ k: 'frei', x: b.x, z: b.z }); }
  const f = Math.exp(-(s.V.reib || .68) * dt), ba = s.V.bande || -.75; b.vx *= f; b.vz *= f; b.x += b.vx * dt; b.z += b.vz * dt;
  if (Math.abs(b.z) > H / 2 - B - .25) b.vz -= Math.sign(b.z) * 5 * dt; if (Math.abs(b.x) > W / 2 - B - .25 && Math.abs(b.z) > TOR) b.vx -= Math.sign(b.x) * 5 * dt; // nicht an der Bande kleben
  if (Math.abs(b.z) > H / 2 - s.b) { b.z = Math.sign(b.z) * (H / 2 - s.b); b.vz *= ba; }
  if (Math.abs(b.x) > W / 2 - s.b) { if (Math.abs(b.z) < TOR - .15) { if (Math.abs(b.x) > W / 2 + .3) { const t = b.x > 0 ? 0 : 1, e = b.last?.team !== t && b.von?.team === t && b.vt - s.t < 2.5 ? b.von : b.last; // abgefälscht zählt für den Schützen
    const n = s.gold ? 2 : 1; s.tore[t] += n; if (e && e.team === t) e.tor++; s.frei = 2.6; if (s.gg) s.t = 0; s.ev.push({ k: 'tor', t, id: e?.id, n, eigen: !!e && e.team !== t, x: b.x, z: b.z }); } } else { b.x = Math.sign(b.x) * (W / 2 - s.b); b.vx *= ba; } }
  return s.t <= 0 && s.frei <= 0;
}
export function bot(s, e) {
  const b = s.ball, tz = (e.team ? -1 : 1) * W / 2, mine = s.ents.filter(o => o.team === e.team), jagd = mine.filter(o => o.nr !== 2 || mine.length < 3).sort((p, q) => hyp(p.x - b.x, p.z - b.z) - hyp(q.x - b.x, q.z - b.z))[0]; let gx, gz, press = false;
  const wart = s.ents.find(o => o.team !== e.team && o.nr === 2), zug = toward(b, { x: tz, z: (wart ? (wart.z > b.z * .3 ? -1 : 1) : Math.sin(s.t)) * TOR * .72 }), d = toward(e, b);
  e.halt = d.d < 1.55 ? (e.halt || 0) + 1 / 60 : 0; if (e.halt > .4 + (e.id * 7 % 5) * .08 && !e.cd) { const w = (s.rnd() - .5) * .62; e.halt = 0; return { x: zug.x * Math.cos(w) - zug.y * Math.sin(w), y: zug.x * Math.sin(w) + zug.y * Math.cos(w), press: true }; }
  if (e === jagd || d.d < 1.6) { const hinter = (b.x - e.x) * zug.x + (b.z - e.z) * zug.y > .2 * d.d; gx = b.x - zug.x * (hinter ? .2 : 1.4); gz = b.z - zug.y * (hinter ? .2 : 1.4) + (hinter ? 0 : (e.z > b.z ? 1 : -1) * .9); press = d.d < 1.5 && !e.cd && Math.cos(e.dir - Math.atan2(zug.x, zug.y)) > .86 && (Math.abs(tz - e.x) < 13.5 ? s.rnd() < .08 : s.rnd() < .015); }
  else if (e.nr === 2) { gx = -tz * .86; gz = clamp(b.z * .4 + Math.sin(s.t * 1.3 + e.id) * .9, -2, 2); } else { gx = clamp(b.x - Math.sign(tz) * 2.8, -10, 10); gz = b.z > 0 ? -4 : 4; }
  const g = toward(e, { x: gx, z: gz }), k = Math.min(1, g.d) * (e.nr === 2 ? .92 : .84); return { x: g.x * k, y: g.y * k, press };
}
