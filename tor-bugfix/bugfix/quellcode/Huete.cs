using System.Collections;
using System.Reflection;
using BepInEx.Logging;
using BepInEx.Unity.IL2CPP.Utils;
using HarmonyLib;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Beim ersten Start lädt der Mod rund 1000 Hut-Bilder einzeln über Unity, jedes in einem eigenen verschachtelten Ablauf.
/// Dabei stürzt das Spiel bei manchen ab. Hier lädt stattdessen .NET die Bilder im Hintergrund, und das Spiel fragt nur
/// einmal pro Bild nach dem Stand. Die Liste und das Anmelden der Hüte bleiben beim Mod.
/// </summary>
internal static class Huete
{
    private static ManualLogSource _log = null!;
    private static PropertyInfo _ordner = null!, _adresse = null!, _gesamt = null!, _fertig = null!;
    private static MethodInfo _abschluss = null!;

    private static HutLader? _lader;
    private static Task? _laden;
    private static int _anzahl;

    internal static void Patch(Harmony harmony, Assembly tor, ManualLogSource log)
    {
        _log = log;
        var verwaltung = tor.GetType("TheOtherRoles.Modules.CustomHats.CustomHatManager", true)!;
        var lader = tor.GetType("TheOtherRoles.Modules.CustomHats.HatsLoader", true)!;
        _ordner = Plugin.Da(AccessTools.Property(verwaltung, "HatsDirectory"), "HatsDirectory");
        _adresse = Plugin.Da(AccessTools.Property(verwaltung, "RepositoryUrl"), "RepositoryUrl");
        _gesamt = Plugin.Da(AccessTools.Property(lader, "FilesTotal"), "FilesTotal");
        _fertig = Plugin.Da(AccessTools.Property(lader, "FilesDone"), "FilesDone");
        _abschluss = Plugin.Da(AccessTools.Method(lader, "FinishDownload"), "FinishDownload");
        var liste = Plugin.Da(AccessTools.Method(verwaltung, "GenerateDownloadList"), "GenerateDownloadList");
        harmony.Patch(_abschluss, prefix: new HarmonyMethod(typeof(Huete), nameof(AbschlussVorher)));
        harmony.Patch(liste, postfix: new HarmonyMethod(typeof(Huete), nameof(ListeNachher)));
    }

    // Der Mod bekommt eine leere Liste und lädt selbst nichts mehr.
    private static void ListeNachher(ref List<string> __result)
    {
        try
        {
            var dateien = __result.Distinct().ToList();
            if (dateien.Count == 0) return;
            var ordner = (string)_ordner.GetValue(null)!;
            var adresse = (string)_adresse.GetValue(null)!;
            var lader = new HutLader();
            _laden = Task.Run(() => lader.Laden(adresse, ordner, dateien));
            _lader = lader;
            _anzahl = dateien.Count;
            __result = new List<string>();
            _log.LogInfo($"Hüte: {_anzahl} Dateien werden im Hintergrund geladen");
        }
        catch (Exception e)
        {
            _log.LogError($"Hüte: Laden im Hintergrund nicht möglich, der Mod lädt selbst: {e}");
        }
    }

    // Der Mod meint, er sei fertig. Das Anmelden wartet, bis wirklich alles da ist.
    private static bool AbschlussVorher(MonoBehaviour __instance)
    {
        if (_laden == null) return true;
        _gesamt.SetValue(null, _anzahl);
        __instance.StartCoroutine(Warten(__instance));
        return false;
    }

    private static IEnumerator Warten(MonoBehaviour lader)
    {
        while (!_laden!.IsCompleted)
        {
            _fertig.SetValue(null, _lader!.Fertig);
            yield return null;
        }

        if (_laden.IsFaulted) _log.LogError($"Hüte: {_laden.Exception?.GetBaseException()}");
        _log.LogInfo($"Hüte: geladen, {_lader!.Fehler} fehlen. Jetzt werden sie angemeldet");
        _laden = null;
        _lader = null;
        yield return null;
        _abschluss.Invoke(lader, null);
        _log.LogInfo("Hüte: angemeldet");
    }
}
