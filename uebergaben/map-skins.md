# Übergabe: TOR – Map-Skins
**Ziel:** Neue Optik für die vorhandenen Karten entwerfen (Skeld, Mira HQ, Polus, Airship, Fungle). Grundriss, Aufgaben und Laufwege bleiben, nur das Aussehen ändert sich.
**Stand (26.12.2026):** Mira HQ im Bahn-Look liegt auf dem Branch `claude/mira-bahn`, gebaut, aber **nicht im Spiel getestet**: `AssetLoader.cs`, `BahnKarte.cs` (Schächte, Notbremse, Gong, Fenster), `BahnWlan.cs` („Process Data“), `BahnTicket.cs` („Enter ID Code“), `BahnHu.cs` („Prime Shields“), `BahnDurchsage.cs` (Knopf im Funkraum), `BahnUi.cs`. Bilder und Gong entstehen in `werkzeuge/bahn` und liegen in `quellcode/bahn/`, weil `raender.py` PNGs im Hauptordner für Tierbögen hält. Die Rollen TÜV-Prüfer und Bahnfahrer stehen in `rollen.md`.
**Entschieden:** Die Mod bleibt privat für die wöchentliche Online-Runde, kein öffentlicher Release.
**Dateien und Links:**
- `tor-bugfix/bugfix/quellcode/Haustier.cs` – Vorbild für eigene Bilder im Spiel: laden, einfärben, Rechtecke statt Umriss, Ladezeit ins Log
- `werkzeuge/probebau/extra/Startbild.cs` – kleines Vorbild: Bilder des Spiels zur Laufzeit austauschen
- `werkzeuge/startbild` und `werkzeuge/haustiere` – so entstehen Bilder hier (SVG oder Python, dann ein Bogen)
- `werkzeuge/probebau/bau.sh` – The Other Roles und Bugfix in einer DLL (4.9.0), `werkzeuge/bau.sh` – nur der Bugfix
**So wird gearbeitet:** Regeln in `uebergaben/README.md`. Erst Entwurf als Bild zeigen, nach Zustimmung einbauen, die Person testet im Spiel. Zum Bauen fehlt im frischen Container das .NET-SDK: `apt-get update && apt-get install -y dotnet-sdk-10.0`, dann `werkzeuge/einrichten.sh`.
**Gesichert (aus Code und Schnittstellen gelesen):**
- Jede Karte ist ein `ShipStatus` (`SkeldShipStatus`, `MiraShipStatus`, `PolusShipStatus`, `AirshipStatus`, `FungleShipStatus`). The Other Roles hängt sich an `ShipStatus.Awake`, dort wäre auch unser Einstieg.
- Die Übersichtskarte (`MapPrefab`), der Meeting-Hintergrund (`MeetingBackground`) und die Farbe der Kamera (`CameraColor`) sind eigene Felder.
**Vermutet, zuerst prüfen:**
- Räume, Wände und Möbel sind einzelne `SpriteRenderer`, die sich wie beim Startbildschirm austauschen lassen
- Rein optisch: Jeder sieht den Skin nur mit der DLL, die anderen sehen die normale Karte und können trotzdem mitspielen
**Drei Wege, vom kleinsten zum größten Aufwand:** 1. Farbstimmung und Deko-Bilder über die Karte legen (etwa Winter oder Halloween). 2. Einzelne Räume oder Möbel austauschen. 3. Eine Karte ganz neu zeichnen. Vorschlag: mit Weg 1 auf einer Karte anfangen.
**Vorsicht:**
- Die Originalbilder der Karten liegen weder im Repo noch im Container, hier gibt es kein Among Us. Für passende Entwürfe braucht es Screenshots der Person oder eine kleine Ausgabe-Funktion, die Namen, Größen und Orte der Kartenbilder auf ihrem PC speichert.
- Der Skin darf keinen Vorteil bringen: Schächte, Türen, Aufgaben, Leichen, Sicht und Spielerfarben müssen gleich gut erkennbar bleiben. Nichts darf nach Schacht oder Leiche aussehen.
- Große Bilder bremsen. `Sprite.Create` ohne `SpriteMeshType.FullRect` ließ das Spiel stocken, dazu leeren Rand lassen, sonst scheint das Nachbarbild durch.
- `bau.sh` nutzt verkleinerte Unity-Schnittstellen. Fehlt eine Unity-Funktion, gibt es die vollständigen beim Probebau (`.werkstatt/interop-voll`).
- Alle Chats bauen dieselbe DLL. Vorher `git pull`, nie gleichzeitig mit „TOR – Tiere & Kostüme“. Fertige Fassungen und Zips macht „TOR – Tests & Pakete“.
- Submerged ist eine eigene Mod und nicht Teil davon, siehe `voicechat-submerged.md`.
**Im Spiel bestätigt (1.9.1):** Schachtbilder, Notbremse, „Process Data“, Ticketscanner und Durchsage mit Gong.
**Neu in 1.9.2, noch nicht bestätigt:** Dampflok mit Schaffner statt der laufenden Figur, Schild „Lüftung defekt“, Durchsage als Bahnsteiganzeige mit Lauftext, lockerere Regel für Fenster. „Prime Shields“ hat noch niemand gesehen.
**Offen:** In 1.9.1 gab es gar keine Fenster, in 1.9.0 hingen sie wahllos. Die Zeile „Fenster. Felder:“ in der `LogOutput.log` zeigt, woran es scheitert.
**Nächster Schritt:** `BepInEx/Bahn-Karte.txt` der Person holen (Räume, Bilder, Wände und Wege, schreibt die Mod auf Mira) und die Fenster an feste Stellen setzen. Danach Suche und `Aufschreiben` in `BahnFenster.cs` entfernen. Test-Einstellungen: `tor-bugfix/test-bots/TEST-MIRA-BAHN-CODE.txt`.
