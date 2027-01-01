import config from './config.js'; import { HostSock, PadSock, lage } from './p2p.js';
// Erklärt beim Warten, woran es hängt: [Überschrift, Schritte, Technikzeile]
export function hilfe(code) {
  const A = /Android/.test(navigator.userAgent), B = /SamsungBrowser/.test(navigator.userAgent) ? 'Samsung Internet' : 'Chrome', N = A ? [`Öffne am Handy: Einstellungen, Apps, ${B}, Berechtigungen, „Geräte in der Nähe“ und tippe auf Zulassen`, 'Lade danach diese Seite neu', 'Klappt es nicht? Schalte das WLAN am Handy aus und versuche es mit mobilen Daten', 'Sonst: dasselbe WLAN wie der Bildschirm, kein Gast-WLAN, VPN aus'] : null; // ab Android 17 braucht der Browser dafür eine eigene Erlaubnis
  const T = { dienst: ['Keine Verbindung ins Internet', ['Ist das Handy online?', 'Schalte VPN und Werbeblocker kurz aus', 'Lade die Seite neu']], suche: ['Der Bildschirm antwortet nicht', [`Steht dort wirklich der Code ${code}?`, 'Ist Krümelparty am Bildschirm noch geöffnet?', 'Lade die Seite am Bildschirm neu und scanne den Code noch einmal']], weg: ['Bildschirm gefunden, aber euer Netz lässt die Geräte nicht zueinander', N || ['Nimm dasselbe WLAN wie der Bildschirm, kein Gast-WLAN', 'Schalte mobile Daten und VPN kurz aus', 'Erlaube deinem Browser in den Einstellungen den Zugriff auf Geräte in der Nähe (lokales Netzwerk)', 'Lade danach diese Seite neu']] }[lage.stand];
  return [...T, `Technik: ${lage.stand}, ${[...lage.eigen].join('+') || 'keine'} / ${[...lage.fremd].join('+') || 'keine'}, ${lage.eis || '–'}`];
}
// Verbindung zum Vermittler mit Selbstheilung. on: {open, msg, down, fatal}
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
export const newId = () => rnd(16);
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[b % 24]).join('');
export const store = { // Speicher kann gesperrt sein (privates Surfen)
  get(k, s = localStorage) { try { return s.getItem('kp-' + k); } catch { return null; } },
  set(k, v, s = localStorage) { try { s.setItem('kp-' + k, v); } catch { /* egal */ } },
};
export class Link {
  constructor(code, role, id, key, on) { Object.assign(this, { code, role, id, key, on, tries: 0, up: false, dead: false }); this.go();
    this.beat = setInterval(() => { if (!this.up) return; if (performance.now() - this.seen > 9000) { this.lost(); return; } this.ws.send('p'); }, 3000);
    const wake = () => { if (!document.hidden && !this.up && !this.dead) { clearTimeout(this.timer); this.go(); } };
    document.addEventListener('visibilitychange', wake); addEventListener('online', wake); addEventListener('pageshow', wake);
  }
  go() {
    if (this.dead || (this.ws && this.ws.readyState < 2 && !this.gone)) return; this.gone = false;
    const ws = this.ws = config.mode === 'p2p' ? (this.role === 'host' ? new HostSock(this.code, this.id, this.key) : new PadSock(this.code, this.id)) : new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${this.code}?role=${this.role}&id=${this.id}${this.key ? '&key=' + this.key : ''}`);
    const slow = setTimeout(() => { if (ws.readyState === 0) this.lost(ws); }, config.mode === 'p2p' ? (this.role === 'pad' ? 25000 : 12000) : 7000);
    ws.onopen = () => { clearTimeout(slow); if (ws !== this.ws) return; this.seen = performance.now(); this.up = true; this.on.open?.(); };
    ws.onmessage = e => { if (ws !== this.ws) return; this.seen = performance.now(); this.tries = 0; if (e.data === 'q') return; let m; try { m = JSON.parse(e.data); } catch { return; } this.on.msg(m); };
    ws.onclose = e => { clearTimeout(slow); if (ws !== this.ws || this.gone) return; if (e.code >= 4000 && e.code <= 4100) { this.up = false; this.dead = true; clearInterval(this.beat); this.on.fatal?.(e.code); return; } this.lost(ws); };
  }
  lost(ws = this.ws) { if (ws !== this.ws || this.dead) return; const was = this.up; this.up = false; this.gone = true; try { ws.close(); } catch { /* zu */ } if (was) this.on.down?.(); clearTimeout(this.timer); this.timer = setTimeout(() => this.go(), Math.min(4000, 300 * 2 ** this.tries++)); }
  send(o) { if (this.up && this.ws.readyState === 1) this.ws.send(JSON.stringify(o)); }
  end() { this.dead = true; clearInterval(this.beat); try { this.ws.close(); } catch { /* zu */ } }
}
