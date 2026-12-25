# CL4P-TP: Discord-Bot mit Statistik für The Other Roles

So hängt alles zusammen:

```
Among Us mit The Other Roles + Host-Mod (PC des Hosts)
        │  HTTPS, mit Schlüssel gesichert
        ▼
Caddy  →  Discord-Bot mit Datenbank (dein Linux-Server)
```

Für das aktuelle Among Us braucht ihr zuerst die neue Mod-Version, siehe **`MOD-UPDATE.md`**. Dort steht auch, wie du den
optionalen eigenen Among-Us-Server einschaltest.

## 1. Was du brauchst

- **Einen kleinen Linux-Server (VPS)** mit Ubuntu 24.04 und eigener IPv4-Adresse. 1 GB RAM sollte reichen.
- **Eine Domain oder Subdomain** mit einem **A-Eintrag** auf die IPv4-Adresse des Servers,
  zum Beispiel `bot.deine-domain.de`. Kostenlos geht es etwa mit DuckDNS.

## 2. Discord vorbereiten

1. Öffne <https://discord.com/developers/applications> und wähle deine App oder lege eine neue an.
2. Unter **Bot** auf **Reset Token** klicken und den Token kopieren. Der alte Token aus dem Projekt ist damit ungültig.
3. Die "Privileged Gateway Intents" können alle **aus** bleiben.
4. Unter **OAuth2 → URL Generator** `bot` und `applications.commands` ankreuzen, dazu diese Rechte:
   View Channels, Send Messages, Embed Links, Attach Files, Read Message History, Manage Messages, Manage Roles.
   **Kein Administrator.** Mit dem Link lädst du den Bot ein.
5. In den Servereinstellungen unter **Rollen** die Bot-Rolle über die Rollen ziehen, die er vergeben soll,
   aber unter die Admin- und Moderatorrollen.
6. In Discord unter **Einstellungen → Erweitert** den Entwicklermodus einschalten. Dann Rechtsklick auf den
   Discord-Server und **Server-ID kopieren**.

## 3. Linux-Server einrichten

Melde dich an (`ssh root@DEINE-IP`) und installiere Docker nach der offiziellen Anleitung:
<https://docs.docker.com/engine/install/ubuntu/>

Gib in der Firewall deines Anbieters nur diese TCP-Ports frei: **22** (SSH, möglichst mit Schlüssel statt
Passwort), **80** und **443**. Nur mit eigenem Among-Us-Server kommt **UDP 22023** dazu.

Kopiere den Ordner von deinem PC auf den Server:

```
scp -r cl4p_tp root@DEINE-IP:/opt/
```

Dann auf dem Server:

```
cd /opt/cl4p_tp
cp .env.example .env
chmod 600 .env
openssl rand -hex 32     # Ergebnis bei PLUGIN_SECRET eintragen
nano .env                # alle Felder ausfüllen
docker compose up -d --build
docker compose logs -f   # beenden mit Strg+C
```

Es läuft, wenn beim Bot `Hi, my name is ...` steht und `https://DEINE-DOMAIN/health` im Browser `{"ok":true}` zeigt.

## 4. Host-Mod einrichten

Nur wer die Lobby eröffnet, braucht sie. Die anderen installieren nichts zusätzlich.

1. The Other Roles muss schon installiert sein.
2. `host-mod/Cl4ptpHostStats.dll` nach `Among Us/BepInEx/plugins/` kopieren.
3. Among Us einmal starten und wieder schließen.
4. `Among Us/BepInEx/config/de.cl4ptp.hoststats.cfg` öffnen und eintragen:
   ```
   Adresse = https://DEINE-DOMAIN
   Schluessel = (Wert von PLUGIN_SECRET)
   ```
5. Spiel neu starten. In `BepInEx/LogOutput.log` steht dann `Bereit, melde an ...`.

Haben mehrere Leute die Mod, meldet immer nur der aktuelle Host. Gib den Schlüssel nur Leuten, denen du vertraust:
Wer ihn hat, kann die Statistik fälschen.

## 5. Benutzen

Jeder, der mitgezählt werden will, gibt auf Discord `/verknuepfen` ein und schreibt den Code in den Lobby-Chat:
`!link CODE`. Ab der nächsten Runde wird gezählt.

| Befehl | Wer | Zweck |
|---|---|---|
| `/verknuepfen` | alle | Discord mit dem Spielnamen verbinden |
| `/stats`, `/rangliste` | alle | Statistik ansehen |
| `/daten-loeschen` | alle | eigene Daten löschen, Admins auch fremde |
| `/rollenauswahl` | Rollen verwalten | Rollen per Knopf |
| `/clear` | Nachrichten verwalten | Kanal aufräumen |
| `/embed` | Server verwalten | Anleitung oder Begrüßung posten |

## Was gezählt wird

| Ereignis | Zählt als |
|---|---|
| Kill durch Impostor, Sheriff, Jackal, Vampir, Ninja, Bomber usw. | Kill und Tod |
| Erschossen durch Guesser, verhext durch Witch | Kill und Tod |
| Per Abstimmung rausgeworfen (auch als Jester) | Rauswurf |
| Tod aus Liebe, Fehlschuss des Sheriffs oder Guessers auf sich selbst, Arsonist-Sieg, Rundenabbruch | nichts |
| Hide 'n' Seek und PropHunt von The Other Roles | nichts |

"Als Impostor" zählt nur echte Impostor-Rollen, nicht Jackal und andere Neutrale.

## Was du beachten musst

- **Der Host muss die Mod haben.** Runden bei anderen Hosts werden nicht gezählt.
- **Gezählt wird nach Spielname.** Wer sich umbenennt, verknüpft sich neu. Haben zwei Spieler in einer Runde
  denselben Namen, zählt dieser Name in der Runde nicht.
- **Alle in der Lobby sehen den Code.** Er gilt nur einmal und ist nach dem Einlösen wertlos.
- **Datenschutz:** Gespeichert werden Discord-ID, Spielname und Spielereignisse, und nur von Leuten, die sich
  verknüpft haben.
- **Among-Us-Updates:** Nach großen Updates funktioniert die Mod erst wieder, wenn auch The Other Roles so weit ist.
  Eventuell muss sie neu gebaut werden: in `host-mod/quellcode` mit dem .NET SDK `dotnet build -c Release`.

## Pflege

**Aktualisieren** (etwa einmal im Monat):

```
apt update && apt upgrade -y
cd /opt/cl4p_tp
docker compose build --pull && docker compose pull caddy && docker compose up -d
```

**Datenbank sichern:**

```
docker compose stop bot
docker compose cp bot:/daten ./sicherung-$(date +%F)
docker compose start bot
```

`docker compose down` behält die Daten. `docker compose down -v` **löscht** sie.

## Wenn etwas nicht geht

| Problem | Ursache |
|---|---|
| `Start fehlgeschlagen: An invalid token was provided` | `BOT_TOKEN` in `.env` prüfen |
| `Befehle konnten nicht angemeldet werden` | `GUILD_ID` falsch oder Bot nicht eingeladen |
| `/health` nicht erreichbar | A-Eintrag oder Ports 80/443 prüfen, `docker compose logs caddy` |
| "Dafür fehlen mir hier die Rechte" | Bot-Rechte im Kanal oder Position der Bot-Rolle prüfen |
| Es wird nichts gezählt | Beim Host in `BepInEx/LogOutput.log` nach `CL4P-TP` suchen. `HTTP 401` heißt: Der Schlüssel stimmt nicht |
| `TheOtherRoles nicht gefunden` im Log | Eine andere Version der Mod. Guesser- und Witch-Kills fehlen dann |

Nach Änderungen an der `.env`: `docker compose up -d`
