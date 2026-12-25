using System.Collections;
using System.Reflection;
using BepInEx.Logging;
using HarmonyLib;
using TMPro;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Neue neutrale Rolle (1.7.0): Der Opportunist gewinnt mit, wenn er am Ende noch lebt, egal wer sonst gewinnt.
/// Idee aus The Other Roles GMIA. Verteilt wird er vom Mod selbst, wie jede andere neutrale Rolle.
/// </summary>
internal static class Opportunist
{
    private const byte Rolle = 200; // Der Mod nummeriert seine Rollen fortlaufend und liegt weit darunter.
    private const int OptionNr = 345; // im Mod frei
    private const int MiniVerliert = 12;
    private const string Name = "Opportunist";
    private static Color Farbe => new Color32(120, 230, 90, byte.MaxValue);

    private static ManualLogSource _log = null!;
    private static Assembly _tor = null!;
    private static FieldInfo _neutrale = null!, _alleInfos = null!, _crewmate = null!, _grund = null!;
    private static MethodInfo _auswahl = null!;
    private static object? _option, _info;

    private static byte? _spieler;
    private static bool _verbannt, _rundeEndet, _gewonnen;

    internal static void Patch(Harmony harmony, Assembly tor, ManualLogSource log)
    {
        _log = log;
        _tor = tor;
        Type Typ(string name) => tor.GetType("TheOtherRoles." + name, true)!;
        FieldInfo Feld(string typ, string name) => Plugin.Da(AccessTools.Field(Typ(typ), name), $"{typ}.{name}");
        MethodInfo Methode(string typ, string name) => Plugin.Da(AccessTools.Method(Typ(typ), name), $"{typ}.{name}");
        HarmonyMethod Eigene(string name) => new(typeof(Opportunist), name);

        _neutrale = Feld("Patches.RoleManagerSelectRolesPatch+RoleAssignmentData", "neutralSettings");
        _alleInfos = Feld("RoleInfo", "allRoleInfos");
        _crewmate = Feld("RoleInfo", "crewmate");
        _grund = Feld("Patches.OnGameEndPatch", "gameOverReason");
        _auswahl = Methode("CustomOption", "getSelection");

        harmony.Patch(Methode("Patches.RoleManagerSelectRolesPatch", "getRoleAssignmentData"), postfix: Eigene(nameof(Verteilen)));
        harmony.Patch(Methode("RPCProcedure", "setRole"), postfix: Eigene(nameof(RolleSetzen)));
        harmony.Patch(Methode("RPCProcedure", "erasePlayerRoles"), postfix: Eigene(nameof(RolleLoeschen)));
        harmony.Patch(Methode("RPCProcedure", "resetVariables"), prefix: Eigene(nameof(Zuruecksetzen)));
        harmony.Patch(Methode("RoleInfo", "getRoleInfoForPlayer"), postfix: Eigene(nameof(RolleZeigen)));
        harmony.Patch(Methode("RoleInfo", "GetRoleDescription"), prefix: Eigene(nameof(Beschreiben)));
        harmony.Patch(Methode("Helpers", "hasFakeTasks"), postfix: Eigene(nameof(OhneAufgaben)));
        harmony.Patch(Methode("Helpers", "isKiller"), postfix: Eigene(nameof(KeinKiller)));
        harmony.Patch(Methode("Patches.OnGameEndPatch", "Postfix"), prefix: Eigene(nameof(EndeVorher)), finalizer: Eigene(nameof(EndeNachher)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(MeetingHud), nameof(MeetingHud.VotingComplete)), "VotingComplete"), postfix: Eigene(nameof(Abgestimmt)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(EndGameManager), nameof(EndGameManager.SetEverythingUp)), "SetEverythingUp"),
            postfix: new HarmonyMethod(typeof(Opportunist), nameof(TextZeigen)) { priority = Priority.Last });
    }

    // Einstellung und Rolle beim Mod anmelden. Damit erscheint er auch im Draft und in der Liste zum Raten.
    internal static void Anmelden()
    {
        var optionTyp = _tor.GetType("TheOtherRoles.CustomOption", true)!;
        var halter = _tor.GetType("TheOtherRoles.CustomOptionHolder", true)!;
        var infoTyp = _tor.GetType("TheOtherRoles.RoleInfo", true)!;
        var stufen = (string[])Plugin.Da(AccessTools.Field(halter, "rates"), "rates").GetValue(null)!;
        var titel = Plugin.Da(AccessTools.Method(halter, "cs"), "cs").Invoke(null, new object[] { Farbe, Name })!;

        var create = optionTyp.GetMethods(AccessTools.all).Single(m => m.Name == "Create" && m.GetParameters()[3].ParameterType == typeof(string[]));
        var bereich = Enum.Parse(create.GetParameters()[1].ParameterType, "Neutral");
        var bauplan = infoTyp.GetConstructors().Single();
        var rolle = Enum.ToObject(bauplan.GetParameters()[4].ParameterType, (int)Rolle);
        _info = bauplan.Invoke(new[] { Name, Farbe, "Survive until the end, no matter who wins", "Survive until the end", rolle, true, false });
        _option = create.Invoke(null, new[] { OptionNr, bereich, titel, stufen, null, true, null, "", false });

        var alle = (IList)_alleInfos.GetValue(null)!;
        var vulture = alle.IndexOf(Plugin.Da(AccessTools.Field(infoTyp, "vulture"), "vulture").GetValue(null));
        alle.Insert(vulture + 1, _info);
    }

    private static bool IstEs(PlayerControl? p) => _spieler != null && p && p!.PlayerId == _spieler;

    private static void Verteilen(object __result)
    {
        if (_option != null) ((Dictionary<byte, int>)_neutrale.GetValue(__result)!)[Rolle] = (int)_auswahl.Invoke(_option, null)!;
    }

    private static void RolleSetzen(byte __0, byte __1)
    {
        if (__0 != Rolle) return;
        _spieler = __1;
        _verbannt = false;
    }

    // Eraser und Jackal nehmen ihm die Rolle weg wie jedem anderen.
    private static void RolleLoeschen(byte __0)
    {
        if (__0 == _spieler) _spieler = null;
    }

    private static void RolleZeigen(PlayerControl __0, IList __result)
    {
        if (_info == null || !IstEs(__0)) return;
        // Der Mod kennt die Rolle nicht und hält ihn für einen einfachen Crewmate.
        var platz = __result.IndexOf(_crewmate.GetValue(null));
        if (platz >= 0) __result[platz] = _info;
        else __result.Add(_info);
    }

    // Die Beschreibungen holt der Mod aus seiner Anleitung im Netz, dort steht diese Rolle nicht.
    private static bool Beschreiben(object __0, ref string __result)
    {
        if (_info == null || !ReferenceEquals(__0, _info)) return true;
        __result = "Opportunist\nTeam: Neutral\nThe Opportunist wins together with whoever wins, as long as they are still alive at the end of the game. Their tasks do not count and they cannot kill.";
        return false;
    }

    private static void OhneAufgaben(PlayerControl __0, ref bool __result)
    {
        if (!__result && IstEs(__0)) __result = true;
    }

    // Für den Mod ist jeder Neutrale, den er nicht kennt, ein Killer (wichtig für Snitch und Sheriff).
    private static void KeinKiller(PlayerControl __0, ref bool __result)
    {
        if (__result && IstEs(__0) && !__0.Data.Role.IsImpostor) __result = false;
    }

    // Das Spielende kommt oft an, bevor der Rauswurf eingetragen ist.
    private static void Abgestimmt(NetworkedPlayerInfo? __1) => _verbannt = _spieler != null && __1 != null && __1.PlayerId == _spieler;

    private static void EndeVorher()
    {
        _rundeEndet = true;
        _gewonnen = false;
    }

    private static void EndeNachher() => _rundeEndet = false;

    // Am Ende der Runde ruft der Mod das hier auf, sobald die Gewinner feststehen.
    private static void Zuruecksetzen()
    {
        try
        {
            if (_rundeEndet) SiegPruefen();
        }
        catch (Exception e)
        {
            _log.LogError(e);
        }

        _rundeEndet = false;
        _spieler = null;
        _verbannt = false;
    }

    private static void SiegPruefen()
    {
        // Stirbt das Mini durch Abstimmung, verlieren alle.
        if (_spieler == null || Convert.ToInt32(_grund.GetValue(null)) == MiniVerliert) return;
        var daten = GameData.Instance.GetPlayerById(_spieler.Value);
        if (daten == null) return;

        // Das Spiel zählt ihn zur Crew. Deshalb erst heraus, dann nur bei Überleben wieder hinein.
        var gewinner = EndGameResult.CachedWinners;
        for (var i = gewinner.Count - 1; i >= 0; i--)
            if (gewinner[i].PlayerName == daten.PlayerName) gewinner.RemoveAt(i);
        if (daten.IsDead || daten.Disconnected || _verbannt) return;
        gewinner.Add(new CachedPlayerData(daten));
        _gewonnen = true;
        _log.LogInfo("Der Opportunist hat überlebt und gewinnt mit");
    }

    // Unter dem Siegertext steht der Zusatztext des Mods. Er ist eine auf 70 % verkleinerte Kopie davon.
    private static void TextZeigen(EndGameManager __instance)
    {
        if (!_gewonnen) return;
        _gewonnen = false;
        foreach (var text in UnityEngine.Object.FindObjectsOfType<TextMeshPro>())
        {
            if (text.name != __instance.WinText.name + "(Clone)" || Mathf.Abs(text.transform.localScale.x - 0.7f) > 0.01f) continue;
            text.text += $"\n<color=#{ColorUtility.ToHtmlStringRGB(Farbe)}>The Opportunist survived</color>";
            return;
        }
    }
}
