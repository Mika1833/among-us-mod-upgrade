import html,json,os,re,sys,shutil
exec(open(P+'/runden.py',encoding='utf-8').read().replace("P=sys.argv[4]","P=P"))
C[5]=open(R+'/tor-bugfix/test-bots/TEST-EINSTELLUNGEN-CODE.txt').read()
teile=C[5].split('!'); teile[1]=base64.b64encode(base64.b64decode(teile[1])+bytes([5])+struct.pack('<H',345)).decode(); C[5]='!'.join(teile)   # Opportunist 50 %
e=html.escape
def t(s): return re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',e(s,quote=False))
CSS='''<style>
:root{color-scheme:light dark;--bg:#f6f7f9;--fg:#1c2430;--mut:#5a6677;--card:#fff;--line:#d9dee6;--akz:#0b6e69}
@media(prefers-color-scheme:dark){:root{--bg:#14181e;--fg:#e6eaf0;--mut:#9aa6b6;--card:#1d232b;--line:#343d49;--akz:#5cc9c1}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 system-ui,"Segoe UI",sans-serif}
main{max-width:980px;margin:auto;padding:28px 18px 80px}h1{font-size:1.8rem;line-height:1.2;margin:0 0 6px}h2{font-size:1.3rem;margin:44px 0 8px}h3{font-size:1.05rem;margin:22px 0 4px}
p,ul,ol{margin:8px 0}.mut{color:var(--mut)}a{color:var(--akz)}
.tab{overflow-x:auto;border:1px solid var(--line);border-radius:8px;background:var(--card);margin:12px 0}
table{border-collapse:collapse;width:100%;font-size:.94rem}th,td{text-align:left;vertical-align:top;padding:9px 11px;border-bottom:1px solid var(--line)}tr:last-child td{border-bottom:0}th{color:var(--mut);font-weight:600}
td:first-child{white-space:nowrap}
button{font:inherit;font-weight:600;padding:9px 16px;border:0;border-radius:7px;background:var(--akz);color:var(--bg);cursor:pointer}button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid var(--akz);outline-offset:2px}
textarea{width:100%;height:58px;font:12px/1.4 Consolas,monospace;background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:7px;padding:7px;margin-top:8px}
input[type=checkbox]{width:20px;height:20px}.nr{font-variant-numeric:tabular-nums;font-weight:600}
@media print{textarea,button{display:none}}
</style>'''
def seite(titel,body,js=''):
    return f'<!DOCTYPE html>\n<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(titel)}</title>{CSS}</head><body><main>{body}</main>{js}</body></html>'

# ---------------------------------------------------------------- Testplan
runden=[
(1,'Schacht, Anti-Teleport und Crew-Werkzeuge','The Skeld',
 'Trickster, Yo-Yo, Ninja · Engineer, Security Guard, Spy, Medic, Trapper, Hacker, Portalmaker, Tracker, Time Master · Jackal, Vulture, Thief','11× Anti-Teleport, 3× Chameleon, 1× Shifter',[
 ('Schacht-Taste','Als Jackal an einen Schacht stellen. Leertaste drücken, noch einmal drücken.','Du gehst hinein und wieder heraus.'),
 ('Kein Rauswurf','Als Jackal 40 Sekunden im Schacht bleiben.','Du bleibst drin, bis du selbst herausgehst.'),
 ('Meeting im Schacht','Ein Spieler mit „Anti tp“ und Schacht-Rolle sitzt ruhig im Schacht. F8, abstimmen. (Hat keiner beides: mit irgendeiner Schacht-Rolle testen.)','Du stehst schon am Ende der Einblendung am alten Platz, ohne Kamerafahrt. Du bist sichtbar, kannst laufen, und es bleiben keine Schacht-Pfeile stehen.'),
 ('Meeting genau beim Sprung','Wie eben, aber F8 im selben Moment wie die Leertaste. 3× beim Hinein-, 2× beim Herausspringen.','Wie eben. Spätestens nach 2 Sekunden bist du sichtbar und beweglich, und die Abklingzeiten laufen.'),
 ('Falle und Anti-TP','Trapper: Falle legen, 5 Sekunden warten. Mit einem „Anti tp“-Spieler hineinlaufen und sofort F8.','Nach dem Meeting stehst du an der Falle, nicht an einem Ort von früher.'),
 ('Trapper-Meldung','Trapper: neue Falle legen, 5 Sekunden warten. Zwei Spieler nacheinander hineinschicken, zum Trapper wechseln, F8, Chat öffnen.','„Trap Logs“ steht lesbar da, ohne Sternchen.'),
 ('Sidekick und Schacht','Jackal: jemanden ohne Schacht-Rolle zum Sidekick machen, zu ihm wechseln, an einen Schacht stellen.','Der Sidekick kommt hinein.'),
 ('Shifter tauscht Engineer','Shifter: beim Engineer den Tausch-Knopf drücken. F8, abstimmen. Dann beide an einen Schacht stellen.','Der frühere Engineer kommt nicht mehr hinein. Notiere auch, ob der neue hineinkommt.'),
 ('Yo-Yo und Meeting','Yo-Yo: Ort markieren, weglaufen, nach 10 Sekunden springen. Solange der Knopf „Returning...“ zeigt, F8.','Nach dem Meeting steht dort „Mark Location“. Du springst nicht von allein weg, und Markieren klappt wieder.'),
 ('Schild und Chameleon','Medic: einen Spieler mit „Chameleon“ schützen. Er steht mindestens 5 Sekunden still.','Mit ihm verblasst auch der Schild-Umriss.'),
 ('Hacker','Hacken, Admin-Tisch öffnen und wieder schließen, nicht bewegen.','Die Knöpfe mit der Restzeit bleiben sichtbar.'),
 ('Portalmaker','Zwei Portale setzen, F8, abstimmen. Dann auf ein Portal stellen.','Nur ein Portal-Knopf, mit dem Namen des Ziels. In der Abklingzeit ist er grau.'),
 ('Tracker','Tracker: jemanden verfolgen, dann den Tracker mit einem Impostor töten und zu ihm zurückwechseln.','Der Pfeil ist weg.'),
 ('Time Master','Schild einschalten, sofort zu einem Impostor wechseln und den Time Master angreifen.','Das Bild wird blau, der Killer läuft rückwärts, der Time Master lebt.'),
]),
(2,'Vampir, Witch, Bloody, Swapper und Geister','The Skeld',
 'Vampire, Witch, Evil Guesser · Medic, Swapper, Nice Guesser, Detective, Lighter, Medium, Seer · Thief · 4 ohne Rolle','alle Spieler: Bloody',[
 ('Gerettetes Vampir-Opfer','Vampir: jemanden beißen (nicht den Thief). **Innerhalb von 15 Sekunden** zum Medic wechseln und das Opfer schützen. 20 Sekunden warten, dann F8 und abstimmen.','Nach dem Biss blinkt es einmal rot. Das Opfer überlebt, und zu Beginn des Meetings blinkt es **nicht** noch einmal.'),
 ('Vampir springt nicht','Einen anderen Spieler beißen, weggehen und 15 Sekunden warten.','Das Opfer stirbt, der Vampir bleibt, wo er ist.'),
 ('Zweite Blutspur','Mit dem Vampir nahe am Opfer stehen, wenn es stirbt, dann laufen: Blutspur. Warten, bis sie aufhört (10 Sekunden). Mit demselben Vampir ein zweites Opfer töten und wieder laufen.','Auch beim zweiten Opfer gibt es eine Spur.'),
 ('Fluch der Witch','Witch: den Thief verfluchen. Zum Thief wechseln und die Witch töten. F8, abstimmen.','Der Thief lebt nach dem Meeting noch.'),
 ('Geister','Nach diesem Meeting zu Medium und Seer wechseln und zu den Leichenplätzen laufen.','Beide sehen Geister, das Medium kann sie befragen.'),
 ('Swapper tauscht','F8. Als Swapper zwei Lebende wählen, „Confirm Swap“, dann für einen der beiden stimmen.','Der andere fliegt raus.'),
 ('Lighter und Sicht','Vom Lighter zu einem Spieler ohne Rolle wechseln.','Dessen Sicht ist normal. (Das betrifft nur die Test-Bots.)'),
]),
(3,'Bomber, Bounty Hunter, Portal-Protokoll und Siegerliste','Polus',
 'Bomber, Bounty Hunter, Morphling · Medic, Sheriff, Deputy, Portalmaker · Arsonist, Lawyer, Thief · 5 ohne Rolle','2 Lovers',[
 ('Arsonist-Bilder','Arsonist: einen Spieler tränken.','Alle Spielerbilder sind da, der Getränkte ist kräftig, die übrigen sind blass.'),
 ('Bombe und eigener Schild','Medic: den Bomber schützen. Bomber: Bombe legen.','Die Bombe liegt, der Schild meldet keinen Angriff.'),
 ('Bombe und Meeting','Sofort danach, bevor sie nach 20 Sekunden explodiert: F8, abstimmen.','Die Abklingzeit zählt nur einmal von 20 herunter, von Anfang an weiß statt grün.'),
 ('Portal-Protokoll','Portalmaker: zwei Portale setzen, F8, abstimmen. Morphling: Probe nehmen und verwandeln. Schnell zu einem **anderen** Spieler wechseln und ein Portal benutzen. Zum Portalmaker wechseln, F8, Chat öffnen.','Im „Portal Log“ steht der echte Reisende, nicht das Opfer des Morphlings.'),
 ('Toter Bounty Hunter','Sheriff: den Bounty Hunter erschießen. Morphling: verwandeln. Sofort zum toten Bounty Hunter wechseln und den Morphling beobachten.','Nach 20 Sekunden sieht er wieder normal aus. In der LogOutput.log steht kein „bountyHunterUpdate“-Fehler.'),
 ('Lawyer','Zum Lawyer wechseln, sein Mandant ist mit § markiert. Lebt er noch: F8 und ihn hinauswählen. Ist er schon tot: Der Lawyer ist jetzt Pursuer, weiter mit Test 7.','Der Lawyer stirbt zusammen mit seinem Mandanten.'),
 ('Pursuer blockt Bombe','Nur wenn es einen Pursuer gibt und der Bomber lebt: Pursuer setzt seinen Knopf beim Bomber ein, dann legt der Bomber eine Bombe.','Es gibt keine Bombe, und die Abklingzeit zählt sofort in Weiß herunter. Danach kann er wieder legen, ohne dass ein Meeting nötig ist.'),
 ('Siegerliste (als letztes)','Lovers und Thief am Leben lassen. Alle übrigen Impostor ausschalten: mit dem Sheriff, den geschützten Bomber per Abstimmung.','Die Crew gewinnt mit den Lovers. Thief, Arsonist und toter Pursuer stehen nicht unter den Siegern (außer sie sind selbst Lover).'),
]),
(4,'Airship','Airship',
 'Cleaner, Camouflager, Eraser · Engineer, Medium, Seer, Snitch, Mayor · Jester, Jackal · 5 ohne Rolle','8× Anti-Teleport',[
 ('Absturz-Sabotage','Als Impostor „Crash Course“ auslösen, zum Engineer wechseln und mit seinem Knopf beheben.','Die Sabotage endet, und der Notfallknopf lässt sich drücken.'),
 ('Nach dem Meeting','Jemanden töten, F8, abstimmen, Startort wählen.','Alle Abklingzeiten laufen neu an. Medium und Seer sehen den Geist.'),
 ('Anti-TP auf der Airship','Mit einem „Anti tp“-Spieler vor dem Meeting einen Ort merken, F8, abstimmen, Startort wählen.','Nach der Auswahl springst du an den gemerkten Ort. Dieser Sprung ist hier normal.'),
 ('Cleaner und Medium','Jemanden töten und die Leiche liegen lassen. Jackal: das Medium zum Sidekick machen. Cleaner: die Leiche wegräumen.','Die Leiche verschwindet.'),
 ('Camouflager','Tarnung einschalten und abwarten.','Nach 10 Sekunden sehen alle wieder normal aus.'),
 ('Engineer ohne Rolle','Eraser: den Engineer löschen. F8, abstimmen, dann mit ihm an einen Schacht stellen.','Er kommt nicht mehr hinein.'),
 ('Jester (als letztes)','F8 und den Jester hinauswählen.','Der Jester gewinnt, das Spiel endet.'),
 ('Mayor als Guesser (neue Runde)','In der Lobby den Spielmodus auf **Guesser** stellen und eine neue Runde starten. Zum Mayor wechseln, F8, warten bis der Knopf „Double Vote“ da ist, dann das Ratefenster bei einem Spieler öffnen und wieder schließen. Danach den Modus zurückstellen.','Im Ratefenster gibt es keinen zweiten „Double Vote“-Knopf. Der echte unten ist noch da und lässt sich umschalten.'),
]),
(5,'Rollenwahl (Draft)','beliebig',
 'zufällig, du wählst selbst','keine',[
 ('Wahl läuft durch','Runde starten und eine Rolle wählen.','Die Wahl endet, danach hat jeder eine Rolle. Die Draft-Musik hört auf.'),
 ('Nach dem ersten Meeting','F8, abstimmen.','Die Musik läuft nicht weiter, und die Abklingzeiten laufen.'),
 ('Einstellungsmenü','In der Lobby bei einer Rolle die Rate auf 0 % stellen.','Ihre Unteroptionen verschwinden, auch die eingerückten darunter.'),
 ('Auslosung','Insgesamt 10 Runden starten und jeweils mit F7 beenden. Danach in der LogOutput.log nach „Impostor dieser Runde“ suchen.','Es sind verschiedene Namen. Kurze Serien sind bei echtem Zufall normal.'),
 ('Kill Distance','In der Lobby auf „Long“ stellen, den Laptop schließen und wieder öffnen. Runde starten und als Killer den Abstand prüfen. Danach zurück auf „Short“.','„Long“ bleibt stehen. Der Kill-Knopf geht schon aus deutlich größerem Abstand an als bei „Short“.'),
]),
(6,'Medium und Lovers','The Skeld',
 'Warlock · Sheriff, Medium · Thief · 3 ohne Rolle','2 Lovers',[
 ('Verliebter Sheriff','Vor dem Start alle Bots mit F11 entfernen, mit F5 **6 neue** hinzufügen und **Impostors auf 1** stellen. Ist weder Sheriff noch Thief ein Lover oder ist das Medium einer: F7 und neu starten. Den verliebten Sheriff auf ein Crewmate schießen lassen (beim Thief ebenso), sodass er selbst stirbt. F8, abstimmen, zum Medium wechseln und seinen Geist mehrmals befragen.','Der Geist nennt den Fehlschuss: beim Sheriff „that Sheriff shot backfired“, beim Thief „I tried to steal the gun“. **Nie** „The love of my life died“.'),
 ('Geist des Partners','In derselben Runde den Geist des anderen Lovers befragen.','Er sagt „The love of my life died“.'),
]),
(7,'Opportunist, Helligkeit und neue Farben','The Skeld',
 'Cleaner · Sheriff · Opportunist, Jester · 3 ohne Rolle','keine',[
 ('Neue Farben (in der Lobby)','Mit **7 Spielern** und **1 Impostor** wie in Durchgang 6. Am Laptop die Farbauswahl öffnen und die vier neuen Farben anziehen.','Zuckerrosa, Neonviolett, Pistazie und Rostrot sind da und sehen auch an der Figur richtig aus. Lemon, Blurple, Slime und Darkness gibt es nicht mehr.'),
 ('Einstellung','In den TOR-Einstellungen „Neutral Roles“ öffnen und nach unten scrollen.','Dort steht „Opportunist“ mit 100 %.'),
 ('Rolle','Runde starten und mit F9 den Opportunisten suchen. An einer Aufgabe die Benutzen-Taste drücken.','Sein Name ist hellgrün, die Rolle steht dabei. Aufgaben öffnen sich nicht, denn seine zählen nicht.'),
 ('Lighter und Darker','F8. Die Buchstaben (L) und (D) hinter den Namen mit den Farben vergleichen. Danach überspringen.','4 Spieler haben (L), 3 haben (D). Kein (D) ist heller als ein (L). Beim nächsten Meeting ist es dieselbe Einteilung.'),
 ('Crew gewinnt','F8 und den Impostor hinauswählen.','Unter den Siegern stehen die Crew und der Opportunist, unter dem Siegertext „The Opportunist survived“. Der Jester steht nicht dabei.'),
 ('Jester gewinnt (neue Runde)','F8 und den Jester hinauswählen.','Es gewinnen der Jester und der Opportunist.'),
 ('Tot gewinnt er nicht (neue Runde)','Mit dem Impostor den Opportunisten töten. F8 und den Impostor hinauswählen.','Der Opportunist steht nicht unter den Siegern, und der Zusatztext fehlt.'),
 ('Impostor gewinnt (neue Runde)','Mit dem Impostor alle bis auf den Opportunisten töten.','Es gewinnen der Impostor und der Opportunist.'),
])]
online=[
 ('Eigene Haustiere','Einer trägt Cubix oder Kermy, einer ein anderes eigenes Haustier. Danach tauschen. Beide müssen dasselbe Tier in derselben Farbe sehen: in der Lobby, in der Runde und am Rundenende. Ashleys Asche und Kermys Fliege kommen auf jedem PC zu anderen Zeiten.','Das Spiel schickt die Wahl an die anderen PCs.'),
 ('Skip-Knopf','Eine Leiche melden. Während der Abstimmung verlässt einer das Spiel, am besten der gemeldete Tote. Der Skip-Knopf muss bleiben oder nach einer halben Sekunde zurückkommen und sich drücken lassen. Einmal mit und einmal ohne „Block Skipping In Emergency Meetings“ testen. Ist die Option an, darf er im **Notfall**-Meeting weiterhin fehlen.','Bots können nicht mitten in der Runde gehen.'),
 ('Jemand verlässt das Spiel','Mit einer Blutspur (Bloody), in einer Falle (Trapper) oder während der Rollenwahl.','Bots können nicht mitten in der Runde gehen.'),
 ('Snitch-Info mit Host','Der Host ist Killer oder steht in einem Raum. Sein Raum muss in der Meldung vorkommen.','Der Fehler lag an der Reihenfolge der Nachrichten zwischen den PCs.'),
 ('Lawyer beim Rauswurf','Mandant wird hinausgewählt. Der Lawyer muss bei **allen** tot sein.','Ebenfalls eine Frage der Reihenfolge.'),
 ('Thief stiehlt bei 4 Lebenden','Noch 4 Spieler leben, darunter genau ein Impostor. Der Thief, **nicht der Host**, tötet ihn. Die Runde muss weiterlaufen.','Bots steuert der Host selbst, dann kommt alles gleichzeitig an.'),
 ('Lover als Geist','Ein Lover wird hinausgewählt, der andere stirbt mit und ist nicht der Host. Er muss danach durch Wände kommen.','Der Fehler lag an der Reihenfolge der Nachrichten zwischen den PCs.'),
 ('Zwei Guesser','Guesser 1 erschießt jemanden, Guesser 2 darf dort keinen Schuss-Knopf mehr haben.','Mit Bots werden die Knöpfe beim Wechseln neu angelegt.'),
 ('Swapper und Guesser','Der Swapper wählt zwei Spieler, bestätigt noch nicht. Ein anderer erschießt einen davon. Die Anzahl der Tausche darf nicht steigen.','Der Fehler tritt nur auf, wenn man beim Schuss selbst der Swapper ist.'),
 ('Neuer Mitspieler','Er tritt nach dem Einfügen der Einstellungen bei und muss dieselben TOR-Werte sehen.','Bots brauchen keine Einstellungen.'),
 ('Anti-TP beim Startort','Airship: Einer mit Anti tp wartet bei der Wahl des Startorts, der andere wählt sofort und startet ein Meeting. Danach darf der erste nicht außerhalb der Karte stehen.','Offline wählst nur du, die Bots stehen sofort auf der Karte.'),
 ('Vent-Bug aus Sicht der anderen','Einer springt beim Meeting in den Schacht, der andere schaut zu.','Offline siehst du nur eine Seite.'),
]
b=['<h1>Testplan für den TOR-Bugfix 1.8.9</h1><p class="mut">7 Durchgänge, offline, allein. Mit 1.7.0 sind alle bestanden. Auch die Haustiere aus 1.8.3 bis 1.8.8 sind offline bestätigt. Neu zu prüfen sind die Punkte unter „Nachprüfen in 1.8.9“ und der Teil „Geht nur online“. Häkchen und Notizen merkt sich der Browser auf diesem PC.</p>',
'<h2>Einmal vorbereiten</h2><ol>',
'<li>'+t('**Beide DLLs** (`TorBugfix.dll`, `MCI-TestBots-TOR.dll`) nach `BepInEx\\plugins` kopieren. Alte Dateien `Cl4ptpDraftFix.dll` und `Cl4ptpHostStats.dll` dort löschen.').replace('`','')+'</li>',
'<li>'+t('Spiel starten, **Lokal → Spiel erstellen**. Mit **F5** 14 Bots hinzufügen. Mit dir sind das **15 Spieler**. So viele sind es, weil 3 Impostor mit drei verschiedenen Rollen dabei sind und genug Opfer übrig bleiben.')+'</li>',
'<li>'+t('In den TOR-Einstellungen „Preset“ auf **Preset 2** stellen, damit eure echten Einstellungen in Preset 1 bleiben. Nutzt ihr Preset 2 schon, sichert es vorher mit dem Kopieren-Knopf.')+'</li>',
'<li>Diese Among-Us-Einstellungen von Hand setzen. Sie gelten für alle Durchgänge, nur die Durchgänge 6 und 7 brauchen 1 Impostor:</li></ol>',
'<div class="tab"><table><tr><th>Einstellung</th><th>Wert</th></tr>'+''.join(f'<tr><td>{a}</td><td>{x}</td></tr>' for a,x in [('Impostors','3'),('Kill Cooldown','10 s (oder der kleinste Wert)'),('Player Speed','1,5x'),('Emergency Meetings','9'),('Emergency Cooldown','0 s'),('Discussion Time','0 s'),('Voting Time','120 s (du wechselst im Meeting zwischen Spielern)'),('Aufgaben','1 Common, 0 Long, 1 Short')])+'</table></div>',
'<h2>So läuft jeder Durchgang</h2><ol><li>Karte einstellen.</li><li>Code unten kopieren und im Einstellungsmenü auf den <b>Einfügen-Knopf</b> klicken. Er wird kurz <b>gelb</b>, das ist richtig. Rot heißt: nicht übernommen.</li><li>Runde starten. Mit F9 einmal alle Spieler durchgehen und notieren, wer welche Rolle hat.</li><li>Tests der Reihe nach abarbeiten. Kommt etwas dazwischen, einfach F7 und den Durchgang neu starten.</li></ol>',
'<div class="tab"><table><tr><th>Taste</th><th>Wirkung</th></tr>'+''.join(f'<tr><td>{a}</td><td>{x}</td></tr>' for a,x in [('F9 / F10','nächsten / vorherigen Spieler steuern'),('F8','Meeting starten'),('F7','Runde beenden'),('F5 / F11','Bot dazu / alle Bots weg (nur in der Lobby)')])+'</table></div>',
'<p>In der Abstimmung stimmen alle Bots wie du. „Abstimmen“ heißt im Plan: überspringen, wenn nichts anderes dasteht. Die Bots laufen nicht, deshalb stehen am Anfang alle am Startpunkt zusammen. Das ist für viele Tests praktisch.</p>',
'<p>Welcher Bot welche Rolle und welchen Modifier bekommt, ist Zufall. Die Rollen selbst sind in den Durchgängen 1 bis 4, 6 und 7 immer alle dabei.</p>']
technik=[('Glitch', 'Glitch ausrüsten, die eigene Farbe wechseln und bis zu 35 Sekunden stehen bleiben.', 'Er trägt die Gegenfarbe deiner Farbe, bei Weiß, Grau und Schwarz ist er grün. Nach einer Weile stürzt er ab und startet neu.'), ('Orbit, Flimmer und Duplex', 'Alle drei ausrüsten, laufen, stehen und streicheln.', 'Die Bewegungen laufen glatt durch, ohne Sprung.'), ('Quassel', 'Quassel ausrüsten und bis zu 20 Sekunden stehen bleiben.', 'Er winkt und plappert.'), ('Argus', 'Argus ausrüsten, streicheln und bis zu 25 Sekunden stehen bleiben.', 'Beim Streicheln leuchtet er grün. Ab und zu tastet ein Laser den Boden ab.'), ('Strawberry Pi', 'Ausrüsten, laufen, stehen und streicheln.', 'Größe und Boden passen, nichts ist abgeschnitten.'), ('Technik-Tiere: Trauern', 'Mit jedem der sieben einmal sterben, vor allem mit Flimmer und Duplex.', 'Das Tier trauert.'), ('Technik-Tiere: Kacheln', 'Haustier-Menü öffnen.', 'Alle sieben haben ihre Kachel, Glitch in der Gegenfarbe. Insgesamt sind es 20 eigene Tiere.')]
neu=[('Kein Ruckeln','Spiel frisch starten, Haustier-Menü öffnen und alle eigenen Tiere nacheinander einmal anklicken.','Kein längeres Stocken mehr. Kermy und Cubix dürfen einen Augenblick später erscheinen.'),
 ('Ränder','Dabei auf die Kanten achten, vor allem bei Ashley, Dillo, Simba und Wattson.','Nichts ist abgeschnitten, und nirgends erscheinen Striche oder Punkte neben dem Tier.'),
 ('Cerby','Cerby ausrüsten, stehen, laufen und streicheln.','Der hintere Kopf lugt hervor, jeder Kopf hat ein Halsband. Nichts ist abgeschnitten.'),
 ('Simba','Simba ausrüsten, stehen und laufen.','Das Fell ist lang und rundum zerzaust.'),
 ('Wattson','Wattson ausrüsten, stehen und laufen.','Hände und Füße sind orange.'),
 ('Brie','Brie ausrüsten, laufen und stehen bleiben.','Die hintere Pfote liegt hinter dem Käse, die vordere davor.'),
 ('Professor und Ashley: Flug','Beide ausrüsten, in beide Richtungen laufen und stehen bleiben.','Sie fliegen höher als bisher, und am Boden läuft ein Schatten mit. Beim Landen passen Tier und Boden zusammen, oben ist nichts abgeschnitten.'),
 ('Ashley: Asche','Ashley ausrüsten und bis zu 35 Sekunden stehen bleiben, danach loslaufen.','Zerfall und Wiedergeburt laufen fließend, ohne Sprung nach oben oder unten.'),
 ('Pauli: Lampe','Pauli ausrüsten, loslaufen und stehen bleiben.','Die Schnauze ist stumpf. Die Lampe geht beim Sprung ins Loch an und nach dem Auftauchen aus.'),
 ('Dillo','Dillo ausrüsten, laufen und stehen bleiben.','Der ganze Panzer hat Punkte, auch als Kugel.'),
 ('Kacheln','Haustier-Menü öffnen.','Die acht Tiere sehen auf ihren Kacheln genauso aus wie im Spiel.')]
nach=[('Kacheln und Namen','Haustier-Menü öffnen und alle eigenen Haustiere anklicken.','Es sind dreizehn: Cerby, Simba, Wattson, Brie, Splinter, Cubix, Professor, Pauli, Dillo, Waddels, Shelldon, Kermy und Ashley. Cubix und Kermy haben auf ihren Kacheln deine aktuelle Farbe.'),
 ('Alte Wahl','Hattest du vorher schon ein eigenes Haustier gewählt: nach dem Update nachsehen.','Es ist noch ausgewählt und trägt seinen neuen Namen.'),
 ('Alle Tiere','Jedes Tier einmal ausrüsten. In der Lobby laufen, stehen und streicheln.','Größe und Boden passen, nichts ist abgeschnitten. Die Bewegungen laufen flüssig, nicht zu schnell und nicht in Zeitlupe.'),
 ('Kermy und Cubix: Farbe','Erst Kermy, dann Cubix ausrüsten und die eigene Farbe wechseln.','Beide nehmen sofort die neue Farbe an, auch auf der Kachel im Menü. Kermys Zunge bleibt rosa, sein Maul dunkelrot.'),
 ('Kermy: Fliege','Kermy ausrüsten und etwa 15 Sekunden stehen bleiben.','Eine Fliege taucht auf, und er fängt sie mit der Zunge.'),
 ('Ashley: Asche','Ashley ausrüsten und bis zu 35 Sekunden stehen bleiben.','Ashley verbrennt, wird zu einem Aschehaufen, schaut als Küken heraus und entsteht neu. Alles geht fließend ineinander über.'),
 ('Ashley: Loslaufen','Warten, bis Ashley ein Aschehaufen ist, und dann loslaufen.','Eine Flamme schießt hoch, und Ashley fliegt sofort hinterher.'),
 ('Professor','Professor ausrüsten, laufen und eine Weile stehen bleiben.','Er fliegt niedrig neben dir und landet. Ab und zu dreht er den Kopf samt Ohren einmal herum.'),
 ('Pauli','Pauli ausrüsten, loslaufen und stehen bleiben. Auch mehrmals kurz antippen.','Er springt kopfüber ins Loch, wandert als Erdhügel mit und taucht nach kurzer Pause auf. Bei kurzem Antippen taucht er nicht ständig auf und ab.'),
 ('Brie','Brie ausrüsten, laufen und stehen bleiben.','Brie läuft aufrecht und hält den Käse mit beiden Vorderpfoten.'),
 ('Shelldon und Waddels','Beide ausrüsten. Einmal sterben, damit sie trauern.','Shelldons Scheren hängen an den Armen. Waddels hat auch beim Trauern Hauer.'),
 ('Dillo','Dillo ausrüsten, nach links und nach rechts laufen, dann stehen bleiben.','Er rollt sich ein und kullert in Laufrichtung. Danach rollt er sich wieder aus.'),
 ('Cubix und Morphling','Runde mit Cubix starten. Mit dem Morphling eine Probe von dir nehmen und verwandeln.','Neben dem Morphling hüpft ein Cubix in deiner Farbe, danach steht dort wieder sein Haustier.'),
 ('Cubix und Camouflager','Mit Cubix die Tarnung des Camouflagers auslösen und abwarten.','Während der Tarnung ist Cubix weg. Danach ist er in der richtigen Farbe zurück.')]
b.append('<h2>Nachprüfen in 1.8.9</h2><div class="tab"><table><tr><th>Test</th><th>So geht’s</th><th>Richtig ist</th><th>OK</th></tr>'+''.join(f'<tr><td><b>{t(a)}</b></td><td>{t(x)}</td><td>{t(y)}</td><td><input type="checkbox" id="r189_{i}" aria-label="{e(a)} in Ordnung"></td></tr>' for i,(a,x,y) in enumerate(technik,1))+'</table></div>')
b.append('<h2>Haustiere in 1.8.7 und 1.8.8 (offline bestätigt)</h2><div class="tab"><table><tr><th>Test</th><th>So geht’s</th><th>Richtig ist</th><th>OK</th></tr>'+''.join(f'<tr><td><b>{t(a)}</b></td><td>{t(x)}</td><td>{t(y)}</td><td><input type="checkbox" id="r188_{i}" aria-label="{e(a)} in Ordnung"></td></tr>' for i,(a,x,y) in enumerate(neu,1))+'</table></div>')
b.append('<h2>Haustiere in 1.8.6 (offline bestätigt)</h2><div class="tab"><table><tr><th>Test</th><th>So geht’s</th><th>Richtig ist</th><th>OK</th></tr>'+''.join(f'<tr><td><b>{t(a)}</b></td><td>{t(x)}</td><td>{t(y)}</td><td><input type="checkbox" id="r186_{i}" aria-label="{e(a)} in Ordnung"></td></tr>' for i,(a,x,y) in enumerate(nach,1))+'</table></div>')
for n,titel,karte,rollenT,mods,tests in runden:
    b.append(f'<h2>Durchgang {n}: {e(titel)}</h2><p><b>{7 if n>=6 else 15} Spieler, Karte: {e(karte)}</b><br>Rollen: {e(rollenT)}<br>Modifier: {e(mods)}</p><button data-c="c{n}">Code {n} kopieren</button><textarea id="c{n}" readonly aria-label="Code {n}">{C[n]}</textarea>')
    b.append('<div class="tab"><table><tr><th>Nr.</th><th>Test</th><th>So geht’s</th><th>Richtig ist</th><th>OK</th></tr>')
    for i,(a,s,r) in enumerate(tests,1): b.append(f'<tr><td class="nr">{n}.{i}</td><td><b>{t(a)}</b></td><td>{t(s)}</td><td>{t(r)}</td><td><input type="checkbox" id="t{n}_{i}" aria-label="Test {n}.{i} in Ordnung"></td></tr>')
    b.append('</table></div>')
b.append('<h2>Geht nur online</h2><p>Dafür reichen zwei Leute mit je einem PC, bei Guesser, Swapper, Lawyer, Thief und Lovers braucht ihr mehr.</p><div class="tab"><table><tr><th>Test</th><th>Worauf achten</th><th>Warum nicht offline</th></tr>'+''.join(f'<tr><td style="white-space:normal"><b>{t(a)}</b></td><td>{t(s)}</td><td>{t(w)}</td></tr>' for a,s,w in online)+'</table></div>')
b.append('<h2>Hüte beim ersten Start</h2><p>Dafür brauchst du eine frische Kopie des Spielordners mit der Mod und der Fix-DLL, aber ohne den Ordner <b>TheOtherHats</b>. Beim ersten Start darf das Spiel nicht abstürzen. In der LogOutput.log steht am Ende „Hüte: angemeldet“.</p>')
b.append('<h2>Notizen und Fehler</h2><p>Bei einem Fehler: Nummer, Rolle und was passiert ist. Die <b>BepInEx\\LogOutput.log</b> kopieren, <b>bevor</b> du das Spiel neu startest, sonst wird sie überschrieben.</p><textarea id="notiz" style="height:180px;font:inherit" aria-label="Notizen"></textarea>')
js='''<script>
const lager={get:k=>{try{return localStorage.getItem('tor162_'+k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem('tor162_'+k,v)}catch{}}};
document.querySelectorAll('input[type=checkbox]').forEach(c=>{c.checked=lager.get(c.id)==='1';c.onchange=()=>lager.set(c.id,c.checked?'1':'0')});
const n=document.getElementById('notiz');n.value=lager.get('notiz')||'';n.oninput=()=>lager.set('notiz',n.value);
document.querySelectorAll('button[data-c]').forEach(k=>{const alt=k.textContent;k.onclick=async()=>{const f=document.getElementById(k.dataset.c);let ok=false;
 f.select();try{ok=document.execCommand('copy')}catch{}
 if(!ok)try{await navigator.clipboard.writeText(f.value);ok=true}catch{}
 k.textContent=ok?'Kopiert':'Bitte Strg+C drücken';setTimeout(()=>k.textContent=alt,2000)}});
</script>'''
testplan=seite('Testplan TOR-Bugfix 1.8.9','\n'.join(b),js)

# ---------------------------------------------------------------- Änderungen
A=[('Neu in 1.8.9',[
('1.8.9','Sieben neue Haustiere: Glitch, Orbit, Flimmer, Duplex, Strawberry Pi, Quassel und Argus','Glitch trägt die Gegenfarbe seines Besitzers und stürzt ab und zu ab. Quassel plappert, Argus tastet den Boden ab.','Nachprüfen'),
]),('Neu in 1.8.8',[
('1.8.8','Haustiere laden schneller','Beim ersten Auswählen stockte das Spiel, weil für jedes Einzelbild ein genauer Umriss berechnet wurde. Kermy und Cubix werden jetzt im Hintergrund eingefärbt.','offline bestätigt'),
]),('Neu in 1.8.7',[
('1.8.7','Cerby: hinterer Kopf und Halsbänder','Der hintere Kopf lugt hervor, und jeder Kopf hat ein eigenes Halsband.','offline bestätigt'),
('1.8.7','Simba, Wattson und Brie','Simba hat längeres Fell, Wattson orange Hände und Füße. Bries hintere Pfote liegt hinter dem Käse.','offline bestätigt'),
('1.8.7','Professor und Ashley fliegen höher','Dazu läuft ein Schatten am Boden mit.','offline bestätigt'),
('1.8.7','Pauli: Lampe und Schnauze','Die Lampe geht beim Sprung ins Loch an und nach dem Auftauchen aus. Die Schnauze ist stumpfer.','offline bestätigt'),
('1.8.7','Dillo: gepunkteter Panzer','Die Punkte sind jetzt am ganzen Panzer.','offline bestätigt'),
]),('Neu in 1.8.6',[
('1.8.6','Professor: Ohren drehen sich mit','Bisher drehte sich nur das Gesicht. Dazu sechs neue Zwischenbilder.','offline bestätigt'),
('1.8.6','Augen beim Erschrecken','Jedes Tier behält seine Augenfarbe, die Augen werden nur größer. Vorher waren sie bei fast allen kurz weiß.','offline bestätigt'),
('1.8.6','Shelldon: Arme und Scheren','Die Arme sind jetzt zu sehen, und die Scheren sitzen daran.','offline bestätigt'),
('1.8.6','Waddels: Hauer','Sie fehlten beim Trauern.','offline bestätigt'),
('1.8.6','Pauli: Krallen und Kopfsprung','Krallen an den Hinterpfoten. Beim Loslaufen springt er kopfüber ins Loch.','offline bestätigt'),
('1.8.6','Brie läuft auf zwei Beinen','Der Käse liegt in den Vorderpfoten. Vorher sah es nach fünf Beinen aus.','offline bestätigt'),
('1.8.6','Ashley: flüssigere Wiedergeburt','36 statt 14 Bilder, und sie startet nach 20 bis 30 statt 30 bis 60 Sekunden Stehen.','offline bestätigt'),
('1.8.6','Kermy und Cubix: Kachel in Spielerfarbe','Vorher war die Kachel immer blau.','offline bestätigt'),
('1.8.6','Simba und Dillo','Simbas Fell steht rundum ab, Dillos Schwanz läuft spitz zu.','offline bestätigt'),
]),('Neu in 1.8.5',[
('1.8.5','Neue Haustiere: Waddels, Shelldon, Kermy und Ashley','Wildschwein, Einsiedlerkrebs, Frosch und Phönix. Kermy hat die Farbe seines Besitzers und fängt Fliegen. Ashley zerfällt ab und zu zu Asche und entsteht neu.','offline bestätigt'),
('1.8.5','Namen für alle eigenen Haustiere','Zerberus heißt Cerby, Katze Simba, Helferlein Wattson, Maus Brie, Ratte Splinter, Quader Cubix, Eule Professor, Maulwurf Pauli und Gürteltier Dillo. Die gespeicherte Wahl bleibt.','offline bestätigt'),
('1.8.5','Flüssigere Bewegungen','Acht Bilder für Stehen, Laufen und Streicheln, bisher meist zwei bis vier.','offline bestätigt'),
('1.8.5','Neue Zeichnung der älteren neun Haustiere','Weichere Linien und Pinselglanz wie im Spiel. Simba ist zotteliger, Cubix und Wattson zeigen ihre Stimmung ohne Gesicht.','offline bestätigt'),
]),('Neu in 1.8.4',[
('1.8.4','Neue Haustiere: Maulwurf und Gürteltier','Der Maulwurf gräbt sich beim Laufen ein, das Gürteltier rollt sich zur Kugel.','offline bestätigt'),
('1.8.4','Alle eigenen Haustiere neu gezeichnet','Dickere Kontur, kräftigere Schatten und weniger Kleinteile, wie bei den Haustieren aus dem Spiel.','offline bestätigt'),
]),('Neu in 1.8.3',[
('1.8.3','Neue Haustiere: Maus, Ratte, Eule und springender Quader','Die Eule fliegt, der Quader hüpft und hat die Farbe seines Besitzers.','offline bestätigt'),
]),('Neu in 1.8.2',[
('1.8.2','Neues Haustier: Helferlein','Ein Blechroboter mit Glühbirnenkopf. Das Licht zeigt seine Stimmung.','offline bestätigt'),
]),('Neu in 1.8.1',[
('1.8.1','Zerberus und Katze im Stil der anderen Haustiere','Dicke farbige Kontur, Schattierung und weniger Details.','offline bestätigt'),
]),('Neu in 1.8.0',[
('1.8.0','Zerberus und Katze als eigene Haustiere','Beide haben eine eigene Kachel im Menü und eigene Bilder. Der Hund bleibt der normale Hund. Speichern und Übertragen erledigt das Spiel.','offline bestätigt'),
]),('Neu in 1.7.5',[
('1.7.5','Zerberus als Haustier','Zuerst ersetzte er den Hund. Seit 1.8.0 ist er ein eigenes Haustier.','bestätigt'),
]),('Neu in 1.7.3',[
('1.7.3','TAB in der Options-Übersicht öffnet keine Karte mehr','Der Mod blättert mit TAB, das Spiel öffnet damit die Karte. Solange die Übersicht offen ist, bleibt die Karte zu.','bestätigt'),
('1.7.3','Ninja-Spur und Yoyo-Abbild im Landeschiff auf Polus','Sie lagen so tief wie vorher die Portale, der Boden verdeckte sie.','bestätigt'),
]),('Neu in 1.7.2',[
('1.7.2','Portale sind auch im Landeschiff auf Polus zu sehen','Sie lagen tiefer als Fallen und Bomben, der Boden verdeckte sie.','bestätigt'),
('1.7.2','Arsonist: Spielerbilder am linken Rand','Die Reihe reichte bis unter seinen Knopf und rückte nach dem Meeting noch weiter nach rechts.','bestätigt'),
]),('Neu in 1.7.1',[
('1.7.1','Portal-Knopf verdeckt keine Bilder mehr','Beim Bounty Hunter lag er auf dem Ziel, beim Arsonist auf den Spielerbildern. Dort sitzt er jetzt eine Reihe höher.','bestätigt'),
('1.7.1','Bomber: nach einem Pursuer-Block nur eine Wartezeit','Der Mod ließ erst die Zeit der Bombe in Grün ablaufen, obwohl keine lag, danach die Abklingzeit.','bestätigt'),
('1.7.1','Vampir: abgewehrter Biss blinkt nur einmal','Der Biss blieb vorgemerkt, wenn man beim Ablauf einen anderen Spieler steuerte. Das gibt es nur mit Test-Bots.','bestätigt'),
('1.7.1','Airship: Anti-Teleport setzt niemanden außerhalb der Karte ab','Begann ein Meeting während der Startort-Wahl, merkte sich der Mod den Warteplatz außerhalb der Karte.','online'),
]),('Neu im Spiel',[
('1.7.0','Neue neutrale Rolle: Opportunist','Er gewinnt mit, wenn er am Ende noch lebt, egal wer sonst gewinnt. Zündet der Arsonist, stirbt er mit den anderen und gewinnt nicht. Nur wenn das Mini hinausgewählt wird, verlieren weiterhin alle. Er kann nicht töten, seine Aufgaben zählen nicht. Die Einstellung steht bei „Neutral Roles“ ganz unten, Standard ist 0 %.','7.2, 7.3, 7.5, 7.6, 7.7, 7.8'),
('1.7.0','„Lighter“ und „Darker“ nach echter Helligkeit','Bisher entschied die Spielernummer. Jetzt ist die hellere Hälfte der Runde „Lighter“, bei ungerader Zahl einer mehr. Festgelegt wird das beim Rundenstart. Es gilt überall: Meeting, Detective, Medium, Hacker, Portalmaker und Ninja.','7.4'),
('1.7.0','Vier Farben ausgetauscht','Sie sahen anderen zu ähnlich. Slime wird Pistazie, Lemon wird Zuckerrosa, Blurple wird Neonviolett, Darkness wird Rostrot. Wer eine davon trug, hat jetzt die neue.','7.1'),
]),('Rollenwahl und Spielablauf',[
('1.0','Rollenwahl (Draft) startet wieder','Neuere Among-Us-Versionen rufen die Stelle, an der die Wahl hing, nicht mehr einzeln auf. Niemand bekam eine Rolle. Die Wahl hängt jetzt am Ablauf der Einblendung.','5.1'),
('früh','Airship: Abklingzeiten, Geister und Jester-Sieg nach dem Meeting','Gleiche Ursache: Alles, was der Mod nach einem Airship-Meeting erledigt, lief nicht mehr.','4.2, 4.7'),
('früh','Vampir und andere springen beim Töten nicht zum Opfer','Gleiche Ursache bei der Tötungs-Animation.','2.2'),
('früh','Neue Mitspieler bekommen die TOR-Einstellungen','Gleiche Ursache beim Beitritt.','online'),
('1.3.0','Hängende Rollenwahl wird beendet','Solange der Mod glaubt, dass die Wahl läuft, spielt er die Musik weiter und hält alle Abklingzeiten an.','5.2'),
('1.5.0','Impostor-Auslosung vor jeder Runde neu gemischt','Wegen des Gerüchts, dass immer derselbe Killer wird. Einen Fehler konnte ich nicht nachweisen. Der Zufall bekommt trotzdem jede Runde einen neuen Startwert, und das Ergebnis steht im Protokoll.','5.4'),
('1.5.0','Hüte laden im Hintergrund','Der Absturz nach der Installation kommt vermutlich vom Laden der rund 1000 Bilder über das Spiel. Die Ursache ist nicht bewiesen.','eigener Test'),
('1.6.3','Runde endet nicht mehr zu früh, wenn der Thief stiehlt','Er bekam die Rolle kurz vor dem Tod des Opfers. Prüfte der Host genau dazwischen, zählte er bei vier Lebenden zwei Impostor gegen zwei andere.','online'),
]),('Schacht (Vent)',[
('1.2.0','Leertaste und Benutzen-Taste führen in den Schacht','Das ging früher. Aufgaben und Türen haben Vorrang.','1.1'),
('1.6.0','Kein Rauswurf nach Zeitgrenze','Der Mod gibt Schacht-Rollen im Hintergrund den Engineer des Grundspiels, samt dessen Zeitgrenze.','1.2'),
('1.6.0','Wer seine Schacht-Rolle verliert, kommt nicht mehr hinein','Der Engineer im Hintergrund blieb nach Shifter oder Eraser bestehen.','1.8, 4.6'),
('1.6.1','Kein Hängenbleiben, wenn ein Meeting auf den Sprung fällt','Man galt danach weiter als „im Schacht“, war unsichtbar oder unbeweglich. Der Fix räumt nach dem Meeting auf. 1.6.0 übersah Fälle direkt am Schacht (vor allem mit Anti-TP) und Unsichtbarkeit außerhalb.','1.3, 1.4'),
]),('Impostor-Rollen',[
('1.5.0','Vampir: gerettetes Opfer stirbt nicht mehr im nächsten Meeting','Nach der Abwehr blieb das Opfer als gebissen vorgemerkt.','2.1'),
('1.5.0','Bomber: Knopf nach Pursuer-Block nicht mehr gesperrt','Der Mod merkte sich eine Bombe, die es nicht gab.','3.7'),
('1.5.1','Bomber: Legen löst eigene Rüstung und Schild nicht mehr aus','Beim Legen prüft der Mod einen Angriff des Bombers auf sich selbst.','3.2'),
('1.5.1','Bomber: Überlebende zählen nicht als Bombenopfer','Sie kamen trotz Schild in die Totenliste.','–'),
('1.6.0','Bomber: Abklingzeit nach Meeting nur einmal','Die Wirkzeit der Bombe lief nach dem Meeting weiter, danach kam die Abklingzeit noch einmal.','3.3'),
('1.6.0','Yo-Yo: Meeting während des Sprungs','Der Rücksprung zielte auf eine Markierung, die gelöscht war.','1.9'),
('1.6.0','Bounty Hunter: keine Fehlerschleife nach dem Tod','Der Mod fragte einen Pfeil ab, den er selbst gelöscht hatte. Alles dahinter fiel aus, z. B. das Ende von Tarnung und Verwandlung.','3.5'),
('1.6.0','Ninja: Schild-Umriss verrät ihn nicht','Der Umriss wurde unabhängig von der Unsichtbarkeit gezeichnet.','–'),
('1.5.0','Cleaner und Vulture: Leichen wegräumen','Das brach ab, nachdem das Medium zum Sidekick geworden war, weil dessen Leichenliste leer war.','4.4'),
]),('Neutrale Rollen',[
('1.5.0','Thief: stirbt nicht am Fluch der getöteten Witch','Eine Bedingung im Code war falsch zugeordnet.','2.4'),
('1.5.0','Lawyer als Guesser: Meeting läuft nach Schuss auf den Mandanten weiter','Der Host beförderte ihn mittendrin und brach danach ab.','–'),
('1.6.0','Lawyer: stirbt beim Rauswurf des Mandanten bei allen','Kam die Nachricht des Hosts zu früh an, lebte er auf einzelnen PCs weiter.','online'),
('1.6.0','Lawyer: wird Pursuer, wenn der Mandant als Shifter stirbt','Der Mod behandelte das wie einen Rauswurf und tötete ihn mit.','–'),
('1.6.0','Arsonist: Spielerbilder bleiben','Verlor der Bounty Hunter seine Rolle, blendete der Mod die Bilder bei allen aus.','3.1 (teilweise)'),
('1.6.0','Siegerliste bei Crew-Sieg mit Lovers','Thief, Prosecutor und tote Pursuer zählten fälschlich als Sieger.','3.8'),
]),('Crew-Rollen',[
('1.2.0','Engineer behebt die Absturz-Sabotage der Airship','Sie hat im neuen Spiel einen anderen Namen.','4.1'),
('1.3.0','Snitch: Raum des Hosts fehlt nicht mehr','Er kam an, bevor die anderen ihre alte Liste leerten, und wurde mit gelöscht.','online'),
('1.4.0','Hacker: Knöpfe bleiben nach dem Admin-Tisch sichtbar','Der Mod blendet alles aus, solange man stillsteht.','1.11'),
('1.4.0','Portalmaker: nur ein Knopf am Portal, mit Ziel','Der zweite war dort immer grau.','1.12'),
('1.6.0','Portal-Protokoll nennt den richtigen Spieler','War jemand verwandelt, stand bei jedem Reisenden das Opfer des Morphlings.','3.4'),
('1.5.0','Tracker: Pfeil verschwindet beim Tod','Der Mod schaltete nur die Näherungsanzeige ab.','1.13'),
('1.5.0','Swapper: keine geschenkten Tausche','Starb ein ausgewählter Spieler, gab es für jeden Lebenden einen Tausch dazu.','online'),
('1.6.0','Trapper: Meeting öffnet, auch wenn jemand gegangen ist','Der Beginn des Meetings brach bei fehlenden Spielern ab.','online'),
('1.6.0','Guesser: kein Schuss-Knopf auf gerade Erschossene','Aufgeräumt wurde nur im eigenen Guesser-Modus.','online'),
('1.6.0','Sheriff und Thief: Abklingzeit nach Fehlschuss mit Rüstung','Rettete sie die Rüstung, konnten sie sofort wieder schießen.','–'),
('1.6.3','Medium: richtige Auskunft bei verliebtem Sheriff, Thief oder Warlock','Starb er durch eigenen Fehler, nannte der Geist oft trotzdem den Tod des Partners.','6.1, 6.2'),
]),('Modifier',[
('1.6.3','Lovers: Der mitgestorbene Partner kommt als Geist durch Wände','Kam sein Tod schon vorher in den Daten des Hosts an, übersprang der Mod das eigentliche Sterben.','online'),
('1.5.0','Bloody: Spur auch beim zweiten Opfer','Der alte Eintrag des Täters blockierte den neuen.','2.3'),
('1.6.0','Bloody: keine Fehlerschleife, wenn der Täter geht','Der Mod suchte dauernd nach einem Spieler, den es nicht mehr gab.','online'),
('1.6.0','Anti-Teleport: Rücksprung schon während der Einblendung','Bisher erst danach, deshalb der versetzte Sprung. Auf der Airship geht es nur nach der Startort-Wahl.','1.3, 4.3'),
('1.6.0','Anti-Teleport: kein alter Ort','Konnte man sich beim Meeting nicht bewegen, nahm der Mod den Ort vom Meeting davor.','1.5'),
('1.6.0','Chameleon: Schild-Umriss verblasst mit','Er blieb sichtbar.','1.10'),
]),('Oberfläche und Stabilität',[
('1.6.4','Skip-Knopf bleibt, wenn jemand im Meeting geht','Verließ der gemeldete Tote das Spiel, konnte der Mod das Meeting für einen Notfall halten und das Überspringen sperren. Verschwindet der Knopf aus anderem Grund, kommt er zurück, solange man noch abstimmen darf.','online'),
('1.6.3','Kill Distance „Long“ bleibt und wirkt','Beim Öffnen des Laptops sprang sie auf „Short“, und im Spiel galt nur die Reichweite von „Medium“. „Short“ und „Medium“ sind unverändert.','5.5'),
('1.6.3','Kein doppelter Knopf im Ratefenster','Das Fenster ist eine Kopie des Meeting-Handys, samt Knopf von Mayor oder Swapper.','4.8'),
('1.6.2','Neuer Name, keine Statistik- oder Discord-Teile','Fehlerkorrekturen und Datenerfassung sollen getrennt sein. Am Verhalten im Spiel ändert sich nichts.','–'),
('1.4.0','Knöpfe sind in der Abklingzeit einheitlich grau','Einige blieben farbig. Grüne Zahl heißt: Die Fähigkeit wirkt gerade.','1.12'),
('1.3.0','Kein Schimpfwortfilter, „(Guesser)“ lesbar','Der Filter machte aus „Trap 1:“ ein „T*****:“. Der Zusatz war weiß auf weiß.','1.6'),
('1.5.0','Unteroptionen ausgeschalteter Rollen verschwinden','Der Mod prüfte nur zwei Ebenen.','5.3'),
('1.6.0','Ein Fehler legt nicht mehr alle Rollen lahm','Der Mod aktualisiert alle Rollen in einem Rutsch. Brach eine ab, fielen die dahinter aus.','3.5'),
])]
z=['<h1>Alle Änderungen bis Fassung 1.8.9</h1><p class="mut">Zusatz-Mod für The Other Roles 4.8.1. Die Mod selbst ist unverändert, alles steckt in <b>TorBugfix.dll</b> (bis 1.6.1 hieß sie Cl4ptpDraftFix.dll).</p>',
'<p><b>Stand der Prüfung:</b> Alle sieben Offline-Durchgänge sind mit 1.7.0 im Spiel bestanden. Die Korrekturen aus 1.7.1 bis 1.7.5 und die Haustiere aus 1.8.0 bis 1.8.8 sind offline bestätigt. Offen sind die Technik-Tiere aus 1.8.9 und alles, was nur online geht. Die letzte Spalte nennt den passenden Test im Testplan. „–“ heißt: kein eigener Test, weil die Lage nur zufällig oder sehr selten entsteht.</p>',
'<p><b>Online brauchen alle Mitspieler dieselbe DLL.</b></p>']
for titel,zeilen in A:
    z.append(f'<h2>{titel}</h2><div class="tab"><table><tr><th>Seit</th><th>Änderung</th><th>Begründung</th><th>Test</th></tr>'+''.join(f'<tr><td>{v}</td><td><b>{t(a)}</b></td><td>{t(w)}</td><td>{x}</td></tr>' for v,a,w,x in zeilen)+'</table></div>')
z.append('''<h2>Test-Bots (MCI-TestBots-TOR.dll, Fassung 1.0.8)</h2><ul>
<li>Allein testen: Bots hinzufügen und mit F9/F10 steuern. <b>Grund:</b> Echte Mitspieler haben nicht die Geduld dafür.</li>
<li>Nach einem Wechsel stimmen Rollenknöpfe, Geister, Arsonist-Bilder, Räume der Snitch und Sicht. <b>Grund:</b> Der Mod bereitet das nur für den Spieler vor, der zu Beginn gesteuert wird.</li>
<li>Abklingzeiten aller Bots laufen gleichzeitig. <b>Grund:</b> Sonst müsste man nach jedem Wechsel neu warten.</li>
<li>Eine behobene Sabotage gilt für alle Bots. <b>Grund:</b> Sonst blieb der Notfallknopf gesperrt.</li></ul>
<h2>Offen</h2><ul>
<li><b>Portal-Sprung:</b> Bei einem starken Ruckler kann er ausfallen.</li>
</ul>
<p class="mut">Statistik und Discord sind nicht enthalten. Sie kommen später als eigene DLL dazu.</p>''')
aend=seite('Änderungen TOR-Bugfix 1.8.9','\n'.join(z))
nums={f'{n}.{i}' for n,*_,ts in runden for i in range(1,len(ts)+1)}
for _,zs in A:
    for *_x,x in zs:
        for k in re.findall(r'\d+\.\d+',x): assert k in nums,k
assert V=='1.8.9','Versionstexte in doku.py anpassen'
O=R+'/ausgabe/TOR-Bugfix-1.8.9'; shutil.rmtree(O,ignore_errors=True)
for d in ('','/DLLs','/Codes','/Anleitungen'): os.makedirs(O+d,exist_ok=True)
w=lambda f,s:open(O+'/'+f,'w',encoding='utf-8-sig' if f.endswith('txt') and 'Codes' not in f else 'utf-8',newline='\r\n' if f.endswith('.txt') and 'Codes' not in f else '').write(s)
w('TESTPLAN.html',testplan); w('AENDERUNGEN.html',aend)
for n in C: w(f'Codes/Durchgang-{n}.txt',C[n])
w('LIES-MICH.txt','''TOR-Bugfix 1.8.9 für The Other Roles 4.8.1
=======================================

1. Among Us beenden.
2. Aus dem Ordner DLLs nach <Among Us>\\BepInEx\\plugins kopieren, alte Cl4ptpDraftFix.dll dort löschen:
   TorBugfix.dll     der Fix. Online brauchen ihn alle Mitspieler.
   MCI-TestBots-TOR.dll   nur zum Testen. Danach wieder löschen.
3. TESTPLAN.html im Browser öffnen. Die Einstellungen kopierst du dort per Knopf.

AENDERUNGEN.html   alle Änderungen mit Begründung
Codes              dieselben Einstellungen als Textdateien
Anleitungen        ausführliche Anleitungen
Quellcode          Quellcode beider DLLs (GPLv3)
''')
D=R+'/tor-bugfix/'
shutil.copy(D+'bugfix/TorBugfix.dll',O+'/DLLs'); shutil.copy(D+'test-bots/MCI-TestBots-TOR.dll',O+'/DLLs')
for f in ('bugfix/ANLEITUNG-BUGFIX.md','test-bots/ANLEITUNG-TESTBOTS.md','INSTALLATION.md'): shutil.copy(D+f,O+'/Anleitungen')
for a in ('bugfix','test-bots'): shutil.copytree(D+a+'/quellcode',O+'/Quellcode/'+a,ignore=shutil.ignore_patterns('obj','bin'))
