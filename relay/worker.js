// Cloudflare: liefert die Webseite aus und hält je Spielraum ein Durable Object.
import { DurableObject } from 'cloudflare:workers';
import { Room, parse } from '../public/js/room.js';

const wrap = ws => { // Zustand hängt am Socket, damit er einen Schlaf des Objekts übersteht
  if (ws.kp) return ws.kp;
  const info = ws.deserializeAttachment() || {};
  return ws.kp = { info, send: t => ws.send(t), close: (c, r) => ws.close(c, r), mark: () => ws.serializeAttachment(info) };
};

export class PartyRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.room = new Room(() => ctx.getWebSockets().map(wrap));
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'q'));
    ctx.blockConcurrencyWhile(async () => { this.room.key = (await ctx.storage.get('key')) || null; });
  }
  async fetch(req) {
    const p = parse(req.url), [client, server] = Object.values(new WebSocketPair());
    server.serializeAttachment({ role: p.role, id: p.id });
    this.ctx.acceptWebSocket(server);
    if (this.room.join(wrap(server), p.key) && p.role === 'host') {
      await this.ctx.storage.put('key', p.key);
      await this.ctx.storage.setAlarm(Date.now() + 12 * 3600e3);
    }
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, t) { this.room.message(wrap(ws), t); }
  webSocketClose(ws) { this.room.leave(wrap(ws)); }
  webSocketError(ws) { this.room.leave(wrap(ws)); }
  async alarm() {
    if (this.ctx.getWebSockets().length) return this.ctx.storage.setAlarm(Date.now() + 3600e3);
    await this.ctx.storage.deleteAll(); this.room.key = null;
  }
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith('/ws/')) return env.ASSETS.fetch(req);
    const p = parse(req.url), from = req.headers.get('Origin');
    if (req.headers.get('Upgrade') !== 'websocket' || !p) return new Response('Ungültige Anfrage', { status: 400 });
    if (!from || new URL(from).host !== u.host) return new Response('Nicht erlaubt', { status: 403 });
    return env.ROOMS.get(env.ROOMS.idFromName(p.code)).fetch(req);
  },
};
