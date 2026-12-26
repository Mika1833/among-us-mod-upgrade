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

## Neu am 26.12.2026: zwei Bahn-Rollen, gewünscht im Chat „TOR – Map-Skins“
**Stand:** Nur beschrieben, noch nichts gebaut. Die Person will beide als Crewmate-Rollen nach dem Muster der vorhandenen, mit Einstellungen in der Lobby. Die Bahn-Optik für Mira liegt auf dem Branch `claude/mira-bahn` und ist noch nicht auf `main` und nicht im Spiel getestet. Darauf aufbauen, wegen der gemeinsamen Hilfen.

**TÜV-Prüfer**
- Eigener Knopf (`tuev_button.png`, noch zu zeichnen). Klick auf einen Spieler in Reichweite prüft, ob er in den letzten 12 Sekunden sabotiert, einen Schacht benutzt oder getötet hat. Gemerkt in einem kleinen Dictionary.
- Das Ergebnis sieht nur der Prüfer als Banner: rot „Erhebliche Mängel festgestellt!“, grün „Ohne Mängel – Plakette erteilt“.

**Bahnfahrer**
- Tötet ihn ein Impostor, stirbt er nicht sofort. Per eigenem RPC startet ein Timer, einstellbar, Standard 12 Sekunden. Der Impostor bekommt seinen normalen Cooldown und springt nicht zum Opfer.
- Nur der Bahnfahrer sieht oben ein rot-weißes Banner mit Countdown und einem zufälligen Spruch, z. B. „Dein Tod hat heute {X} Sek. Verspätung. Grund: Verzögerungen im Betriebsablauf.“
- Solange der Timer läuft, kann er weder den Notfallknopf drücken noch Leichen melden. Startet jemand anderes ein Meeting, stirbt er sofort davor, damit er den Täter nicht verraten kann.
- Bei 0 fällt er an seiner aktuellen Position tot um, mit normaler Leiche. Er hört dabei `db_gong`.

**Im Code nachgelesen (The Other Roles 4.8.1):**
- `TryMurderPlayer` gibt es nicht. Kills des Mods laufen beim Täter durch `Helpers.checkMuderAttempt` (so geschrieben) und dann als `UncheckedMurderPlayer` an alle. Ein Patch erst auf `MurderPlayer` käme zu spät. Meldet `checkMuderAttempt` `BlankKill`, setzt der Killknopf den vollen Cooldown, auch für die Impostor-Rollen, und niemand springt.
- `checkMuderAttempt` rufen auch Sheriff, Vampir, Hexe, Ninja, Bomber und Dieb auf, teils nur zum Prüfen. Dort nicht versehentlich den Timer starten.
- Vor dem Meeting: `Helpers.handleVampireBiteOnBodyReport` tötet dort schon den Gebissenen und wird an allen drei Stellen gerufen, an denen ein Meeting beginnt. Dort anhängen, `MeetingHud.Start` ist zu spät. `Helpers.MurderPlayer(…, showAnimation: false)` tötet ohne Sprung.
- Notfallknopf sperren: der Mod macht das schon für den Swapper, in `EmergencyMinigameUpdatePatch`.
- Sabotagen kommen über `SabotageSystemType.UpdateSystem` nur beim Host an. Der Prüfer braucht dafür einen eigenen RPC. Schacht und Kill sieht jeder Rechner selbst.
- Muster für die Rolle ist `Opportunist.cs`, verteilt wird hier aber über `crewSettings` statt `neutralSettings`.
- Schon belegt: Rolle 200 und Option 345 (Opportunist), RPC 213 (`BahnDurchsage.cs`).
- Fertig zum Benutzen: `AssetLoader.Bild`, `AssetLoader.Abspielen("db_gong")`, `BahnUi.Flaeche` und `BahnUi.Schrift`. Neue Bilder in `werkzeuge/bahn/bilder.js` zeichnen, sie landen in `quellcode/bahn/` und werden von selbst eingebettet.

**Vorher mit der Person klären:**
- Die Runde spielt mit Sprachchat: In 12 Sekunden kann der Bahnfahrer den Täter einfach nennen. Kürzer, stumm schalten oder so lassen?
- Gilt die Verspätung nur bei Impostors oder auch bei Jackal, Sheriff, Vampirbiss, Hexe und Bombe?
- Ist er während des Timers noch einmal angreifbar, zählen seine Aufgaben, und was passiert, wenn der Täter vorher stirbt oder geht? Das Spielende muss auf den Tod warten oder ihn vorziehen.
- TÜV-Prüfer: Zählt ein Engineer im Schacht auch als Mangel? Cooldown und Zahl der Prüfungen?
- Gibt es die Rollen auf jeder Karte oder nur auf Mira?
