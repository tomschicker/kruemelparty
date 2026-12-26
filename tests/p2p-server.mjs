// Ahmt GitHub Pages nach: Unterordner, nur Dateien, Direktverbindung. Vermittler lokal (npm i peer im Ordner PEER)
import { createRequire } from 'node:module'; import { start } from '../server.js'; const { PeerServer } = createRequire(process.env.PEER + '/x.js')('peer');
PeerServer({ port: 9123, path: '/', host: '0.0.0.0' }); await start(8798, { base: '/kruemelparty', ordner: process.env.ORDNER || 'seite', config: { mode: 'p2p', broker: { host: 'localhost', port: 9123, path: '/', secure: false, config: { iceServers: [] } } } }); console.log('bereit');
