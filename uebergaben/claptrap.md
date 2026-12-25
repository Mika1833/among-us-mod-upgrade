# Übergabe: Claptrap – Bot & Statistik
**Ziel:** Discord-Bot cl4p_tp betreiben und Among-Us-Statistik zählen (rausgeworfen, getötet und so weiter).
**Stand (25.12.2026):** Zurückgestellt. Der Bot ist auf discord.js 14 umgebaut, seine 12 Tests bestehen. Mit echtem Discord und auf einem echten Server lief er noch nicht. Die Statistik-Mod in `cl4p_tp/host-mod` ist ein früher Stand.
**Entschieden:** Statistik und Discord kommen als **eigene DLL**, getrennt von `TorBugfix.dll`. Der alte Server existiert nicht mehr.
**Dateien:** `cl4p_tp/ANLEITUNG.md` (Server und Bot einrichten), `cl4p_tp/MOD-UPDATE.md`, `cl4p_tp/bot` (Tests: `npm ci && npm test`), `cl4p_tp/docker-compose.yml` (Bot, Caddy, optional Among-Us-Server), `cl4p_tp/host-mod/quellcode`.
**Vorsicht:** Guesser- und Witch-Kills zählt die Statistik-Mod über einen eigenen Zugriff auf The Other Roles. Zuerst prüfen, ob das mit 4.8.1 und neben TorBugfix 1.8.6 noch stimmt. Zugangsdaten nur in `.env` auf dem Server, nie ins Repo oder in den Chat.
**Offen:** Wo läuft der Bot (Mietserver, eigener PC)? Welche Werte sollen gezählt werden? Welche Domain?
**Nächster Schritt:** Mit der Person klären, wo der Bot laufen soll.
