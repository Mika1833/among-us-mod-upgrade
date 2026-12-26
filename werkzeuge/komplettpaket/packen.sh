#!/bin/bash
# Packt The Other Roles 4.8.1, TorBugfix und die Anleitung zu einem Zip für Mitspieler. Vorher einrichten.sh und bau.sh.
# Nimmt die gebaute tor-bugfix/bugfix/TorBugfix.dll, also am besten direkt nach dem Test packen.
set -e
H=$(cd "$(dirname "$0")" && pwd); R=$(cd "$H/../.." && pwd); T=$R/.werkstatt; K=$T/komplettpaket; B=$R/tor-bugfix/bugfix
V=$(sed -n 's:.*<Version>\(.*\)</Version>.*:\1:p' "$B/quellcode/TorBugfix.csproj"); Z=$R/ausgabe/Among-Us-Mod-Komplettpaket-$V.zip
rm -rf "$K"; mkdir -p "$K/TorBugfix-Infos" "$R/ausgabe"; unzip -q "$T/rel/tor.zip" -d "$K"
cp "$B/TorBugfix.dll" "$K/BepInEx/plugins/"
cp "$B/quellcode/LICENSE" "$K/TorBugfix-Infos/"; sed '/^- Test-Bots wählen automatisch/d' "$B/ANLEITUNG-BUGFIX.md" > "$K/TorBugfix-Infos/ANLEITUNG-BUGFIX.md"
rsync -a --exclude bin --exclude obj "$B/quellcode/" "$K/TorBugfix-Infos/Quellcode/" 2>/dev/null || cp -r "$B/quellcode" "$K/TorBugfix-Infos/Quellcode"
sed "s/@FASSUNG@/$V/; s/\$/\r/; 1s/^/\xEF\xBB\xBF/" "$H/ZUERST-LESEN.txt" > "$K/ZUERST-LESEN.txt"
rm -f "$Z"; (cd "$K" && zip -qr "$Z" .); unzip -tq "$Z"; ls -la "$Z"
