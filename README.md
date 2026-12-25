# Krümelparty

Familien-Partyspiel für 2 bis 5 Personen. Das iPad ist der Bildschirm, jedes Handy ein Controller.

**Spielen:** https://tomschicker.github.io/kruemelparty/ auf dem iPad in Safari öffnen, dann mit den Handys den QR-Code scannen.

## Modi
Katz und Mäuse, Tischkante, Kleckerei, Tortentransport, Krakelei*, Wer von uns?*, Chaosküche, Kekspoker, Merkmenü, Unter Mäusen und Stille Post*. Mit * ab drei Personen, die anderen ab zwei. Ein Partyabend lost vier oder sechs davon aus.

## Zu Hause starten (ohne Veröffentlichung)
1. Auf einem Windows-PC oder Mac [Node.js](https://nodejs.org) installieren.
2. In diesem Ordner ein Terminal öffnen und `node server.js` eingeben. Fragt der Computer nach der Firewall, bitte für das private Netz erlauben.
3. Die angezeigte Adresse (zum Beispiel `http://192.168.178.20:8080`) auf dem iPad in Safari öffnen.
4. Alle Handys ins selbe WLAN, QR-Code scannen, los.

Ohne https kann der Bildschirm von allein dunkel werden. Dann die automatische Sperre auf dem iPad kurz ausschalten.

## Im Internet
- **GitHub Pages:** `./seite.sh` baut die Webseite in den Ordner `seite`, sie liegt im Zweig `gh-pages`. iPad und Handys sprechen dort direkt miteinander. Der öffentliche Dienst von [PeerJS](https://peerjs.com) hilft beim Finden und sieht dabei Raumcode und IP-Adressen. Am besten sind alle Geräte im selben WLAN, kein Gast-WLAN.
- **Cloudflare:** `npx wrangler deploy` nutzt stattdessen einen eigenen Vermittler.

## Tests
`npm test` prüft Regeln und Vermittlung. `node tests/e2e.mjs`, `node tests/party.mjs` und `node tests/allein.mjs` spielen im echten Browser (Playwright nötig).
