// Fernseher: Bedienung mit Pfeiltasten und OK, Zurück-Taste, passende Schriftgröße
export const TV = /\bTV\b|SmartTV|SMART-TV|VIDAA|Web0S|webOS|Tizen|NetCast|HbbTV|BRAVIA|AFT[A-Z]|GoogleTV|CrKey|Xbox|Hisense|Vewd|TV Bro|TV Store/i.test(navigator.userAgent) || (/Android/.test(navigator.userAgent) && !/Mobile/.test(navigator.userAgent) && !navigator.maxTouchPoints) || /[?&]tv\b/.test(location.search);
const RICHTUNG = { 37: [-1, 0], 38: [0, -1], 39: [1, 0], 40: [0, 1] }, ZURUECK = [8, 27, 166, 461, 10009];
// Bedienelemente mitwachsen lassen: auf Full-HD-Fernsehern wäre alles sonst winzig
import { mass } from './mass.js';
export function groesse() {
  const [w, h] = mass(), k = Math.min(w / 1180, h / 760), z = w >= 1500 ? Math.max(1, k) : h < 640 && w > h ? Math.max(.55, h / 690) : 1; document.documentElement.style.setProperty('--z', z);
  for (const s of ['#ui', '#hud', '#pause', '#netz']) { const e = document.querySelector(s); if (e) e.style.zoom = z === 1 ? '' : z; } document.documentElement.style.setProperty('--vh', h / 100 / z + 'px'); document.documentElement.style.setProperty('--vw', w / 100 / z + 'px');
}
export function fernbedienung({ ebene, zurueck, pause }) {
  const html = document.documentElement; let an = TV, letzter = '', wache = false; if (TV) html.classList.add('tv'); html.classList.toggle('fern', an); addEventListener('resize', groesse); groesse();
  const alle = () => { const e = ebene(); return e ? [...e.querySelectorAll('button:not(:disabled)')].filter(b => b.offsetWidth) : []; };
  const fokus = () => { groesse(); if (!an) return; const L = alle(); if (L.length) (L.find(b => b.id && b.id === letzter) || L.find(b => b.classList.contains('rot')) || L.find(b => b.id === 'b-go' || b.classList.contains('modus')) || L[0]).focus(); };
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { an = false; html.classList.remove('fern'); } }, true);
  addEventListener('keydown', e => {
    const r = RICHTUNG[e.keyCode]; if (ZURUECK.includes(e.keyCode) || e.key === 'GoBack' || e.key === 'BrowserBack') { if (zurueck()) e.preventDefault(); return; }
    if (e.keyCode === 19 || e.keyCode === 415 || e.keyCode === 463 || e.key === 'MediaPlayPause') { pause(); return; } if (!r && e.keyCode !== 13) return; if (!r && document.activeElement?.id) letzter = document.activeElement.id; if (!an) { an = true; html.classList.add('fern'); }
    const L = alle(), a = document.activeElement; if (!L.includes(a)) { e.preventDefault(); if (!L.length && e.keyCode === 13) pause(); else fokus(); return; } if (!r) return; e.preventDefault();
    const m = b => { const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, [x, y] = m(a); let best = null, d = 1e9; for (const b of L) { if (b === a) continue; const [u, v] = m(b), vor = (u - x) * r[0] + (v - y) * r[1], quer = Math.abs((u - x) * r[1]) + Math.abs((v - y) * r[0]); if (vor < 4) continue; const w = vor + quer * 2.2; if (w < d) { d = w; best = b; } } if (best) { best.focus(); letzter = best.id; }
  });
  // Die Zurück-Taste mancher Fernseher verlässt sonst mitten im Spiel die Seite
  addEventListener('popstate', () => { if (wache) { try { history.pushState({ kp: 1 }, ''); } catch { /* egal */ } zurueck(); } });
  return { fokus, spiel() { if (!wache) { try { if (!history.state?.kp) history.pushState({ kp: 1 }, ''); } catch { /* egal */ } wache = true; } }, ruhe() { wache = false; } };
}
