# Übergabe: TOR – Tiere & Kostüme
**Ziel:** Eigene Haustiere pflegen, danach eigene Hüte, Visiere, Namensschilder und Farben.
**Stand (25.12.2026):** 13 Tiere sind in 1.8.6 eingebaut: Cerby, Simba, Wattson, Brie, Splinter, Cubix, Professor, Pauli, Dillo, Waddels, Shelldon, Kermy, Ashley. Acht davon sind in 1.8.7 neu gezeichnet. Alle sind mit 1.8.8 offline im Spiel bestätigt, online noch nicht. Nach 1.8.8 kamen fünf Technik-Tiere dazu, noch nicht im Spiel getestet: Glitch, Orbit, Flimmer, Duplex, Strawberry Pi. Kostüme sind nur Ideen.
**Entschieden:**
- Stil wie die Tiere aus dem Spiel: dicke dunkle Kontur, weiche Schatten, wenig Kleinteile
- Cubix und Wattson haben kein Gesicht. Cubix und Kermy tragen die Spielerfarbe, auch auf der Kachel
- Brie läuft auf zwei Beinen und hält den Käse, Simba ist rundum zerzaust, Ashley startet nach 20–30 s Stehen
- Überarbeitet nach 1.8.6 (`werkzeuge/haustiere/neu5/bau.py`): Cerby mit lunzendem hinteren Kopf und drei Halsbändern, Simba mit langem Fell, Wattson mit orangen Händen und Füßen, Brie mit der hinteren Pfote hinter dem Käse, Pauli mit stumpfer Schnauze und Lampe, die beim Reinspringen an- und nach dem Auftauchen ausgeht, Dillo mit Punkten am ganzen Panzer, Professor und Ashley höher und mit Schatten
- Technik-Tiere (`werkzeuge/haustiere/technik`): Glitch ist ein Pixel-Käfer in der Gegenfarbe des Spielers (`Farbbild.Gegenfarbe`, bei Weiß, Grau und Schwarz grün) und stürzt nach 20–30 s Stehen ab. Duplex behält das Gesicht. Der Name ist Strawberry Pi, ohne das echte Logo
- Keine Schrift in Tierbilder, sie stünde beim Blick nach links vermutlich spiegelverkehrt
- Augen behalten beim Erschrecken ihre Farbe
- Marienkäfer und Geist verworfen. Eigene Skins nicht geplant (21 Animationen). Das Black des Spiels reicht als Schwarz
**Dateien:** `werkzeuge/haustiere` (Zeichenvorlagen, Ablauf in der README des Repos), `tor-bugfix/bugfix/quellcode/Haustier.cs` (Bildfolgen und Zeiten), `Farbbild.cs` (Einfärben), `Farben.cs`, `HutLader.cs`, `Huete.cs`, `werkzeuge/pruefung/ablauf` (simuliert Bildfolgen, `P.cs` enthält eine Kopie aus `Haustier.cs`).
**So wird gearbeitet:** Entwurf als Bild oder GIF zeigen, dann einbauen. Auf dunkle Kanten und abgeschnittene Teile achten. 7 Bilder je Zeile, 288×224, Boden bei y=208. Professor und Ashley haben 288×264, oben 40 mehr zum Fliegen (`Flughoehe` in `Haustier.cs`).
**Vorsicht:** Ein Bild ist im Spiel ein Rechteck, den leeren Rand misst `werkzeuge/haustiere/raender.py` bei jedem `bau.sh` und schreibt ihn nach `Raender.cs`. Neue Bögen mit 264 Höhe dort eintragen. Kennungen der Tiere (`pet_tor_…`) nie ändern, das Spiel speichert die Wahl darunter. `Quader.png`, `Frosch.png` und `Glitch.png` sind in Signalfarben und brauchen ungefilterte PNG-Zeilen, das macht `packen.py`.
**Offen (Merkliste, „Aussehen und Bedienung“):** Hüte und Kostüm-Sets zu Cerby, Wattson und Simba, eigene Farbe per Chatbefehl, drei Zusatzfarben. Vorschlag: mit einem Teil von Cerby als Probe anfangen.
**Nächster Schritt:** Fragen, ob die fünf Technik-Tiere im Spiel passen, vor allem ob Flimmer und Duplex beim Tod des Besitzers das Trauerbild zeigen. Danach mit der Person klären, ob als Nächstes Kostüme oder weitere Tiere drankommen.
