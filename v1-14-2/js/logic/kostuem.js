// Zu zweit im Kostüm: Die Beine watscheln (Steuerkreis links-rechts), die Arme springen (Knopf). Zwei Pferdchen auf einer Strecke

export const ZIEL = 100, TIME = 75;
export const rolle = nr => nr % 2 ? 'arme' : 'beine';
export function create(L, rnd, V = {}) { const H = []; let x = 9; while (x < ZIEL - 7) { H.push({ x, k: ['huerde', 'pfuetze', 'huerde', 'heu'][rnd() * 4 | 0] }); x += (6.5 + rnd() * 5) * (V.dicht || 1); } return { V, t: TIME, rnd, ev: [], sieg: null, H, L, teams: [0, 1].map(t => ({ t, x: 0, v: 0, y: 0, vy: 0, stolper: 0, takt: 0, seite: {}, n: 0, uns: 0 })), hirn: Object.fromEntries(L.map(p => [p.id, { ph: rnd() * 6, tt: rnd() * .2, fehler: 0 }])) }; }
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt;
  for (const T of s.teams) {
    T.stolper = Math.max(0, T.stolper - dt); T.uns = Math.max(0, T.uns - dt); const M = s.L.filter(p => p.team === T.t), beine = M.filter(p => rolle(p.nr) === 'beine'); let stoss = 0;
    for (const p of M) { const i = p.bot || !inp[p.id] ? bot(s, T, p, dt) : inp[p.id]; if (rolle(p.nr) === 'beine') { const x = i.x || 0; if (Math.abs(x) > .55 && Math.sign(x) !== T.seite[p.id]) { T.seite[p.id] = Math.sign(x); stoss++; T.n++; s.ev.push({ k: 'tapp', t: T.t, s: Math.sign(x) }); } } else if (i.press && T.y <= 0 && !T.stolper) { T.vy = s.V.sprung || 9.4; T.y = .01; s.ev.push({ k: 'hopp', t: T.t, x: T.x }); } }
    if (!T.stolper) T.v = Math.min(s.V.vmax || 5.6, T.v + stoss * (s.V.schub || 1.15) / Math.max(1, beine.length)); T.v *= Math.exp(-(T.y > 0 ? .25 : 1.15) * dt); if (T.y > 0) { T.y += T.vy * dt; T.vy -= (s.V.g || 25) * dt; if (T.y <= 0) { T.y = 0; s.ev.push({ k: 'land', t: T.t, x: T.x }); } }
    T.x += T.v * dt; if (T.y < .55 && !T.uns) for (const h of s.H) if (Math.abs(h.x - T.x) < .75) { T.uns = 1.5; if (h.k === 'pfuetze') { T.v *= .35; s.ev.push({ k: 'platsch', t: T.t, x: h.x }); } else { T.v = 0; T.stolper = .75; s.ev.push({ k: 'stolper', t: T.t, x: h.x, h: h.k }); } }
    if (T.x >= ZIEL && s.sieg === null) { s.sieg = T.t; s.ev.push({ k: 'ziel', t: T.t }); return true; }
  } if (s.t <= 0) { s.sieg = s.teams[0].x === s.teams[1].x ? -1 : s.teams[0].x > s.teams[1].x ? 0 : 1; return true; } return false;
}
export function bot(s, T, p, dt) { const h = s.hirn[p.id]; h.ph += dt; if (rolle(p.nr) === 'beine') { h.tt -= dt; if (h.tt <= 0) { h.tt = .23 + s.rnd() * .12; h.s = -(h.s || 1); } return { x: h.s || 0, y: 0 }; } const o = s.H.find(q => q.x > T.x - .3); if (o && T.y <= 0) { const d = o.x - T.x; if (h.fuer !== o.x) { h.fuer = o.x; h.ab = 1.1 + T.v * .17 + (s.rnd() - .5) * 1.1; h.pennt = s.rnd() < .12; } if (d < h.ab && d > .2 && !h.pennt) return { press: true }; } return {}; }
