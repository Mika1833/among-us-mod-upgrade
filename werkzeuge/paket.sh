#!/bin/bash
# Schreibt Testplan, Änderungsliste und das fertige Paket nach ausgabe/. Vorher bau.sh.
set -e
R=$(cd "$(dirname "$0")/.." && pwd); V=$(sed -n 's:.*<Version>\(.*\)</Version>.*:\1:p' "$R/tor-bugfix/bugfix/quellcode/TorBugfix.csproj")
[ -e "$R/tor-bugfix/test-bots/MCI-TestBots-TOR.dll" ] || { dotnet build "$R/tor-bugfix/test-bots/quellcode" -c Release -o "$R/.werkstatt/tbout" -p:InteropDir="$R/.werkstatt/interop-2026.9.29" --property:BaseIntermediateOutputPath="$R/.werkstatt/tbobj/" -v q --nologo; cp "$R/.werkstatt/tbout/MCI-TestBots-TOR.dll" "$R/tor-bugfix/test-bots/"; }
mkdir -p "$R/ausgabe"; cd "$R/werkzeuge/doku"
python3 - "$R/.werkstatt/torj/TheOtherRoles/CustomOptionHolder.cs" /tmp x "$PWD" "$R" "$V" <<'P'
import sys
P,R,V=sys.argv[4:7]
exec(open(P+'/doku.py',encoding='utf-8').read())
P
cd "$R/ausgabe"; rm -f "TOR-Bugfix-$V.zip"; zip -qr "TOR-Bugfix-$V.zip" "TOR-Bugfix-$V"; ls -la "TOR-Bugfix-$V.zip"
