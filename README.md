# Krümelparty

Familien-Partyspiel für 2 bis 5 Personen. Das iPad ist der Bildschirm, jedes Handy ein Controller.

**Spielen:** https://tomschicker.github.io/kruemelparty/ auf dem iPad in Safari öffnen, dann mit den Handys den QR-Code scannen.

**Kein Handy zur Hand?** „Am iPad mitspielen“ auf der Startseite legt die Steuerung direkt auf das Spielfeld, für eine Person, allein gegen den Computer oder zusammen mit Handys.

## Modi (47)
**Tortenreise:** das große Brettspiel mit allen Minispielen, auf zwei Inseln: Süßland und Geisterschloss

**Krümel-Olympiade:** fünf Sportspiele hintereinander, mit Eröffnung, Medaillenspiegel und Siegerehrung

**Sport:** Tortenboden-Tennis, Keks-Kegeln, Donut-Basketball, Skispringen, Eisstockschießen, Tauziehen, Wellenreiten, Tischfußball, Zuckerhockey, Minigolf, Seifenkisten, Völkerball

**Party:** Stopptanz, Reise nach Jerusalem, Angelteich, Tanzmatte, Tortenschlacht, Heiße Kartoffel, Kissenburg, Schatzsuche im Dunkeln, Tischkante, Hindernislauf, Kleckerei, Finger weg!

**Teams:** Bombenentschärfer, Fahnenklau, Zu zweit im Kostüm, Bankraub der Mäuse, Katz und Mäuse, Riesenalarm, Orangenlawine, Tortentransport, Chaosküche, Pantomime*, Unter Mäusen

**Köpfchen:** Schätzmeister, Musik-Raten, Wahr oder Quatsch, Gleicher Gedanke, Flunkerrunde*, Wer von uns?*, Krakelei, Stille Post*, Krümeldieb*, Kekspoker, Tortenauktion, Merkmenü

Mit * ab drei Personen, die anderen ab zwei. Ein Partyabend lost vier oder sechs Modi aus.

## Jedes Mal anders, und jeder kann gewinnen
Bewegungsspiele ziehen vor jeder Partie einen Schauplatz, eine Variante und oft eine Sonderregel (zum Beispiel Glatteis, Sturm, Wundertüten). Auch die ruhigen Spiele wechseln: „Blinder Keks“ beim Poker, „Ohne Worte“ beim Krümeldieb, „Bloß nicht gleich!“ bei den Gedanken. Nichts wiederholt sich, bevor alles andere dran war.

**Bankraub der Mäuse:** Die Wache sieht Mäuse nur in ihrem Lichtkegel. Die Diebe sehen alles auf dem eigenen Gerät; Handys, die nur Controller sind, bekommen eine kleine Karte.

**Rückenwind:** Wer seltener gewinnt, bekommt etwas Tempo und Bonuspunkte, die im Ergebnis offen dabeistehen. Abschalten geht auf der Startseite. Mit dem Plus neben einem Namen bekommt jemand dauerhaft Extra-Hilfe, etwa kleinere Kinder.

## Am Fernseher
Die Seite läuft auch im Browser eines Fernsehers. Bei Android TV einen Browser aus dem Play Store installieren, zum Beispiel TV Bro, und die Adresse oben öffnen. Bedient wird mit der Fernbedienung (Pfeile, OK, Zurück für Pause) oder vom ersten verbundenen Handy aus. Für den Ton einmal „Ton einschalten“ drücken. Alte Browser bekommen automatisch das Bündel aus `public/alt`, das `node alt.mjs` baut. Auf schwachen Geräten senkt das Spiel die Grafik von selbst. Kann der Grafikchip kein WebGL 2, nutzt es WebGL 1, und ganz ohne WebGL zeichnet `flach.js` die Szene in 2D. Von Hand geht das mit „Einfache Grafik“ auf der Startseite. Welche Technik läuft, steht klein unter dem Code.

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
`npm test` prüft Regeln und Vermittlung. `node tests/e2e.mjs`, `node tests/party.mjs` `node tests/allein.mjs`, `node tests/quer.mjs` und `node tests/tv.mjs` spielen im echten Browser (Playwright nötig).
