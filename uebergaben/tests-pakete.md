# Übergabe: TOR – Tests & Pakete
**Ziel:** Fassungen der Fix-Mod testen lassen, Fehler beheben, fertige Zips bauen.
**Stand (25.12.2026):** 1.8.6 ist offline im Spiel bestätigt, auch Cubix mit Morphling und Camouflager. Alle sieben Offline-Durchgänge sind mit 1.7.0 bestanden, die Korrekturen bis 1.7.5 offline bestätigt. Online ist noch nichts getestet.
**Entschieden:** Erst Online-Tests ohne Voicechat, dann neue Funktionen. Schwarzer Bildschirm aus der Fehlerliste wird ignoriert.
**Dateien:** `tor-bugfix/bugfix/ANLEITUNG-BUGFIX.md` (alle Änderungen), `werkzeuge/doku/doku.py` (Testplan und Änderungsliste), `werkzeuge/paket.sh` (Zip nach `ausgabe/`), `tor-bugfix/test-bots` (F5 Bot dazu, F7 Runde beenden, F8 Meeting, F9/F10 Spieler wechseln, F11 Bots weg).
**Vorsicht:** Online brauchen alle dieselbe DLL. Bei Fehlern zuerst nach `BepInEx/LogOutput.log` fragen, bevor das Spiel neu startet.
**Offen:**
- Portal-Sprung kann bei starkem Ruckler ausfallen
- Hut-Absturz beim ersten Start: Fix drin, Ursache nur vermutet
- Draft blieb einmal hängen: Ursache ungeklärt, vielleicht verlorener Fensterfokus
- Haustiere mit Morphling, Camouflager und echten Mitspielern (offline in Ordnung)
**Nächster Schritt:** Erster Online-Test ohne Voicechat.
