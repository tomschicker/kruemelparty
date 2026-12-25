// Leckereien als 3D-Modelle; tests/bilder.mjs macht daraus auch die Bilder fürs Merkmenü
import { T, mat, ball, cone, cyl, part, keks, kaese, torte } from './stage.js';
export function speisen(n) {
  if (n === 'keks') { const g = keks(1); g.scale.setScalar(1); return g; } if (n === 'kaese') return kaese(); if (n === 'torte') return torte(5);
  const g = new T.Group(), B = ball(), p = (...a) => part(g, ...a), R = mat('#e5324b', { roughness: .2 }), G = mat('#1f9d55'), St = mat('#6b4a2b');
  if (n === 'kirschen') { for (const s of [-1, 1]) { p(B, R, s * .5, .5, 0, .48); p(new T.CylinderGeometry(.05, .05, 1.2, 8), G, s * .27, 1.35, 0, 1, 1, 1, 0, 0, s * .42); } p(B, G, .32, 1.85, 0, .42, .1, .22, 0, 0, .2); }
  if (n === 'moehre') { p(cone(), mat('#f58a07', { roughness: .5 }), 0, .8, 0, .46, 1.7, .46, Math.PI); for (const a of [-.5, 0, .5]) p(cone(), G, a * .55, 2.05, 0, .16, .95, .16, 0, 0, -a); g.rotation.z = -.35; }
  if (n === 'ei') { const W = mat('#ffffff', { roughness: .35 }); p(B, W, 0, .1, 0, 1.05, .13, .9); p(B, W, .6, .1, .35, .5, .12, .45); p(B, W, -.55, .1, -.4, .5, .12, .45); p(B, mat('#ffb800', { roughness: .15 }), -.05, .22, 0, .46, .3, .46); }
  if (n === 'apfel') { p(B, mat('#6bbf3a', { roughness: .25 }), 0, .78, 0, .86, .78, .86); p(B, mat('#3f8a22'), 0, 1.53, 0, .26, .05, .26); p(new T.CylinderGeometry(.06, .06, .5, 8), St, 0, 1.6, 0, 1, 1, 1, 0, 0, -.2); p(B, G, .32, 1.68, 0, .34, .08, .17, 0, 0, .3); }
  if (n === 'eis') { p(cone(), mat('#d9974a', { roughness: .85 }), 0, .6, 0, .52, 1.5, .52, Math.PI); p(B, mat('#ff9db0'), 0, 1.5, 0, .62, .56, .62); p(B, mat('#fff3cf'), 0, 2.05, 0, .48, .45, .48); p(B, R, 0, 2.5, 0, .15); }
  if (n === 'donut') { const t = new T.TorusGeometry(.72, .36, 14, 36); p(t, mat('#d9974a', { roughness: .8 }), 0, .36, 0, 1, 1, 1, Math.PI / 2); p(t, mat('#ff7fa0', { roughness: .3 }), 0, .46, 0, 1, 1, .93, Math.PI / 2); ['#ffffff', '#2474e5', '#ffd83d', '#1f9d55'].forEach((c, i) => { for (let j = 0; j < 4; j++) { const a = i * .9 + j * 1.57; p(B, mat(c), Math.cos(a) * .72, .8, Math.sin(a) * .72, .11, .05, .05, 0, a * 2); } }); }
  return g;
}
