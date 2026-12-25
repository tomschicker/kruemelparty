// Erzeugt die Figurenbilder: node tests/bilder.mjs
import { createRequire } from 'node:module'; import { writeFile } from 'node:fs/promises'; import { start } from '../server.js';
const { chromium } = createRequire('/')('playwright'); const s = await start(0), b = await chromium.launch(), p = await b.newPage();
p.on('pageerror', e => console.log('FEHLER', e.message)); await p.goto(`http://localhost:${s.port}/pad/`);
const out = await p.evaluate(async () => {
  const T = await import('/vendor/three.module.min.js'), F = await import('/js/host/figur.js'), L = await import('/js/look.js'), r = {}; const R = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(256, 256); R.toneMapping = T.NoToneMapping;
  const shot = (a, bg, col) => { const S = new T.Scene(); if (bg) S.background = new T.Color(bg); S.add(new T.HemisphereLight('#fff', '#e8b98a', 2)); const l = new T.DirectionalLight('#fff6e0', 2); l.position.set(-3, 5, 6); S.add(l); const f = F.figur(a, col); f.rotation.y = -.25; S.add(f); const c = new T.PerspectiveCamera(24, 1, .1, 50); const h = a === 'hase'; c.position.set(0, h ? 2.2 : 1.9, h ? 6.6 : 5.6); c.lookAt(0, h ? 1.45 : 1.25, 0); R.render(S, c); return R.domElement.toDataURL('image/png'); };
  for (const [a] of L.ANIMALS) r[a] = shot(a, null, '#ffffff'); R.setSize(512, 512); r.icon = shot('schwein', '#ffc93c', '#e5324b'); return r;
});
for (const k in out) await writeFile(new URL(`../public/img/${k}.png`, import.meta.url), Buffer.from(out[k].split(',')[1], 'base64')); console.log(Object.keys(out).join(' ')); await b.close(); await s.close();
