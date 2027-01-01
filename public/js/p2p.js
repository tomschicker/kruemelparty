// Direktverbindung zwischen iPad und Handys (WebRTC). Der PeerJS-Dienst hilft nur beim Finden.
// Beide Klassen verhalten sich wie ein WebSocket, die Raumregeln laufen auf dem iPad.
import config from './config.js'; import { BASIS } from './look.js'; import { Room, ID, MAX_LEN } from './room.js';
// Mehrere Dienste verraten dem Gerät seine eigene Adresse; der Umweg-Server hilft über UDP und über TCP, falls das Netz UDP sperrt
const EIS = { config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: ['eu-0', 'us-0'].flatMap(s => [`turn:${s}.turn.peerjs.com:3478`, `turn:${s}.turn.peerjs.com:3478?transport=tcp`]), username: 'peerjs', credential: 'peerjsp' }], sdpSemantics: 'unified-plan' } };
// Wie weit kommt das Handy? dienst = Vermittler fehlt, suche = Bildschirm antwortet nicht, weg = gefunden, aber keine direkte Verbindung
export const lage = { stand: 'dienst', eigen: new Set(), fremd: new Set(), eis: '' };
const name = code => 'kruemelparty-' + code.toLowerCase(); let lib;
const load = () => lib ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = BASIS + 'vendor/peerjs.min.js'; s.onload = () => ok(window.Peer); s.onerror = () => { lib = null; no(new Error('peerjs')); }; document.head.append(s); });
class Sock {
  readyState = 0;
  open() { if (this.readyState) return; this.readyState = 1; this.onopen?.(); }
  shut(code = 1006) { if (this.readyState === 3) return; this.readyState = 3; this.stop(); this.onclose?.({ code }); }
  close() { this.shut(1000); }
}
let taken = 0;
export class HostSock extends Sock {
  constructor(code, id, key) { super(); this.all = new Set(); const room = this.room = new Room(() => [...this.all]), me = this.me = { info: { role: 'host', id }, send: t => queueMicrotask(() => this.readyState === 1 && this.onmessage?.({ data: t })), close: () => {} };
    if (!window.RTCPeerConnection) { setTimeout(() => this.shut(4100)); return; }
    load().then(Peer => {
      if (this.readyState) return; const p = this.peer = new Peer(name(code), { ...EIS, ...config.broker, token: key }); // gleicher Schlüssel: nach dem Neuladen gehört der Raum wieder uns
      p.on('open', () => { if (this.readyState) return; taken = 0; this.all.add(me); this.open(); room.join(me, key); });
      p.on('connection', c => {
        const pid = c.metadata?.id; if (!ID.test(pid || '')) { c.close(); return; } const s = { info: { role: 'pad', id: pid }, send: t => c.open && c.send(t), close: k => { if (c.open) c.send('!' + k); setTimeout(() => c.close(), 200); } };
        c.on('open', () => { this.all.add(s); room.join(s); }); c.on('data', d => { if (typeof d === 'string' && d.length <= MAX_LEN) room.message(s, d); }); const gone = () => { if (this.all.delete(s)) room.leave(s); }; c.on('close', gone); c.on('error', gone); c.on('iceStateChanged', i => { if (i === 'failed' || i === 'closed') gone(); });
      });
      p.on('disconnected', () => this.again()); // bestehende Handys bleiben verbunden
      p.on('error', e => { if (e.type === 'unavailable-id') { this.shut(++taken > 6 ? 4009 : 1006); if (taken > 6) taken = 0; } else if (!this.readyState) this.shut(); });
    }).catch(() => this.shut());
    this.wake = () => { if (!document.hidden) this.again(); }; document.addEventListener('visibilitychange', this.wake);
  }
  again() { clearTimeout(this.t); if (this.readyState === 1) this.t = setTimeout(() => { if (this.peer.disconnected && !this.peer.destroyed) { try { this.peer.reconnect(); } catch { this.again(); } } }, 1500); }
  send(t) { this.room.message(this.me, t); }
  stop() { clearTimeout(this.t); if (this.wake) document.removeEventListener('visibilitychange', this.wake); this.peer?.destroy(); }
}
let missing = 0;
export class PadSock extends Sock {
  constructor(code, id) { super(); lage.stand = 'dienst'; load().then(Peer => {
    if (this.readyState) return; const p = this.peer = new Peer({ ...EIS, ...config.broker });
    p.on('open', () => { if (this.c || this.readyState) return; const c = this.c = p.connect(name(code), { metadata: { id }, serialization: 'raw', reliable: true }); lage.stand = 'suche'; const schau = () => { const q = c.peerConnection; if (!q) return; lage.eis = q.iceConnectionState; if (q.remoteDescription) lage.stand = 'weg'; for (const [d, S] of [[q.localDescription, lage.eigen], [q.remoteDescription, lage.fremd]]) for (const m of (d?.sdp || '').matchAll(/ typ (\w+)/g)) S.add(m[1]); }; this.uhr = setInterval(schau, 500); c.on('open', () => { missing = 0; this.open(); }); c.on('data', d => { if (typeof d !== 'string') return; if (d[0] === '!') this.shut(+d.slice(1)); else this.onmessage?.({ data: d }); }); c.on('close', () => this.shut()); c.on('error', () => this.shut()); });
    p.on('error', e => { if (e.type === 'peer-unavailable') this.shut(++missing > 5 ? 4004 : 1006); else if (this.readyState !== 1) this.shut(); }); // iPad lädt vielleicht gerade neu
  }).catch(() => this.shut()); }
  send(t) { if (this.c?.open) this.c.send(t); }
  stop() { clearInterval(this.uhr); this.peer?.destroy(); }
}
