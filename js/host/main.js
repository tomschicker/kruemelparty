import { VERSION } from '../config.js'; import { Link, newCode, newId, store } from '../net.js';
import { COLORS, ANIMALS, pic, BASIS } from '../look.js';
import { MODES, SEITEN, playlist, rank, awards } from '../logic/party.js';
import { NONE, clamp } from '../logic/util.js';
import { Stage, tisch, kanne, tasse } from './stage.js';
import { figur, beleben } from './figur.js';
import { Sound } from './sound.js';
import * as buehne from './buehne.js'; import { fernbedienung, groesse, TV } from './fern.js'; import { LOKAL, MOEGLICH, oeffnen, schliessen, an as lokalAn } from './lokal.js'; import { Sender } from './spiegel.js';
import * as katz from './m-katz.js'; import * as kante from './m-kante.js'; import * as klecks from './m-klecks.js'; import * as torte from './m-torte.js'; import * as krakel from './m-krakel.js'; import * as wer from './m-wer.js';
import * as kueche from './m-kueche.js'; import * as poker from './m-poker.js'; import * as menue from './m-menue.js'; import * as maeuse from './m-maeuse.js'; import * as post from './m-post.js';
import { fuss, voelker, fahne } from './m-team.js'; import * as hockey from './m-hockey.js'; import * as lauf from './m-lauf.js'; import * as kiste from './m-kiste.js'; import * as golf from './m-golf.js'; import { finger, dieb, flunker, auktion, gedanke, schaetz } from './m-koepfchen.js'; import { pakete } from '../logic/striche.js'; import { riese, orangen } from './m-gegen.js'; import { schlacht, kartoffel, kissen, kostuem, dunkel, bank } from './m-neu.js'; import { musik, quatsch, panto } from './m-raten.js'; import { reise } from './m-brett.js'; import { THEMA } from './k-umgebung.js'; import { malFeld } from './k-suessland.js'; import { mitschrift } from './spiegel.js'; import * as Brett from '../logic/brett.js';
const PLAY = { katz, kante, klecks, torte, krakel, wer, kueche, poker, menue, maeuse, post, fuss, voelker, fahne, hockey, lauf, kiste, golf, finger, dieb, flunker, auktion, gedanke, schaetz, riese, orangen, schlacht, kartoffel, kissen, kostuem, dunkel, bank, musik, quatsch, panto }, $ = s => document.querySelector(s), ui = $('#ui'), BOTS = ['Waffel', 'Muffin', 'Brezel', 'Zimt', 'Keksi'];
export const el = (tag, o = {}, ...kids) => { const e = document.createElement(tag); for (const k in o) k === 'on' ? Object.entries(o.on).forEach(([n, f]) => e.addEventListener(n, f)) : k in e && k !== 'style' ? e[k] = o[k] : e.setAttribute(k, o[k]); e.append(...kids.flat().filter(k => k != null && k !== false)); return e; };
const btn = (t, f, c = '', o = {}) => el('button', { className: 'kn ' + c, textContent: t, on: { click: () => { Sound.unlock(); Sound.play('tap'); f(); } }, ...o });
class Abort extends Error {}

// ---------- Zustand ----------
const seats = []; // {slot,id,name,animal,on,away,seen,in,used,scr}
let total = {}, stats = {}, party = null, brett = null, bots = store.get('bots') !== '0', link, code, key, hid, seq = 1, running = false, inLobby = false;
const save = () => store.set('raum', JSON.stringify({ code, key, hid, total, stats, party, brett, seats: seats.map(({ slot, id, name, animal }) => ({ slot, id, name, animal })) }), sessionStorage);
try { const r = JSON.parse(store.get('raum', sessionStorage)); if (r) { ({ code, key, hid, total, stats, party } = r); brett = r.brett && JSON.parse(r.brett).v === 2 ? r.brett : null; for (const s of r.seats) seats.push({ ...s, on: false, away: false, seen: 0, in: { x: 0, y: 0, b: false, c: 0 }, used: 0, scr: null }); } } catch { /* frischer Start */ }
if (!code) { code = newCode(); key = newId(); hid = newId(); }
const live = p => p.on && !p.away && performance.now() - p.seen < 10000, taken = () => seats.map(s => s.animal), tell = (id, d) => id === LOKAL ? lokalAn({ ...d, deck: seats.some(s => s.id !== LOKAL && live(s)) }) : link.send({ to: id, d });
const meOf = p => ({ slot: p.slot, name: p.name, animal: p.animal });

// ---------- Handys ----------
function joinScreen(id) { tell(id, { ver: VERSION, bild: mitBild(), s: 'join', me: null, n: 0, taken: taken(), full: seats.length >= 5 }); }
// Spielleitung: die erste Person mit verbundenem Handy darf Spiele starten und pausieren. Wichtig am Fernseher ohne Touch.
let leiter = null; const chef = () => seats.find(p => p.id !== LOKAL && live(p)) || null; // am iPad selbst liegen alle Knöpfe schon auf dem Bildschirm
const lobbyDaten = p => p === leiter ? { chef: true, weiter: party ? `Party fortsetzen (${party.i + 1} von ${party.list.length})` : '', brett: brett ? brettStand() : '', bots, liste: SEITEN.flatMap(([gr, L]) => L.map(id => [id, MODES[id], gr])).map(([id, m, gr]) => ({ id, gr, name: m.name, ok: seats.filter(live).length >= m.min })), offen: modiOffen } : {};
function neuerChef() { const c = chef(); if (c === leiter) return; const alt = leiter; leiter = c; for (const p of [alt, c]) if (p?.on && seats.includes(p)) resend(p); }
let inselWahl = 'suess', modiOffen = false, brettOffen = false, seite = 0, sender = null, bildAlle = store.get('bildalle') ? store.get('bildalle') === '1' : !TV; // eigenes Bild auf jedem Gerät, am Fernseher nur Controller
const mitBild = () => bildAlle && !stage.schwach;
function resend(p) { tell(p.id, { ...(p.scr || (inLobby ? { s: 'lobby', n: 0, ...lobbyDaten(p) } : { s: 'wait', n: 0, title: 'Gleich bist du dabei', text: 'Beim nächsten Spiel machst du mit.' })), ver: VERSION, bild: mitBild(), me: meOf(p), taken: taken(), c: p.in.c, halt: p === leiter && running, pause: paused }); if (p.upd) tell(p.id, { u: p.upd }); if (p.vor) { tell(p.id, { u: { leer: true } }); for (const b of pakete(p.vor)) tell(p.id, { u: { bild: b } }); } }
function setScr(p, s, vor) { p.vor = vor; p.scr = s && { ...s, n: seq++, frei: g.frei }; p.upd = null; if (p.on) resend(p); }
const guests = new Set();
function onPad(id, d) {
  if (!d || typeof d !== 'object') return; let p = seats.find(s => s.id === id); const num = v => typeof v === 'number' && isFinite(v) ? v : 0;
  if (p) { p.seen = performance.now(); if (!p.on) { p.on = true; if (inLobby) lobby(); } }
  if (d.a === 'hi') {
    const name = typeof d.name === 'string' ? d.name.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 12) : '', animal = ANIMALS.some(a => a[0] === d.animal) ? d.animal : null;
    if (!name) { if (p) { p.away = false; resend(p); } else { guests.add(id); joinScreen(id); } return; }
    const free = a => a && !seats.some(s => s !== p && s.animal === a), wish = free(animal) ? animal : p?.animal || ANIMALS.map(a => a[0]).find(free);
    if (!p) { const slot = [0, 1, 2, 3, 4].find(i => !seats.some(s => s.slot === i)); if (slot === undefined) { joinScreen(id); return; } p = { slot, id, on: true, away: false, seen: performance.now(), in: { x: 0, y: 0, b: false, c: 0 }, used: 0, scr: null }; seats.push(p); seats.sort((a, b) => a.slot - b.slot); guests.delete(id); Sound.play('join'); }
    p.name = seats.some(s => s !== p && s.name === name) ? (name.slice(0, 10) + ' ' + (p.slot + 1)) : name; p.animal = wish; save(); resend(p); others(p); if (inLobby) lobby(); return;
  }
  if (d.a === 'bild') { if (mitBild()) sender?.dazu(id); return; } if (d.a === 'zq') { sender?.ack(id, d.n); return; }
  if (!p) { if (id === LOKAL && d.a === 'bye') schliessen(); return; }
  if (d.a === 'away') { p.away = !!d.v; if (p.away) p.in = { ...p.in, x: 0, y: 0, b: false }; if (inLobby) lobby(); }
  else if (d.a === 'i') p.in = { x: clamp(num(d.x), -1, 1), y: clamp(num(d.y), -1, 1), b: d.b === true, c: num(d.c) };
  else if (d.a === 'chef' && p === leiter) chefSagt(d);
  else if (d.a === 'bye' && id === LOKAL) { remove(p); schliessen(); }
  else if (d.a === 'bye') { remove(p); guests.add(id); joinScreen(id); }
  else if (['ok', 'opt', 'g', 'z', 't', 'seq'].includes(d.a) && p.scr && d.n === p.scr.n) g.onAnswer?.(p, d);
}
function others(p) { for (const s of seats) if (s !== p && s.on && inLobby) resend(s); for (const id of guests) joinScreen(id); }
function remove(p) { p.on = false; seats.splice(seats.indexOf(p), 1); Sound.play('away'); save(); others(p); if (inLobby) lobby(); }
function connect() {
  link = new Link(code, 'host', hid, key, {
    open: () => { $('#netz').hidden = true; }, down: () => { $('#netz').hidden = false; },
    fatal: c => { if (c === 4100) { $('#netz').textContent = 'Dieser Browser kann keine Handys verbinden (WebRTC fehlt). Bitte einen anderen Browser oder ein anderes Gerät am Fernseher nehmen.'; $('#netz').hidden = false; return; } if (c === 4009) { code = newCode(); key = newId(); hid = newId(); save(); connect(); if (inLobby) lobby(); } else { $('#netz').textContent = 'Krümelparty ist in einem anderen Fenster offen.'; $('#netz').hidden = false; } },
    msg: m => { if (m.t === 'm') onPad(m.from, m.d); else if (m.t === 'join') { const p = seats.find(s => s.id === m.id); if (p) { p.on = true; p.away = false; p.seen = performance.now(); if (inLobby) lobby(); } } else if (m.t === 'leave') { guests.delete(m.id); sender?.ab(m.id); const p = seats.find(s => s.id === m.id); if (p) { p.on = false; p.in = { ...p.in, x: 0, y: 0, b: false }; if (inLobby) lobby(); else Sound.play('away'); } } else if (m.t === 'pads') for (const p of seats) if (p.id !== LOKAL) p.on = m.ids.includes(p.id); },
  });
}

// ---------- Spielkern: eine Schleife, Modi warten mit await ----------
let stage; try { stage = new Stage($('#gl')); } catch (e) { document.body.replaceChildren(el('div', { className: 'karte weiss' }, el('h2', { textContent: 'Das klappt hier leider nicht' }), el('p', { textContent: 'Dieser Browser kann keine 3D-Grafik (auch nicht vereinfacht: ' + String(e.message || e).slice(0, 80) + '). Öffne Krümelparty bitte auf einem iPad, einem Computer oder mit einem anderen Browser am Fernseher.' }))); throw e; }
sender = new Sender(stage); { const spiel = Sound.play; Sound.play = (...a) => { sender.ev.push(['ton', ...a]); spiel(...a); }; }
let task = null, paused = false, lastT = 0, acc = 0; const DT = 1 / 60;
const g = window.kp = {
  stage, sound: Sound, players: [], humans: [], seats, live,
  loop(f) { return new Promise((ok, no) => { task = { f, ok, no }; }); },
  wait(s, f) { let t = 0; return g.loop(dt => { f?.(dt); return (t += dt) >= s; }); },
  // Feste Schrittweite für die Regeln, freie Bildrate für das Bild
  sim(step, draw) { acc = 0; for (const p of g.humans) p.used = p.in.c; return g.loop(dt => { acc = Math.min(acc + dt, .1); let done = false; while (acc >= DT && !done) { acc -= DT; done = step(g.inputs(), DT); } draw(dt); return done; }); },
  inputs() { const r = {}; for (const p of g.humans) if (live(p)) { r[p.slot] = { ...p.in, press: p.in.c !== p.used }; p.used = p.in.c; } return r; },
  p: id => g.players.find(p => p.id === id), lokal: () => g.humans.some(p => p.id === LOKAL),
  pad(id, s, vor) { const p = g.humans.find(h => h.slot === id); if (p) setScr(p, s, vor); }, padAll(f) { for (const p of g.humans) setScr(p, typeof f === 'function' ? f(p) : f); },
  upd(id, u) { const p = g.humans.find(h => h.slot === id); if (!p) return; const o = JSON.stringify(u), d = {}; let ch = false; p.upd ??= {}; for (const k in u) if (JSON.stringify(p.upd[k]) !== JSON.stringify(u[k])) { d[k] = p.upd[k] = u[k]; ch = true; } if (ch && p.on) tell(p.id, { u: d }); return o; },
  buzz(id, v) { const p = g.humans.find(h => h.slot === id); if (p?.on) tell(p.id, { v }); },
  big(t, s = .9) { const e = el('span', { textContent: t }); $('#gross').replaceChildren(e); clearTimeout(g.bt); g.bt = setTimeout(() => $('#gross').replaceChildren(), s * 1000); },
  async count(draw) { for (const n of ['3', '2', '1']) { g.big(n, .75); Sound.play('count'); await g.wait(.7, draw); } g.big('Los!', .7); Sound.play('go'); },
  time(t) { const n = Math.max(0, Math.ceil(t)), z = $('#zeit'); if (n === g.zt) return; g.zt = n; z.textContent = t === null ? '' : n; z.classList.toggle('eng', t !== null && n <= 10); if (t !== null && n <= 5 && n > 0) Sound.play('tick'); }, info(t = '') { if (g.it !== t) $('#info').textContent = g.it = t; },
  hud(on, sc, art = '') { $('#hud').hidden = !on; $('#hud').className = art; if (!on) return; g.zt = g.it = null; $('#zeit').textContent = $('#info').textContent = ''; g.ch = {}; $('#chips').replaceChildren(...g.players.map(p => { const b = el('b', { textContent: sc?.[p.id] ?? '' }), e = el('div', { className: 'chip', style: '--c:' + p.color }, el('img', { src: pic(p.animal), alt: '' }), el('span', { textContent: p.name }), b); g.ch[p.id] = { e, b }; return e; })); },
  score(id, t) { const c = g.ch[id]; if (c && c.v !== t) { c.v = t; c.b.textContent = t; } }, mark(f) { for (const id in g.ch) g.ch[id].e.classList.toggle('da', !!f(+id)); },
  ui: (...k) => { ui.replaceChildren(...k); fern.fokus(); }, el, pic, stat(id, k, n) { ((stats[id] ??= {})[k] ??= 0); stats[id][k] += n; },
  // Alle antworten lassen oder Zeit ablaufen lassen
  async answers({ time, on, done, draw }) { let t = time ?? 1e9; g.onAnswer = on; try { await g.loop(dt => { t -= dt; draw?.(dt, t); return t <= 0 || done(); }); } finally { g.onAnswer = null; } },
  async ready(sc, mount, zeit) { // sc: Handy-Seite; mount(liste, knopf) baut die iPad-Karte
    const ok = new Set(); let go = false; const face = Object.fromEntries(g.humans.map(p => [p.slot, el('div', { style: '--c:' + COLORS[p.slot].c }, el('img', { src: pic(p.animal), alt: p.name }))])); mount(el('div', { className: 'bereit' }, Object.values(face)), f => { go = f ?? true; }); g.padAll(p => ({ s: 'ready', ...(typeof sc === 'function' ? sc(p) : sc) }));
    await g.answers({ time: zeit, on: (p, d) => { if (d.a === 'opt' && p === leiter && p.scr.extra?.some(e => e[0] === d.w)) { go = d.w; return; } if (d.a === 'ok' && !ok.has(p.slot)) { ok.add(p.slot); face[p.slot].classList.add('ok'); Sound.play('ready'); } }, done: () => go || (g.humans.some(p => p.id !== LOKAL && live(p)) && g.humans.every(p => p.id === LOKAL || ok.has(p.slot) || !live(p))), draw: g.idle }); g.ui(); return go;
  },
};
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.08, (now - lastT) / 1000 || .016); lastT = now; if (document.hidden) return;
  const hoch = !TV && innerHeight > innerWidth * 1.05; $('#dreh').hidden = !hoch;
  if (task && !paused && !hoch && (link.up || !running)) for (let i = g.tempo || 1; i > 0 && task; i--) { const t = task; let d = false; try { d = t.f(dt); } catch (e) { if (task === t) task = null; t.no(e); return; } if (d && task === t) { task = null; t.ok(); } }
  if (!hoch) stage.render(paused ? 0 : dt); if (mitBild()) sender.tick(now, (id, d) => link.send({ to: id, d }));
}
const stop = () => { const t = task; task = null; t?.no(new Abort()); };
document.addEventListener('visibilitychange', () => { if (document.hidden && running && !$('#hud').hidden) pause(); if (!document.hidden) { wake(); Sound.unlock(); } });
let lock; async function wake() { try { if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen'); } catch { /* nicht verfügbar */ } }
for (const n of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(n, () => { Sound.unlock(); wake(); }, true); // Safari lässt Ton erst nach touchend oder click zu
 for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest?.('.karte')) e.preventDefault(); }, { passive: false });

// ---------- Seiten ----------
let puppen = {};
function lobbyBuehne() { stage.rand = 0; stage.clear(); puppen = {}; stage.thema = THEMA.lobby; tisch(stage, 15, 9); kanne(stage.world, -5.2, -2.6, .95); tasse(stage.world, 5.6, -2.8); buehne.kuchen(stage.world, 0, -2.4); stage.frame([-8.3, 8.3, -5.2, 5.2, 2.6], { l: .37, r: .02, t: .13, b: .2 }, .8); }
function lobby() {
  const war = modiOffen; modiOffen = brettOffen = false; inLobby = true; running = false; g.onAnswer = null; g.hud(false); $('#gross').replaceChildren(); Sound.music('ruhe'); if (!stage.lob) { lobbyBuehne(); stage.lob = true; }
  for (const k in puppen) if (!seats.some(s => s.slot + s.animal === k)) { puppen[k].f.removeFromParent(); stage.untag(k); delete puppen[k]; }
  for (const s of seats) { const k = s.slot + s.animal; if (!puppen[k]) { const f = figur(s.animal, COLORS[s.slot].c); f.scale.setScalar(1.25); f.position.set((s.slot - 2) * 2.9, 6, 2.1 - Math.abs(s.slot - 2) * .35); stage.world.add(f); puppen[k] = { f, vy: 0, s: s.slot }; } stage.tag(k, s.name, COLORS[s.slot].c).p.set((s.slot - 2) * 2.9, 2.75, 2.1 - Math.abs(s.slot - 2) * .35); }
  const adr = new URL('pad/', location.href.split('#')[0]), url = mitBild() ? `${location.href.split(/[?#]/)[0]}?gast&v=${VERSION}#${code}` : `${adr.href}?v=${VERSION}#${code}`, q = qrcode(0, 'M'); q.addData(url); q.make(); const box = el('div', { className: 'qr' }); box.innerHTML = q.createSvgTag({ cellSize: 6, margin: 0, scalable: true }); box.append(el('p', { textContent: 'Mit der Handykamera scannen. Oder im Browser öffnen:' }), el('p', { textContent: (adr.host + adr.pathname).replace(/\/$/, '') }), el('b', { textContent: code })); if (TV || stage.schwach) box.append(el('p', { className: 'technik', textContent: `Grafik: ${stage.art}${stage.chip ? ', ' + stage.chip : ''}` }));
  const n = seats.filter(live).length, start = f => () => { if (seats.some(live)) f(); };
  const K = (t, s, f, c, o) => { const b = btn('', f, c, o); b.append(t, el('small', { textContent: s })); return b; };
  ui.replaceChildren(el('div', { className: 'start' }, el('div', { className: 'links' }, el('h1', { textContent: 'Krümelparty' }), box), el('div', { className: 'rechts' },
    el('div', {}, el('div', { className: 'klein' }, MOEGLICH && !seats.some(s => s.id === LOKAL) && el('button', { id: 'b-lokal', textContent: 'Am iPad mitspielen', disabled: seats.length >= 5, on: { click: () => { Sound.unlock(); Sound.play('tap'); oeffnen(d => onPad(LOKAL, d)); } } }), el('button', { textContent: bots ? 'Computer spielt mit: an' : 'Computer spielt mit: aus', id: 'b-bots', on: { click: () => { bots = !bots; store.set('bots', bots ? '1' : '0'); Sound.play('tap'); lobby(); } } }), (TV || stage.schwach) && !(stage.r.flach && store.get('flach') !== '1') && el('button', { id: 'b-flach', textContent: stage.r.flach ? 'Einfache Grafik: an' : 'Einfache Grafik: aus', on: { click: () => { store.set('flach', stage.r.flach ? '0' : '1'); save(); location.reload(); } } }), !stage.schwach && el('button', { id: 'b-bild', textContent: bildAlle ? 'Handys: volles Spielbild' : 'Handys: nur Steuerung', on: { click: () => { bildAlle = !bildAlle; store.set('bildalle', bildAlle ? '1' : '0'); if (!bildAlle) sender.ziele.clear(); Sound.play('tap'); lobby(); for (const s of seats) if (s.on) resend(s); for (const id of guests) joinScreen(id); } } }), el('button', { id: 'b-ton', textContent: !Sound.wach ? 'Ton einschalten' : Sound.on ? 'Ton: an' : 'Ton: aus', on: { click: () => { if (Sound.wach) Sound.toggle(); else Sound.unlock(); setTimeout(lobby, 120); } } })), el('div', { className: 'sitze' }, seats.map(s => el('div', { className: 'sitz' + (live(s) ? '' : ' weg'), style: '--c:' + COLORS[s.slot].c }, s.name + (live(s) ? '' : ' (weg)'), el('button', { textContent: '×', ariaLabel: s.name + ' entfernen', on: { click: () => { const x = s; remove(x); if (x.id === LOKAL) { schliessen(); return; } guests.add(x.id); joinScreen(x.id); } } }))))),
    !seats.length && el('p', { className: 'leer', textContent: MOEGLICH ? 'Scannt den Code mit euren Handys, bis zu fünf können mitspielen. Kein Handy da? Tippe oben auf „Am iPad mitspielen“.' : 'Scannt den Code mit euren Handys. Bis zu fünf können mitspielen.' }),
    el('div', {}, el('div', { className: 'knopfe' }, K('Tortenreise', brett ? `Weiter geht’s: ${brettStand()}` : 'Das große Brettspiel mit allen Minispielen', start(brettwahl), 'gold breit', { disabled: !n, id: 'b-brett' }), party && K('Party fortsetzen', `Spiel ${party.i + 1} von ${party.list.length}`, start(() => runParty()), 'rot', { disabled: !n }), K('Partyabend kurz', 'vier Spiele, etwa 12 Minuten', start(() => newParty('kurz')), party ? '' : 'rot', { disabled: !n, id: 'b-kurz' }), K('Partyabend lang', 'sechs Spiele, etwa 25 Minuten', start(() => newParty('lang')), '', { disabled: !n, id: 'b-lang' }), !party && K('Einzelspiel', 'Modus aussuchen', start(modi), 'hell', { disabled: !n, id: 'b-einzel' }))))));
  fern.fokus(); neuerChef(); if (war && leiter?.on) resend(leiter);
  if (!task) g.loop(dt => { for (const k in puppen) { const o = puppen[k], s = seats.find(x => x.slot === o.s); o.vy -= 30 * dt; o.f.position.y += o.vy * dt; if (o.f.position.y <= 0) { if (o.vy < -6) o.f.userData.squash = 1; o.f.position.y = 0; o.vy = 0; const i = s && live(s) ? s.in : NONE; if (s && s.in.c !== o.c && o.c !== undefined) o.vy = 9; o.f.rotation.y += ((Math.hypot(i.x, i.y) > .2 ? Math.atan2(i.x, i.y) : 0) - o.f.rotation.y) * Math.min(1, dt * 10); } if (s) o.c = s.in.c; beleben(o.f, dt, 0); if (s) o.f.visible = true; } return false; }).catch(() => {});
}
function leaveLobby() { inLobby = false; stage.lob = false; stop(); }
function modi() {
  modiOffen = true; inLobby = true; if (leiter?.on) resend(leiter); const n = seats.filter(live).length; g.ui(el('div', { className: 'deck' }), el('div', { className: 'voll', style: 'position:relative' }, el('div', { className: 'kopf' }, el('h2', { textContent: 'Was spielt ihr?' }), el('div', { className: 'reiter' }, SEITEN.map(([t], i) => el('button', { id: 'r-' + i, className: i === seite ? 'an' : '', textContent: t, on: { click: () => { Sound.play('tap'); seite = i; modi(); } } }))), el('div', { className: 'rechtsoben' }, btn('Überrasch uns!', () => { const L = Object.keys(MODES).filter(m => n >= MODES[m].min); solo(L[Math.random() * L.length | 0]); }, '', { id: 'm-zufall' }), btn('Zurück', lobby, 'hell', { id: 'b-zurueck' }))), el('div', { className: 'modi' }, SEITEN[seite][1].map(id => [id, MODES[id]]).map(([id, m]) => el('button', { className: 'modus', disabled: n < m.min, style: '--m:' + m.color, id: 'm-' + id, on: { click: () => { Sound.unlock(); Sound.play('tap'); solo(id); } } }, el('img', { src: `${BASIS}img/modus-${id}.jpg`, alt: '' }), el('div', {}, el('h3', { textContent: m.name }), el('p', { textContent: n < m.min ? `Ab ${m.min} Personen` : m.art })))))));
}
// Auswahl der Länge fürs Brettspiel
function brettStand() { const b = JSON.parse(brett); return `${(Brett.INSELN[b.insel] || Brett.INSELN.suess).name}, Runde ${Math.min(b.runde, b.runden)} von ${b.runden}`; }
function brettwahl() {
  Brett.stelleInsel(inselWahl);
  modiOffen = false; inLobby = brettOffen = true; const K = (id, t, s, f, c) => { const b = btn('', f, c, { id: 'br-' + id }); b.append(t, el('small', { textContent: s })); return b; };
  g.ui(el('div', { className: 'deck' }), el('div', { className: 'voll', style: 'position:relative' }, el('div', { className: 'kopf' }, el('h2', { textContent: 'Tortenreise' }), el('div', { className: 'reiter' }, Object.entries(Brett.INSELN).map(([id, n]) => el('button', { id: 'i-' + id, className: id === inselWahl ? 'an' : '', textContent: n.name, on: { click: () => { Sound.play('tap'); inselWahl = id; brettwahl(); } } }))), el('div', { className: 'rechtsoben' }, btn('Zurück', lobby, 'hell', { id: 'b-zurueck' }))), el('div', { className: 'reise' }, el('ul', {}, ['Jede Runde ein Minispiel. Wer gewinnt, darf mehr Felder vorrücken.', 'Am goldenen Stand kauft ihr für 10 Kekse eine Torte. Die meisten Torten gewinnen.', inselWahl === 'geister' ? 'Ein Gespenst klaut dem, bei dem es spukt, vor jedem Zug zwei Kekse. Überhole jemanden, dann springt es über.' : 'Was ihr verliert, hortet die Katze. Wer ihr Schatzfeld in der Burg erreicht, bekommt alles.'].map(t => el('li', { textContent: t }))), el('div', { className: 'felder' }, Object.entries(Brett.FELDINFO).filter(([k]) => k !== 'start').map(([k, [t, x]]) => { const c = el('canvas', { width: 256, height: 256 }); malFeld(mitschrift(c), k, false); return el('div', {}, c, el('p', {}, el('b', { textContent: t }), el('span', { textContent: x }))); })), el('div', { className: 'knopfe' }, brett && K('weiter', 'Weiterspielen', brettStand(), () => runBrett(), 'gold breit'), K('kurz', 'Kurz', '5 Runden, etwa 15 Minuten', () => runBrett('kurz'), 'rot'), K('mittel', 'Mittel', '8 Runden, etwa 25 Minuten', () => runBrett('mittel')), K('lang', 'Lang', '12 Runden, etwa 40 Minuten', () => runBrett('lang')))))); fern.fokus();
}
// Wer sitzt auf welchem Platz? Kommt jemand dazu, übernimmt er den Computer auf seinem Platz
function besetzungBrett(b) {
  const da = seats.filter(live); g.humans = [];
  for (const s of da) { if (!b.sp.some(q => q.id === s.slot)) { if (b.sp.length >= 5) continue; b.sp.push({ ...Brett.spieler(s.slot), torten: Math.min(...b.sp.map(q => q.torten)) }); if (b.phase === 'zuege') { b.reihe.push(s.slot); b.schritte[s.slot] = 0; } } g.humans.push(s); }
  for (const q of b.sp) { const s = seats.find(x => x.slot === q.id); if (s) b.leute[q.id] = { name: s.name, animal: s.animal, bot: !live(s) }; else b.leute[q.id] = { name: b.leute[q.id]?.name || BOTS[q.id], animal: b.leute[q.id]?.animal, bot: true }; }
  for (const q of b.sp) { const l = b.leute[q.id], doppelt = !l.animal || (!seats.some(s => s.slot === q.id) && b.sp.some(o => o !== q && b.leute[o.id]?.animal === l.animal && (seats.some(s => s.slot === o.id) || o.id < q.id))); if (doppelt) l.animal = ANIMALS.map(a => a[0]).find(a => !b.sp.some(o => b.leute[o.id]?.animal === a) && !taken().includes(a)); }
  g.players = b.sp.map(q => ({ id: q.id, ...b.leute[q.id], color: COLORS[q.id].c })).sort((a, c) => a.id - c.id);
}
function runBrett(len, insel = inselWahl) { return wrap(async () => {
  if (len) { const H = seats.filter(live).map(s => s.slot), ids = [...H]; for (let i = 0; i < 5 && ids.length < 4 && (bots || H.length < 2); i++) if (!ids.includes(i) && !seats.some(s => s.slot === i)) ids.push(i); const b = Brett.neu(ids.sort(), Brett.RUNDEN[len], Math.random, insel); b.leute = {}; brett = JSON.stringify(b); } save();
  const b = JSON.parse(brett); g.brett = b; stage.rand = seats.some(s => s.id === LOKAL && live(s)) ? .095 : 0;
  try { await reise(g, b, { el, btn, einModus, besetzung: (_, x) => besetzungBrett(x), sichern: x => { brett = x && JSON.stringify(x); save(); } }); } finally { g.brett = null; g.kurz = false; g.solo = null; }
}); }
function besetzung(id) { const m = MODES[id]; if (g.brett) { besetzungBrett(g.brett); if (!m.bots) g.players = g.players.filter(p => !p.bot); return; } g.humans = seats.filter(live); g.players = g.humans.map(p => ({ id: p.slot, bot: false, name: p.name, animal: p.animal, color: COLORS[p.slot].c })); if (m.bots && (bots || g.players.length < 2)) for (let i = 0; i < 5; i++) if (!g.players.some(p => p.id === i)) { const used = g.players.map(p => p.animal); g.players.push({ id: i, bot: true, name: BOTS[i], animal: ANIMALS.map(a => a[0]).find(a => !used.includes(a)), color: COLORS[i].c }); } g.players.sort((a, b) => a.id - b.id); }
const wrap = async f => { running = true; leaveLobby(); fern.spiel(); try { await f(); } catch (e) { if (!(e instanceof Abort)) { console.error(e); g.fehler = String(e?.stack || e); } } finally { paused = false; $('#pause')?.remove(); fern.ruhe(); for (const s of seats) { s.scr = s.upd = s.vor = null; } running = false; task = null; $('#dreh').hidden = true; g.idle = null; lobby(); for (const s of seats) if (s.on) resend(s); } };
async function einModus(id, runde) {
  stage.rand = seats.some(s => s.id === LOKAL && live(s)) ? .095 : 0; g.idle = null; g.frei = ['krakel', 'post', 'flunker', 'gedanke'].includes(id); besetzung(id); if (!g.players.length) throw new Abort(); const M = MODES[id], mod = PLAY[id]; stage.thema = THEMA[id] || null; stage.clear(); g.hud(false); Sound.music('ruhe'); mod.setup(g);
  await g.ready({ title: M.name, text: M.text, how: M.how }, (faces, go) => g.ui(el('div', { className: 'karte', style: '--m:' + M.color }, el('div', { className: 'art', textContent: runde || M.art }), el('h2', { textContent: M.name }), el('p', { textContent: M.text }), el('ul', {}, M.how.map(t => el('li', { textContent: t }))), el('div', { className: 'fuss' }, faces, btn('Los geht’s', () => go(), 'hell', { id: 'b-go' })))));
  g.idle = null; const r = await mod.play(g); g.hud(false); Sound.play('ende'); return r; // {scores:{id:n}, unit, stars?, title}
}
async function ergebnis(id, r, inParty) {
  const M = MODES[id], hum = Object.fromEntries(g.players.filter(p => !p.bot).map(p => [p.id, r.scores?.[p.id] ?? 0])), pts = {}; if (M.coop) for (const k in hum) pts[k] = 1 + r.stars; else for (const e of rank(hum)) pts[e.id] = e.pts;
  if (inParty) { for (const k in pts) total[k] = (total[k] || 0) + pts[k]; party.i++; save(); } Sound.music('ruhe'); Sound.play(M.coop && !r.stars ? 'schlecht' : 'tusch'); if (!M.coop || r.stars) stage.konfetti(60);
  const max = Math.max(1, ...Object.values(r.scores || {})), rows = M.coop ? null : g.players.map(p => ({ p, s: r.scores[p.id] ?? 0 })).sort((a, b) => b.s - a.s), win = rows?.filter(e => e.s === rows[0].s).map(e => e.p.name), last = inParty && party.i >= party.list.length;
  const star = on => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 100 100'); const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', 'M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z'); p.setAttribute('fill', on ? '#ffc21a' : '#e9dcc0'); p.setAttribute('stroke-linejoin', 'round'); s.append(p); return s; };
  return g.ready(p => { const e = rows && rank(hum).find(x => x.id === p.slot); return { title: M.coop ? (r.stars ? 'Geschafft!' : 'Knapp daneben') : e.place === 0 ? 'Gewonnen!' : `Platz ${e.place + 1}`, text: inParty ? `+${pts[p.slot] ?? 0} Partypunkte, zusammen ${total[p.slot] ?? 0}` : '', extra: !inParty && p === leiter ? [['modi', 'Anderer Modus'], ['menu', 'Zurück zum Start']] : null, btn: !inParty ? 'Nochmal' : last ? 'Zur Siegerehrung' : 'Weiter' }; }, (faces, go) => g.ui(el('div', { className: 'karte weiss', id: 'erg' }, el('h2', { textContent: M.coop || r.title ? r.title : win.length > 2 ? 'Unentschieden!' : win.join(' und ') + (win.length > 1 ? ' gewinnen!' : ' gewinnt!') }), M.coop && el('div', { className: 'sterne' }, [0, 1, 2].map(i => star(i < r.stars))), M.coop && el('p', { textContent: r.text }),
    rows && el('div', { className: 'rang' }, rows.map(({ p, s }) => el('div', { className: p.bot ? 'bot' : '', style: '--c:' + p.color }, el('i', { style: `width:${s / max * 100}%` }), el('img', { src: pic(p.animal), alt: '' }), el('span', { textContent: p.name + (p.bot ? ' (Computer)' : '') }), el('b', { textContent: s + (r.unit || '') }), inParty && !p.bot ? el('em', { textContent: '+' + pts[p.id] }) : el('span')))),
    el('div', { className: 'fuss' }, faces, el('div', { style: 'display:flex;gap:10px' }, !inParty && btn('Menü', () => go('menu'), 'hell'), !inParty && btn('Anderer Modus', () => go('modi'), 'hell'), btn(inParty ? 'Weiter' : 'Nochmal', () => go(), 'rot', { id: 'b-weiter' }))))));
}
const solo = id => wrap(async () => { for (;;) { const r = await einModus(id), w = await ergebnis(id, r, false); if (w === 'menu') return; if (w === 'modi') { setTimeout(modi); return; } } });
function newParty(len) { total = {}; stats = {}; party = { list: playlist(len, seats.filter(live).length), i: 0 }; runParty(); }
const runParty = () => wrap(async () => { save(); while (party.i < party.list.length) { const id = party.list[party.i]; if (seats.filter(live).length < MODES[id].min) { party.i++; continue; } const r = await einModus(id, `Spiel ${party.i + 1} von ${party.list.length}`); await ergebnis(id, r, true); } await siegerehrung(); party = null; save(); });
async function siegerehrung() {
  g.frei = false;  g.humans = seats.filter(s => s.slot in total || live(s)); g.players = g.humans.map(p => ({ id: p.slot, name: p.name, animal: p.animal, color: COLORS[p.slot].c })); const R = rank(Object.fromEntries(g.players.map(p => [p.id, total[p.id] || 0]))), A = awards(stats, g.players.map(p => p.id)); if (!R.length) return;
  stage.rand = 0; stage.thema = 'show'; stage.clear(); g.ui(el('h1', { className: 'ehre', textContent: 'Siegerehrung' })); g.padAll({ s: 'wait', title: 'Trommelwirbel …', text: 'Schau aufs iPad' }); Sound.music(null); const b = buehne.podest(g, R); await b.auf(); Sound.play('tusch'); stage.konfetti(140); Sound.music('wild'); const w = R.filter(e => e.place === 0).map(e => g.p(e.id).name);
  g.idle = b.draw; await g.ready(p => { const e = R.find(x => x.id === p.slot); return { title: A[p.slot].title, text: `Platz ${e.place + 1} mit ${e.s} Punkten. ${A[p.slot].sub}.`, btn: 'Fertig' }; }, (f, go) => g.ui(el('h1', { className: 'ehre', textContent: w.join(' und ') + (w.length > 1 ? ' gewinnen die Party!' : ' gewinnt die Party!') }), el('div', { className: 'titel' }, b.order.map(id => el('div', { style: '--c:' + g.p(id).color }, el('b', { textContent: A[id].title }), el('small', { textContent: A[id].sub })))), el('div', { className: 'unten' }, btn('Zurück zum Start', () => go(), 'rot', { id: 'b-ende' }))));
}
const weiterspielen = () => { paused = false; $('#pause')?.remove(); if (leiter?.on) tell(leiter.id, { p: false }); };
function pause() { if (paused || !running) return; paused = true; Sound.play('tap'); if (leiter?.on) tell(leiter.id, { p: true }); document.body.append(el('div', { id: 'pause', className: 'karte weiss' }, el('h2', { textContent: 'Pause' }), btn('Weiterspielen', weiterspielen, 'rot'), btn('Spiel beenden', () => { weiterspielen(); stop(); }, 'hell'))); groesse(); fern.fokus(); }
// Wünsche vom Handy der Spielleitung
function chefSagt(d) {
  if (running) { if (d.tu === 'pause') pause(); else if (paused && d.tu === 'los') weiterspielen(); else if (paused && d.tu === 'ende') { weiterspielen(); stop(); } return; } if (!inLobby) return;
  if (d.tu === 'kurz' || d.tu === 'lang') newParty(d.tu); else if (d.tu === 'weiter' && party) runParty(); else if (d.tu === 'brett' && (Brett.RUNDEN[d.id] || (d.id === 'weiter' && brett))) runBrett(d.id === 'weiter' ? null : d.id, Brett.INSELN[d.insel] ? d.insel : 'suess'); else if (d.tu === 'bots') { bots = !bots; store.set('bots', bots ? '1' : '0'); (modiOffen ? modi : lobby)(); if (leiter?.on) resend(leiter); } else if (d.tu === 'modus' && MODES[d.id] && seats.filter(live).length >= MODES[d.id].min) solo(d.id);
}
const fern = fernbedienung({ ebene: () => $('#pause') || ($('#dreh').hidden ? ui : null), zurueck: () => { if (paused) weiterspielen(); else if (running) pause(); else if (modiOffen || brettOffen) lobby(); else return false; return true; }, pause: () => running && !paused && pause() }); if (TV || stage.schwach) { stage.sparen(2); document.documentElement.classList.add('tv'); }
$('#b-pause').addEventListener('click', pause);
connect(); if (seats.some(s => s.id === LOKAL)) { if (MOEGLICH) oeffnen(d => onPad(LOKAL, d)); else seats.splice(seats.findIndex(s => s.id === LOKAL), 1); } lobby(); requestAnimationFrame(frame); setInterval(neuerChef, 400); if (TV || stage.schwach) setInterval(() => { const t = $('.technik'); if (t) t.textContent = `Grafik: ${stage.art}${stage.chip ? ', ' + stage.chip : ''}, ${Math.round(innerWidth * stage.dpr)} x ${Math.round(innerHeight * stage.dpr)}, ${Math.min(120, Math.round(1 / Math.max(.008, stage.slow)))} Bilder/s`; }, 1500); setInterval(() => { if (inLobby && $('.start')) { const j = seats.map(s => s.slot + ':' + live(s)).join(); if (j !== g.lj) { g.lj = j; lobby(); } } }, 1000);

// Gibt es eine neuere Fassung? Dann lädt sich die Startseite neu; Raum, Spieler und Punkte bleiben erhalten
async function frisch() { if (running || document.hidden || !inLobby || modiOffen || brettOffen) return; try { const v = (await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json()).version; if (v && v !== VERSION && !running && inLobby && store.get('neu', sessionStorage) !== v) { store.set('neu', v, sessionStorage); save(); const u = new URL(location.href); u.searchParams.set('v', v); location.replace(u.href); } } catch { /* offline oder keine Angabe */ } }
frisch(); setInterval(frisch, 5 * 60e3); document.addEventListener('visibilitychange', () => { if (!document.hidden) frisch(); });
