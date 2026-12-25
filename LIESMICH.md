# Krümelparty

Familien-Partyspiel für 2 bis 5 Personen. Das iPad ist der Bildschirm, jedes Handy ein Controller.

## Zu Hause starten (ohne Veröffentlichung)
1. Auf einem Windows-PC oder Mac [Node.js](https://nodejs.org) installieren.
2. In diesem Ordner ein Terminal öffnen und `node server.js` eingeben. Fragt der Computer nach der Firewall, bitte für das private Netz erlauben.
3. Die angezeigte Adresse (zum Beispiel `http://192.168.178.20:8080`) auf dem iPad in Safari öffnen.
4. Alle Handys ins selbe WLAN, QR-Code scannen, los.

Ohne https kann der Bildschirm von allein dunkel werden. Dann die automatische Sperre auf dem iPad kurz ausschalten.

## Veröffentlichen (Cloudflare)
`npx wrangler deploy`. Danach läuft das Spiel ohne Computer unter einer eigenen Adresse.

## Tests
`npm test` prüft Regeln und Vermittlung. `node tests/e2e.mjs`, `node tests/party.mjs` und `node tests/allein.mjs` spielen im echten Browser (Playwright nötig).
