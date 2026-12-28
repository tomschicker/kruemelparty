// Alle Töne werden erzeugt, es gibt keine Tondateien
let eile = 1, ac, out, mus, on = true, song = null, next = 0, beat = 0;
export const Sound = {
  get on() { return on; }, get wach() { return !!ac && ac.state === 'running'; },
  unlock() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = on ? .9 : 0; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .3; mus.connect(out); setInterval(tick, 60); } if (ac.state !== 'running') ac.resume().catch(() => {}); },
  toggle() { on = !on; if (out) out.gain.setTargetAtTime(on ? .9 : 0, ac.currentTime, .05); return on; },
  endspurt(v) { eile = v ? 1.2 : 1; },
  music(n) { eile = 1; if (song === n) return; song = n; beat = 0; next = ac ? ac.currentTime + .1 : 0; },
  play(n, a) { if (ac && ac.state === 'running') FX[n]?.(ac.currentTime, a); },
};
const hz = m => 440 * 2 ** ((m - 69) / 12);
function tone(t, f, d, { type = 'triangle', v = .2, to, a = .005, dest = out } = {}) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + .03); }
let nb; function noise(t, d, { f = 1200, q = 1, v = .2, type = 'bandpass', to, dest = out } = {}) { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(dest); s.start(t, Math.random() * .5); s.stop(t + d + .03); }
const arp = (t, n, s, o) => n.forEach((m, i) => tone(t + i * s, hz(m), .22, o));
const FX = {
  tap: t => tone(t, 620, .08, { v: .12, to: 820 }), join: t => arp(t, [72, 76, 79, 84], .07, { v: .16 }), away: t => arp(t, [67, 62], .1, { v: .12 }), ready: t => arp(t, [79, 84], .06, { v: .14 }),
  count: t => tone(t, 520, .16, { type: 'square', v: .1 }), go: t => { arp(t, [72, 79, 84], .05, { type: 'square', v: .1 }); noise(t, .3, { f: 3000, v: .08 }); }, tick: t => tone(t, 1100, .04, { type: 'square', v: .05 }),
  punkt: t => arp(t, [81, 88], .06, { v: .17 }), gross: t => arp(t, [72, 76, 79, 84, 88], .06, { v: .18 }), nimm: t => tone(t, 700, .09, { v: .13, to: 1050 }), flitz: t => noise(t, .22, { f: 900, to: 3200, v: .12 }),
  fang: t => { tone(t, 900, .3, { type: 'sawtooth', v: .1, to: 180 }); tone(t + .28, 170, .22, { v: .25, to: 90 }); tone(t + .28, 1900, .5, { type: 'sine', v: .08 }); }, sprung: t => tone(t, 240, .28, { type: 'sawtooth', v: .07, to: 640 }), frei: t => { tone(t, 1700, .4, { type: 'sine', v: .09 }); arp(t + .05, [76, 83], .07, { v: .14 }); },
  bums: (t, v = 6) => { const g = Math.min(.35, .1 + v * .02); tone(t, 190, .16, { v: g, to: 70 }); noise(t, .08, { f: 700, v: g * .6 }); }, sturz: t => tone(t, 950, .8, { type: 'sine', v: .16, to: 130 }), bruch: t => { noise(t, .5, { f: 420, to: 120, v: .35, type: 'lowpass' }); tone(t, 110, .4, { v: .25, to: 45 }); }, warn: t => tone(t, 330, .1, { type: 'square', v: .06 }), wurf: t => noise(t, .14, { f: 1600, to: 700, v: .12 }),
  klecks: t => { noise(t, .26, { f: 900, to: 200, v: .3, type: 'lowpass' }); tone(t, 320, .2, { type: 'sine', v: .22, to: 80 }); }, hol: t => arp(t, [79, 83, 86], .05, { v: .15 }),
  jubel: t => { for (let i = 0; i < 7; i++) noise(t + i * .05 + Math.random() * .05, .5 + Math.random() * .3, { f: 900 + Math.random() * 1500, q: 2.5, v: .05 }); arp(t + .05, [76, 79, 84], .08, { v: .1 }); }, raunen: t => { for (let i = 0; i < 4; i++) noise(t + i * .04, .6, { f: 420 + i * 90, to: 260, q: 3, v: .06 }); },
  tapp: t => tone(t, 230 + Math.random() * 60, .05, { v: .07, to: 120 }), klimper: t => arp(t, [96, 99], .04, { type: 'sine', v: .05 }), strom: t => { noise(t, .35, { f: 3400, to: 500, q: 2, v: .22 }); tone(t, 90, .5, { type: 'sawtooth', v: .14, to: 40 }); }, licht: t => { tone(t, 1500, .06, { type: 'square', v: .05 }); tone(t + .08, 2100, .14, { type: 'sine', v: .07 }); }, wumm: t => { tone(t, 130, .3, { type: 'sine', v: .4, to: 42 }); noise(t, .12, { f: 500, v: .22, type: 'lowpass' }); },
  dong: t => { tone(t, 1250, .22, { type: 'sine', v: .06 }); tone(t, 330, .1, { v: .1 }); }, halt: t => noise(t, .18, { f: 2200, q: 5, v: .08 }), loch: t => { tone(t, 520, .7, { type: 'sine', v: .2, to: 70 }); noise(t + .6, .2, { f: 300, v: .2, type: 'lowpass' }); }, kirsche: t => arp(t, [84, 88, 91], .06, { v: .15 }),
  ton: (t, a) => { const [m, d] = a; tone(t, hz(m), d * 1.15 + .12, { v: .26 }); tone(t, hz(m + 12), d * .7 + .08, { type: 'sine', v: .09 }); tone(t, hz(m - 12), d * .9, { type: 'sine', v: .1 }); },
  gut: t => arp(t, [72, 76, 79], .06, { v: .16 }), schlecht: t => arp(t, [58, 54], .16, { type: 'sawtooth', v: .07 }), ende: t => { arp(t, [84, 79, 84], .11, { type: 'square', v: .08 }); noise(t, .5, { f: 2500, v: .06 }); }, trommel: t => { for (let i = 0; i < 26; i++) noise(t + i * .055, .06, { f: 260, v: .1 + i * .006, type: 'lowpass' }); }, tusch: t => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((c, i) => c.forEach(m => tone(t + [0, .18, .36, .62][i], hz(m), i === 3 ? 1.3 : .2, { type: 'sawtooth', v: .055 }))); },
};
// Kleine Kaffeehaus-Melodie: Bass, Akkord, Melodie
const S = {
  ruhe: { bpm: 104, ch: [[48, 64, 67, 71], [45, 60, 64, 67], [50, 62, 65, 69], [43, 62, 65, 71]], mel: [76, 0, 79, 0, 83, 0, 79, 76, 72, 0, 76, 0, 79, 0, 0, 0, 77, 0, 81, 0, 84, 0, 81, 77, 74, 0, 77, 79, 74, 0, 0, 0] },
  wild: { bpm: 152, ch: [[45, 60, 64, 69], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67]], mel: [81, 0, 81, 84, 83, 0, 81, 0, 76, 0, 76, 81, 79, 0, 76, 0, 77, 0, 77, 81, 84, 0, 81, 0, 83, 0, 79, 83, 86, 83, 79, 74] },
  disko: { bpm: 126, ch: [[45, 57, 64, 69], [41, 57, 65, 69], [48, 60, 64, 72], [43, 59, 62, 67]], mel: [76, 76, 0, 76, 0, 72, 74, 0, 77, 77, 0, 77, 0, 76, 74, 0, 79, 79, 0, 79, 0, 76, 79, 0, 78, 0, 74, 0, 71, 74, 78, 0] },
  polka: { bpm: 176, ch: [[48, 64, 67, 72], [43, 62, 65, 71], [43, 62, 65, 71], [48, 64, 67, 72]], mel: [79, 0, 76, 79, 84, 0, 79, 0, 77, 0, 74, 77, 83, 0, 77, 0, 74, 77, 79, 81, 83, 81, 79, 77, 76, 79, 84, 0, 84, 0, 0, 0] },
  denk: { bpm: 88, ch: [[48, 64, 67, 72], [53, 65, 69, 72], [50, 62, 65, 69], [55, 62, 67, 71]], mel: [79, 0, 0, 76, 0, 0, 72, 0, 81, 0, 0, 77, 0, 0, 72, 0, 77, 0, 0, 74, 0, 0, 69, 0, 79, 0, 0, 74, 0, 0, 71, 0] },
};
function tick() {
  const s = S[song]; if (!s || ac.state !== 'running') return; const e = 30 / s.bpm / eile; if (next < ac.currentTime - .3) next = ac.currentTime + .05;
  while (next < ac.currentTime + .18) { const c = s.ch[(beat >> 3) % 4], i = beat % 8, m = s.mel[beat % 32]; if (i % 4 === 0) tone(next, hz(c[0] - (i ? 5 : 0)), e * 1.7, { v: .5, dest: mus }); if (i % 4 === 2) for (const k of c.slice(1)) tone(next, hz(k), e * .8, { v: .13, dest: mus }); if (m && (beat >> 5) % 3 !== 2) tone(next, hz(m), e * 1.3, { type: 'square', v: .09, dest: mus }); if (i % 2) noise(next, .04, { f: 6500, v: .06, dest: mus }); beat++; next += e; }
}
