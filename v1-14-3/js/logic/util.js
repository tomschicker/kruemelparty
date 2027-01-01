export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2, hyp = Math.hypot;
export const lerp = (a, b, t) => a + (b - a) * t;
export function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function shuffle(a, rnd = Math.random) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const NONE = { x: 0, y: 0, b: false, press: false };
// Knüppel auf den Einheitskreis begrenzen
export function stick(i) { let x = +i.x || 0, y = +i.y || 0; const l = hyp(x, y); if (l > 1) { x /= l; y /= l; } return [x, y]; }
// Figur beschleunigt weich auf ihr Tempo; grip klein = rutschig
export const LAGE = { tempo: 1, griff: 1, wx: 0, wz: 0, s: null, z: 0, hilfe: {} }; // Sonderregel der laufenden Partie, siehe sonder.js
export function drive(e, x, z, speed, grip, dt) { speed *= LAGE.tempo * (e.tempo || 1) * (1 + .1 * (LAGE.hilfe[e.id] || 0)); grip *= LAGE.griff * (e.griff || 1); e.x += LAGE.wx * dt; e.z += LAGE.wz * dt; const k = 1 - Math.exp(-grip * dt); e.vx += (x * speed - e.vx) * k; e.vz += (z * speed - e.vz) * k; e.x += e.vx * dt; e.z += e.vz * dt; if (x || z) e.dir = Math.atan2(x, z); }
export function pushOut(e, o, r) { const dx = e.x - o.x, dz = e.z - o.z, d = hyp(dx, dz) || .001; if (d >= r) return false; const nx = dx / d, nz = dz / d; e.x = o.x + nx * r; e.z = o.z + nz * r; const v = e.vx * nx + e.vz * nz; if (v < 0) { e.vx -= nx * v; e.vz -= nz * v; } return true; }
export function toward(e, t) { const dx = t.x - e.x, dz = t.z - e.z, d = hyp(dx, dz) || 1; return { x: dx / d, y: dz / d, d }; }
