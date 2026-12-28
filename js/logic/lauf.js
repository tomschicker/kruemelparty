// Hindernislauf: Ein Knopf. Kurz drücken hüpft, lang halten springt höher
import { clamp } from './util.js';
export const TIME = 45, X0 = 0, VORN = 6.5, HINTEN = -9, ARTEN = { messer: { h: .5, w: .5, v: 0 }, orange: { h: 1.05, w: .9, v: 3 }, turm: { h: 1.75, w: .8, v: 0 }, biene: { h: 3.4, ab: 1.65, w: .8, v: 2 }, flummi: { h: .85, w: .8, v: 1.5, huepf: 1.7 }, donut: { h: .85, w: .8, v: 4.5 } };
export const LAEUFE = [{ id: 'bunt', name: 'Durch den Park', text: 'Messer, Orangen und Zuckertürme', m: ['messer', 'messer', 'orange', 'turm'] }, { id: 'bienen', name: 'Bienenalarm', text: 'Bei Bienen unten bleiben!', m: ['biene', 'biene', 'messer', 'orange'] }, { id: 'huepf', name: 'Flummiwiese', text: 'Hüpfende Gummibälle: unten durch oder drüber', m: ['flummi', 'flummi', 'messer', 'turm'] }, { id: 'rasant', name: 'Donutrallye', text: 'Rollende Donuts kommen von hinten angerauscht', m: ['donut', 'donut', 'messer', 'orange'] }, { id: 'alles', name: 'Alles auf einmal', text: 'Jetzt kommt wirklich alles', m: ['messer', 'orange', 'turm', 'biene', 'flummi', 'donut'] }];
export function create(players, rnd, V = LAEUFE[0]) { return { V, t: TIME, zeit: 0, rnd, ev: [], hin: [], kekse: [], naechst: 1.6, nid: 1, v: 7, ents: players.map((p, i) => ({ id: p.id, bot: p.bot, spur: i, x: X0, y: 0, vy: 0, stolper: 0, kekse: 0, treffer: new Set(), plan: 0 })) }; }
export function step(s, inp, dt) {
  s.ev.length = 0; s.t -= dt; s.zeit += dt; s.v = 7 + Math.min(1, s.zeit / 40) * 5; s.naechst -= dt;
  if (s.naechst <= 0 && s.t > 2.5) { const k = s.zeit < 4 ? 'messer' : s.V.m[s.rnd() * s.V.m.length | 0]; s.hin.push({ n: s.nid++, k, x: 15, ...ARTEN[k] }); if (s.rnd() < .55 && k !== 'biene') s.kekse.push({ n: s.nid++, x: 15 + (k === 'orange' ? 0 : 0), y: k === 'turm' ? 2.7 : 2.1, v: ARTEN[k].v, wem: new Set() }); s.naechst = 1.15 + s.rnd() * .75; }
  for (const h of s.hin) { h.x -= (s.v + h.v) * dt; h.y = h.huepf ? Math.abs(Math.sin(h.x * .42 + h.n)) * h.huepf : 0; } for (const h of s.kekse) h.x -= (s.v + h.v) * dt; s.hin = s.hin.filter(h => h.x > -14); s.kekse = s.kekse.filter(h => h.x > -14);
  for (const e of s.ents) {
    const i = e.bot || !inp[e.id] ? bot(s, e) : inp[e.id]; e.stolper = Math.max(0, e.stolper - dt); if (i.press && e.y <= 0 && !e.stolper) { e.vy = 8.6; e.y = .01; s.ev.push({ k: 'hopp', id: e.id }); }
    if (e.y > 0) { e.vy -= (i.b && e.vy > 0 ? 15 : 31) * dt; e.y += e.vy * dt; if (e.y <= 0) { e.y = 0; e.vy = 0; } } if (!e.stolper) e.x = Math.min(VORN, e.x + .5 * dt);
    for (const h of s.hin) if (!e.treffer.has(h.n) && Math.abs(h.x - e.x) < h.w / 2 + .3 && e.y < h.h + (h.y || 0) && e.y + 1.5 > (h.ab || 0) + (h.y || 0)) { e.treffer.add(h.n); e.stolper = .55; e.x = Math.max(HINTEN, e.x - 2.3); e.y = 0; e.vy = 0; s.ev.push({ k: 'autsch', id: e.id }); }
    for (const c of s.kekse) if (!c.wem.has(e.id) && Math.abs(c.x - e.x) < .8 && Math.abs(c.y - e.y - .9) < .95) { c.wem.add(e.id); e.kekse++; s.ev.push({ k: 'keks', id: e.id }); }
  }
  return s.t <= 0;
}
export const punkte = s => Object.fromEntries(s.ents.map(e => [e.id, Math.round(clamp((e.x - HINTEN) / (VORN - HINTEN), 0, 1) * 10) + e.kekse]));
export function bot(s, e) { const h = s.hin.filter(h => h.x > e.x && h.k !== 'biene').sort((a, b) => a.x - b.x)[0]; if (!h) return { x: 0, y: 0, b: false }; const t = (h.x - e.x) / (s.v + h.v); if (h.huepf && Math.abs(Math.sin(e.x * .42 + h.n)) * h.huepf > 1.5) return { x: 0, y: 0, b: false }; if (e.plan !== h.n && t < 1) { e.plan = h.n; e.patzer = s.rnd() < .16 ? (s.rnd() - .3) * .3 : (s.rnd() - .5) * .05; } const w = (h.k === 'turm' ? .37 : .26) + (e.patzer || 0); return { x: 0, y: 0, press: t < w && e.y <= 0, b: h.k === 'turm' || h.k === 'flummi' }; }
