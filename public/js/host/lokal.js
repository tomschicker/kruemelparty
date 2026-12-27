// Mitspielen am Hauptgerät ohne Handy: Die Handyseite läuft in einem eingebetteten Rahmen über dem Spielfeld
import { TV } from './fern.js';
export const LOKAL = 'lokal00000', MOEGLICH = !TV;
// Wo und wie groß die Bedienung liegt; nicht genannte Seiten (Warten, Bereit, Start) bleiben unsichtbar
const PLATZ = { join: 'l-mitte', stick: 'l-flug', draw: 'l-gross', text: 'l-oben', tippen: 'l-oben l-klein', guess: 'l-seite', opts: 'l-unten', zahl: 'l-unten', gebot: 'l-unten', poker: 'l-unten', koch: 'l-unten', menue: 'l-unten' };
let rahmen = null;
export function oeffnen(von) { window.kpLokal = { von }; if (rahmen) { von({ a: 'hi' }); return; } rahmen = document.createElement('iframe'); rahmen.id = 'lokal'; rahmen.title = 'Bedienung am iPad'; rahmen.hidden = true; rahmen.src = 'pad/?lokal'; document.body.append(rahmen); }
export function schliessen() { rahmen?.remove(); rahmen = null; }
export function an(d) { if (!rahmen) return; if (d.s) { const p = PLATZ[d.s]; rahmen.hidden = !p; rahmen.className = p || ''; } rahmen.contentWindow?.kpEmpfang?.(d); }
