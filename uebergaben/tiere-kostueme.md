# Übergabe: TOR – Tiere & Kostüme
**Ziel:** Eigene Haustiere pflegen, danach eigene Hüte, Visiere, Namensschilder und Farben.
**Stand (25.12.2026):** 13 Tiere sind in 1.8.6 eingebaut: Cerby, Simba, Wattson, Brie, Splinter, Cubix, Professor, Pauli, Dillo, Waddels, Shelldon, Kermy, Ashley. Alle sind offline im Spiel bestätigt, online noch nicht. Kostüme sind nur Ideen.
**Entschieden:**
- Stil wie die Tiere aus dem Spiel: dicke dunkle Kontur, weiche Schatten, wenig Kleinteile
- Cubix und Wattson haben kein Gesicht. Cubix und Kermy tragen die Spielerfarbe, auch auf der Kachel
- Brie läuft auf zwei Beinen und hält den Käse, Simba ist rundum zerzaust, Ashley startet nach 20–30 s Stehen
- Augen behalten beim Erschrecken ihre Farbe
- Marienkäfer und Geist verworfen. Eigene Skins nicht geplant (21 Animationen). Das Black des Spiels reicht als Schwarz
**Dateien:** `werkzeuge/haustiere` (Zeichenvorlagen, Ablauf in der README des Repos), `tor-bugfix/bugfix/quellcode/Haustier.cs` (Bildfolgen und Zeiten), `Farbbild.cs` (Einfärben), `Farben.cs`, `HutLader.cs`, `Huete.cs`, `werkzeuge/pruefung/ablauf` (simuliert Bildfolgen, `P.cs` enthält eine Kopie aus `Haustier.cs`).
**So wird gearbeitet:** Entwurf als Bild oder GIF zeigen, dann einbauen. Auf dunkle Kanten und abgeschnittene Teile achten. 7 Bilder je Zeile, 288×224, Boden bei y=208.
**Vorsicht:** Kennungen der Tiere (`pet_tor_…`) nie ändern, das Spiel speichert die Wahl darunter. `Quader.png` und `Frosch.png` sind in Signalfarben und brauchen ungefilterte PNG-Zeilen, das macht `packen.py`.
**Offen (Merkliste, „Aussehen und Bedienung“):** Hüte und Kostüm-Sets zu Cerby, Wattson und Simba, eigene Farbe per Chatbefehl, drei Zusatzfarben. Vorschlag: mit einem Teil von Cerby als Probe anfangen.
**Nächster Schritt:** Mit der Person klären, ob als Nächstes Kostüme oder weitere Tiere drankommen.
