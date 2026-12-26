# among-us-mod-upgrade

Fix-Mod für The Other Roles 4.8.1 (Among Us 2026.12.1), Test-Bots und der Discord-Bot cl4p_tp.

| Ordner | Inhalt |
|---|---|
| `tor-bugfix/bugfix` | TorBugfix, aktuell **1.8.9**: Quellcode, fertige Tierbilder, Anleitung |
| `tor-bugfix/test-bots` | Test-Bots zum Alleinspielen und die Testeinstellungen |
| `cl4p_tp` | Discord-Bot, Server-Aufbau und Statistik-Mod (zurückgestellt) |
| `werkzeuge/haustiere` | Zeichenvorlagen der Tiere |
| `werkzeuge/doku` | erzeugt Testplan, Änderungsliste und Durchgangs-Codes |
| `werkzeuge/pruefung` | Prüfprogramme für den Bau |
| `werkzeuge/skill` | Claude-Skill „uebergabe“ |
| `uebergaben` | Einstieg für neue Chats, eine Datei je Thema |

## Bauen
Braucht Linux, .NET-SDK 10, Python 3 mit Pillow, Node mit Playwright, git, curl, zip und unzip.

1. `werkzeuge/einrichten.sh` holt einmalig The Other Roles, die Spiel-Schnittstellen und .NET 6 nach `.werkstatt/`.
2. `werkzeuge/bau.sh` baut `TorBugfix.dll` und prüft sie. Sechs Zeilen mit `FEHLT` sind ein bekannter Fehlalarm.
3. `werkzeuge/paket.sh` legt das fertige Paket samt Zip in `ausgabe/` ab.

Fertige DLLs und Zips liegen nicht im Repo, sie entstehen mit diesen Schritten neu.

Neue Fassung: Nummer in `TorBugfix.csproj`, `Plugin.cs`, `ANLEITUNG-BUGFIX.md`, `werkzeuge/doku/doku.py` und `werkzeuge/doku/ansicht.js` ändern.

## Tiere zeichnen
In `werkzeuge/haustiere`: `python3 neu4/bau.py [stil nager eule grab drei frosch-signal phoenix]` zeichnet neu, `python3 neu4/brie.py` zeichnet Brie
(im Spiel ist `Brie-auf`). Cubix und Wattson zeichnet `node end/cubix.js` und `node end/wattson.js`. `python3 neu5/bau.py` zeichnet darauf aufbauend die acht nach dem Test von 1.8.6 überarbeiteten Tiere: Cerby, Simba, Wattson, Brie, Professor, Pauli, Dillo und Ashley. Glitch zeichnet `python3 technik/glitch.py`, Orbit, Flimmer, Duplex, Strawberry Pi, Quassel und Argus `node technik/technik.js`. Danach übernimmt `python3 packen.py` die Bilder in den Quellcode.
`neu4/bau.py` ändert die Vorlagen aus `end/`, deshalb Änderungen dort eintragen und nicht in den erzeugten `neu4/*.js`. Für die acht Tiere stehen Änderungen in `neu5/bau.py`.

## Stand
- Alle sieben Offline-Durchgänge sind mit 1.7.0 bestanden. 1.8.8 ist offline bestätigt. 1.8.9 mit sieben Technik-Tieren ist gebaut, aber noch nicht im Spiel getestet. Online ist noch nichts getestet.
- Alles, was nur online geht, ist offen. Online brauchen alle dieselbe `TorBugfix.dll`.
- Geprüft wird gegen die Schnittstellen von 2026.9.29, neuere gibt es bisher nicht öffentlich.

Offen:
- Der Portal-Sprung kann bei einem starken Ruckler ausfallen.
- Die Ursache des Absturzes beim ersten Laden der Hüte ist nur vermutet, ein Fix ist drin.
- Warum der Draft einmal hängen blieb, ist ungeklärt. Vermutet wird der verlorene Fensterfokus.
- ESC als Taste für die Einstellungen ändern: Erst im Spiel nachsehen, ob es das schon gibt.
- Statistik und Discord-Anbindung sollen später eine eigene DLL werden. Wo der Bot läuft, ist offen.
