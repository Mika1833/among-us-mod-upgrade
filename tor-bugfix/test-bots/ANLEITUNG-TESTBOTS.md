# Test-Bots für The Other Roles

Damit testest du Rollen allein an deinem PC. Seit Fassung 1.0.4 laufen die
Abklingzeiten aller Bots gleichzeitig weiter, und nach einem Wechsel vom Lighter ist die Sicht wieder normal.
Seit 1.0.5 verschwinden die Leichen-Pfeile des Vultures beim Wechsel, und tote Bots haben den richtigen Geister-Knopf.
Seit 1.0.6 trifft die Bombe des Bombers auch Bots, die du gerade nicht steuerst.
Seit 1.0.7 verschwindet auch der rote Pfeil des Bounty Hunters beim Wechsel.
Seit 1.0.8 bleibt auf der Airship niemand mehr außerhalb der Karte stehen, wenn du beim Startort einen Bot steuerst.

## Einrichten

1. Erst The Other Roles 4.8.1 installieren, siehe `INSTALLATION.md`.
2. `MCI-TestBots-TOR.dll` nach `BepInEx/plugins/` kopieren und das Spiel starten.
   Im Hauptmenü steht dann "Test-Bots aktiv".
3. **Lokal → Spiel erstellen** wählen. In Online-Lobbys sind die Bots aus.
4. Mit **F5** Bots hinzufügen, 4 bis 6 reichen. Dann starten.

## Tasten

| Taste | Wirkung |
|---|---|
| F5 | Bot hinzufügen (in der Lobby) |
| F9 / F10 | nächsten / vorherigen Spieler übernehmen, mit dessen Rolle und Knöpfen |
| F8 | Meeting starten |
| F7 | Runde beenden |
| F6 | Bots nach der Runde behalten oder nicht (Standard: behalten) |
| F11 | alle Bots entfernen (in der Lobby) |

Passende Einstellungen mit kurzen Abklingzeiten stehen in `TEST-EINSTELLUNGEN.txt`, mit Code zum Einfügen.

Die Bots laufen nicht herum und spielen nicht selbst. Du übernimmst sie reihum. In der Abstimmung stimmen alle wie du.
Um eine Rolle sicher zu bekommen, stell sie in den TOR-Einstellungen auf 100 %.

In der Lobby kann rot stehen, dass den Bots The Other Roles fehlt. Das sollte den Start nicht verhindern.

**Medium und Seer testen:** Geister erscheinen erst nach dem nächsten Meeting. Also: töten, F8, abstimmen, dann zu Medium
oder Seer wechseln und zur Stelle der Leiche laufen. Das Medium muss leben, um zu fragen. Das blaue Aufleuchten beim Seer
siehst du nur, wenn du ihn im Moment des Todes steuerst. Durch Wechseln lässt es sich kaum testen.

**Time Master testen:** Schild einschalten, sofort zum Killer wechseln und zuschlagen. Der Schild läuft in Echtzeit ab
(10 Sekunden mit den Test-Einstellungen, normal 3), auch wenn der Knopf nach dem Zurückwechseln noch grün zählt.
Am schnellsten geht es, wenn Killer und Time Master in der Reihenfolge nebeneinander liegen.
Klappt es, wird das Bild blau, der Killer läuft rückwärts und der Time Master lebt.

**Swapper testen:** Erst tauschen, dann abstimmen, denn mit deiner Stimme stimmen alle ab und das Meeting endet.
Bei zwei Spielern auf das Tauschsymbol klicken (wird gelb), dann unten "Confirm Swap" (erscheint nach etwa 7 Sekunden,
wird grün "Swapping!"). Tauschst du A und B und stimmst für A, muss B rausfliegen.

**Trapper testen:** Die Meldung steht im Chat, aber nur wenn du beim **Start** des Meetings der Trapper bist.
1. Als Trapper eine Falle legen und 5 Sekunden warten.
2. Mit F9 nacheinander zwei verschiedene Bots übernehmen und in die Falle laufen. Mit den Test-Einstellungen reichen
   zwei, normal sind es drei.
3. Zurück zum Trapper wechseln, F8 drücken und den Chat öffnen. Dort steht "Trap Logs" mit den Rollen.

**Nach dem Testen** die DLL wieder aus `BepInEx/plugins/` löschen.

## Herkunft

Angepasst aus [MultiClientInstancing der AU Avengers](https://github.com/AU-Avengers/TOU-Mira-MultiClientInstancing),
ursprünglich von MyDragonBreath. Lizenz GPLv3, Quellcode in `quellcode/`.
