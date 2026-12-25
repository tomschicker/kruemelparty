import test from 'node:test'; import assert from 'node:assert/strict';
import { WebSocket } from 'ws'; import { start } from '../server.js'; import { Room, parse } from '../public/js/room.js';
const K = 'schluessel01', open = (port, code, role, id, key = K, origin) => new Promise(ok => {
  const ws = new WebSocket(`ws://localhost:${port}/ws/${code}?role=${role}&id=${id}&key=${key}`, { origin: origin || `http://localhost:${port}` });
  const c = { ws, got: [], closed: null, wait: async f => { for (let i = 0; i < 200; i++) { const m = c.got.find(f); if (m) return m; await new Promise(r => setTimeout(r, 10)); } throw new Error('Nachricht fehlt: ' + f); }, end: () => new Promise(r => c.closed ? r(c.closed) : ws.on('close', x => r(x))) };
  ws.on('message', d => { const t = d.toString(); c.got.push(t === 'q' ? { t: 'q' } : JSON.parse(t)); }); ws.on('close', x => { c.closed = x; ok(c); }); ws.on('error', () => { c.closed ??= 1; ok(c); }); ws.on('open', () => ok(c));
});
const with_ = f => async () => { const s = await start(0); try { await f(s.port); } finally { await s.close(); } };
test('Nachrichten gehen in beide Richtungen, gezielt und an alle', with_(async p => {
  const h = await open(p, 'ABCD', 'host', 'host00001'), a = await open(p, 'ABCD', 'pad', 'pad000001'), b = await open(p, 'ABCD', 'pad', 'pad000002');
  await h.wait(m => m.t === 'join' && m.id === 'pad000002');
  a.ws.send('{"d":{"x":1}}'); assert.deepEqual((await h.wait(m => m.t === 'm')).from, 'pad000001');
  h.ws.send('{"to":"pad000002","d":"nur b"}'); h.ws.send('{"to":"*","d":"alle"}');
  await a.wait(m => m.d === 'alle'); await b.wait(m => m.d === 'nur b'); assert.ok(!a.got.some(m => m.d === 'nur b'));
  a.ws.send('p'); await a.wait(m => m.t === 'q');
}));
test('Handy ohne Raum wird mit 4004 abgewiesen', with_(async p => assert.equal(await (await open(p, 'ABCD', 'pad', 'pad000001')).end(), 4004)));
test('Fremdes iPad bekommt den Raum nicht, das eigene nach Neuladen schon', with_(async p => {
  const h = await open(p, 'ABCD', 'host', 'host00001'), a = await open(p, 'ABCD', 'pad', 'pad000001');
  assert.equal(await (await open(p, 'ABCD', 'host', 'host00002', 'anderer00')).end(), 4009);
  h.ws.close(); await a.wait(m => m.t === 'host' && m.on === false);
  const h2 = await open(p, 'ABCD', 'host', 'host00001'); assert.deepEqual((await h2.wait(m => m.t === 'pads')).ids, ['pad000001']);
}));
test('Gleiches Handy zweimal: alte Verbindung geht, kein Abmelden', with_(async p => {
  const h = await open(p, 'ABCD', 'host', 'host00001'), a = await open(p, 'ABCD', 'pad', 'pad000001'); await open(p, 'ABCD', 'pad', 'pad000001');
  assert.equal(await a.end(), 4000); await new Promise(r => setTimeout(r, 60)); assert.ok(!h.got.some(m => m.t === 'leave'));
}));
test('Fremde Webseiten kommen nicht herein', with_(async p => { const c = await open(p, 'ABCD', 'host', 'host00001', K, 'https://boese.example'); assert.ok(c.closed); }));
test('Neuntes Gerät ist zu viel, Unsinn und Fluten werden geschluckt', () => {
  const all = [], mk = (role, id) => { const s = { info: { role, id }, out: [], send: t => s.out.push(t), close: c => { s.code = c; } }; all.push(s); return s; }, r = new Room(() => all);
  const h = mk('host', 'h'); r.join(h, 'k'); for (let i = 0; i < 8; i++) assert.ok(r.join(mk('pad', 'p' + i)));
  const x = mk('pad', 'p9'); assert.equal(r.join(x), false); assert.equal(x.code, 4008);
  const a = all[1], n = h.out.length; for (const t of ['{', 'null', '5', 'x'.repeat(9000)]) r.message(a, t, 0); assert.equal(h.out.length, n);
  for (let i = 0; i < 500; i++) r.message(a, '{"d":1}', 0); assert.ok(h.out.length - n <= 120);
});
test('Adresse wird streng gelesen', () => { assert.equal(parse('/ws/AB?role=pad&id=pad000001'), null); assert.equal(parse('/ws/ABCD?role=boss&id=pad000001'), null); assert.equal(parse('/ws/ABCD?role=pad&id=pad000001').code, 'ABCD'); });
