# Übergabe: TOR – Tests & Pakete
**Ziel:** Fassungen der Fix-Mod testen lassen, Fehler beheben, fertige Zips bauen.
**Stand (25.12.2026):** 1.8.7 brachte acht neu gezeichnete Tiere. Im Test ruckelte das Spiel beim ersten Auswählen eines Tiers. 1.8.8 soll das beheben (Bilder als Rechteck ohne Umriss, Einfärben im Hintergrund), ist gebaut, aber noch nicht im Spiel getestet. Die Ladezeiten stehen in der `LogOutput.log` in den Zeilen mit „Haustier:“. 1.8.6 ist offline im Spiel bestätigt, auch Cubix mit Morphling und Camouflager. Alle sieben Offline-Durchgänge sind mit 1.7.0 bestanden, die Korrekturen bis 1.7.5 offline bestätigt. Das neu gebaute Komplettpaket (The Other Roles 4.8.1 mit TorBugfix 1.8.6) startet in einer frischen Kopie sauber. Online ist noch nichts getestet.
**Entschieden:** Erst Online-Tests ohne Voicechat, dann neue Funktionen. Schwarzer Bildschirm aus der Fehlerliste wird ignoriert.
**Dateien:** `tor-bugfix/bugfix/ANLEITUNG-BUGFIX.md` (alle Änderungen), `werkzeuge/doku/doku.py` (Testplan und Änderungsliste), `werkzeuge/paket.sh` (Zip nach `ausgabe/`), `tor-bugfix/test-bots` (F5 Bot dazu, F7 Runde beenden, F8 Meeting, F9/F10 Spieler wechseln, F11 Bots weg).
**Veröffentlichen:** Repo `Mika1833/tor-bugfix` (angelegt als privat, die Person stellt es selbst öffentlich) mit Quellcode, Lizenz und Anleitungen, ohne Test-Bots und Übergaben. Bei neuer Fassung dort nachziehen. Releases darf Claude nicht anlegen (403), das macht die Person von Hand: Tag `v1.8.6`, als Vorabversion, mit dem kleinen Zip `TorBugfix-1.8.6.zip` (DLL, Anleitungen, Lizenz, Quellcode). The Other Roles wird dort nur verlinkt. Beide Zips sind von Hand gepackt, `paket.sh` baut nur das Testpaket.
**Vorsicht:** Online brauchen alle dieselbe DLL. Bei Fehlern zuerst nach `BepInEx/LogOutput.log` fragen, bevor das Spiel neu startet.
**Offen:**
- Portal-Sprung kann bei starkem Ruckler ausfallen
- Hut-Absturz beim ersten Start: Fix drin, Ursache nur vermutet. Ein Erststart mit 1.8.6 lief sauber
- Draft blieb einmal hängen: Ursache ungeklärt, vielleicht verlorener Fensterfokus
- Haustiere mit Morphling, Camouflager und echten Mitspielern (offline in Ordnung)
**Nächster Schritt:** Rückmeldung zu 1.8.8 und zum Probebau 4.9.0 abwarten (The Other Roles und Bugfix in einer DLL, `werkzeuge/probebau/bau.sh`). Dann Release `v1.8.6` durch die Person, dann erster Online-Test ohne Voicechat.
