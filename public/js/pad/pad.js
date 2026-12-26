import { Link, newId, store } from '../net.js';
import { COLORS, ANIMALS, pic, STIFTE, strich, bild, speise } from '../look.js';
const $ = s => document.querySelector(s), app = $('#app'), net = $('#net');
// Kleiner Elementbauer: Text kommt immer als Text ins Dokument, nie als HTML
const el = (tag, o = {}, ...kids) => { const e = document.createElement(tag); for (const k in o) k === 'on' ? Object.entries(o.on).forEach(([n, f]) => e.addEventListener(n, f)) : k in e ? e[k] = o[k] : e.setAttribute(k, o[k]); e.append(...kids.filter(k => k != null && k !== false)); return e; };
const show = (...k) => { stopAll(); app.replaceChildren(...k); }, mid = (...k) => el('div', { className: 'mid' }, ...k);
let link, me = null, cur = null, timer = 0, off = [], started = false;
const stopAll = () => { clearInterval(timer); off.forEach(f => f()); off = []; };
let id = store.get('id'); if (!id) { id = newId(); store.set('id', id); }
const send = d => link?.send({ d }), buzz = v => { try { navigator.vibrate?.(v); } catch { /* gibt es hier nicht */ } };
let lock; const awake = async () => { try { if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen'); } catch { /* nicht verfügbar */ } };
document.addEventListener('visibilitychange', () => { send({ a: 'away', v: document.hidden }); if (!document.hidden && started) awake(); });
for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!e.target.closest?.('.roll, input[type=range]')) e.preventDefault(); }, { passive: false });
setInterval(() => send({ a: 'h' }), 3000);

function ask(msg) { const i = el('input', { placeholder: 'Code', maxLength: 4, autocapitalize: 'characters', autocomplete: 'off', ariaLabel: 'Code vom iPad' }); const go = () => { const c = i.value.trim().toUpperCase(); if (/^[A-HJ-NP-Z]{4}$/.test(c)) { history.replaceState(null, '', '#' + c); connect(c); } else i.focus(); }; me = null; cur = null; paintMe(); lage(); net.hidden = true;
  show(mid(el('h1', { textContent: 'Krümelparty' }), el('p', { className: 'gross', textContent: msg || 'Welche vier Buchstaben stehen auf dem iPad?' }), i, el('button', { className: 'kn', textContent: 'Verbinden', on: { click: go } }))); i.addEventListener('keydown', e => e.key === 'Enter' && go()); }
function connect(code) {
  link?.end(); show(mid(el('h2', { textContent: 'Verbinde …' })));
  link = new Link(code, 'pad', id, '', {
    open: () => { net.hidden = true; send({ a: 'hi' }); again?.(); },
    down: () => { net.textContent = 'Verbindung weg. Ich versuche es weiter …'; net.hidden = false; },
    fatal: c => ask(c === 4004 ? 'Diesen Raum gibt es nicht (mehr). Stimmt der Code?' : c === 4008 ? 'In diesem Raum sind schon zu viele Handys.' : 'Das Spiel ist auf diesem Handy in einem anderen Tab offen.'),
    msg: m => { if (m.t === 'host') { net.textContent = 'Das iPad ist gerade nicht erreichbar …'; net.hidden = m.on; if (m.on) send({ a: 'hi' }); } else if (m.t === 'm') { const d = m.d; if (d.v) buzz(d.v); if ('p' in d) halt(d.p); if (d.u) update?.(d.u); if (d.s) screen(d); } },
  });
}
const paintMe = team => { document.body.style.setProperty('--c', team === 0 || team === 1 ? ['#e5324b', '#2474e5'][team] : me ? COLORS[me.slot].c : '#ffd83c'); document.body.classList.toggle('me', !!me); $('meta[name=theme-color]').content = me ? COLORS[me.slot].c : '#ffd83c'; };
let update = null, again = null, gedreht = false;
// Im Spiel liegt die Seite immer quer. Steht das Handy hochkant (Drehsperre), wird sie um 90 Grad gedreht gezeichnet.
// Beim Tippen (Name, Raten) bleibt sie, wie das Handy gehalten wird, damit die Tastatur passt.
function lage() {
  const frei = !cur || !me || cur.frei || ['join', 'lobby', 'guess', 'tippen'].includes(cur.s), hoch = innerHeight > innerWidth, B = document.body; gedreht = hoch && !frei;
  B.classList.toggle('dreh', gedreht); B.classList.toggle('quer', gedreht || !hoch); B.style.setProperty('--w', (gedreht ? innerHeight : innerWidth) + 'px'); B.style.setProperty('--h', (gedreht ? innerWidth : innerHeight) + 'px');
  if (document.fullscreenElement) { try { if (frei) screen_.unlock(); else screen_.lock('landscape').catch(() => {}); } catch { /* nur Android kann das */ } }
}
const screen_ = window.screen.orientation, ort = e => gedreht ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
addEventListener('resize', lage); document.addEventListener('fullscreenchange', lage);
function screen(d) {
  if ('me' in d) { me = d.me; paintMe(); } if (cur && cur.s === d.s && cur.n === d.n && d.s !== 'join' && d.s !== 'lobby') { cur.halt = d.halt; if (d.halt) halt(d.pause); else $('#halt')?.remove(); return; } // nach kurzem Aussetzer dieselbe Seite behalten
  const typing = d.s === 'join' && cur?.s === 'join'; if (typing) { cur = d; update?.(d); return; } cur = d; update = again = null; lage(); paintMe(d.team); (S[d.s] || S.wait)(d); if (d.halt) halt(d.pause);
}
const uhr = (e, t) => { const end = performance.now() + t * 1000, f = () => { e.textContent = Math.max(0, Math.ceil((end - performance.now()) / 1000)); }; f(); timer = setInterval(f, 250); };
function tiere(sel, taken, pick) { return el('div', { className: 'tiere' }, ...ANIMALS.map(([a, n]) => el('button', { type: 'button', className: a === sel ? 'an' : '', disabled: taken.includes(a) && a !== sel, ariaLabel: n, on: { click: () => pick(a) } }, el('img', { src: pic(a), alt: '' })))); }
// Seiten für die Spielleitung
let modusliste = false; const tu = (t, was, o = {}) => el('button', { className: 'kn ' + (o.c || ''), id: 'c-' + (o.id || was), disabled: !!o.aus, textContent: t, on: { click: () => { modusliste = false; awake(); buzz(20); send({ a: 'chef', tu: was, id: o.id }); } } });
function modi(d) { const m = mid(el('h2', { textContent: 'Was spielt ihr?' }), ...[...new Set(d.liste.map(x => x.gr))].flatMap(gr => [el('p', { className: 'gross', textContent: gr }), el('div', { className: 'chef' }, ...d.liste.filter(x => x.gr === gr).map(x => tu(x.name, 'modus', { id: x.id, aus: !x.ok, c: 'hell' })))]), tu(d.bots ? 'Computer spielt mit: an' : 'Computer spielt mit: aus', 'bots'), el('button', { className: 'kn', textContent: 'Zurück', on: { click: () => { modusliste = false; S.lobby({ ...d, offen: false }); } } })); show(m); m.classList.add('roll'); }
function halt(an) { $('#halt')?.remove(); if (!me) return; const weg = $('#haltkarte'); weg?.remove(); if (an) app.append(el('div', { id: 'haltkarte' }, el('h2', { textContent: 'Pause' }), tu('Weiterspielen', 'los'), tu('Spiel beenden', 'ende', { c: 'hell' }))); else if (cur?.halt) app.append(el('button', { id: 'halt', className: ['zahl', 'menue'].includes(cur.s) ? 'links' : '', ariaLabel: 'Pause', on: { click: () => send({ a: 'chef', tu: 'pause' }) } }, el('i'), el('i'))); }
const S = {
  join(d) {
    if (d.full) return show(mid(el('h2', { textContent: 'Alle fünf Plätze sind besetzt' }), el('p', { className: 'gross', textContent: 'Sobald jemand aussteigt, kannst du hier mitmachen.' })));
    let a = store.get('tier'), taken = d.taken; const name = el('input', { value: store.get('name') || '', placeholder: 'Dein Name', maxLength: 12, autocomplete: 'off', id: 'name', ariaLabel: 'Dein Name' }), free = () => ANIMALS.map(x => x[0]).filter(x => !taken.includes(x)); if (!free().includes(a)) a = free()[Math.random() * free().length | 0];
    const box = el('div'), draw = () => box.replaceChildren(tiere(a, taken, x => { a = x; draw(); })), go = () => { const n = name.value.trim(); if (!n) { name.focus(); return; } name.blur(); store.set('name', n); store.set('tier', a); started = true; awake(); document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}); send({ a: 'hi', name: n, animal: a }); };
    name.addEventListener('keydown', e => e.key === 'Enter' && go()); draw(); update = u => { if (u.full) { cur = null; screen(u); return; } if (u.taken) { taken = u.taken; if (!free().includes(a)) a = free()[0]; draw(); } };
    const m = mid(el('h1', { textContent: 'Krümelparty' }), name, el('p', { className: 'gross', textContent: 'Wer willst du sein?' }), box, el('button', { className: 'kn', id: 'los', textContent: 'Mitspielen', on: { click: go } })); show(m); m.classList.add('roll');
  },
  lobby(d) { if (d.chef && (d.offen || modusliste)) return modi(d); const m = mid(d.chef && el('div', { className: 'chef' }, d.weiter && tu(d.weiter, 'weiter'), tu('Partyabend kurz', 'kurz'), tu('Partyabend lang', 'lang'), el('button', { className: 'kn hell', id: 'c-modi', textContent: 'Einzelspiel', on: { click: () => { modusliste = true; modi(d); } } })), el('div', { className: 'ich' }, el('img', { src: pic(me.animal), alt: '' })), el('h2', { textContent: me.name }), el('p', { className: 'gross', textContent: d.chef ? 'Du bist dabei und leitest das Spiel. Halte das Handy zum Spielen quer.' : 'Du bist dabei! Halte das Handy zum Spielen quer.' }), tiere(me.animal, d.taken, a => { store.set('tier', a); send({ a: 'hi', name: me.name, animal: a }); }), el('button', { textContent: 'Name ändern oder aussteigen', style: 'min-height:48px;text-decoration:underline', on: { click: () => send({ a: 'bye' }) } })); show(m); m.classList.add('roll'); },
  ready(d) { const ex = d.extra && el('div', { className: 'chef' }, ...d.extra.map(([w, t]) => el('button', { className: 'kn', id: 'x-' + w, textContent: t, on: { click: () => send({ a: 'opt', n: d.n, w }) } }))), b = el('button', { className: 'kn hell', id: 'ok', textContent: d.btn || 'Bereit!', on: { click: () => { awake(); send({ a: 'ok', n: d.n }); ex?.remove(); b.disabled = true; b.textContent = 'Warte auf die anderen'; buzz(20); } } }); const m = mid(el('h2', { textContent: d.title }), d.text && el('p', { className: 'gross', textContent: d.text }), d.how && el('ul', {}, ...d.how.map(t => el('li', { textContent: t }))), b, ex); show(m); m.classList.add('roll'); },
  wait(d) { show(mid(d.pic !== false && me && el('div', { className: 'ich' }, el('img', { src: pic(me.animal), alt: '' })), el('h2', { textContent: d.title || 'Schau aufs iPad' }), d.text && el('p', { className: 'gross', textContent: d.text }))); },
  stick(d) {
    const T = el('b'), N = el('span'), nob = el('i'), base = el('div', { id: 'stick' }, nob), feld = el('div', { id: 'feld' }, base), cd = el('i'), lab = el('span'), kn = el('div', { id: 'knopf', role: 'button', ariaLabel: d.btn }, cd, lab), dr = el('div', { id: 'dr' }, kn);
    show(el('div', { id: 'pad', className: d.nur ? 'nur' : '' }, el('header', {}, T, N), feld, dr)); let st = { x: 0, y: 0, b: false, c: d.c || 0 }, last = '', at = 0, wait = 0, cool = d.cd || 0, until = 0;
    const flush = () => { wait = 0; at = performance.now(); const m = { a: 'i', ...st }, j = JSON.stringify(m); if (j !== last) { last = j; send(m); } }, push = now => { const r = 33 - (performance.now() - at); if (now || r <= 0) { clearTimeout(wait); flush(); } else if (!wait) wait = setTimeout(flush, r); };
    let sid = null, o = null; const R = 62, mv = e => { const [ex, ey] = ort(e); let x = (ex - o[0]) / R, y = (ey - o[1]) / R; const l = Math.hypot(x, y); if (l > 1) { if (l > 1.5) { o[0] += (x - x / l * 1.5) * R; o[1] += (y - y / l * 1.5) * R; place(); } x /= l; y /= l; } nob.style.transform = `translate(${x * R}px,${y * R}px)`; const q = l < .16 ? 0 : 1; st.x = Math.round(x * q * 100) / 100; st.y = Math.round(y * q * 100) / 100; push(); };
    const place = () => { base.style.left = o[0] - feld.offsetLeft + 'px'; base.style.top = o[1] - feld.offsetTop + 'px'; }, reset = () => { sid = null; base.style.left = base.style.top = nob.style.transform = ''; st.x = st.y = 0; push(true); };
    feld.addEventListener('pointerdown', e => { if (sid !== null) return; sid = e.pointerId; try { feld.setPointerCapture(sid); } catch { /* egal */ } o = ort(e); place(); mv(e); }); feld.addEventListener('pointermove', e => e.pointerId === sid && mv(e)); for (const n of ['pointerup', 'pointercancel']) feld.addEventListener(n, e => e.pointerId === sid && reset());
    let bid = null; const up = () => { bid = null; st.b = false; kn.classList.remove('an'); push(true); }; dr.addEventListener('pointerdown', e => { if (bid !== null) return; bid = e.pointerId; try { dr.setPointerCapture(bid); } catch { /* egal */ } st.b = true; st.c++; kn.classList.add('an'); buzz(12); push(true); if (cool && performance.now() > until) { until = performance.now() + cool * 1000; cd.style.transition = 'none'; cd.style.transform = 'scaleY(1)'; cd.offsetWidth; cd.style.transition = `transform ${cool}s linear`; cd.style.transform = 'scaleY(0)'; } }); for (const n of ['pointerup', 'pointercancel']) dr.addEventListener(n, e => e.pointerId === bid && up());
    const blur = () => { if (document.hidden) { if (sid !== null) reset(); if (bid !== null) up(); } }; document.addEventListener('visibilitychange', blur); off.push(() => { document.removeEventListener('visibilitychange', blur); clearTimeout(wait); });
    update = u => { if ('title' in u) T.textContent = u.title; if ('note' in u) N.textContent = u.note; if ('btn' in u) lab.textContent = u.btn; if ('cd' in u) { cool = u.cd; until = 0; cd.style.transition = 'none'; cd.style.transform = 'scaleY(0)'; } }; update({ title: d.title || me.name, note: d.note || '', btn: d.btn || 'Los' });
  },
  opts(d) { let done = false; const b = el('div', { className: 'wahl' }), u = el('span', { id: 'uhr' }); d.opts.forEach((o, i) => b.append(el('button', { className: o.animal ? 'n' : '', on: { click: e => { if (done && !d.change) return; done = true; for (const x of b.children) x.classList.remove('an'); e.currentTarget.classList.add('an'); buzz(20); send({ a: 'opt', n: d.n, i }); } } }, o.animal && el('i', { style: 'background:' + COLORS[o.slot].c }, el('img', { src: pic(o.animal), alt: '' })), el('span', { textContent: o.t })))); const m = mid(el('h2', { textContent: d.title }), d.text && el('p', { className: 'gross', textContent: d.text }), b, u); show(m); m.classList.add('roll'); if (d.time) uhr(u, d.time); },
  guess(d) {
    const i = el('input', { placeholder: 'Was ist das?', maxLength: 40, autocomplete: 'off', autocapitalize: 'off', id: 'tipp', ariaLabel: 'Deine Antwort' }), h = el('p', { className: 'luecke' }), msg = el('p', { className: 'gross', textContent: 'Schau aufs iPad und rate mit.' }), u = el('span', { id: 'uhr' }), go = () => { const t = i.value.trim(); if (!t) return; send({ a: 'g', n: d.n, t }); i.value = ''; i.focus(); }; i.setAttribute('autocorrect', 'off'); i.setAttribute('enterkeyhint', 'send'); i.addEventListener('keydown', e => e.key === 'Enter' && go());
    const m = mid(u, h, i, el('button', { className: 'kn hell', id: 'tippgo', textContent: 'Raten', on: { pointerdown: e => e.preventDefault(), click: go } }), msg); m.classList.add('tipp'); m.style.marginTop = '0'; show(m); uhr(u, d.time);
    update = x => { if (x.hint) h.textContent = x.hint; if (x.msg) msg.textContent = x.msg; if (x.done) { i.disabled = true; $('#tippgo').disabled = true; } }; update(d);
  },
  draw(d) {
    const C = STIFTE, cv = el('canvas', { id: 'blatt' }), x = cv.getContext('2d'), u = el('span', { id: 'uhr' }), bar = el('div', { id: 'farben' }); let L = [], c = 0, w = 14, live = null, sent = 0, px = 300, t0 = 0;
    const line = (s, from = 0) => strich(x, s, px, from), all = () => bild(x, L, px);
    const size = () => { const land = innerWidth > innerHeight, r = Math.floor(land ? Math.min(innerHeight - 20, innerWidth * .6) : Math.min(innerWidth - 24, innerHeight - 230)), q = Math.min(2, devicePixelRatio || 1); cv.style.width = cv.style.height = r + 'px'; px = cv.width = cv.height = Math.round(r * q); all(); };
    const flush = () => { if (live && live.p.length > sent) { send({ a: 'z', n: d.n, k: 'p', i: live.i, c: live.c, w: live.w, p: live.p.slice(sent) }); sent = live.p.length; } };
    const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.height * 1000)]; }; let pid = null, n = 0;
    cv.addEventListener('pointerdown', e => { if (pid !== null) return; pid = e.pointerId; try { cv.setPointerCapture(pid); } catch { /* egal */ } live = { i: ++n, c, w, p: pt(e) }; sent = 0; L.push(live); line(live); flush(); });
    cv.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; const from = live.p.length; const co = e.getCoalescedEvents?.() || []; for (const q of co.length ? co : [e]) { const [a, b] = pt(q), l = live.p.length; if (Math.hypot(a - live.p[l - 2], b - live.p[l - 1]) > 4) live.p.push(a, b); } if (live.p.length > from) line(live, from); if (performance.now() - t0 > 45) { t0 = performance.now(); flush(); } });
    for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, e => { if (e.pointerId === pid) { pid = null; flush(); live = null; } });
    const mark = () => [...bar.querySelectorAll('[data-c]')].forEach(b => b.classList.toggle('an', +b.dataset.c === c)); C.forEach((k, i) => { const b = el('button', { ariaLabel: 'Farbe ' + (i + 1), style: 'background:' + k, on: { click: () => { c = i; mark(); } } }); b.dataset.c = i; bar.append(b); });
    const thick = el('button', { className: 't', textContent: 'Dick', on: { click: () => { w = w === 14 ? 42 : 14; thick.classList.toggle('an', w > 14); } } }); bar.append(thick, el('button', { className: 't', textContent: 'Zurück', on: { click: () => { if (L.pop()) { all(); send({ a: 'z', n: d.n, k: 'u' }); } } } }), el('button', { className: 't', textContent: 'Leer', on: { click: () => { L = []; all(); send({ a: 'z', n: d.n, k: 'c' }); } } }));
    show(el('div', { id: 'mal' }, cv, el('h2', {}, 'Male: ' + d.word + ' ', u), bar)); if (d.fertig) { const f = el('button', { className: 't', id: 'fertig', textContent: 'Fertig!', on: { click: () => { flush(); send({ a: 'ok', n: d.n }); f.disabled = true; f.textContent = 'Warte …'; } } }); bar.append(f); update = u => { if (u.weiter) { f.disabled = false; f.textContent = 'Fertig!'; } }; } mark(); size(); uhr(u, d.time); addEventListener('resize', size); off.push(() => removeEventListener('resize', size));
    again = () => { send({ a: 'z', n: d.n, k: 'c' }); for (const s of L) for (let i = 0; i < s.p.length; i += 600) send({ a: 'z', n: d.n, k: 'p', i: s.i, c: s.c, w: s.w, p: s.p.slice(i, i + 600) }); };
  },
  // Chaosküche: Auftrag oben, eigene Knöpfe unten
  koch(d) {
    const T = el('b'), bar = el('i'), top = el('div', { className: 'auftrag' }, T, bar), box = el('div', { className: 'tasten t' + d.tasten.length }, ...d.tasten.map((t, i) => { const b = el('button', { textContent: t }); b.addEventListener('pointerdown', e => { e.preventDefault(); send({ a: 'opt', n: d.n, i }); buzz(12); b.classList.add('an'); setTimeout(() => b.classList.remove('an'), 140); }); return b; }));
    show(el('div', { id: 'koch' }, top, box)); let nr = -1; update = u => { if (u.ruf && u.ruf.nr !== nr) { nr = u.ruf.nr; T.textContent = u.ruf.t; bar.style.transition = 'none'; bar.style.transform = `scaleX(${u.ruf.rest / u.ruf.max})`; bar.offsetWidth; bar.style.transition = `transform ${u.ruf.rest}s linear`; bar.style.transform = 'scaleX(0)'; } if (u.blink) { top.className = 'auftrag ' + u.blink[0]; setTimeout(() => { top.className = 'auftrag'; }, 350); } };
  },
  // Kekspoker: Tasse gedrückt halten, um den eigenen Keks zu sehen
  poker(d) {
    const zahl = el('b', { textContent: d.wort || d.keks, className: d.wort ? 'wort' : '' }), cup = el('div', { id: 'tasse', role: 'button', ariaLabel: 'Tasse anheben' }, zahl, el('span', { textContent: 'Halten zum Schauen' })), N = el('p', { className: 'gross' }), K = el('h2'), O = el('div', { className: 'wahl' }), up = v => () => cup.classList.toggle('auf', v);
    cup.addEventListener('pointerdown', e => { try { cup.setPointerCapture(e.pointerId); } catch { /* egal */ } up(true)(); }); for (const n of ['pointerup', 'pointercancel']) cup.addEventListener(n, up(false)); show(el('div', { id: 'pok' }, cup, el('div', {}, K, N, O)));
    update = u => { if ('krumen' in u) K.textContent = `${u.krumen} Krümel`; if ('note' in u) N.textContent = u.note; if (u.opts) O.replaceChildren(...u.opts.map(o => el('button', { textContent: o.t, on: { click: () => { O.replaceChildren(); buzz(20); send({ a: 'opt', n: d.n, w: o.a, zug: u.zug }); } } }))); };
  },
  // Merkmenü: Speisen in der richtigen Reihenfolge antippen
  menue(d) {
    const L = [], Z = el('div', { className: 'zettel' }), u = el('span', { id: 'uhr' }), zu = el('button', { className: 'kn', textContent: 'Zurück', on: { click: () => { if (!done) { L.pop(); draw(); } } } }), G = el('div', { className: 'karte' + (d.karte.length > 6 ? ' neun' : '') }, ...d.karte.map(([n, t], i) => el('button', { ariaLabel: t, on: { click: () => { if (done || L.length >= d.len) return; L.push(i); buzz(12); draw(); if (L.length === d.len) { done = true; send({ a: 'seq', n: d.n, v: L }); zu.textContent = 'Abgegeben'; zu.disabled = true; } } } }, el('img', { src: speise(n), alt: '' })))); let done = false;
    const draw = () => Z.replaceChildren(...Array.from({ length: d.len }, (_, i) => el('i', {}, L[i] === undefined ? '' : el('img', { src: speise(d.karte[L[i]][0]), alt: d.karte[L[i]][1] })))); draw(); show(el('div', { id: 'menue' }, el('div', {}, u, Z, zu), G)); uhr(u, d.time); again = () => { if (done) send({ a: 'seq', n: d.n, v: L }); };
  },
  // Freie Antwort tippen
  tippen(d) {
    const i = el('input', { placeholder: 'Deine Antwort', maxLength: 40, autocomplete: 'off', id: 'tipp', ariaLabel: 'Deine Antwort' }), u = el('span', { id: 'uhr' }), h = el('p', { className: 'luecke klein', textContent: d.title }), msg = el('p', { className: 'gross', textContent: d.text }), b = el('button', { className: 'kn hell', id: 'tippgo', textContent: 'Fertig', on: { pointerdown: e => e.preventDefault(), click: () => go() } }); let t = 0; const go = () => { const v = i.value.trim(); if (!v) { i.focus(); return; } clearTimeout(t); send({ a: 't', n: d.n, t: v }); };
    i.addEventListener('keydown', e => e.key === 'Enter' && go()); i.setAttribute('enterkeyhint', 'done'); i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => send({ a: 't', n: d.n, t: i.value, entwurf: true }), 250); }); off.push(() => clearTimeout(t)); const m = mid(u, h, i, b, msg); m.classList.add('tipp'); m.style.marginTop = '0'; show(m); uhr(u, d.time);
    update = v => { if (v.nein) { msg.textContent = v.nein[0]; msg.classList.add('fehler'); buzz(120); i.select(); } if (v.ok) { i.disabled = b.disabled = true; i.blur(); msg.classList.remove('fehler'); msg.textContent = 'Abgeschickt! Warte auf die anderen.'; } };
  },
  // Schätzmeister: eigenes Zahlenfeld, passt ins Querformat und braucht keine Tastatur
  zahl(d) {
    let v = '', done = false; const jahr = d.text === 'Jahr', fmt = s => jahr ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, '.'), Z = el('b', { id: 'zahl' }), E = el('span', { textContent: jahr ? '' : d.text }), u = el('span', { id: 'uhr' }), b = el('button', { className: 'kn hell', id: 'zahlgo', textContent: 'Fertig', on: { click: () => { if (done || !v) return; done = true; b.disabled = true; b.textContent = 'Abgegeben'; F.classList.add('zu'); send({ a: 't', n: d.n, t: v }); buzz(20); } } }), zeig = () => { Z.textContent = fmt(v) || '?'; Z.style.fontSize = v.length > 6 ? '40px' : ''; };
    const taste = t => el('button', { textContent: t, ariaLabel: t === '⌫' ? 'Löschen' : t, on: { click: () => { if (done) return; if (t === '⌫') v = v.slice(0, -1); else if (v.length + t.length <= (jahr ? 4 : 9)) v = (v + t).replace(/^0+(?=\d)/, ''); buzz(10); zeig(); send({ a: 't', n: d.n, t: v, entwurf: true }); } } }), F = el('div', { className: 'ziffern' }, ...['7', '8', '9', '4', '5', '6', '1', '2', '3', '⌫', '0', '000'].map(taste));
    zeig(); show(el('div', { id: 'schaetz' }, el('div', {}, el('p', { className: 'gross' }, d.title + ' ', u), Z, E, b), F)); uhr(u, d.time); again = () => { if (done) send({ a: 't', n: d.n, t: v }); }; update = () => {};
  },
  // Tortenauktion: geheimes Gebot
  gebot(d) {
    let v = 0, done = false; const Z = el('b', { id: 'zahl' }), u = el('span', { id: 'uhr' }), r = el('input', { type: 'range', min: 0, max: d.max, value: 0, step: 1, ariaLabel: 'Gebot in Talern' }), set = n => { if (done) return; v = Math.max(0, Math.min(d.max, n)); r.value = v; Z.textContent = v; }, go = () => { if (done) return; done = true; for (const x of [r, b, mi, pl]) x.disabled = true; b.textContent = v ? `${v} Taler geboten` : 'Gepasst'; buzz(20); send({ a: 'opt', n: d.n, v }); }, b = el('button', { className: 'kn hell', id: 'bieten', textContent: 'Bieten', on: { click: go } }), mi = el('button', { textContent: '−', ariaLabel: 'Weniger', on: { click: () => set(v - 1) } }), pl = el('button', { textContent: '+', ariaLabel: 'Mehr', on: { click: () => set(v + 1) } }); r.addEventListener('input', () => set(+r.value)); set(0);
    show(el('div', { className: 'mid gebot' }, el('p', { className: 'gross' }, d.text + ' ', u), el('div', {}, mi, Z, pl), r, b, el('small', { textContent: `Du hast ${d.max} Taler.` }))); uhr(u, d.time); again = () => { if (done) send({ a: 'opt', n: d.n, v }); }; const bis = setTimeout(go, d.time * 1000); off.push(() => clearTimeout(bis));
  },
  // Stille Post: Bild ansehen und beschreiben
  text(d) {
    const cv = el('canvas', { id: 'vorlage', width: 640, height: 640 }), x = cv.getContext('2d'), S = [], i = el('input', { placeholder: 'Was siehst du?', maxLength: 40, autocomplete: 'off', id: 'tipp', ariaLabel: 'Beschreibung' }), u = el('span', { id: 'uhr' }), go = () => { const t = i.value.trim(); if (!t) { i.focus(); return; } i.disabled = b.disabled = true; i.blur(); send({ a: 't', n: d.n, t }); b.textContent = 'Warte …'; }, b = el('button', { className: 'kn hell', id: 'tippgo', textContent: 'Fertig', on: { click: go } });
    i.addEventListener('keydown', e => e.key === 'Enter' && go()); i.setAttribute('enterkeyhint', 'done'); const neu = () => bild(x, S, 640); neu(); show(el('div', { id: 'text' }, cv, el('div', {}, u, i, b))); uhr(u, d.time);
    let t = 0; i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => send({ a: 't', n: d.n, t: i.value, entwurf: true }), 250); }); off.push(() => clearTimeout(t));
    update = v => { if (v.leer) S.length = 0; if (v.bild) { const s = S.find(o => o.i === v.bild.i); if (s) s.p.push(...v.bild.p); else S.push({ ...v.bild, p: [...v.bild.p] }); } neu(); }; update({}); again = () => { if (i.disabled) send({ a: 't', n: d.n, t: i.value }); };
  },
};
const code = location.hash.slice(1).toUpperCase(); if (/^[A-HJ-NP-Z]{4}$/.test(code)) connect(code); else ask();
addEventListener('hashchange', () => { const c = location.hash.slice(1).toUpperCase(); if (/^[A-HJ-NP-Z]{4}$/.test(c) && c !== link?.code) connect(c); });
lage();
