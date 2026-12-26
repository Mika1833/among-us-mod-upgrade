# Bugfix für The Other Roles 4.8.1 (Fassung 1.9.2)

Im Port 4.8.1 startet die Rollenwahl (Role Draft) nicht, und alle bleiben ohne Rolle. Diese kleine Zusatz-Mod startet
sie wieder. Dazu behebt sie weitere Stellen:

- **Airship:** Abklingzeiten, Geister (Medium, Seer) und der Sieg des Jesters nach dem Meeting
- **Vampir und andere:** Beim Biss soll der Täter nicht zum Opfer springen
- **Beitritt:** Neue Mitspieler bekommen die TOR-Einstellungen des Hosts
- **Engineer auf der Airship:** Die Absturz-Sabotage wird wirklich behoben (neu in 1.2.0)
- **Schacht per Taste:** Leertaste oder Benutzen-Taste führen hinein und wieder heraus (neu in 1.2.0).
  Steht man gleichzeitig an einer Aufgabe, hat die Aufgabe Vorrang.
- **Snitch:** Der Host fehlt nicht mehr in der Meldung (neu in 1.3.0)
- **Hängende Rollenwahl:** Läuft nach einem Abbruch die Draft-Musik weiter und stehen alle Abklingzeiten, wird die
  Wahl automatisch beendet (neu in 1.3.0)
- **Knöpfe:** Grau heißt jetzt immer "gerade nicht nutzbar", auch während der Abklingzeit. Farbig mit grüner Zahl heißt,
  dass die Fähigkeit gerade wirkt (neu in 1.4.0)
- **Hacker:** Solange er nach dem Admin-Tisch noch stillsteht, bleiben seine Knöpfe mit der Restzeit sichtbar (neu in 1.4.0)
- **Portalmaker:** Auf einem Portal gibt es nur noch einen Knopf, und er nennt das Ziel (neu in 1.4.0)
- **Chat:** Kein Schimpfwortfilter mehr, auch wenn er in den Spieleinstellungen an ist. Er gilt für den eigenen
  Bildschirm. Der Zusatz "(Guesser)" ist jetzt grau statt weiß auf weiß (neu in 1.3.0)
- **Hüte beim ersten Start:** Die rund 1000 Bilder werden jetzt im Hintergrund geladen statt über das Spiel selbst.
  Das soll den Absturz nach der Installation verhindern (neu in 1.5.0)
- **Auslosung der Impostor:** Vor jeder Runde neu gemischt, wichtig ist die DLL dafür beim Host. Die Impostor jeder Runde
  stehen danach in seiner `LogOutput.log`, also nicht während der Runde hineinschauen (neu in 1.5.0)

Fehler einzelner Rollen, behoben in 1.5.0:

- **Tracker:** Der Pfeil verschwindet, wenn der Tracker stirbt
- **Thief:** Tötet er die Witch, stirbt er nicht mehr an ihrem Fluch
- **Vampir:** Hat ein Schild den Biss abgewehrt, stirbt das Opfer nicht mehr beim nächsten Meeting
- **Bomber:** Blockt der Pursuer die Bombe, bleibt der Knopf nicht mehr bis zum nächsten Meeting gesperrt.
  Das Legen zerstört auch nicht mehr die eigene Rüstung (Armored), und wer die Explosion dank Schild überlebt, zählt
  nicht mehr als Bombenopfer (neu in 1.5.1)
- **Swapper:** Stirbt im Meeting ein ausgewählter Spieler, gibt es keine überzähligen Tausche mehr
- **Lawyer als Guesser:** Erschießt er den eigenen Mandanten, läuft das Meeting beim Host normal weiter
- **Cleaner und Vulture:** Leichen lassen sich auch wegräumen, nachdem das Medium zum Sidekick wurde
- **Bloody:** Die Spur erscheint auch beim zweiten Opfer desselben Täters
- **Einstellungen:** Unteroptionen verschwinden, wenn die Rolle darüber ausgeschaltet ist

Neu in 1.6.0, nach Durchsicht aller Rollen und Modifier:

- **Bounty Hunter:** Nach seinem Tod liefen auf seinem PC mehrere Dinge nicht mehr, z. B. das Ende von Tarnung und
  Verwandlung. Außerdem legt ein Fehler bei einer Rolle jetzt nicht mehr die anderen mit lahm
- **Bomber:** Nach einem Meeting mit aktiver Bombe läuft die Abklingzeit nur noch einmal
- **Yoyo:** Ein Meeting während des Sprungs führt danach nicht mehr zu einem Fehler beim Zurückspringen
- **Portalmaker:** Im Portal-Protokoll steht nicht mehr bei jedem das Opfer des Morphlings
- **Trapper:** Verlässt jemand das Spiel, der in einer Falle stand, öffnet das nächste Meeting trotzdem richtig
- **Guesser:** Der Schuss-Knopf verschwindet bei Spielern, die gerade ein anderer Guesser erschossen hat
- **Arsonist:** Seine Spielerbilder bleiben, wenn der Bounty Hunter seine Rolle verliert
- **Lawyer:** Wird sein Mandant hinausgewählt, stirbt er bei allen mit. Stirbt der Mandant als Shifter, wird er Pursuer
- **Sheriff und Thief:** Rettet sie beim Fehlschuss die eigene Rüstung, gilt trotzdem die Abklingzeit
- **Siegerliste:** Gewinnt die Crew mit einem lebenden Liebespaar, zählen Thief, Prosecutor und tote Pursuer nicht mehr mit
- **Anti-Teleport:** Man steht schon während der Einblendung nach dem Meeting wieder am alten Platz, die Kamera auch.
  Auf der Airship bleibt der Ablauf wie bisher, weil man dort erst den Startort wählt
- **Bloody:** Verlässt der Täter das Spiel, hängt die Blutspur nicht mehr in einer Fehlerschleife
- **Chameleon und Ninja:** Der Umriss eines Schilds verrät sie nicht mehr, solange sie unsichtbar sind
- **Schacht:** Trifft ein Meeting genau auf den Sprung, bleibt man danach nicht mehr stecken oder unsichtbar. Das wird
  direkt nach dem Meeting oder nach etwa zwei Sekunden behoben (erweitert in 1.6.1).
  Schacht-Rollen werden nicht mehr nach der Zeitgrenze des normalen Engineers hinausgeworfen. Wer seine
  Schacht-Rolle verliert, kann nicht mehr hinein

Neu in 1.6.3, aus den Fehlermeldungen im Discord der Mod-Entwickler:

- **Kill Distance "Long":** Sie springt beim Öffnen des Laptops nicht mehr auf "Short" und reicht jetzt wirklich weiter
  als "Medium". "Short" und "Medium" bleiben, wie sie sind
- **Ratefenster:** Der Knopf von Mayor oder Swapper erscheint nicht mehr ein zweites Mal ohne Funktion
- **Medium:** Stirbt ein verliebter Sheriff, Thief oder Warlock durch eigenen Fehler, nennt sein Geist den richtigen Grund
- **Thief:** Stiehlt er bei vier Lebenden eine Impostor-Rolle, endet die Runde nicht mehr sofort. Wichtig ist die DLL
  dafür beim Host
- **Lovers:** Wird einer hinausgewählt, kommt auch der andere danach als Geist durch Wände

Neu in 1.6.4:

- **Skip-Knopf:** Er bleibt, wenn während eines Meetings jemand das Spiel verlässt. In Notfall-Meetings mit
  "Block Skipping In Emergency Meetings" fehlt er weiterhin, das ist so gewollt

Neu in 1.8.9, sieben neue Haustiere:

- **Glitch:** Ein Pixel-Käfer in der Gegenfarbe seines Besitzers. Im Stehen stürzt er etwa alle 20 bis 30 Sekunden ab und startet neu
- **Orbit, Flimmer und Duplex:** Ein Satellit, ein alter Fernseher und ein Doppelwesen
- **Strawberry Pi:** Eine kleine Platine
- **Quassel:** Ein gelber Einrad-Roboter. Im Stehen plappert er etwa alle 10 bis 15 Sekunden
- **Argus:** Eine Stahlkugel mit rotem Auge. Sie leuchtet beim Streicheln grün und tastet ab und zu den Boden ab


Neu in 1.9.0 bis 1.9.2, Mira HQ im Bahn-Look (noch nicht vollständig im Spiel getestet):

- **Karte:** Schächte mit Schild „Lüftung defekt“, Notbremse statt Notfallknopf mit Gong, Zugfenster im Gang
- **Process Data:** wird zum WIFIonICE-Login und hängt bei 98 % drei Sekunden lang fest, statt der Figur fährt eine Dampflok mit Schaffner
- **Enter ID Code:** Handy-Ticket mit der Maus in den Scanner ziehen und 1,5 Sekunden ruhig halten
- **Prime Shields:** Prüfplaketten statt Sechsecke, erst rot, dann grün
- **Funkraum:** Mit dem Knopf „Verspätung ansagen“ hören alle den Gong und sehen eine Bahnsteiganzeige mit Lauftext. Zählt nicht als Aufgabe.

Alle Mitspieler brauchen 1.9.2.

Neu in 1.8.8:

- **Haustiere laden schneller:** Beim ersten Auswählen eines eigenen Haustiers stockt das Spiel nicht mehr so lange.
  Kermy und Cubix werden im Hintergrund eingefärbt und erscheinen dadurch einen Augenblick später. Die Ladezeiten stehen
  in der `LogOutput.log`

Neu in 1.8.7, acht Haustiere überarbeitet:

- **Cerby:** Der hintere Kopf lugt hervor, und jeder Kopf hat ein eigenes Halsband
- **Simba:** Er hat längeres Fell
- **Wattson:** Hände und Füße sind orange
- **Brie:** Die hintere Pfote liegt jetzt hinter dem Käse
- **Professor und Ashley:** Beide fliegen höher und werfen einen Schatten auf den Boden
- **Pauli:** Seine Schnauze ist stumpfer. Seine Lampe geht an, wenn er ins Loch springt, und nach dem Auftauchen wieder aus
- **Dillo:** Der ganze Panzer ist gepunktet

Alle Mitspieler brauchen 1.8.7.

Neu in 1.8.6:

- **Professor:** Die Ohren drehen sich mit dem Kopf, und die Drehung läuft flüssiger
- **Erschrecken:** Alle Tiere behalten ihre Augenfarbe
- **Shelldon:** Die Scheren sitzen an sichtbaren Armen
- **Waddels:** Die Hauer sind auch beim Trauern da
- **Pauli:** Er hat Krallen an den Hinterpfoten und springt beim Loslaufen kopfüber in sein Loch
- **Brie:** Läuft auf den Hinterbeinen und hält den Käse mit beiden Vorderpfoten
- **Ashley:** Zerfall und Wiedergeburt haben 36 statt 14 Bilder und starten nach etwa 20 bis 30 Sekunden Stehen
- **Kermy und Cubix:** Die Kachel im Menü zeigt die aktuelle Spielerfarbe
- **Simba und Dillo:** Simbas Fell steht rundum ab, Dillos Schwanz läuft spitz zu

Alle Mitspieler brauchen 1.8.6.

Neu in 1.8.5:

- **Vier neue Haustiere:** Waddels (Wildschwein), Shelldon (Einsiedlerkrebs), Kermy (Frosch) und Ashley (Phönix). Kermy hat
  die Farbe seines Besitzers und fängt beim Stehen etwa alle 10 bis 15 Sekunden eine Fliege. Ashley zerfällt beim Stehen
  etwa alle 30 bis 60 Sekunden zu Asche und entsteht neu. Alle Mitspieler brauchen 1.8.5
- **Namen:** Cerby (Zerberus), Simba (Katze), Wattson (Helferlein), Brie (Maus), Splinter (Ratte), Cubix (Quader),
  Professor (Eule), Pauli (Maulwurf) und Dillo (Gürteltier). Die gespeicherte Wahl bleibt erhalten
- **Bewegungen:** Stehen, Laufen und Streicheln haben jetzt acht Bilder und laufen flüssiger
- **Neue Zeichnung:** Die älteren neun sind noch näher an den Haustieren aus dem Spiel. Cubix und Wattson haben kein Gesicht
  mehr, sie zeigen ihre Stimmung über Form und Licht

Neu in 1.8.4:

- **Maulwurf und Gürteltier:** Der Maulwurf gräbt sich beim Laufen ein und wandert als Erdhügel mit. Das Gürteltier rollt
  sich zur Kugel ein. Alle Mitspieler brauchen 1.8.4
- **Neue Zeichnung:** Alle eigenen Haustiere sind stärker an die Haustiere aus dem Spiel angeglichen

Neu in 1.8.3:

- **Vier neue Haustiere:** Maus, Ratte, Eule und ein springender Quader. Der Quader hat immer die Farbe seines Besitzers,
  auch beim verwandelten Morphling. Alle Mitspieler brauchen 1.8.3

Neu in 1.8.2:

- **Helferlein:** Drittes eigenes Haustier, ein kleiner Blechroboter mit Glühbirnenkopf. Alle Mitspieler brauchen 1.8.2,
  sonst sehen sie ihn vermutlich nicht

Neu in 1.8.1:

- **Neue Zeichnung:** Zerberus und Katze sehen jetzt aus wie die anderen Haustiere, mit dicker farbiger Kontur und
  Schattierung. Wer noch 1.8.0 hat, sieht die alten Bilder

Neu in 1.8.0:

- **Zerberus und Katze:** Beide stehen als eigene Kacheln im Haustier-Menü, für jeden mit der DLL. Der Hund ist wieder der
  normale Hund, der Umschaltknopf ist weg
- **Mitspieler:** Alle brauchen mindestens 1.8.0. Mit einer älteren Fassung sieht man bei euch vermutlich gar kein Haustier

Neu in 1.7.7:

- **Zerberus-Knopf:** Er sitzt links neben „Equipped“ und verdeckt den Namen des Haustiers nicht mehr

Neu in 1.7.6:

- **Zerberus umschalten:** Ist der Hund ausgerüstet, erscheint im Haustier-Menü der Knopf „Zerberus: An / Aus“. Deine Wahl
  bleibt gespeichert und geht in der Lobby an alle. Wer noch 1.7.5 hat, sieht immer den Zerberus
- **Neue Zeichnung:** Körper und Beine des Zerberus sind runder

Neu in 1.7.5:

- **Zerberus:** Das Haustier Hund ist jetzt ein kleiner Zerberus, bei jedem, der den Hund trägt. Wer die DLL nicht hat,
  sieht weiter den Hund
- **Portal-Knöpfe:** Sie sitzen wieder wie in 1.7.3. In 1.7.4 lagen sie auf dem Knoblauch

Neu in 1.7.3:

- **Options-Übersicht:** Blättert man mit TAB, öffnet sich die Karte nicht mehr dahinter
- **Ninja und Yoyo:** Spur und Abbild sind auch im Landeschiff auf Polus zu sehen

Neu in 1.7.2:

- **Portale:** Sie liegen jetzt so hoch wie Fallen und Bomben. Im Landeschiff auf Polus waren sie nicht zu sehen
- **Arsonist:** Die Reihe der Spielerbilder beginnt am linken Bildschirmrand und bleibt nach dem Meeting dort

Neu in 1.7.1, nach den Offline-Tests:

- **Vampir:** Hat ein Schild den Biss abgewehrt, blinkt es zu Beginn des Meetings nicht noch einmal. Das fiel nur mit
  Test-Bots auf
- **Portal-Knopf:** Beim Bounty Hunter und beim Arsonist sitzt er eine Reihe höher. Vorher lag er auf dem Bild des Ziels
- **Bomber:** Blockt der Pursuer die Bombe, zählt sofort die normale Abklingzeit. Vorher lief erst die Zeit der Bombe ab
- **Anti-Teleport auf der Airship:** Beginnt ein Meeting, während man noch den Startort wählt, landet man danach nicht
  mehr außerhalb der Karte

Neu in 1.7.0, erstmals nicht nur Fehlerkorrekturen:

- **Opportunist:** Neue neutrale Rolle. Er gewinnt mit, wenn er am Ende noch lebt, egal wer sonst gewinnt. Zündet der
  Arsonist, stirbt er mit und gewinnt nicht. Er kann nicht töten, und seine Aufgaben zählen nicht. Die Einstellung steht bei "Neutral Roles" ganz unten, Standard ist 0 %
- **Lighter und Darker:** Die hellere Hälfte der Runde ist "Lighter", die dunklere "Darker". Bisher entschied die
  Spielernummer. Die Einteilung gilt ab Rundenstart und steht in der `LogOutput.log`
- **Farben:** Slime, Lemon, Blurple und Darkness sahen anderen zu ähnlich. Dafür gibt es Pistazie, Zuckerrosa,
  Neonviolett und Rostrot

Dafür brauchen online wirklich alle dieselbe Fassung, sonst sehen Mitspieler andere Farben, Rollen und Sieger.

Alle sieben Offline-Durchgänge des Testplans sind mit 1.7.0 bestanden. Die Korrekturen aus 1.7.1 bis 1.7.5 und die
Haustiere aus 1.8.0 bis 1.8.9 sind offline bestätigt. Alles, was nur online geht, ist noch nicht im laufenden Spiel getestet.

## Einrichten

1. Spiel beenden, die alte `Cl4ptpDraftFix.dll` löschen und `TorBugfix.dll` nach `BepInEx/plugins/` kopieren.
   Eine ältere `TorBugfix.dll` dabei überschreiben. Statistik und Discord sind nicht enthalten.
2. Spiel starten, im TOR-Menü "Enable Role Draft" einschalten und eine Runde starten.

**Online brauchen alle Mitspieler die DLL**, denn all das läuft bei jedem auf dem eigenen PC.
Bis alle sie haben, lasst den Draft-Modus aus.

**Bei einer Neuinstallation** gehört die DLL vor dem ersten Start in den Ordner, sonst laden die Hüte noch auf dem alten Weg.

## Gut zu wissen

- Test-Bots wählen automatisch eine zufällige Rolle. Du selbst wählst normal.
- Antwortet ein Mitspieler 5 Sekunden nach Ablauf der Wahlzeit nicht, wählt der Host zufällig für ihn.
- Wer während der Wahl das Spiel verlässt, wird übersprungen.
- Der Fix läuft nur mit The Other Roles 4.8.1. Bei anderen Versionen schaltet er sich ab.

## Wenn es nicht klappt

In `BepInEx/LogOutput.log` sollten "Bugfix aktiv", "Rollenwahl beginnt" und "Rollenwahl beendet" stehen.
Fehlt eine Zeile oder steht dort ein Fehler, hilft die ganze Datei bei der Suche.

Stürzt das Spiel beim Laden der Hüte weiter ab: `LogOutput.log` **vor** dem nächsten Start kopieren, denn sie wird
jedes Mal überschrieben.

Quellcode in `quellcode/`, Lizenz GPLv3.
