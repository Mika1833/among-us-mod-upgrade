# The Other Roles mit dem aktuellen Among Us spielen

The Other Roles 4.8.0 läuft nur mit Among Us 2024.11.26. Für die Steam-Version **2026.12.1** gibt es den
inoffiziellen Port **4.8.1**: <https://github.com/JFU86/TheOtherRoles/releases/tag/v4.8.1>

## 1. Mod installieren (alle Mitspieler)

Alle brauchen dieselbe Mod-Version und dieselbe Among-Us-Version. 4.8.0 und 4.8.1 können nicht zusammen spielen.

1. Bei Steam: Rechtsklick auf Among Us → Verwalten → Lokale Dateien durchsuchen.
2. Den ganzen Spielordner **kopieren**, zum Beispiel nach `C:\Spiele\Among Us TOR`. So bleibt das normale Spiel
   unverändert, und ein Steam-Update macht die Mod nicht kaputt.
   Steckt im Ordner noch die alte Mod, lösche in der Kopie `BepInEx`, `dotnet`, `winhttp.dll` und
   `doorstop_config.ini`. Die alte Fassung ist 32-Bit, die neue 64-Bit. Beides gemischt funktioniert nicht.
3. `TheOtherRoles.zip` von der Seite oben laden und den **Inhalt** in die Kopie entpacken.
   Prüfsumme der von mir geprüften Datei (PowerShell: `Get-FileHash TheOtherRoles.zip`):
   `49ff3c07cab236b37af2fb40f8f7024c70d75be23cc0e8f4ed2252724a23bd1b`
4. Steam starten, dann `Among Us.exe` in der Kopie öffnen. Der erste Start dauert mehrere Minuten.
5. Wer die Statistik meldet, kopiert `Cl4ptpHostStats.dll` in den neuen Ordner `BepInEx/plugins/` und richtet sie ein
   wie in `ANLEITUNG.md`, Abschnitt 4.

Die Mod aktualisiert sich nicht mehr selbst. Neue Versionen müsst ihr von Hand laden.

## 2. Server wählen

**Erst ausprobieren:** Unten rechts die Region **Modded EU (MEU)** wählen. Sie ist in der Mod schon eingetragen und
kostenlos. Klappt das, seid ihr fertig.

**Sonst der eigene Server.** Er ist im Paket vorbereitet und läuft auf demselben Linux-Server wie der Bot:

1. In `.env` das `#` vor `COMPOSE_PROFILES=spielserver` entfernen.
2. In der Firewall des Anbieters zusätzlich **UDP 22023** freigeben. Die Domain braucht einen A-Eintrag.
3. `docker compose up -d --build`
4. Alle Mitspieler öffnen `BepInEx/config/me.eisbison.theotherroles.cfg` und ändern diese zwei Zeilen:
   ```
   Custom Server IP = https://DEINE-DOMAIN
   Custom Server Port = 443
   ```
5. Spiel neu starten und die Region **Custom** wählen.

Beim Beitritt kann ein Hinweis erscheinen, dass der Server den "modded handshake" nicht unterstützt. Einfach schließen.
Öffentlich stellen lässt sich die Lobby dort nicht, der Beitritt per Code geht.

## Was am Cheat-Schutz geändert ist

| Einstellung | Warum aus |
|---|---|
| `ForbidProtocolExtensions` | The Other Roles schickt eigene Nachrichten, zum Beispiel für Kills und Rollen |
| `EnableRoleChecks` | Der Server kennt Rollenwechsel wie Sidekick oder Dieb nicht |
| `EnableColorLimitChecks` | Die Mod hat zusätzliche Farben |
| `BanIpFromGame` | Falls doch eine Prüfung anschlägt, darf der Spieler wieder beitreten |

Die übrigen Prüfungen bleiben an. Gebt Lobby-Codes trotzdem nur an Leute, denen ihr vertraut.

## Wenn etwas nicht geht

| Problem | Lösung |
|---|---|
| Spieler fliegt mit Cheat-Meldung raus | `docker compose logs spielserver`, dort nach `caught cheating` suchen. In der Klammer steht die Prüfung |
| Keine Verbindung zur Region Custom | `https://` in der Config vergessen, oder UDP 22023 ist zu |
| "Version" nicht unterstützt | Among Us ist neuer oder älter als 2026.12.1. Alle brauchen dieselbe Version |
| Im Draft-Modus bekommt niemand eine Rolle | Fehler im Port. `TorBugfix.dll` nutzen (eigenes Paket), bei allen Mitspielern |
| Spiel startet nicht oder ohne Mod | `BepInEx/LogOutput.log` ansehen. Oft liegen noch alte Dateien im Ordner |
