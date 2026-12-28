// Verschmilzt viele gefärbte Einzelteile zu einem Netz: tausend Details, ein Zeichenbefehl
import { T, mat } from './figur.js';
const merke = new Map(), g = (k, f) => { k += grob; if (!merke.has(k)) merke.set(k, f()); return merke.get(k); };
// Schwache Geräte bekommen dieselben Formen mit weniger Ecken
let grob = 0; export const setGrob = v => { grob = v ? 1 : 0; };
export const F = { kugel: () => g('k', () => new T.SphereGeometry(1, grob ? 8 : 15, grob ? 6 : 11)), klein: () => g('b', () => new T.SphereGeometry(1, grob ? 5 : 8, grob ? 4 : 6)), kuppel: () => g('h', () => new T.SphereGeometry(1, grob ? 9 : 16, grob ? 5 : 8, 0, 6.2832, 0, 1.5708)), rohr: () => g('z', () => new T.CylinderGeometry(1, 1, 1, grob ? 9 : 18)), duenn: () => g('d', () => new T.CylinderGeometry(1, 1, 1, grob ? 5 : 8)), kegel: () => g('c', () => new T.ConeGeometry(1, 1, grob ? 9 : 16)), kasten: () => g('w', () => new T.BoxGeometry(1, 1, 1)), reif: (r = .2, w = 6.2832) => g('t' + r + ',' + w, () => new T.TorusGeometry(1, r, grob ? 4 : 6, grob ? 13 : 22, w)),
  // Kasten mit weichen Kanten, Maße fest eingebacken
  weich: (w, h, d, r = .12) => g(['r', w, h, d, r].join(), () => { const a = w / 2 - r, b = h / 2 - r, s = new T.Shape(); s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: grob ? 1 : 3 }); e.translate(0, 0, -(d - 2 * r) / 2); return e; }) };
const P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), E = new T.Euler(), N3 = new T.Matrix3(), V = new T.Vector3(), C = new T.Color();
export class Bau {
  constructor(st) { this.st = st; this.L = []; this.flach = !!st.r.flach; this.b = null; }
  // Gemeinsame Verschiebung für eine Baugruppe
  bei(x, y, z, s = 1, ry = 0, f) { const alt = this.b, m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s)); this.b = alt ? alt.clone().multiply(m) : m; f(); this.b = alt; return this; }
  add(ge, c, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) { const m = new T.Matrix4().compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)); if (this.b) m.premultiply(this.b); this.L.push([ge, c, m]); return this; }
  fertig(G, { rauh = .62, wirft = true, metall = 0 } = {}) {
    if (this.flach) { for (const [ge, c, m] of this.L) { const o = new T.Mesh(ge, mat(c)); m.decompose(o.position, o.quaternion, o.scale); G.add(o); } this.L = []; return null; }
    let n = 0, k = 0; for (const [ge] of this.L) { n += ge.attributes.position.count; k += ge.index ? ge.index.count : ge.attributes.position.count; } const p = new Float32Array(n * 3), q = new Float32Array(n * 3), f = new Float32Array(n * 3), I = new Uint32Array(k); let a = 0, i = 0;
    for (const [ge, c, m] of this.L) { const A = ge.attributes.position, B = ge.attributes.normal, X = ge.index; N3.getNormalMatrix(m); C.set(c); for (let j = 0; j < A.count; j++) { V.fromBufferAttribute(A, j).applyMatrix4(m).toArray(p, (a + j) * 3); V.fromBufferAttribute(B, j).applyMatrix3(N3).normalize(); V.toArray(q, (a + j) * 3); C.toArray(f, (a + j) * 3); } if (X) for (let j = 0; j < X.count; j++) I[i++] = a + X.getX(j); else for (let j = 0; j < A.count; j++) I[i++] = a + j; a += A.count; }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(p, 3)); o.setAttribute('normal', new T.BufferAttribute(q, 3)); o.setAttribute('color', new T.BufferAttribute(f, 3)); o.setIndex(new T.BufferAttribute(I, 1)); const M = this.st.schwach ? new T.MeshLambertMaterial({ vertexColors: true }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: rauh, metalness: metall }), e = new T.Mesh(o, M); e.castShadow = wirft; e.receiveShadow = true; e.userData.own = true; G.add(e); this.L = []; return e;
  }
}
export const bild = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
export const stoff = (st, o) => st.schwach ? new T.MeshLambertMaterial({ map: o.map, color: o.color ?? '#ffffff', side: o.side ?? T.FrontSide, transparent: !!o.transparent, alphaTest: o.alphaTest || 0 }) : new T.MeshStandardMaterial({ roughness: .8, ...o });
export const eigen = m => { m.userData.own = true; return m; };
