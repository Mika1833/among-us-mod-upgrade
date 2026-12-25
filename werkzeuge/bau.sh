#!/bin/bash
# Baut TorBugfix.dll und prüft sie gegen das Spiel und The Other Roles. Vorher einmal einrichten.sh.
R=$(cd "$(dirname "$0")/.." && pwd); T=$R/.werkstatt; export DOTNET_ROLL_FORWARD=Major
python3 "$R/werkzeuge/haustiere/raender.py" || exit 1
dotnet build "$R/tor-bugfix/bugfix/quellcode" -c Release -o "$T/dfout" -p:InteropDir="$T/interop-2026.9.29" --property:BaseIntermediateOutputPath="$T/dfobj/" 2>&1 | grep -E "error|warning|rror\(s\)|arning\(s\)" | sort -u
[ "${PIPESTATUS[0]}" = 0 ] || exit 1
cp "$T/dfout/TorBugfix.dll" "$R/tor-bugfix/bugfix/"
# Sechs generische Zugriffe meldet sig immer als FEHLT, das ist ein bekannter Fehlalarm.
dotnet "$T/sig/sig.dll" "$T/dfout/TorBugfix.dll" "$T/interop-2026.9.29" | grep -E "FEHLT|geprüft"
DOTNET_ROOT="$T/rt6" "$T/rt6/dotnet" "$T/probe/probe.dll" "$T" patch 2>&1
