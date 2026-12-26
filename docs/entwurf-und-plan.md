# Krümelparty: Entwurf und Plan (25.12.2026)

**Ziel:** Familien-Partyspiel für 2 bis 5 Personen (allein zum Ausprobieren). Das iPad ist der gemeinsame Bildschirm, jedes Handy ein Controller im Browser, ohne App und ohne Anmeldung.

**Freigegeben:** Weg A, die bunte Mischung mit sechs Modi. Verworfen: B, ein großes Actionspiel mit Varianten (mehr Tiefe, aber unfair für Wenigspieler).

## Regeln
| Modus | Kern | Dauer |
|---|---|---|
| Katz und Mäuse | Jeder Mensch ist einmal Katze. Kekse 1 Punkt, großer Käse braucht zwei Mäuse. Gefangene sitzen unter der Tasse, bis sie befreit werden (spätestens nach 12 s frei) | 50 s je Runde |
| Tischkante | Schubsen, der Tisch schrumpft. Wer fällt, wirft vom Rand Zuckerwürfel | 3 Runden |
| Kleckerei | Tischdecke einfärben, Knopf macht einen großen Klecks | 60 s, 2 Runden |
| Tortentransport | Alle kippen das Tablett, die Hälfte muss den Knopf halten, damit die Torte bremst | 3 Tabletts |
| Krakelei | Einer malt, die anderen tippen die Lösung. Ab 3 Personen | jeder malt 1x |
| Wer von uns? | Geheime Abstimmung, Punkte für die Mehrheitsmeinung. Ab 3 Personen | 6 Fragen |

- Einzelspiel oder Partyabend (kurz: 4 Modi, lang: 6). Gesamtwertung nach Platz 5-4-3-2-1, nur unter Menschen.
- Der Computer füllt in Actionmodi auf 5 auf (abschaltbar) und übernimmt, wenn ein Handy weg ist. Dasselbe Handy bekommt seinen Platz zurück.
- iPad quer; hochkant und im Hintergrund pausiert das Spiel.

## Technik
- `public/js/room.js`: Raumregeln, benutzt von `relay/worker.js` (Cloudflare), `server.js` (Heimnetz) und `public/js/p2p.js` (Direktverbindung für GitHub Pages).
- `public/js/logic/*`: Spielregeln ohne Grafik, mit `node --test` geprüft.
- `public/js/host/*`: iPad (three.js, liegt bei). `public/js/pad/*`: Handy (nur HTML).
- Das iPad rechnet das Spiel, Handys schicken nur Eingaben. Fremder Dienst nur bei der Direktverbindung (PeerJS, zum Finden).

## Reihenfolge
1. Vermittlung mit Tests  2. Spielregeln mit Tests  3. iPad-Oberfläche und Handy  4. Ansichten der Modi  5. Durchlauf mit 1 iPad + 5 Handys im echten Browser

## Worauf besonders zu achten ist
- Handy gesperrt oder WLAN weg mitten im Spiel: Computer übernimmt, Platz bleibt.
- iPad neu geladen: gleicher Raum, Spieler und Punkte bleiben.
- Namen mit Sonderzeichen oder HTML: nur als Text anzeigen, höchstens 12 Zeichen.
- Sechstes Handy: freundliche Meldung statt Absturz.
- Raten mit Tippfehlern, Umlauten und Artikel ("der Schneemann") zählt.

## Erweiterung 1.1 (25.12.2026)
Vom Nutzer ausgesucht: Chaosküche (Aufträge rufen, 3 Gerichte), Kekspoker (6 Runden, Einsatz nur Krümel), Merkmenü (6 Bestellungen, 3 bis 8 Speisen), Unter Mäusen (2 x 75 s, 20 Mäuse), Stille Post (alle gleichzeitig, so viele Schritte wie Personen). Partyabend: kurz 4, lang 6 ausgeloste Modi, höchstens ein langes Malspiel.

## Erweiterung 1.4 (26.12.2026)
Zwölf weitere Modi auf Wunsch des Nutzers, Krakelei ab zwei Personen (jeder malt zweimal). Mannschaftsspiele: gleich große Teams, der Computer füllt auf. Fernseher ohne WebGL 2: weiche Schatten, plastische Formen, Bildschärfe steigt selbst, solange es flüssig läuft.
