using System.Security.Cryptography;
using BepInEx.Logging;
using HarmonyLib;

namespace TorBugfix;

/// <summary>
/// Wer Impostor wird, lost das Spiel auf dem PC des Hosts aus, nicht der Mod. Es sortiert die Spieler nach ihrer
/// Verbindungsnummer und zieht dann mit seinem eigenen Zufallsgenerator. Hier bekommt dieser vor jeder Runde einen neuen
/// Startwert aus dem Zufallsgenerator von Windows. Das Ergebnis steht im Protokoll, damit man Serien nachzählen kann.
/// </summary>
internal static class Zufall
{
    private static ManualLogSource _log = null!;

    internal static void Patch(Harmony harmony, ManualLogSource log)
    {
        _log = log;
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(RoleManager), nameof(RoleManager.SelectRoles)), "SelectRoles"),
            prefix: new HarmonyMethod(typeof(Zufall), nameof(Vorher)), postfix: new HarmonyMethod(typeof(Zufall), nameof(Nachher)));
    }

    private static void Vorher()
    {
        try
        {
            HashRandom.src = new XXHash(RandomNumberGenerator.GetInt32(int.MaxValue));
            UnityEngine.Random.InitState(RandomNumberGenerator.GetInt32(int.MaxValue));
        }
        catch (Exception e)
        {
            _log.LogError(e);
        }
    }

    private static void Nachher()
    {
        try
        {
            var namen = new List<string>();
            foreach (var p in PlayerControl.AllPlayerControls)
                if (p != null && p.Data != null && p.Data.Role != null && p.Data.Role.IsImpostor) namen.Add(p.Data.PlayerName);
            _log.LogInfo($"Impostor dieser Runde: {string.Join(", ", namen)}");
        }
        catch (Exception e)
        {
            _log.LogError(e);
        }
    }
}
