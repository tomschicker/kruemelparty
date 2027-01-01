import * as T from '../../vendor/three.module.min.js';
export { T };
const mats = new Map(), geos = new Map();
// Sparmodus für schwache Grafikchips: gröbere Kugeln, einfacheres Licht, jede Figur nur wenige Netze
// fein = nur bündeln: gleiche Formen und Materialien, aber viel weniger Einzelteile für den Prozessor (Fernseher mit WebGL 2)
let spar = false, fein = false; export const setSpar = (v, f = false) => { spar = v; fein = v && f; };
export function buendeln(g) {
  if (!spar) return g; if (fein) { const M = g.children.filter(o => o.isMesh && !o.material.map && !o.userData.own && o.visible && !o.children.length && !o.material.transparent && !o.material.metalness && !(o.material.emissive?.getHex())), glatt = M.filter(o => o.material.roughness < .4); zusammen(g, glatt, .24); zusammen(g, M.filter(o => !glatt.includes(o)), .66); return g; }
  return zusammen(g, g.children.filter(o => o.isMesh && !o.material.map && !o.userData.own)); }
function zusammen(g, L, rauh) {
  const P = [], N = [], C = []; if (L.length < 2) return g; let zwei = false;
  for (const o of L) { o.updateMatrix(); const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.applyMatrix4(o.matrix); P.push(q.attributes.position.array); N.push(q.attributes.normal.array); const k = o.material.color, n = q.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; } C.push(c); zwei = zwei || o.material.side === T.DoubleSide; g.remove(o); }
  const zus = A => { const f = new Float32Array(A.reduce((s, a) => s + a.length, 0)); let i = 0; for (const a of A) { f.set(a, i); i += a.length; } return new T.BufferAttribute(f, 3); }, geo = new T.BufferGeometry(); geo.setAttribute('position', zus(P)); geo.setAttribute('normal', zus(N)); geo.setAttribute('color', zus(C)); const k = 'bunt' + zwei + (rauh || ''); if (!mats.has(k)) mats.set(k, new (rauh ? T.MeshStandardMaterial : T.MeshLambertMaterial)({ vertexColors: true, ...(rauh && { roughness: rauh, metalness: 0 }), side: zwei ? T.DoubleSide : T.FrontSide })); const m = new T.Mesh(geo, mats.get(k)); m.userData.gebuendelt = true; if (rauh) { m.castShadow = L.some(o => o.castShadow); m.receiveShadow = L.some(o => o.receiveShadow); } g.add(m); return g;
}
export const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, spar && !fein ? new T.MeshLambertMaterial({ color: c, side: o.side ?? T.FrontSide }) : new T.MeshStandardMaterial({ color: c, roughness: .62, metalness: 0, ...o })); return mats.get(k); };
const geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
export const ball = () => geo('b', () => spar && !fein ? new T.SphereGeometry(1, 16, 12) : new T.SphereGeometry(1, 24, 18)), cone = () => geo('c', () => new T.ConeGeometry(1, 1, 18)), cyl = () => geo('z', () => new T.CylinderGeometry(1, 1, 1, 36));
export function part(g, ge, m, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) { const e = new T.Mesh(ge, m); e.position.set(x, y, z); e.scale.set(sx, sy, sz); e.rotation.set(rx, ry, rz); e.castShadow = true; g.add(e); return e; }
const FUR = { maus: '#a9a3b5', hase: '#f3ead9', igel: '#d9ad7c', frosch: '#7bc043', ente: '#ffd83d', schwein: '#f7a6b4', baer: '#8b5a34', fuchs: '#ee7b2b', katze: '#5d5a6e' };

// Figur schaut nach +z. Höhe etwa 1,9
export function figur(animal, color) {
  const g = new T.Group(), body = new T.Group(), head = new T.Group(); g.add(body); body.add(head); const B = ball(), C = cone(), F = mat(FUR[animal] || FUR.maus), J = mat(color, { roughness: .75 }), K = mat('#22182c', { roughness: .25 }), Wt = mat('#ffffff'), P = mat('#f28ca0');
  part(body, B, J, 0, .62, 0, .56, .58, .5); // Pulli
  part(body, geo('t', () => new T.TorusGeometry(1, .3, 10, 28)), mat('#ffffff', { roughness: .8 }), 0, .97, 0, .3, .3, .34, Math.PI / 2); // Kragen
  const arms = [-1, 1].map(s => part(body, B, F, s * .55, .68, .12, .17)), feet = [-1, 1].map(s => part(g, B, animal === 'ente' ? mat('#f58a07') : F, s * .26, .12, .08, .2, .13, .28));
  head.position.y = 1.42; const h = (ge, m, ...a) => part(head, ge, m, ...a); h(B, F, 0, 0, 0, .56, .5, .52);
  const eyes = (x, y, z, r = .085) => { for (const s of [-1, 1]) { (g.userData.augen ??= []).push(h(B, K, s * x, y, z, r, r * 1.25, r)); h(B, Wt, s * x + .03, y + .045, z + r * .8, r * .35); } }, nose = (c, y, z, r) => h(B, mat(c, { roughness: .3 }), 0, y, z, r, r * .75, r * .7), cheeks = () => { for (const s of [-1, 1]) h(B, P, s * .36, -.13, .37, .09, .06, .04); };
  if (animal === 'maus') { for (const s of [-1, 1]) { h(B, F, s * .47, .42, -.05, .3, .3, .1); h(B, P, s * .47, .42, .03, .2, .2, .05); } h(B, Wt, 0, -.14, .42, .24, .17, .16); nose('#f0677f', -.08, .58, .08); eyes(.21, .08, .46); }
  if (animal === 'hase') { for (const s of [-1, 1]) { h(B, F, s * .2, .78, -.04, .14, .48, .1, 0, 0, -s * .16); h(B, P, s * .2, .78, .04, .075, .36, .05, 0, 0, -s * .16); } h(B, Wt, 0, -.16, .42, .22, .15, .14); nose('#f28ca0', -.08, .54, .065); h(B, Wt, 0, -.32, .5, .08, .09, .03); eyes(.2, .07, .47); cheeks(); }
  if (animal === 'igel') { const S = mat('#5b3b26', { roughness: .9 }); for (let i = 0; i < 46; i++) { const y = 1 - i / 46 * 1.5, a = i * 2.4, r = Math.sqrt(1 - y * y), x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .35 && y < .75) continue; const e = h(C, S, x * .56, y * .52, z * .54 - .05, .12, .34, .12); e.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, y, z - .3).normalize()); } h(C, F, 0, -.1, .56, .2, .34, .2, Math.PI / 2); nose('#22182c', -.1, .73, .085); eyes(.2, .08, .45); cheeks(); }
  if (animal === 'frosch') { for (const s of [-1, 1]) { h(B, F, s * .28, .42, .14, .22); h(B, Wt, s * .28, .46, .26, .15); h(B, K, s * .28, .48, .37, .08); } h(B, mat('#dff0b8'), 0, -.2, .3, .4, .2, .24); h(B, mat('#4e8a24'), 0, -.12, .5, .28, .025, .06); cheeks(); }
  if (animal === 'ente') { const O = mat('#f58a07'); h(B, O, 0, -.1, .55, .24, .07, .24); h(B, mat('#dd7400'), 0, -.17, .5, .2, .05, .18); for (let i = -1; i < 2; i++) h(B, F, i * .07, .55, -.05, .05, .16, .05, 0, 0, -i * .5); eyes(.22, .1, .46); cheeks(); }
  if (animal === 'schwein') { for (const s of [-1, 1]) h(C, F, s * .34, .47, .05, .17, .3, .1, .5, 0, -s * .5); h(cyl(), mat('#ee8598'), 0, -.07, .52, .2, .14, .16, Math.PI / 2); for (const s of [-1, 1]) h(B, mat('#a84a60'), s * .075, -.07, .6, .04, .055, .02); eyes(.24, .13, .45); }
  if (animal === 'baer') { for (const s of [-1, 1]) { h(B, F, s * .4, .38, 0, .19, .19, .12); h(B, mat('#c99868'), s * .4, .38, .08, .11, .11, .05); } h(B, mat('#d9b184'), 0, -.13, .4, .25, .19, .2); nose('#22182c', -.05, .59, .09); eyes(.2, .1, .46); }
  if (animal === 'fuchs' || animal === 'katze') {
    const cat = animal === 'katze', In = cat ? P : mat('#3b2430'); for (const s of [-1, 1]) { h(C, F, s * .34, .5, 0, .2, .42, .13, 0, 0, -s * .22); h(C, In, s * .34, .47, .06, .11, .28, .08, 0, 0, -s * .22); }
    if (cat) { h(B, mat('#cfcbdc'), -.12, -.15, .43, .15, .12, .13); h(B, mat('#cfcbdc'), .12, -.15, .43, .15, .12, .13); nose('#f28ca0', -.05, .55, .06); for (const s of [-1, 1]) { h(B, mat('#e9e04a'), s * .22, .09, .44, .12, .13, .07); h(B, K, s * .22, .09, .5, .04, .11, .03); for (const j of [-1, 0, 1]) h(B, Wt, s * .42, -.13 + j * .06, .42, .2, .012, .012, 0, s * -.3, j * s * .15); } for (const j of [-1, 0, 1]) h(B, mat('#3d3a4c'), j * .15, .44, .2, .035, .03, .14, -.5); }
    else { h(B, Wt, -.22, -.17, .29, .25, .2, .23); h(B, Wt, .22, -.17, .29, .25, .2, .23); h(C, F, 0, -.07, .56, .16, .36, .13, Math.PI / 2); nose('#22182c', -.06, .73, .075); eyes(.22, .1, .45); }
    const tail = g.userData.tail = new T.Group(); tail.position.set(0, .4, -.4); body.add(tail); if (cat) for (let i = 0; i < 9; i++) part(tail, B, i % 3 === 2 ? mat('#3d3a4c') : F, 0, i * .13 + Math.sin(i * .5) * .05, -i * .1, .11); else { part(tail, B, F, 0, .1, -.25, .2, .2, .36, .5); part(tail, B, Wt, 0, .28, -.52, .14, .14, .2, .5); }
  }
  g.userData = { ...g.userData, body, head, arms, feet, t: Math.random() * 9, sp: 0, squash: 0, jubel: 0, trauer: 0, neig: 0, lid: 1 + Math.random() * 4 };
  if (spar) { g.userData.augen = null; buendeln(head); if (g.userData.tail) buendeln(g.userData.tail); buendeln2(body, arms); }
  return g;
}
// Rumpf bündeln, Arme bleiben beweglich
function buendeln2(body, frei) { for (const a of frei) body.remove(a); buendeln(body); for (const a of frei) body.add(a); }
// Mäuseohren zum Aufsetzen
export function ohren(f) { const h = f.userData.head; part(h, geo('band', () => new T.TorusGeometry(1, .07, 8, 30, Math.PI)), mat('#22182c'), 0, .02, -.02, .56, .56, .6); for (const s of [-1, 1]) { part(h, ball(), mat('#8d8799'), s * .45, .53, -.02, .27, .27, .07); part(h, ball(), mat('#f7a6b4'), s * .45, .53, .05, .18, .18, .04); } }
// Laufen, Atmen, Stauchen
export function beleben(f, dt, speed = 0) {
  const u = f.userData; u.sp += (speed - u.sp) * Math.min(1, dt * 12); u.t += dt * (3 + u.sp * 2.4); u.squash *= Math.exp(-7 * dt); const r = Math.min(1, u.sp / 4), w = Math.sin(u.t * 1.6);
  u.feet[0].position.z = .08 + w * .26 * r; u.feet[1].position.z = .08 - w * .26 * r; u.feet[0].position.y = .12 + Math.max(0, Math.cos(u.t * 1.6)) * .2 * r; u.feet[1].position.y = .12 + Math.max(0, -Math.cos(u.t * 1.6)) * .2 * r;
  u.arms[0].position.z = .12 - w * .25 * r; u.arms[1].position.z = .12 + w * .25 * r; const b = Math.abs(w) * .09 * r + (1 - r) * Math.sin(u.t) * .018; u.body.position.y = b; u.body.rotation.x = r * .13; u.body.rotation.z = w * .07 * r + u.neig; u.neig *= Math.exp(-9 * dt);
  // Gefühle: Arme hoch und hüpfen, oder Kopf hängen lassen; dazu ab und zu blinzeln
  u.jubel = Math.max(0, u.jubel - dt); u.trauer = Math.max(0, u.trauer - dt); const j = Math.min(1, u.jubel * 4), m = Math.min(1, u.trauer * 3); for (let i = 0; i < 2; i++) { const a = u.arms[i]; a.position.y += (.68 + j * (.68 + Math.sin(u.t * 5 + i * 2) * .1) - a.position.y) * Math.min(1, dt * 18); } if (j) u.body.position.y += Math.abs(Math.sin(u.t * 3.2)) * .22 * j; u.head.rotation.x += (m * .42 - j * .2 - u.head.rotation.x) * Math.min(1, dt * 10); u.head.rotation.z = m ? Math.sin(u.t * 3) * .1 * m : 0;
  if (u.augen) { u.lid -= dt; const zu = u.lid < .12 && u.lid > 0; if (zu !== u.blinzelt) { u.blinzelt = zu; for (const e of u.augen) e.scale.y = e.scale.x * (zu ? .15 : 1.25); } if (u.lid <= 0) u.lid = 1.6 + Math.random() * 3.6; } const q = u.squash; u.body.scale.set(1 + q * .3, 1 - q * .35 + b * .3, 1 + q * .3); if (u.tail) u.tail.rotation.y = Math.sin(u.t * .8) * .5;
}
