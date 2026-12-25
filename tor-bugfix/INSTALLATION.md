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
4. `TorBugfix.dll` in der Kopie nach `BepInEx/plugins/` legen, **vor** dem ersten Start.
5. Steam starten, dann `Among Us.exe` in der Kopie öffnen. Der erste Start dauert mehrere Minuten.

Die Mod aktualisiert sich nicht mehr selbst. Neue Versionen müsst ihr von Hand laden.

## 2. Server wählen

**Erst ausprobieren:** Unten rechts die Region **Modded EU (MEU)** wählen. Sie ist in der Mod schon eingetragen und
kostenlos. Klappt das, seid ihr fertig.
Für Tests mit Bots braucht ihr keinen Server: **Lokal → Spiel erstellen**.
