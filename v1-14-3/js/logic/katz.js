import { clamp, hyp, stick, drive, pushOut, toward, NONE } from './util.js';
export const W = 22, H = 14, TIME = 50, HOLE = { x: -9.4, z: 0, r: 1.7 };
export const PROPS = [{ k: 'kanne', x: 1.2, z: -.6, r: 1.5 }, { k: 'tasse', x: -3.6, z: -4, r: .95 }, { k: 'zucker', x: -3.2, z: 4, r: .9 }, { k: 'tasse', x: 5.4, z: 5.9, r: .95 }, { k: 'vase', x: 5.2, z: -6, r: .8 }];
// Brettspiel: so viele Punkte brauchen die Mäuse zusammen, um die Katze zu schlagen
export const ZIEL = { 1: 3, 2: 7, 3: 13, 4: 20 };
const SMALL = 10, BIG = 2, FREE = .8, MAXCUP = 12;

export function create(players, cat, rnd, time = TIME) {
  const s = { wolle: null, wz: 11, gold: 15, t: time, time, rnd, ev: [], items: [], ents: [], nid: 1 };
  let m = 0; const mice = players.length - 1;
  for (const p of players) {
    const isCat = p.id === cat, z = isCat ? 0 : (m++ - (mice - 1) / 2) * 1.5;
    s.ents.push({ id: p.id, bot: p.bot, cat: isCat, x: isCat ? 8 : -7.2, z, vx: 0, vz: 0, dir: isCat ? -Math.PI / 2 : Math.PI / 2, r: isCat ? .95 : .55, cd: 0, dash: 0, slide: 0, cup: 0, help: 0, safe: isCat ? 0 : 2, carry: 0, hold: 0, score: 0, got: 0, caught: 0, freed: 0, think: 0 });
  }
  for (let i = 0; i < SMALL; i++) spawn(s, 'keks');
  for (let i = 0; i < BIG; i++) spawn(s, 'kaese', i ? 3.4 : -3.4);
  return s;
}
const open = (x, z, r) => PROPS.every(p => hyp(p.x - x, p.z - z) > p.r + r);
function spawn(s, k, zz) {
  const r = k === 'kaese' ? 1.05 : .4; let x, z, n = 0;
  do { x = k === 'kaese' ? 7.4 + s.rnd() * 1.6 : -2 + s.rnd() * 12; z = zz ?? (s.rnd() - .5) * 12; if (n > 8) zz = undefined; } while ((!open(x, z, r + .3) || s.items.some(i => hyp(i.x - x, i.z - z) < r + i.r + .4)) && ++n < 40);
  s.items.push({ n: s.nid++, k, x, z, r, by: null });
}
function release(e) { e.cup = 0; e.help = 0; e.safe = 2; }

export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt; const cat = s.ents.find(e => e.cat), ev = (k, e, o) => s.ev.push({ k, id: e.id, x: e.x, z: e.z, ...o });
  for (const e of s.ents) {
    const i = e.bot || !inp[e.id] ? bot(s, e, dt) : inp[e.id], [x, y] = stick(i);
    e.cd = Math.max(0, e.cd - dt); e.dash = Math.max(0, e.dash - dt); e.slide = Math.max(0, e.slide - dt); e.safe = Math.max(0, e.safe - dt);
    if (e.cup > 0) { // sitzt unter der Tasse
      e.vx = e.vz = 0; e.cup -= dt; const h = s.ents.find(o => o !== e && !o.cat && !o.cup && hyp(o.x - e.x, o.z - e.z) < 1.9);
      e.help = h ? e.help + dt : Math.max(0, e.help - dt);
      if (e.help >= FREE) { h.score++; h.freed++; release(e); ev('frei', e, { by: h.id }); } else if (e.cup <= 0) { release(e); ev('frei', e, {}); }
      continue;
    }
    if (e.cat) {
      e.gloat = Math.max(0, (e.gloat || 0) - dt);
      if (i.press && !e.cd && !e.gloat && !e.spiel) { e.cd = 1.9; e.dash = .32; e.slide = .95; const a = x || y ? Math.atan2(x, y) : e.dir; e.dir = a; e.vx = Math.sin(a) * 15; e.vz = Math.cos(a) * 15; ev('sprung', e); }
      if (e.dash) { e.x += e.vx * dt; e.z += e.vz * dt; } else drive(e, x, y, e.gloat || e.spiel ? 0 : 5.7, e.slide ? 1.3 : 3.4, dt);
      pushOut(e, HOLE, HOLE.r + 1.5);
    } else {
      const c = e.hold && s.items.find(o => o.n === e.hold);
      if (i.press) { if (c) { e.hold = 0; e.nohold = .7; } if (!e.cd) { e.cd = 2.4; e.dash = .24; ev('flitz', e); } }
      e.nohold = Math.max(0, (e.nohold || 0) - dt);
      if (!e.hold || !c) drive(e, x, y, e.dash ? 12 : e.carry ? 4.7 : 5.5, e.dash ? 30 : 12, dt); else { e.ix = x; e.iz = y; if (x || y) e.dir = Math.atan2(x, y); }
    }
    if (!e.hold) for (const p of PROPS) pushOut(e, p, p.r + e.r);
    const ox = e.x, oz = e.z; e.x = clamp(e.x, -W / 2 + e.r, W / 2 - e.r); e.z = clamp(e.z, -H / 2 + e.r, H / 2 - e.r); if (ox !== e.x) e.vx = 0; if (oz !== e.z) e.vz = 0;
  }
  // Wollknäuel lenkt die Katze ab, der Goldkeks zählt drei und liegt nur kurz da
  if (!s.wolle && (s.wz -= dt) <= 0) { let x, z, n = 0; do { x = -5 + s.rnd() * 12; z = (s.rnd() - .5) * 11; } while (!open(x, z, .8) && ++n < 30); s.wolle = { x, z }; s.ev.push({ k: 'wolle', x, z }); } if (s.wolle) { const e = s.ents.find(e => !e.cat && !e.cup && hyp(e.x - s.wolle.x, e.z - s.wolle.z) < 1.1); if (e) { s.wolle = null; s.wz = 13; cat.spiel = 2.4; cat.dash = 0; ev('spiel', e); } } cat.spiel = Math.max(0, (cat.spiel || 0) - dt);
  if ((s.gold -= dt) <= 0) { s.gold = 17; spawn(s, 'keks'); const o = s.items.at(-1); o.gold = 9; o.x = 6 + s.rnd() * 3.5; o.z = (s.rnd() - .5) * 8; s.ev.push({ k: 'goldkeks', x: o.x, z: o.z }); } for (const o of s.items) if (o.gold && o.by === null && (o.gold -= dt) <= 0) o.weg = true; if (s.items.some(o => o.weg)) s.items = s.items.filter(o => !o.weg);
  // Großer Käse: allein kriecht er, zu zweit rollt er
  for (const c of s.items) if (c.k === 'kaese') {
    const g = s.ents.filter(e => e.hold === c.n); c.team = g.length; if (!g.length) continue;
    let x = 0, z = 0; for (const e of g) { x += e.ix || 0; z += e.iz || 0; } const v = g.length > 1 ? 3.6 : .8, bx = c.x, bz = c.z;
    c.x = clamp(c.x + x / g.length * v * dt, -W / 2 + c.r, W / 2 - c.r); c.z = clamp(c.z + z / g.length * v * dt, -H / 2 + c.r, H / 2 - c.r);
    for (const p of PROPS) pushOut(Object.assign(c, { vx: 0, vz: 0 }), p, p.r + c.r);
    for (const e of g) { e.x += c.x - bx; e.z += c.z - bz; e.vx = (c.x - bx) / dt; e.vz = (c.z - bz) / dt; }
  }
  for (const e of s.ents) if (!e.cat && !e.cup) {
    for (const o of s.ents) if (o !== e && !o.cat && !o.cup && !e.hold) { const dx = e.x - o.x, dz = e.z - o.z, d = hyp(dx, dz) || .01; if (d < 1) { e.x += dx / d * (1 - d) * .5; e.z += dz / d * (1 - d) * .5; } }
    if (!e.carry && !e.hold && !e.nohold) for (const o of s.items) {
      if (o.by !== null || hyp(o.x - e.x, o.z - e.z) > o.r + e.r + .1) continue;
      if (o.k === 'keks') { o.by = e.id; e.carry = o.n; ev('nimm', e); } else { e.hold = o.n; e.ix = e.iz = 0; ev('pack', e); }
      break;
    }
    const c = s.items.find(o => o.n === e.carry); if (c) { c.x = e.x; c.z = e.z; }
    if (hyp(e.x - HOLE.x, e.z - HOLE.z) < HOLE.r && c) { s.items.splice(s.items.indexOf(c), 1); const w = c.gold ? 3 : 1; e.carry = 0; e.score += w; e.got++; ev('punkt', e, { n: w }); if (!c.gold) spawn(s, 'keks'); }
  }
  for (const c of s.items.filter(o => o.k === 'kaese')) if (hyp(c.x - HOLE.x, c.z - HOLE.z) < HOLE.r + .9) {
    for (const e of s.ents) if (e.hold === c.n) { e.hold = 0; e.score += 3; e.got += 3; ev('punkt', e, { n: 3 }); }
    s.items.splice(s.items.indexOf(c), 1); spawn(s, 'kaese');
  }
  for (const e of s.ents) if (!e.cat && !e.cup && !e.safe && !cat.spiel && hyp(e.x - HOLE.x, e.z - HOLE.z) > HOLE.r && hyp(e.x - cat.x, e.z - cat.z) < e.r + cat.r + (cat.dash ? .35 : 0)) {
    const c = s.items.find(o => o.n === e.carry); if (c) c.by = null; e.carry = e.hold = 0; e.cup = MAXCUP; e.help = 0; e.caught++; cat.score++; cat.got++; cat.gloat = 1.5; cat.dash = 0; cat.vx *= .2; cat.vz *= .2; ev('fang', e, { by: cat.id });
  }
  return s.t <= 0;
}

export function bot(s, e, dt) {
  e.think -= dt; const cat = s.ents.find(o => o.cat);
  if (e.cat) {
    const prey = s.ents.filter(o => !o.cat && !o.cup && !o.safe && hyp(o.x - HOLE.x, o.z - HOLE.z) > HOLE.r + .8).sort((a, b) => hyp(a.x - e.x, a.z - e.z) - (a.carry || a.hold ? 3 : 0) - hyp(b.x - e.x, b.z - e.z) + (b.carry || b.hold ? 3 : 0))[0];
    if (!prey) { const a = toward(e, { x: -2, z: Math.sin(s.t) * 4 }); return { x: a.x * .5, y: a.y * .5 }; }
    const a = toward(e, { x: prey.x + prey.vx * .25, z: prey.z + prey.vz * .25 }), go = a.d < 3.8 && a.d > 1.5 && e.think <= 0; if (go) e.think = 1.6 + s.rnd() * 1.6;
    return { x: a.x * .82, y: a.y * .82, press: go };
  }
  if (e.cup) return NONE;
  const dc = toward(e, cat), fear = e.safe ? 1.5 : 3.6, stuck = s.ents.find(o => o.cup && o !== e && hyp(o.x - cat.x, o.z - cat.z) > 4 && hyp(o.x - e.x, o.z - e.z) < 8);
  let goal; const big = s.items.find(o => o.n === e.hold);
  if (e.carry || big) goal = HOLE; else if (s.wolle && hyp(s.wolle.x - e.x, s.wolle.z - e.z) < 5) goal = s.wolle; else if (stuck) goal = stuck; else {
    const help = s.items.find(o => o.k === 'kaese' && o.team === 1); goal = help && hyp(help.x - e.x, help.z - e.z) < 12 ? help : null;
    if (!goal) { let b = 1e9; for (const o of s.items) if (o.k === 'keks' && o.by === null) { const d = hyp(o.x - e.x, o.z - e.z) - .7 * hyp(o.x - cat.x, o.z - cat.z) + (o.n * 7 + e.id * 13) % 5; if (d < b) { b = d; goal = o; } } }
  }
  const g = toward(e, goal || HOLE); let x = g.x, y = g.y, press = false;
  if (dc.d < fear) { const w = (fear - dc.d) / fear * 2.6; x -= dc.x * w; y -= dc.y * w; press = !e.cd && dc.d < 2.3 && s.rnd() < .08; if (e.hold && dc.d < 2.4) press = true; }
  if (e.hold && (big?.team || 0) < 2 && (e.lone = (e.lone || 0) + dt) > 3) { e.lone = 0; press = true; }
  for (const p of PROPS) { const d = toward(e, p); if (d.d < p.r + 1.2 && d.x * x + d.y * y > 0) { x += -d.y * .9; y += d.x * .9; } }
  const l = hyp(x, y) || 1; return { x: x / l * .88, y: y / l * .88, press };
}
