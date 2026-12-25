using System.Collections;
using System.Reflection;
using System.Reflection.Emit;
using AmongUs.GameOptions;
using BepInEx.Logging;
using HarmonyLib;
using Il2CppInterop.Runtime.InteropTypes.Arrays;
using UnityEngine;

namespace TorBugfix;

/// <summary>Fehler aus den Meldungen im Discord der Mod-Entwickler, die in 4.8.1 noch drin sind (1.6.3, 1.6.4).</summary>
internal static class Meldungen
{
    // So lange zählt ein bestohlener Impostor höchstens nicht für den Sieg. Danach gilt wieder die normale Regel.
    private const float DiebFrist = 3f;

    private static ManualLogSource _log = null!;
    private static FieldInfo _knopfText = null!, _lover1 = null!, _lover2 = null!, _beideSterben = null!, _tote = null!;
    private static MethodInfo _todesgrund = null!;
    private static object _loverTot = null!;

    private static PlayerControl? _bestohlen;
    private static float _bestohlenSeit;

    private static FieldInfo _gemeldet = null!, _skipVerboten = null!;
    private static bool _mitLeiche;
    private static float _skipFehltSeit;

    internal static void Patch(Harmony harmony, Assembly tor, ManualLogSource log)
    {
        _log = log;
        Type Typ(string name) => tor.GetType("TheOtherRoles." + name, true)!;
        FieldInfo Feld(string typ, string name) => Plugin.Da(AccessTools.Field(Typ(typ), name), $"{typ}.{name}");
        MethodInfo Methode(string typ, string name) => Plugin.Da(AccessTools.Method(Typ(typ), name), $"{typ}.{name}");
        HarmonyMethod Eigene(string name) => new(typeof(Meldungen), name);

        _knopfText = Feld("Patches.MeetingHudPatch", "meetingExtraButtonText");
        _lover1 = Feld("Lovers", "lover1");
        _lover2 = Feld("Lovers", "lover2");
        _beideSterben = Feld("Lovers", "bothDie");
        _tote = Feld("GameHistory", "deadPlayers");
        _todesgrund = Methode("GameHistory", "overrideDeathReasonAndKiller");
        _loverTot = Enum.Parse(_todesgrund.GetParameters()[1].ParameterType, "LoverSuicide");

        harmony.Patch(Plugin.Da(AccessTools.Method(Typ("AddToKillDistanceSetting"), "Prefix", new[] { typeof(StringOption) }), "AddToKillDistanceSetting"),
            prefix: Eigene(nameof(LongBehalten)));
        harmony.Patch(Methode("Patches.PlayerControlFixedUpdatePatch", "setTarget"), transpiler: Eigene(nameof(LongReichweite)));
        harmony.Patch(Methode("Patches.MeetingHudPatch", "guesserOnClick"), prefix: Eigene(nameof(RatenVorher)), finalizer: Eigene(nameof(RatenNachher)));
        harmony.Patch(Methode("Medium", "getInfo"), prefix: Eigene(nameof(MediumVorher)), finalizer: Eigene(nameof(MediumNachher)));
        harmony.Patch(Methode("RPCProcedure", "thiefStealsRole"), prefix: Eigene(nameof(DiebVorher)));
        harmony.Patch(Methode("Patches.CheckEndCriteriaPatch", "CheckAndEndGameForImpostorWin"), prefix: Eigene(nameof(ImpostorSiegVorher)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(PlayerControl), nameof(PlayerControl.Exiled)), "Exiled"),
            postfix: new HarmonyMethod(typeof(Meldungen), nameof(VerbanntNachher)) { priority = Priority.Last });

        _gemeldet = Feld("Patches.MeetingHudPatch", "target");
        _skipVerboten = Feld("TORMapOptions", "blockSkippingInEmergencyMeetings");
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(PlayerControl), nameof(PlayerControl.StartMeeting)), "StartMeeting"), prefix: Eigene(nameof(MeetingBeginnt)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(MeetingHud), nameof(MeetingHud.Update)), "MeetingHud.Update"),
            prefix: new HarmonyMethod(typeof(Meldungen), nameof(MeetingVorher)) { priority = Priority.First },
            postfix: new HarmonyMethod(typeof(Meldungen), nameof(MeetingNachher)) { priority = Priority.Last });
    }

    // Kill Distance "Long": Beim Öffnen des Laptops stellte der Mod sie auf "Short", weil die Liste des Spiels nur drei Werte
    // hat. Stattdessen bekommt die Liste hier vorher ihren vierten Wert. (__0, weil __instance hier die Harmony-Bedeutung hätte.)
    private static bool LongBehalten(StringOption __0)
    {
        if (__0.Title == StringNames.GameKillDistance && (__0.Values == null || __0.Values.Length == 3))
            __0.Values = new Il2CppStructArray<StringNames>(new[] { (StringNames)49999, StringNames.SettingShort, StringNames.SettingMedium, StringNames.SettingLong });
        return false;
    }

    // Beim Suchen des Ziels begrenzte der Mod den Wert auf den dritten von vier Einträgen, "Long" war also "Medium".
    private static IEnumerable<CodeInstruction> LongReichweite(IEnumerable<CodeInstruction> code)
    {
        var treffer = 0;
        foreach (var befehl in code)
        {
            if (befehl.operand is MethodInfo m && m.DeclaringType == typeof(Mathf) && m.Name == nameof(Mathf.Clamp) && m.ReturnType == typeof(int))
            {
                befehl.opcode = OpCodes.Call;
                befehl.operand = AccessTools.Method(typeof(Meldungen), nameof(Stufe));
                treffer++;
            }
            yield return befehl;
        }
        if (treffer != 1) throw new InvalidOperationException($"setTarget: {treffer} Stellen statt einer");
    }

    private static int Stufe(int wert, int min, int max) => Math.Clamp(wert, min, Math.Max(max, LegacyGameOptions.KillDistances.Length - 1));

    // Das Ratefenster ist eine Kopie des Meeting-Handys. Der Zusatzknopf von Mayor oder Swapper kam dabei ohne Funktion mit.
    // Ist er beim Kopieren aus, bleibt die Kopie unsichtbar.
    private static void RatenVorher(out GameObject? __state)
    {
        __state = null;
        if (_knopfText.GetValue(null) is not TMPro.TextMeshPro text || text == null || !text.transform.parent) return;
        var knopf = text.transform.parent.gameObject;
        if (!knopf.activeSelf) return;
        knopf.SetActive(false);
        __state = knopf;
    }

    private static void RatenNachher(GameObject? __state)
    {
        if (__state != null) __state.SetActive(true);
    }

    // Starb ein Lover durch eigenes Verschulden (Sheriff, Thief, Warlock), nannte sein Geist oft trotzdem den Tod des Partners.
    private static void MediumVorher(PlayerControl target, PlayerControl killer, object deathReason, out object?[]? __state)
    {
        __state = null;
        if (target == null || killer != target || deathReason.Equals(_loverTot)) return;
        __state = new[] { _lover1.GetValue(null), _lover2.GetValue(null) };
        _lover1.SetValue(null, null);
        _lover2.SetValue(null, null);
    }

    private static void MediumNachher(object?[]? __state)
    {
        if (__state == null) return;
        _lover1.SetValue(null, __state[0]);
        _lover2.SetValue(null, __state[1]);
    }

    // Der Thief bekommt seine neue Rolle kurz vor dem Tod des Opfers. Prüft der Host genau dazwischen, zählt er einen Impostor
    // zu viel und beendet bei vier Lebenden die Runde.
    private static void DiebVorher(byte playerId)
    {
        var opfer = Spieler(playerId);
        if (opfer == null || opfer.Data.IsDead || opfer.Data.Role == null || !opfer.Data.Role.IsImpostor) return;
        _bestohlen = opfer;
        _bestohlenSeit = Time.realtimeSinceStartup;
    }

    private static bool ImpostorSiegVorher(ref bool __result)
    {
        if (_bestohlen is null) return true;
        if (_bestohlen == null || _bestohlen.Data == null || _bestohlen.Data.IsDead || _bestohlen.Data.Disconnected
            || Time.realtimeSinceStartup - _bestohlenSeit > DiebFrist)
        {
            _bestohlen = null;
            return true;
        }
        __result = false;
        return false;
    }

    // Wird ein Lover hinausgewählt, stirbt der andere mit. Kam der Tod schon vorher in den Daten des Hosts an, ließ der Mod das
    // Sterben hier aus: Der Partner sah aus wie ein Geist, blieb aber an Wänden hängen.
    private static void VerbanntNachher(PlayerControl __instance)
    {
        if (!(bool)_beideSterben.GetValue(null)!) return;
        var eins = _lover1.GetValue(null) as PlayerControl;
        var zwei = _lover2.GetValue(null) as PlayerControl;
        if (eins == null || zwei == null || (__instance != eins && __instance != zwei)) return;
        var partner = __instance == eins ? zwei : eins;
        if (partner.Data == null || !partner.Data.IsDead || partner.Data.Disconnected) return;
        if (partner.gameObject.layer == LayerMask.NameToLayer("Ghost")) return;
        foreach (var tote in (IEnumerable)_tote.GetValue(null)!)
            if (AccessTools.Field(tote.GetType(), "player").GetValue(tote) is PlayerControl p && p != null && p.PlayerId == partner.PlayerId) return;
        _log.LogInfo("Lover: Tod des Partners nachgeholt");
        partner.Exiled();
        _todesgrund.Invoke(null, new[] { partner, _loverTot, null });
    }

    private static void MeetingBeginnt(NetworkedPlayerInfo? __0)
    {
        _mitLeiche = __0 != null;
        _skipFehltSeit = 0f;
    }

    // Ob es ein Notfall-Meeting ist, prüft der Mod laufend am gemeldeten Toten. Verlässt der das Spiel, ist der Verweis leer und
    // Überspringen wäre plötzlich verboten. Der Mod fragt nur, ob dort jemand steht, also genügt ein anderer Spieler.
    private static void MeetingVorher()
    {
        if (_mitLeiche && (_gemeldet.GetValue(null) is not NetworkedPlayerInfo tot || tot == null) && PlayerControl.LocalPlayer && PlayerControl.LocalPlayer.Data != null)
            _gemeldet.SetValue(null, PlayerControl.LocalPlayer.Data);
    }

    // Verlässt jemand das Spiel, kann der Skip-Knopf auch sonst verschwinden. Wer noch abstimmen darf, bekommt ihn zurück.
    private static void MeetingNachher(MeetingHud __instance)
    {
        var ich = PlayerControl.LocalPlayer;
        var skip = __instance.SkipVoteButton;
        if (__instance.state != MeetingHud.MeetingStates.NotVoted || !skip || skip.gameObject.activeSelf
            || !ich || ich.Data == null || ich.Data.IsDead || __instance.DidVote(ich.PlayerId)
            || (!_mitLeiche && (bool)_skipVerboten.GetValue(null)!))
        {
            _skipFehltSeit = 0f;
            return;
        }
        if (_skipFehltSeit == 0f) _skipFehltSeit = Time.realtimeSinceStartup;
        if (Time.realtimeSinceStartup - _skipFehltSeit < 0.5f) return;
        _skipFehltSeit = 0f;
        skip.VoteComplete = false;
        skip.gameObject.SetActive(true);
        _log.LogInfo("Skip-Knopf wieder eingeblendet");
    }

    private static PlayerControl? Spieler(byte id)
    {
        foreach (var p in PlayerControl.AllPlayerControls)
            if (p != null && p.PlayerId == id && p.Data != null) return p;
        return null;
    }
}
