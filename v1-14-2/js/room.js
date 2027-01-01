// Raumregeln, unabhängig von der Plattform. Ein "Socket" braucht send(text), close(code, grund) und info {role,id}.
export const CODE = /^[A-HJ-NP-Z]{4}$/;
export const ID = /^[a-z0-9]{8,32}$/;
export const MAX_PADS = 8, MAX_LEN = 8192, MAX_BILD = 65536, RATE = 120;

export class Room {
  // sockets(): alle offenen Verbindungen; key/setKey: gespeicherter Schlüssel des iPads
  constructor(sockets) { this.sockets = sockets; this.key = null; this.rate = new Map(); }
  live(role) { return this.sockets().filter(s => !s.info.dead && (!role || s.info.role === role)); }
  put(s, o) { try { s.send(JSON.stringify(o)); } catch { /* Verbindung ist gerade weg */ } }
  drop(s, code, why) { s.info.dead = true; s.mark?.(); try { s.close(code, why); } catch { /* schon zu */ } }

  // Prüft und nimmt auf. Liefert false, wenn abgelehnt.
  join(s, key) {
    const { role, id } = s.info, others = r => this.live(r).filter(o => o !== s);
    if (role === 'host') {
      if (this.key && this.key !== key) { this.drop(s, 4009, 'taken'); return false; }
      this.key = key;
      for (const o of others('host')) this.drop(o, 4000, 'replaced');
      this.put(s, { t: 'pads', ids: others('pad').map(p => p.info.id) });
      for (const p of others('pad')) this.put(p, { t: 'host', on: true });
      return true;
    }
    if (!this.key) { this.drop(s, 4004, 'no room'); return false; }
    const pads = others('pad');
    if (new Set(pads.filter(p => p.info.id !== id).map(p => p.info.id)).size >= MAX_PADS) { this.drop(s, 4008, 'full'); return false; }
    for (const o of pads) if (o.info.id === id) this.drop(o, 4000, 'replaced');
    const h = others('host')[0];
    this.put(s, { t: 'host', on: !!h });
    if (h) this.put(h, { t: 'join', id });
    return true;
  }
  message(s, text, now = Date.now()) {
    if (s.info.dead || typeof text !== 'string' || text.length > (s.info.role === 'host' ? MAX_BILD : MAX_LEN)) return;
    if (text === 'p') { try { s.send('q'); } catch { /* weg */ } return; }
    let m; try { m = JSON.parse(text); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (s.info.role === 'host') {
      for (const p of this.live('pad')) if (m.to === '*' || m.to === p.info.id) this.put(p, { t: 'm', d: m.d });
      return;
    }
    const r = this.rate.get(s) || { t: now, n: 0 };
    if (now - r.t >= 1000) { r.t = now; r.n = 0; }
    this.rate.set(s, r); if (++r.n > RATE) return;
    const h = this.live('host')[0]; if (h) this.put(h, { t: 'm', from: s.info.id, d: m.d });
  }
  leave(s) {
    this.rate.delete(s); if (s.info.dead) return; s.info.dead = true;
    if (s.info.role === 'host') { if (!this.live('host').some(o => o !== s)) for (const p of this.live('pad')) this.put(p, { t: 'host', on: false }); return; }
    const h = this.live('host')[0]; if (h) this.put(h, { t: 'leave', id: s.info.id });
  }
}

// Liest /ws/CODE?role=..&id=..&key=.. ; null bei Unsinn
export function parse(url) {
  const u = new URL(url, 'http://x'), m = /^\/ws\/([A-Z]{4})$/.exec(u.pathname);
  const role = u.searchParams.get('role'), id = u.searchParams.get('id') || '', key = u.searchParams.get('key') || '';
  if (!m || !CODE.test(m[1]) || !ID.test(id) || (role !== 'host' && role !== 'pad') || (role === 'host' && !ID.test(key))) return null;
  return { code: m[1], role, id, key };
}
