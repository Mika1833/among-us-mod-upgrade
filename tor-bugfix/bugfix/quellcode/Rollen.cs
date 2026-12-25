using System.Collections;
using System.Reflection;
using BepInEx.Logging;
using HarmonyLib;
using Hazel;
using UnityEngine;

namespace TorBugfix;

/// <summary>Kleine Fehler einzelner Rollen, die schon im Original stecken.</summary>
internal static class Rollen
{
    private static ManualLogSource _log = null!;
    private static FieldInfo _tracker = null!, _trackerPfeil = null!, _pfeilObjekt = null!;
    private static FieldInfo _witch = null!, _verhext = null!;
    private static FieldInfo _leichen = null!;
    private static FieldInfo _swapper = null!, _tausche = null!, _tausch1 = null!, _tausch2 = null!, _tauschText = null!;
    private static FieldInfo _blutet = null!, _blutVon = null!;
    private static FieldInfo _anwalt = null!, _mandant = null!, _istAnklaeger = null!;
    private static FieldInfo _vampir = null!, _gebissen = null!;
    private static FieldInfo _bomber = null!, _bombe = null!, _gelegt = null!, _ruestungKaputt = null!, _tote = null!;
    private static FieldInfo _eltern = null!, _umgekehrt = null!, _auswahl = null!, _kopf = null!;
    private static MethodInfo _befoerdern = null!, _bissSetzen = null!;
    private static byte _rpcBiss;

    private static bool _warten, _nachholen;

    internal static void Patch(Harmony harmony, Assembly tor, ManualLogSource log)
    {
        _log = log;
        Type Typ(string name) => tor.GetType("TheOtherRoles." + name, true)!;
        FieldInfo Feld(string typ, string name) => Plugin.Da(AccessTools.Field(Typ(typ), name), $"{typ}.{name}");
        MethodInfo Methode(string typ, string name) => Plugin.Da(AccessTools.Method(Typ(typ), name), $"{typ}.{name}");
        HarmonyMethod Eigene(string name) => new(typeof(Rollen), name);

        _tracker = Feld("Tracker", "tracker");
        _trackerPfeil = Feld("Tracker", "arrow");
        _pfeilObjekt = Plugin.Da(AccessTools.Field(_trackerPfeil.FieldType, "arrow"), "Arrow.arrow");
        _witch = Feld("Witch", "witch");
        _verhext = Feld("Witch", "futureSpelled");
        _leichen = Feld("Medium", "futureDeadBodies");
        _swapper = Feld("Swapper", "swapper");
        _tausche = Feld("Swapper", "charges");
        _tausch1 = Feld("Swapper", "playerId1");
        _tausch2 = Feld("Swapper", "playerId2");
        _tauschText = Feld("Patches.MeetingHudPatch", "meetingExtraButtonText");
        _blutet = Feld("Bloody", "active");
        _blutVon = Feld("Bloody", "bloodyKillerMap");
        _anwalt = Feld("Lawyer", "lawyer");
        _mandant = Feld("Lawyer", "target");
        _istAnklaeger = Feld("Lawyer", "isProsecutor");
        _vampir = Feld("Vampire", "vampire");
        _gebissen = Feld("Vampire", "bitten");
        _bomber = Feld("Bomber", "bomber");
        _bombe = Feld("Bomber", "bomb");
        _gelegt = Feld("Bomber", "isPlanted");
        _ruestungKaputt = Feld("Armored", "isBrokenArmor");
        _tote = Feld("GameHistory", "deadPlayers");
        _eltern = Feld("CustomOption", "parent");
        _umgekehrt = Feld("CustomOption", "invertedParent");
        _auswahl = Feld("CustomOption", "selection");
        _kopf = Feld("CustomOption", "isHeader");
        _befoerdern = Methode("RPCProcedure", "lawyerPromotesToPursuer");
        _bissSetzen = Methode("RPCProcedure", "vampireSetBitten");
        _rpcBiss = Convert.ToByte(Enum.Parse(Typ("CustomRPC"), "VampireSetBitten"));

        harmony.Patch(Methode("Patches.PlayerControlFixedUpdatePatch", "trackerUpdate"), postfix: Eigene(nameof(TrackerNachher)));
        harmony.Patch(Methode("RPCProcedure", "thiefStealsRole"), prefix: Eigene(nameof(DiebVorher)), postfix: Eigene(nameof(DiebNachher)));
        harmony.Patch(Methode("RPCProcedure", "cleanBody"), prefix: Eigene(nameof(LeicheVorher)), finalizer: Eigene(nameof(LeicheNachher)));
        harmony.Patch(Methode("Patches.MeetingHudPatch", "swapperCheckAndReturnSwap"), prefix: Eigene(nameof(TauschVorher)), postfix: Eigene(nameof(TauschNachher)));
        harmony.Patch(Methode("RPCProcedure", "bloody"), prefix: Eigene(nameof(BlutVorher)));
        harmony.Patch(_befoerdern, prefix: Eigene(nameof(BefoerdernVorher)));
        harmony.Patch(Methode("RPCProcedure", "guesserShoot"), prefix: Eigene(nameof(SchussVorher)), finalizer: Eigene(nameof(SchussNachher)));
        harmony.Patch(Methode("Helpers", "checkMurderAttemptAndKill"), postfix: Eigene(nameof(BissNachher)));
        harmony.Patch(Methode("Helpers", "checkMuderAttempt"), prefix: Eigene(nameof(LegenVorher)), finalizer: Eigene(nameof(LegenNachher)));
        harmony.Patch(Methode("GameHistory", "overrideDeathReasonAndKiller"), prefix: Eigene(nameof(TodesgrundVorher)));
        harmony.Patch(Methode("Objects.Bomb", "update"), prefix: Eigene(nameof(BombeVorher)));
        harmony.Patch(Methode("GameOptionsMenuStartPatch", "createSettings"), prefix: Eigene(nameof(OptionenVorher)));
    }

    private static PlayerControl? Wer(FieldInfo feld) => feld.GetValue(null) as PlayerControl;

    private static bool BinIch(PlayerControl? p) => p != null && p == PlayerControl.LocalPlayer;

    // Tracker tot: Der Mod schaltet nur die Näherungsanzeige ab, der Pfeil blieb stehen.
    private static void TrackerNachher()
    {
        var tracker = Wer(_tracker);
        if (!BinIch(tracker) || !tracker!.Data.IsDead) return;
        if (_trackerPfeil.GetValue(null) is { } pfeil && _pfeilObjekt.GetValue(pfeil) is GameObject objekt && objekt != null) objekt.SetActive(false);
    }

    // Tötet der Thief die Witch während der Runde, soll ihr Fluch auf ihm enden. Im Mod hängt das "else" am falschen "if".
    private static void DiebVorher(byte playerId, out bool __state)
    {
        var witch = Wer(_witch);
        __state = MeetingHud.Instance == null && witch != null && witch.PlayerId == playerId;
    }

    private static void DiebNachher(bool __state)
    {
        var neu = Wer(_witch);
        if (!__state || neu == null) return;
        (_verhext.GetValue(null) as List<PlayerControl>)?.RemoveAll(p => p == null || p.PlayerId == neu.PlayerId);
    }

    // Wird das Medium zum Sidekick, ist seine Leichenliste leer, und der Mod brach beim Wegräumen älterer Leichen ab.
    private static void LeicheVorher(byte playerId, out object? __state)
    {
        __state = null;
        if (_leichen.GetValue(null) is not IEnumerable liste) return;
        foreach (var eintrag in liste)
        {
            var tote = eintrag.GetType().GetProperty("Item1")!.GetValue(eintrag)!;
            if (AccessTools.Field(tote.GetType(), "player").GetValue(tote) is PlayerControl p && p != null && p.PlayerId == playerId) return;
        }

        __state = liste;
        _leichen.SetValue(null, null);
    }

    private static void LeicheNachher(object? __state)
    {
        if (__state != null) _leichen.SetValue(null, __state);
    }

    // Stirbt im Meeting ein ausgewählter Spieler, schrieb der Mod für jeden Lebenden einen Tausch gut.
    // Zurück gibt es höchstens den einen, der schon bestätigt war.
    private static void TauschVorher(byte dyingPlayerId, out int __state)
    {
        var bestaetigt = dyingPlayerId == (byte)_tausch1.GetValue(null)! || dyingPlayerId == (byte)_tausch2.GetValue(null)!;
        __state = (int)_tausche.GetValue(null)! + (bestaetigt ? 1 : 0);
    }

    private static void TauschNachher(int __state)
    {
        if (!BinIch(Wer(_swapper)) || (int)_tausche.GetValue(null)! <= __state) return;
        _tausche.SetValue(null, __state);
        if (_tauschText.GetValue(null) is TMPro.TextMeshPro text && text != null) text.text = $"Swaps: {__state}";
    }

    // Tötet derselbe Täter ein zweites Bloody-Opfer, scheiterte das am alten Eintrag.
    private static void BlutVorher(byte killerPlayerId)
    {
        if (!((Dictionary<byte, float>)_blutet.GetValue(null)!).ContainsKey(killerPlayerId))
            ((Dictionary<byte, byte>)_blutVon.GetValue(null)!).Remove(killerPlayerId);
    }

    // Erschießt der Lawyer im Meeting seinen Mandanten, machte der Host ihn mittendrin zum Pursuer und brach danach ab.
    // Stimmen und Totenanzeige blieben dann falsch. Die Beförderung kommt jetzt erst zum Schluss.
    private static void SchussVorher(byte killerId, byte dyingTargetId)
    {
        var anwalt = Wer(_anwalt);
        var mandant = Wer(_mandant);
        _nachholen = false;
        _warten = anwalt != null && mandant != null && anwalt.PlayerId == killerId && mandant.PlayerId == dyingTargetId && !(bool)_istAnklaeger.GetValue(null)!;
    }

    private static bool BefoerdernVorher()
    {
        if (!_warten) return true;
        _nachholen = true;
        return false;
    }

    private static void SchussNachher()
    {
        _warten = false;
        if (!_nachholen) return;
        _nachholen = false;
        _befoerdern.Invoke(null, null);
    }

    // Wehrt das Opfer den Biss ab (Schild, Rüstung), blieb es vorgemerkt und starb beim nächsten Meeting trotzdem.
    // Die Bisszeit läuft nur auf dem PC des Vampirs ab. Ob er gerade gesteuert wird, ist egal (wichtig für Test-Bots).
    private static void BissNachher(PlayerControl killer, PlayerControl target, bool isMeetingStart, object __result)
    {
        if (isMeetingStart || __result.ToString() is not ("SuppressKill" or "BlankKill")) return;
        if (target == null || killer == null || killer != Wer(_vampir) || target != Wer(_gebissen)) return;
        var paket = AmongUsClient.Instance.StartRpcImmediately(PlayerControl.LocalPlayer.NetId, _rpcBiss, SendOption.Reliable, -1);
        paket.Write(byte.MaxValue);
        paket.Write(byte.MaxValue);
        AmongUsClient.Instance.FinishRpcImmediately(paket);
        _bissSetzen.Invoke(null, new object[] { byte.MaxValue, byte.MaxValue });
    }

    // Blockt der Pursuer das Legen, gibt es keine Bombe, der Mod sperrte den Knopf aber bis zum nächsten Meeting.
    private static void BombeVorher()
    {
        if (!(bool)_gelegt.GetValue(null)! || _bombe.GetValue(null) != null || !BinIch(Wer(_bomber))) return;
        _gelegt.SetValue(null, false);
        Rollen2.BombeGeblockt();
    }

    // Beim Legen prüft der Mod einen Angriff des Bombers auf sich selbst, um den Pursuer zu berücksichtigen (nur dort mit
    // ignoreMedic). Dabei zerbrach seine eigene Rüstung, und die Bombe fehlte. Bei der Explosion schützt sie weiterhin.
    private static void LegenVorher(PlayerControl killer, PlayerControl target, bool ignoreMedic, out bool __state)
    {
        __state = ignoreMedic && killer != null && killer == target && !(bool)_ruestungKaputt.GetValue(null)!;
        if (__state) _ruestungKaputt.SetValue(null, true);
    }

    private static void LegenNachher(bool __state)
    {
        if (__state) _ruestungKaputt.SetValue(null, false);
    }

    // Wer die Explosion dank Schild überlebt, kam trotzdem als Bombenopfer in die Totenliste.
    private static bool TodesgrundVorher(PlayerControl player, object deathReason)
    {
        if (deathReason.ToString() != "Bomb" || player == null) return true;
        foreach (var tote in (IEnumerable)_tote.GetValue(null)!)
            if (AccessTools.Field(tote.GetType(), "player").GetValue(tote) is PlayerControl p && p != null && p.PlayerId == player.PlayerId) return true;
        return false;
    }

    // Unteroptionen verschwinden, sobald irgendeine Option über ihnen aus ist. Der Mod sah nur zwei Ebenen hoch.
    private static void OptionenVorher(IList options)
    {
        try
        {
            for (var i = options.Count - 1; i >= 0; i--)
                if (!(bool)_kopf.GetValue(options[i])! && Verborgen(options[i]!)) options.RemoveAt(i);
        }
        catch (Exception e)
        {
            _log.LogError(e);
        }
    }

    private static bool Verborgen(object option)
    {
        while (_eltern.GetValue(option) is { } eltern)
        {
            if ((int)_auswahl.GetValue(eltern)! == 0 != (bool)_umgekehrt.GetValue(option)!) return true;
            option = eltern;
        }

        return false;
    }
}
