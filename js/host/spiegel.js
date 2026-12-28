// Spielbild auf allen Geräten: Der Bildschirm schickt nicht Video, sondern was in der Szene steht und was sich ändert.
// Die anderen Geräte zeichnen es selbst (empfang.js), passend zu ihrer eigenen Bildschirmgröße.
// ---------- Leinwände: jeden Malbefehl mitschreiben, damit andere Geräte ihn wiederholen können ----------
let cn = 1;
export function mitschrift(c) {
  if (c.kpX) return c.kpX; const x = c.getContext('2d'), ops = c.kpOps = []; c.kpId = cn++; if (c.setAttribute) c.setAttribute('data-cid', c.kpId); const rund = v => typeof v === 'number' ? Math.round(v * 100) / 100 : v;
  return c.kpX = new Proxy(x, { get(o, k) { const v = o[k]; return typeof v !== 'function' ? v : (...a) => { ops.push([k, ...a.map(rund)]); return v.apply(o, a); }; }, set(o, k, v) { ops.push([0, k, rund(v)]); o[k] = v; return true; } });
}
const r3 = v => Math.round(v * 1000) / 1000;
// ---------- Sender ----------
export class Sender {
  constructor(stage) { this.st = stage; this.ziele = new Map(); this.nr = this.mal = 0; this.ev = []; this.neu(); const S = this, w = n => { const f = stage[n].bind(stage); stage[n] = (...a) => { if (S.stumm) return f(...a); S.ev.push([n, ...a]); S.stumm = true; try { return f(...a); } finally { S.stumm = false; } }; }; for (const n of ['puff', 'konfetti', 'text', 'regung', 'schweif', 'kekse', 'feuerwerk', 'welle', 'funken', 'stoss']) w(n); const leeren = stage.clear.bind(stage); stage.clear = () => { leeren(); for (const z of S.ziele.values()) { z.voll = true; z.seit = -1e9; } }; const add = stage.add.bind(stage); stage.add = (o, l, f) => { if (S.stumm) o.userData.fx = true; return add(o, l, f); }; }
  neu() { this.k = new Map(); this.g = new Map(); this.m = new Map(); this.c = new Map(); this.tags = new Map(); this.dom = {}; this.cam = ''; this.zn = 1; }
  geo(o) { // Bauplan einer Form
    const g = o.geometry; let i = this.g.get(g); if (i) return i; i = this.zn++; this.g.set(g, i); let p = g.userData.baelle ? 'maus' : { ...g.parameters }; if (p.shapes) p = { form: [].concat(g.parameters.shapes)[0].toJSON(), tiefe: g.parameters.options?.depth || 0, o: g.parameters.options, n: g.parameters.curveSegments }; this.aus.g.push([i, g.type, p, g.userData.uv || 0]); return i;
  }
  mat(m) { let i = this.m.get(m); if (i) return i; i = this.zn++; this.m.set(m, i); const im = m.map?.image; this.aus.m.push([i, m.type, { c: m.color.getHex(), r: m.roughness, e: m.metalness, s: m.side, v: m.vertexColors ? 1 : 0 }, im?.kpId ? [im.kpId, im.width, im.height] : 0]); return i; }
  baum(o, vater) {
    for (const k of o.children) {
      if (k.userData.fx || k.userData.von || k.material?.userData?.schatten || k.isLight) continue; let e = this.k.get(k); const p = k.position, r = k.rotation, s = k.scale;
      if (!e) { e = { i: this.zn++, w: [], mt: k.material }; this.k.set(k, e); if (k.userData.kulisse) this.aus.n.push([e.i, vater, 0, 0, 32, ...k.userData.kulisse]); else this.aus.n.push([e.i, vater, k.isMesh ? this.geo(k) : 0, k.isMesh ? this.mat(k.material) : 0, (k.castShadow ? 1 : 0) | (k.receiveShadow ? 2 : 0) | (k.userData.body ? 4 : 0) | (k.userData.st ? 8 : 0) | (k.userData.sch === null ? 16 : 0)]); }
      else if (k.isMesh && e.mt !== k.material) { e.mt = k.material; this.aus.t.push([e.i, this.mat(k.material)]); }
      e.z = this.mal; const N = [r3(p.x), r3(p.y), r3(p.z), r3(r.x), r3(r.y), r3(r.z), r3(s.x), r3(s.y), r3(s.z), k.userData.geheim ?? (k.visible ? 1 : 0)]; // geheim: 2 = nur die Wache sieht es nicht
      let a = 0; for (let i = 0; i < 10; i++) if (N[i] !== e.w[i]) a |= 1 << i; if (a) { const z = [e.i, a]; for (let i = 0; i < 10; i++) if (a & 1 << i) z.push(N[i]); this.aus.p.push(z); e.w = N; }
      if (k.children.length && !k.userData.kulisse) this.baum(k, e.i);
    }
  }
  // Ein Bild zusammenstellen; ganz = alles neu, für Geräte, die gerade dazukommen
  bild(ganz) {
    const st = this.st; if (ganz) this.neu(); this.nr++; this.mal++; const A = this.aus = { n: [], g: [], m: [], p: [], t: [] }; this.baum(st.world, 0); const weg = []; for (const [o, e] of this.k) if (e.z !== this.mal) { this.k.delete(o); if (!o.parent || o.parent === st.world || this.k.has(o.parent) || !weg.length) weg.push(e.i); }
    const out = { nr: this.nr }; if (ganz) out.ganz = 1; for (const k in A) if (A[k].length) out[k] = A[k]; if (weg.length) out.w = weg;
    const cam = JSON.stringify(st.ziel ? [st.ziel.box.map(v => Math.round(v * 20) / 20), st.pad, r3(st.ziel.pitch), st.ziel.tempo] : [st.box.map(r3), st.pad, r3(st.pitch || 1.02)]); if (cam !== this.cam) { this.cam = cam; out.cam = JSON.parse(cam); } if (st.shake > .03) out.sh = r3(st.shake); const wr = [r3(st.world.rotation.x), r3(st.world.rotation.z)].join(); if (wr !== this.wr) this.wr = wr;
    const tg = []; for (const [k, t] of st.tags) { const w = [k, t.text, t.el.style.getPropertyValue('--c'), t.el.className, t.geheim ?? (t.hide ? 1 : 0), Math.round(t.p.x * 100) / 100, Math.round(t.p.y * 100) / 100, Math.round(t.p.z * 100) / 100], s = w.join('|'); if (this.tags.get(k) !== s) { this.tags.set(k, s); tg.push(w); } } for (const k of [...this.tags.keys()]) if (!st.tags.has(k)) { this.tags.delete(k); tg.push([k]); } if (tg.length) out.tg = tg;
    const D = {}; for (const id of ['hud', 'ui', 'gross', 'pause']) { const e = document.getElementById(id), s = e ? (e.hidden ? '-' : '+') + e.className + '|' + e.innerHTML : ''; if (this.dom[id] !== s) { this.dom[id] = s; D[id] = e ? [e.hidden ? 1 : 0, e.className, e.innerHTML] : 0; } } if (Object.keys(D).length) out.dom = D;
    const C = {}, L = new Set(); for (const o of this.k.keys()) if (o.material?.map?.image?.kpId) L.add(o.material.map.image); for (const c of document.querySelectorAll('#ui canvas[data-cid]')) L.add(c); for (const c of L) { const n = this.c.get(c.kpId) || 0; if (c.kpOps.length > n || !this.c.has(c.kpId)) { C[c.kpId] = [c.width, c.height, n, c.kpOps.slice(n)]; this.c.set(c.kpId, c.kpOps.length); } } if (Object.keys(C).length) out.c = C;
    if (this.ev.length) { out.ev = this.ev; this.ev = []; } return out;
  }
  // Alle 50 ms: an wen mitkommt, der bekommt die Änderungen; wer hängt oder neu ist, bekommt das ganze Bild
  tick(jetzt, senden) {
    if (!this.ziele.size) { this.ev.length = 0; return; } if (jetzt - (this.t || 0) < 48) return; this.t = jetzt; const Z = [...this.ziele]; let ganz = false;
    for (const [, z] of Z) { if (z.voll && jetzt - (z.seit || -1e9) > 900) ganz = true; else if (!z.voll && this.nr - z.ack > 40) z.voll = true; } const o = this.bild(ganz), s = JSON.stringify(o);
    if (!ganz && Object.keys(o).length === 1) { this.nr--; return; }
    for (const [id, z] of Z) { if (ganz) { if (z.voll) z.seit = jetzt; z.voll = false; z.ack = this.nr; } else if (z.voll) continue; for (let i = 0, n = Math.ceil(s.length / 30000); i < n; i++) senden(id, n === 1 ? { z: s } : { z: s.slice(i * 30000, i * 30000 + 30000), zi: i, zn: n }); }
  }
  dazu(id) { this.ziele.set(id, { voll: true, ack: this.nr }); } ab(id) { this.ziele.delete(id); } ack(id, n) { const z = this.ziele.get(id); if (z && Number.isInteger(n)) z.ack = Math.max(z.ack, n); }
}
