// Krümelparty im Heimnetz: node server.js
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Room, parse, MAX_BILD } from './public/js/room.js';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.jpg': 'image/jpeg' };

export function start(port = 8080, { config, base = '', ordner = 'public' } = {}) { // config und base nur für Tests
  const rooms = new Map(), ROOT = join(fileURLToPath(new URL('.', import.meta.url)), ordner);
  const http = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (base) { if (!p.startsWith(base)) throw new Error('außerhalb'); p = p.slice(base.length) || '/'; } if (p.endsWith('/')) p += 'index.html';
      if (config && p.endsWith('/js/config-seite.js')) { res.writeHead(200, { 'Content-Type': TYPES['.js'] }); res.end('window.KP_CONFIG = ' + JSON.stringify(config)); return; }
      const f = normalize(join(ROOT, p)); if (!f.startsWith(ROOT + sep)) throw new Error('außerhalb');
      const body = await readFile(f);
      res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(body);
    } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Nicht gefunden'); }
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_BILD * 4, perMessageDeflate: false });
  http.on('upgrade', (req, sock, head) => {
    const p = parse(req.url); let same = false;
    try { same = new URL(req.headers.origin).host === req.headers.host; } catch { /* fehlt */ }
    if (!p || !same) { sock.destroy(); return; }
    wss.handleUpgrade(req, sock, head, ws => {
      let r = rooms.get(p.code);
      if (!r) { r = { set: new Set() }; r.room = new Room(() => [...r.set]); rooms.set(p.code, r); }
      clearTimeout(r.end);
      const s = { info: { role: p.role, id: p.id }, send: t => ws.send(t), close: (c, w) => ws.close(c, w) };
      r.set.add(s); r.room.join(s, p.key); ws.alive = true;
      ws.on('pong', () => { ws.alive = true; });
      ws.on('message', (d, bin) => { ws.alive = true; if (!bin) r.room.message(s, d.toString()); });
      ws.on('error', () => {});
      ws.on('close', () => { r.set.delete(s); r.room.leave(s); if (!r.set.size) { clearTimeout(r.end); r.end = setTimeout(() => rooms.delete(p.code), r.room.key ? 6 * 3600e3 : 0); r.end.unref(); } });
    });
  });
  const beat = setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) ws.terminate(); else { ws.alive = false; ws.ping(); } } }, 10000); beat.unref();
  return new Promise((ok, no) => { http.once('error', no); http.listen(port, () => ok({ port: http.address().port, close: () => { clearInterval(beat); for (const w of wss.clients) w.terminate(); return new Promise(d => http.close(d)); } })); });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { port } = await start(+process.env.PORT || 8080);
  const ips = Object.values(networkInterfaces()).flat().filter(n => n.family === 'IPv4' && !n.internal).map(n => n.address);
  console.log('\nKrümelparty läuft. Auf dem iPad im selben WLAN in Safari öffnen:\n');
  for (const ip of ips.length ? ips : ['localhost']) console.log(`   http://${ip}:${port}`);
  console.log('\nZum Beenden: Strg + C\n');
}
