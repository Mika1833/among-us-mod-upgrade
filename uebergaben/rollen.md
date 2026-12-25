# Übergabe: TOR – Rollen
**Ziel:** Neue Rollen, Modifier, neutrale Killer und Einstellungen aus der Merkliste auswählen und einbauen.
**Stand (25.12.2026):** Fertig ist nur der Opportunist (seit 1.7.0, offline bestätigt). Alles andere sind Ideen. Neue Rollen warten bis nach den Online-Tests.
**Entschieden:**
- Rollen einzeln nachbauen, fremde Mods laufen vermutlich nicht zusammen mit unserem
- Neutrale Killer: pro Runde höchstens einer, vorher unter den eingeschalteten ausgelost. Zuerst Schalter mit Werwolf und Glitch, dann Plaguebearer und Pelikan
- Basisrollen des Spiels einschalten ist verworfen. „Lighter/Darker“ geht seit 1.7.0 nach echter Helligkeit
- Vorschlag für das erste Paket: Nekomata, Magier und Schrödingers Katze, von der Person noch nicht bestätigt
**Dateien:** Merkliste (alle Rollen mit Aufwand, Einzelheiten, Vorlagen und offenen Fragen), `tor-bugfix/bugfix/quellcode/Opportunist.cs` als Muster für eine eigene Rolle, `Rollen.cs`, `Rollen2.cs`, `Modifikatoren.cs`. Quellcode des Mods liegt nach `werkzeuge/einrichten.sh` in `.werkstatt/torj`.
**Vorsicht:** Die Siegprüfung kennt nur Impostor und Jackal als Killer-Teams. Kills laufen je Rolle über eigenen Code, Schutz und Cooldown-Wirkungen (Guardian Angel, Diseased) müssen einzeln geprüft werden. Deputy ist als Name schon vergeben. Neue Rollen auch bei Draft, Guesser, Shifter und Thief prüfen und neue Knöpfe dem Controller-Chat melden.
**Offen:** die Fragen am Ende der Merkliste, dazu Jester im Schacht, erster Cooldown und Hilfe-Menü.
**Nächster Schritt:** Nach den Online-Tests das erste Paket mit der Person aussuchen.
