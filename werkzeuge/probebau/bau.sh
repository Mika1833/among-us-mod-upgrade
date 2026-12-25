#!/bin/bash
# Probebau: The Other Roles 4.8.1 und der Bugfix in einer DLL (Fassung 4.9.0). Vorher werkzeuge/einrichten.sh.
set -e
H=$(cd "$(dirname "$0")" && pwd); R=$(cd "$H/../.." && pwd); T=$R/.werkstatt; U=2022.3.44; I=$T/interop-voll
if [ ! -e "$I/Assembly-CSharp.dll" ]; then # Schnittstellen samt Unity-Grundbibliotheken, das Original braucht sie
  mkdir -p "$T/unity"; curl -fsSL -o "$T/unity/u.nupkg" https://nuget.bepinex.dev/v3/package/unityengine.modules/$U/unityengine.modules.$U.nupkg
  unzip -qo "$T/unity/u.nupkg" -d "$T/unity/x"
  dotnet build "$H/genu" -c Release -o "$T/genu-out" --property:BaseIntermediateOutputPath="$T/obj-genu/" -v q --nologo
  dotnet "$T/genu-out/genu.dll" "${NUGET_PACKAGES:-$HOME/.nuget/packages}/amongus.gamelibs.steam/2026.9.29/build" "$I" "$T/unity/x/lib/net45"
fi
rm -rf "$T/zusammen"; cp -r "$T/torj" "$T/zusammen"
python3 "$H/zusammenfuehren.py" "$T/zusammen" "$R/tor-bugfix/bugfix/quellcode"
dotnet build "$T/zusammen/TheOtherRoles/TheOtherRoles.csproj" -c Release -o "$T/zusammen-out" -p:InteropDir="$I" -p:ReactorDll="$T/rel/new/BepInEx/plugins/Reactor.dll" -v q --nologo | grep -E "error|rror\(s\)" | sort -u
ls -la "$T/zusammen-out/TheOtherRoles.dll"
