using System.Collections.Concurrent;
using BepInEx;
using BepInEx.Logging;
using BepInEx.Unity.IL2CPP;
using HarmonyLib;
using InnerNet;

namespace Cl4ptpHostStats;

/// <summary>
/// Zählt auf dem PC des Hosts Kills, Tode und Rauswürfe und meldet sie dem Discord-Bot.
/// Ändert nichts am Spielablauf. Nur der Host einer Lobby meldet, damit nichts doppelt zählt.
/// </summary>
[BepInPlugin("de.cl4ptp.hoststats", "CL4P-TP Host Stats", "1.0.0")]
[BepInDependency(TheOtherRolesId, BepInDependency.DependencyFlags.SoftDependency)]
[BepInProcess("Among Us.exe")]
public class Plugin : BasePlugin
{
    private const string TheOtherRolesId = "me.eisbison.theotherroles";

    private static BotVerbindung _bot = null!;
    private static ManualLogSource _log = null!;
    private static Runde? _runde;

    // Antworten kommen aus dem Hintergrund, der Chat darf aber nur im Spiel-Thread benutzt werden.
    private static readonly ConcurrentQueue<string> Antworten = new();
    private static long _naechsteAntwort;

    private static bool IstHost => AmongUsClient.Instance != null && AmongUsClient.Instance.AmHost
        && AmongUsClient.Instance.NetworkMode != NetworkModes.FreePlay;

    public override void Load()
    {
        _log = Log;
        var adresse = Config.Bind("Bot", "Adresse", "", "Adresse des Bots, z. B. https://bot.deine-domain.de").Value.Trim();
        var schluessel = Config.Bind("Bot", "Schluessel", "", "Derselbe Wert wie PLUGIN_SECRET in der .env. Nicht weitergeben!").Value.Trim();
        if (!Uri.TryCreate(adresse, UriKind.Absolute, out var uri) || schluessel.Length == 0)
        {
            Log.LogWarning($"Noch nicht eingerichtet. Trage Adresse und Schluessel ein in: {Config.ConfigFilePath}");
            return;
        }

        if (uri.Scheme != Uri.UriSchemeHttps && !uri.IsLoopback)
        {
            Log.LogError("Die Adresse muss mit https:// beginnen, sonst wäre der Schlüssel mitlesbar.");
            return;
        }

        _bot = new BotVerbindung(uri, schluessel, t => Log.LogWarning(t));
        var harmony = new Harmony("de.cl4ptp.hoststats");
        harmony.PatchAll(typeof(Plugin).Assembly);
        PatcheTheOtherRoles(harmony);
        Log.LogInfo($"Bereit, melde an {uri.Host}");
    }

    // Guesser und Witch töten in TheOtherRoles nicht über den normalen Kill, alle anderen Rollen schon.
    // Diese Methode ruft die Mod für Sonderfälle mit Todesursache und Täter auf.
    private static void PatcheTheOtherRoles(Harmony harmony)
    {
        var methode = AccessTools.Method(AccessTools.TypeByName("TheOtherRoles.GameHistory"), "overrideDeathReasonAndKiller");
        if (methode == null)
        {
            _log.LogWarning("TheOtherRoles nicht gefunden. Es werden nur normale Kills und Rauswürfe gezählt.");
            return;
        }

        harmony.Patch(methode, postfix: new HarmonyMethod(typeof(Plugin), nameof(NachSonderkill)));
    }

    private static void NachSonderkill(PlayerControl __0, object __1, PlayerControl __2) => Sicher(() =>
    {
        if (__0 != null && __2 != null && __1.ToString() is "Guess" or "WitchExile") MeldeKill(__2, __0);
    });

    private static void MeldeKill(PlayerControl taeter, PlayerControl opfer)
    {
        if (IstHost) _bot.Melde(_runde?.Kill(taeter.PlayerId, opfer.PlayerId));
    }

    // Verstecken und PropHunt würden die Todeszahlen verfälschen.
    private static bool IstNormalerModus()
    {
        var modus = AccessTools.Field(AccessTools.TypeByName("TheOtherRoles.TORMapOptions"), "gameMode")?.GetValue(null)?.ToString();
        return modus is null or "Classic" or "Guesser";
    }

    private static async Task VerknuepfeAsync(string code, string name)
    {
        string antwort;
        try
        {
            antwort = await _bot.VerknuepfeAsync(code, name).ConfigureAwait(false) switch
            {
                { Ok: true } => "ist verknüpft und wird ab der nächsten Runde gezählt.",
                { Grund: "vergeben" } => "geht nicht, der Name gehört schon jemand anderem.",
                _ => "der Code ist falsch oder abgelaufen.",
            };
        }
        catch (Exception e)
        {
            _log.LogWarning($"Verknüpfen fehlgeschlagen: {e.Message}");
            antwort = "der Discord-Bot ist gerade nicht erreichbar.";
        }

        if (Antworten.Count < 5) Antworten.Enqueue($"{name}: {antwort}");
    }

    // Ein Fehler in der Statistik darf niemals das Spiel stören.
    private static void Sicher(Action aktion)
    {
        try
        {
            aktion();
        }
        catch (Exception e)
        {
            _log.LogError(e);
        }
    }

    [HarmonyPatch(typeof(IntroCutscene), nameof(IntroCutscene.OnDestroy))]
    private static class RundeBeginnt
    {
        private static void Postfix() => Sicher(() =>
        {
            _runde = null;
            if (AmongUsClient.Instance.GameState != InnerNetClient.GameStates.Started || !IstNormalerModus()) return;

            var spieler = new List<(byte, string, bool)>();
            foreach (var p in PlayerControl.AllPlayerControls)
            {
                if (p == null || p.Data == null || p.Data.Disconnected) continue;
                spieler.Add((p.PlayerId, p.Data.DefaultOutfit.PlayerName, p.Data.Role != null && p.Data.Role.IsImpostor));
            }

            // Auch Mitspieler mit dieser Mod merken sich die Runde, falls sie später Host werden.
            _runde = new Runde(spieler);
            if (IstHost) _bot.Melde(_runde.Start());
        });
    }

    [HarmonyPatch(typeof(PlayerControl), nameof(PlayerControl.MurderPlayer))]
    private static class NachKill
    {
        private static void Postfix(PlayerControl __instance, PlayerControl __0, MurderResultFlags __1) => Sicher(() =>
        {
            if (__0 != null && __1.HasFlag(MurderResultFlags.Succeeded)) MeldeKill(__instance, __0);
        });
    }

    // Nur die Abstimmung zählt als Rauswurf. __0 ist leer, wenn niemand gehen muss.
    [HarmonyPatch(typeof(ExileController), nameof(ExileController.BeginForGameplay))]
    private static class NachAbstimmung
    {
        private static void Postfix(NetworkedPlayerInfo __0) => Sicher(() =>
        {
            if (__0 != null && IstHost) _bot.Melde(_runde?.Rauswurf(__0.PlayerId));
        });
    }

    [HarmonyPatch(typeof(AmongUsClient), nameof(AmongUsClient.OnGameEnd))]
    private static class RundeEndet
    {
        private static void Postfix() => _runde = null;
    }

    [HarmonyPatch(typeof(ChatController), nameof(ChatController.AddChat))]
    private static class ChatBefehl
    {
        private static void Postfix(PlayerControl __0, string __1) => Sicher(() =>
        {
            if (!IstHost || __0 == null || __0.Data == null || __1 == null) return;
            var teile = __1.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            if (teile.Length != 2 || teile[1].Length > 16 || !teile[0].Equals("!link", StringComparison.OrdinalIgnoreCase)) return;
            var name = __0.Data.DefaultOutfit.PlayerName;
            var code = teile[1];
            _ = Task.Run(() => VerknuepfeAsync(code, name));
        });
    }

    [HarmonyPatch(typeof(HudManager), nameof(HudManager.Update))]
    private static class SpielThread
    {
        // Among Us erlaubt nur etwa alle drei Sekunden eine Chatnachricht.
        private static void Postfix()
        {
            if (Antworten.IsEmpty || Environment.TickCount64 < _naechsteAntwort) return;
            Sicher(() =>
            {
                if (PlayerControl.LocalPlayer == null || !Antworten.TryDequeue(out var text)) return;
                _naechsteAntwort = Environment.TickCount64 + 3500;
                PlayerControl.LocalPlayer.RpcSendChat(text);
            });
        }
    }
}
