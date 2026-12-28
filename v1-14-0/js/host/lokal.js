// Mitspielen am Hauptgerät ohne Handy: Die Handyseite läuft in einem eingebetteten Rahmen über dem Spielfeld
import { TV } from './fern.js';
export const LOKAL = 'lokal00000', MOEGLICH = !TV;
// Wo und wie groß die Bedienung liegt; nicht genannte Seiten (Warten, Bereit, Start) bleiben unsichtbar
const PLATZ = { join: 'l-mitte', stick: 'l-flug', draw: 'l-gross', text: 'l-oben', tippen: 'l-oben l-klein', guess: 'l-seite', opts: 'l-unten', panto: 'l-unten', pfeile: 'l-flug', bombe: 'l-gross', anleitung: 'l-gross', zahl: 'l-unten', gebot: 'l-unten', poker: 'l-unten', koch: 'l-unten', menue: 'l-unten', regler: 'l-unten', karte: 'l-gross', ordnen: 'l-unten', paare: 'l-unten', stopp: 'l-unten', anteil: 'l-unten' };
let fenster = null;
export function oeffnen(von, gast) { window.kpLokal = { von }; if (fenster) { von({ a: 'hi' }); return; } fenster = document.createElement('iframe'); fenster.id = 'lokal'; fenster.title = 'Bedienung am iPad'; fenster.hidden = true; fenster.src = 'pad/?lokal' + (gast ? '&gast' : ''); document.body.append(fenster); }
export function schliessen() { fenster?.remove(); fenster = null; }
export const rahmen = () => fenster;
export function an(d) { if (!fenster) return; if (d.s) { const p = PLATZ[d.s]; fenster.hidden = !p; fenster.className = p || ''; } fenster.contentWindow?.kpEmpfang?.(d); }
