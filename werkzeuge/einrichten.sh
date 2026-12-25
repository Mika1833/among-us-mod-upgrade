#!/bin/bash
# Holt auf einem leeren Rechner alles, was bau.sh braucht, nach .werkstatt/. Braucht das .NET-SDK 10, git, curl und unzip.
set -e
R=$(cd "$(dirname "$0")/.." && pwd); T=$R/.werkstatt; P=$R/werkzeuge/pruefung; SPIEL=2026.9.29
mkdir -p "$T/rel/new"; cd "$T"
tor() { # The Other Roles 4.8.1, geprüfte Datei
  [ -e rel/new/BepInEx ] && return
  curl -fsSL -o rel/tor.zip https://github.com/JFU86/TheOtherRoles/releases/download/v4.8.1/TheOtherRoles.zip
  echo "49ff3c07cab236b37af2fb40f8f7024c70d75be23cc0e8f4ed2252724a23bd1b  rel/tor.zip" | sha256sum -c -
  unzip -qo rel/tor.zip -d rel/new
}
quelle() { [ -d torj ] || git clone -q --depth 1 --branch v4.8.1 https://github.com/JFU86/TheOtherRoles.git torj; }
stubs() { # Schnittstellen des Spiels aus dem öffentlichen Paket AmongUs.GameLibs.Steam
  [ -e interop-$SPIEL/Assembly-CSharp.dll ] && return
  dotnet build "$P/gen" -c Release -o gen --property:BaseIntermediateOutputPath="$T/obj-gen/" -v q --nologo
  dotnet gen/gen.dll "${NUGET_PACKAGES:-$HOME/.nuget/packages}/amongus.gamelibs.steam/$SPIEL/build" "$T/interop-$SPIEL"
}
laufzeit() { # .NET 6, weil BepInEx damit läuft
  [ -e rt6/dotnet ] && return
  V=6.0.36; mkdir -p rt6/shared/Microsoft.NETCore.App/$V rt6/host/fxr/$V rt6-x
  curl -fsSL -o rt6-x/r.zip https://api.nuget.org/v3-flatcontainer/microsoft.netcore.app.runtime.linux-x64/$V/microsoft.netcore.app.runtime.linux-x64.$V.nupkg
  unzip -qo rt6-x/r.zip -d rt6-x; N=rt6-x/runtimes/linux-x64
  cp $N/lib/net6.0/* $N/native/* rt6/shared/Microsoft.NETCore.App/$V/
  cp $N/native/libhostfxr.so rt6/host/fxr/$V/; cp "$(readlink -f "$(command -v dotnet)")" rt6/dotnet; rm -r rt6-x
}
p=(); for f in tor quelle stubs laufzeit; do (set -e; $f) & p+=($!); done; for i in "${p[@]}"; do wait "$i"; done
dotnet build "$P/sig" -c Release -o sig --property:BaseIntermediateOutputPath="$T/obj-sig/" -v q --nologo
dotnet build "$P/probe" -c Release -o probe --property:BaseIntermediateOutputPath="$T/obj-probe/" -v q --nologo
echo "Fertig. Weiter mit werkzeuge/bau.sh"
