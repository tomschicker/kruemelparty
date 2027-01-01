// Kissenburg: Ein Kran schwingt, Knopfdruck lässt das Kissen fallen. Schiefe Kissen rutschen ab, perfekte pusten beim Führenden
export const TIME = 60, B = 1.5, HOCH = .42;
export const ARTEN = [{ id: 'normal', name: 'Kissenburg', text: 'Wer baut am höchsten?' }, { id: 'flott', name: 'Wilder Kran', text: 'Der Kran saust hin und her', v: 1.5 }, { id: 'klein', name: 'Kuschelkissen', text: 'Kleine Kissen, da muss man genau zielen', b: .78 }, { id: 'zick', name: 'Betrunkener Kran', text: 'Der Kran torkelt unberechenbar', zick: true }];
export function create(players, rnd, V = ARTEN[0]) { return { t: TIME, rnd, V, ev: [], ents: players.map(p => ({ zick: !!V.zick, id: p.id, bot: p.bot, turm: [{ x: 0, f: 0 }], ph: rnd() * 6, v: 1.7, fall: null, wind: 0, hoechst: 0, perfekt: 0, tt: 1 + rnd(), ziel: 0 })) }; }
export const kran = e => (Math.sin(e.ph) * (e.zick ? .72 : 1) + (e.zick ? Math.sin(e.ph * 2.3 + 1) * .42 : 0)) * (1.75 + e.wind * .35);
export const kipp = (e, t) => { const n = e.turm.length; return Math.sin(t * 1.5 + e.ph * .1) * n * n * .0011 * (1 + e.wind); }; // Neigung des Turms
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt; const zeit = TIME - s.t;
  for (const e of s.ents) {
    e.wind = Math.max(0, e.wind - dt * .3); e.v = 1.7 + Math.min(1.9, e.turm.length * .075) + e.wind * .8; e.v *= s.V.v || 1; if (!e.fall) e.ph += e.v * dt; const i = e.bot || !inp[e.id] ? bot(s, e, dt) : inp[e.id], oben = e.turm[e.turm.length - 1];
    if (i.press && !e.fall && s.t > 0) { e.fall = { x: kran(e), h: 3.4, v: 0 }; s.ev.push({ k: 'los', id: e.id }); }
    if (e.fall) { e.fall.v += 22 * dt; e.fall.h -= e.fall.v * dt; if (e.fall.h <= 0) { const n = e.turm.length, d = e.fall.x - oben.x - kipp(e, zeit) * n * HOCH * .5, a = Math.abs(d); e.fall = null; if (a > B * .58 * (s.V.b || 1)) { s.ev.push({ k: 'daneben', id: e.id, x: oben.x + d }); if (n > 2) { e.turm.pop(); s.ev.push({ k: 'runter', id: e.id }); } } else { e.turm.push({ x: oben.x + (a < .14 ? 0 : d * .55), f: (n + e.id) % 6 }); const p = a < .14; e.reihe = p ? (e.reihe || 0) + 1 : 0; if (e.reihe === 3) { e.reihe = 0; e.turm.push({ x: oben.x, f: 2 }); s.ev.push({ k: 'gold', id: e.id }); } if (p) { e.perfekt++; const o = s.ents.filter(q => q !== e).sort((q, w) => w.turm.length - q.turm.length)[0]; if (o) { o.wind = Math.min(2.4, o.wind + 1.1); s.ev.push({ k: 'puste', id: o.id, von: e.id }); } } s.ev.push({ k: 'drauf', id: e.id, p, n: e.turm.length - 1 }); if (e.wind > 1.2 && Math.abs(kipp(e, zeit)) * n > .9 && n > 4) { e.turm.pop(); s.ev.push({ k: 'runter', id: e.id }); } } e.hoechst = Math.max(e.hoechst, e.turm.length - 1); } }
  } return s.t <= -1.2;
}
export function bot(s, e, dt) { e.tt -= dt; if (e.fall || e.tt > 0) return {}; const o = e.turm[e.turm.length - 1], x = kran(e) - o.x - e.ziel; if (Math.abs(x) < .13 + e.v * .02) { e.tt = .35 + s.rnd() * .8; e.ziel = (s.rnd() - .5) * 1.35; return { press: true }; } return {}; }
