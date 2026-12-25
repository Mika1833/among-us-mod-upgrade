using System.Collections;
using System.Reflection;
using BepInEx.Logging;
using HarmonyLib;
using UnityEngine;

namespace TorBugfix;

/// <summary>Weitere Fehler einzelner Rollen, gefunden beim Durchgehen aller Rollen (1.6.0).</summary>
internal static class Rollen2
{
    private static ManualLogSource _log = null!;
    private static FieldInfo _kopfgeld = null!, _ziel = null!, _kopfgeldPfeil = null!, _kopfgeldText = null!, _icons = null!, _arsonist = null!;
    private static FieldInfo _bomberKnopf = null!, _yoyoKnopf = null!, _sheriffKnopf = null!, _diebKnopf = null!, _bleibt = null!;
    private static FieldInfo _wirkt = null!, _knopf = null!, _zeit = null!, _maxZeit = null!;
    private static FieldInfo _morphling = null!, _morphZeit = null!;
    private static FieldInfo _anwalt = null!, _mandant = null!, _anklaeger = null!, _geraten = null!, _pursuer = null!, _shifter = null!;
    private static FieldInfo _sheriff = null!, _dieb = null!, _jackal = null!, _sidekick = null!, _exJackals = null!;
    private static int _jackalSieg;
    private static FieldInfo _grund = null!, _siegArt = null!, _lover1 = null!, _lover2 = null!;
    private static FieldInfo _rateFenster = null!, _rateZu = null!, _rateZiel = null!;
    private static MethodInfo _todesgrund = null!, _neutral = null!;
    private static object _anwaltTot = null!;
    private static PlayerControl? _exAnwalt;

    private static readonly Dictionary<string, int> Gemeldet = new();
    private static readonly HashSet<string> Raus = new();

    internal static void Patch(Harmony harmony, Assembly tor, ManualLogSource log)
    {
        _log = log;
        Type Typ(string name) => tor.GetType("TheOtherRoles." + name, true)!;
        FieldInfo Feld(string typ, string name) => Plugin.Da(AccessTools.Field(Typ(typ), name), $"{typ}.{name}");
        MethodInfo Methode(string typ, string name) => Plugin.Da(AccessTools.Method(Typ(typ), name), $"{typ}.{name}");
        HarmonyMethod Eigene(string name) => new(typeof(Rollen2), name);

        _kopfgeld = Feld("BountyHunter", "bountyHunter");
        _ziel = Feld("BountyHunter", "bounty");
        _kopfgeldPfeil = Feld("BountyHunter", "arrow");
        _kopfgeldText = Feld("BountyHunter", "cooldownText");
        _icons = Feld("TORMapOptions", "playerIcons");
        _arsonist = Feld("Arsonist", "arsonist");
        _bomberKnopf = Feld("HudManagerStartPatch", "bomberButton");
        _yoyoKnopf = Feld("HudManagerStartPatch", "yoyoButton");
        _sheriffKnopf = Feld("HudManagerStartPatch", "sheriffKillButton");
        _diebKnopf = Feld("HudManagerStartPatch", "thiefKillButton");
        _bleibt = Feld("Yoyo", "markStaysOverMeeting");
        _wirkt = Feld("Objects.CustomButton", "isEffectActive");
        _knopf = Feld("Objects.CustomButton", "actionButton");
        _zeit = Feld("Objects.CustomButton", "Timer");
        _maxZeit = Feld("Objects.CustomButton", "MaxTimer");
        _morphling = Feld("Morphling", "morphling");
        _morphZeit = Feld("Morphling", "morphTimer");
        _anwalt = Feld("Lawyer", "lawyer");
        _mandant = Feld("Lawyer", "target");
        _anklaeger = Feld("Lawyer", "isProsecutor");
        _geraten = Feld("Lawyer", "targetWasGuessed");
        _pursuer = Feld("Pursuer", "pursuer");
        _shifter = Feld("Shifter", "shifter");
        _sheriff = Feld("TheOtherRoles+Sheriff", "sheriff");
        _dieb = Feld("Thief", "thief");
        _jackal = Feld("Jackal", "jackal");
        _sidekick = Feld("Sidekick", "sidekick");
        _exJackals = Feld("Jackal", "formerJackals");
        _grund = Feld("Patches.OnGameEndPatch", "gameOverReason");
        _jackalSieg = Convert.ToInt32(Enum.Parse(Typ("Patches.CustomGameOverReason"), "TeamJackalWin"));
        _siegArt = Feld("Patches.AdditionalTempData", "winCondition");
        _lover1 = Feld("Lovers", "lover1");
        _lover2 = Feld("Lovers", "lover2");
        _rateFenster = Feld("Patches.MeetingHudPatch", "guesserUI");
        _rateZu = Feld("Patches.MeetingHudPatch", "guesserUIExitButton");
        _rateZiel = Feld("Patches.MeetingHudPatch", "guesserCurrentTarget");
        _todesgrund = Methode("GameHistory", "overrideDeathReasonAndKiller");
        _neutral = Methode("Helpers", "isNeutral");
        _anwaltTot = Enum.Parse(_todesgrund.GetParameters()[1].ParameterType, "LawyerSuicide");

        harmony.Patch(Methode("Patches.PlayerControlFixedUpdatePatch", "bountyHunterUpdate"), prefix: Eigene(nameof(KopfgeldVorher)));
        harmony.Patch(Methode("BountyHunter", "clearAndReload"), postfix: Eigene(nameof(IconsNachher)));
        harmony.Patch(Methode("Arsonist", "clearAndReload"), postfix: Eigene(nameof(IconsNachher)));
        harmony.Patch(Methode("Objects.CustomButton", "MeetingEndedUpdate"), prefix: Eigene(nameof(MeetingEndeVorher)));
        harmony.Patch(Methode("Objects.Portal", "startTeleport"), prefix: Eigene(nameof(PortalVorher)), finalizer: Eigene(nameof(PortalNachher)));
        harmony.Patch(Methode("RPCProcedure", "lawyerPromotesToPursuer"), prefix: new HarmonyMethod(typeof(Rollen2), nameof(AnwaltMerken)) { priority = Priority.First });
        harmony.Patch(Methode("RPCProcedure", "guesserShoot"), postfix: Eigene(nameof(GeratenNachher)));
        harmony.Patch(Methode("RPCProcedure", "shifterShift"), prefix: Eigene(nameof(ShiftVorher)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(PlayerControl), nameof(PlayerControl.Exiled)), "Exiled"),
            postfix: new HarmonyMethod(typeof(Rollen2), nameof(VerbanntNachher)) { priority = Priority.Last });
        harmony.Patch(Methode("Helpers", "checkArmored"), postfix: Eigene(nameof(RuestungNachher)));
        harmony.Patch(Methode("Patches.OnGameEndPatch", "Postfix"), prefix: Eigene(nameof(EndeVorher)), postfix: Eigene(nameof(EndeNachher)));

        // Der Mod aktualisiert alle Rollen nacheinander in einem Rutsch. Bricht eine ab, fielen alle dahinter mit aus.
        var teile = AccessTools.GetDeclaredMethods(Typ("Patches.PlayerControlFixedUpdatePatch"))
            .Where(m => m.IsStatic && m.ReturnType == typeof(void) && m.GetParameters().Length == 0 && !m.Name.Contains('<')).ToList();
        teile.AddRange(new[]
        {
            Methode("Objects.Garlic", "UpdateAll"), Methode("Objects.Trap", "Update"), Methode("Objects.NinjaTrace", "UpdateAll"),
            Methode("Objects.Silhouette", "UpdateAll"), Methode("Chameleon", "update"), Methode("Objects.Bomb", "update")
        });
        foreach (var teil in teile) harmony.Patch(teil, finalizer: Eigene(nameof(Auffangen)));
    }

    private static PlayerControl? Wer(FieldInfo feld) => feld.GetValue(null) as PlayerControl;

    private static bool BinIch(PlayerControl? p) => p != null && p == PlayerControl.LocalPlayer;

    private static Exception? Auffangen(Exception? __exception, MethodBase __originalMethod)
    {
        if (__exception == null) return null;
        var name = __originalMethod.DeclaringType!.Name + "." + __originalMethod.Name;
        Gemeldet.TryGetValue(name, out var anzahl);
        Gemeldet[name] = anzahl + 1;
        if (anzahl < 3) _log.LogError($"{name}: {__exception}");
        return null;
    }

    // Nach seinem Tod fragte der Mod beim Bounty Hunter jedes Mal einen Pfeil ab, den er vorher selbst gelöscht hatte.
    // Der Absturz legte bei ihm auch alles dahinter lahm, z. B. das Ende von Tarnung und Verwandlung.
    private static bool KopfgeldVorher()
    {
        if (!BinIch(Wer(_kopfgeld)) || !PlayerControl.LocalPlayer.Data.IsDead || _kopfgeldPfeil.GetValue(null) != null) return true;
        if (_kopfgeldText.GetValue(null) is TMPro.TextMeshPro text && text != null) UnityEngine.Object.Destroy(text.gameObject);
        _kopfgeldText.SetValue(null, null);
        _ziel.SetValue(null, null);
        foreach (var icon in Icons().Values)
            if (icon != null) icon.gameObject.SetActive(false);
        return false;
    }

    private static Dictionary<byte, PoolablePlayer> Icons() => (Dictionary<byte, PoolablePlayer>)_icons.GetValue(null)!;

    // Verliert der Bounty Hunter seine Rolle, blendete der Mod bei allen die Spielerbilder aus, auch beim Arsonist. Und umgekehrt.
    private static void IconsNachher()
    {
        if (!ShipStatus.Instance || !PlayerControl.LocalPlayer || PlayerControl.LocalPlayer.Data == null || PlayerControl.LocalPlayer.Data.IsDead) return;
        if (AmongUsClient.Instance.GameState != InnerNet.InnerNetClient.GameStates.Started) return;
        var arsonist = BinIch(Wer(_arsonist));
        var ziel = BinIch(Wer(_kopfgeld)) ? Wer(_ziel) : null;
        if (!arsonist && ziel == null) return;
        foreach (var p in PlayerControl.AllPlayerControls)
        {
            if (p == null || p.Data == null || p == PlayerControl.LocalPlayer || !Icons().TryGetValue(p.PlayerId, out var icon) || icon == null) continue;
            if (arsonist ? !p.Data.IsDead && !p.Data.Disconnected : p == ziel) icon.gameObject.SetActive(true);
        }
    }

    // Fiel ein Meeting in die Wirkzeit, lief sie danach weiter: Der Bomber wartete doppelt, und der Yoyo sollte zu einem
    // Punkt zurückspringen, den es nicht mehr gab.
    private static void MeetingEndeVorher()
    {
        Beenden(_bomberKnopf.GetValue(null));
        if (!(bool)_bleibt.GetValue(null)!) Beenden(_yoyoKnopf.GetValue(null));
    }

    // Ohne Bombe lief trotzdem erst ihre Wirkzeit in Grün und danach noch die Abklingzeit. Jetzt zählt nur die Abklingzeit.
    internal static void BombeGeblockt()
    {
        if (_bomberKnopf?.GetValue(null) is not { } knopf || _maxZeit is null) return;
        Beenden(knopf);
        _zeit.SetValue(knopf, _maxZeit.GetValue(knopf));
    }

    private static void Beenden(object? knopf)
    {
        if (knopf == null || !(bool)_wirkt.GetValue(knopf)!) return;
        _wirkt.SetValue(knopf, false);
        if (_knopf.GetValue(knopf) is ActionButton bild && bild != null) bild.cooldownTimerText.color = Palette.EnabledColor;
    }

    // Solange der Morphling verwandelt war, stand bei jedem Portal-Reisenden dessen Opfer im Protokoll.
    private static void PortalVorher(byte playerId, out float __state)
    {
        __state = 0f;
        var morphling = Wer(_morphling);
        if (morphling == null || morphling.PlayerId == playerId) return;
        __state = (float)_morphZeit.GetValue(null)!;
        _morphZeit.SetValue(null, 0f);
    }

    private static void PortalNachher(float __state)
    {
        if (__state > 0f) _morphZeit.SetValue(null, __state);
    }

    private static void AnwaltMerken()
    {
        _exAnwalt = (bool)_anklaeger.GetValue(null)! ? null : Wer(_anwalt);
    }

    // Wird der Mandant hinausgewählt, stirbt der Lawyer mit. Kam die Nachricht des Hosts über die Beförderung einen Moment
    // früher an als die eigene Einblendung fertig war, blieb er auf diesem Bildschirm am Leben.
    private static void VerbanntNachher(PlayerControl __instance)
    {
        var anwalt = _exAnwalt;
        if (anwalt == null || Wer(_anwalt) != null || __instance != Wer(_mandant) || (bool)_geraten.GetValue(null)!) return;
        if (anwalt != Wer(_pursuer) || anwalt.Data == null || anwalt.Data.Disconnected || __instance == anwalt) return;
        var verbannt = ExileController.Instance ? ExileController.Instance.initData?.networkedPlayer : null;
        if (verbannt == null || verbannt.PlayerId != __instance.PlayerId) return;
        _exAnwalt = null;
        // Data.IsDead kann schon vom Host kommen. Ob er hier wirklich gestorben ist, zeigt erst die Geister-Ebene.
        if (anwalt.gameObject.layer == LayerMask.NameToLayer("Ghost")) return;
        anwalt.Exiled();
        _todesgrund.Invoke(null, new[] { anwalt, _anwaltTot, anwalt });
    }

    // Stirbt der Mandant als Shifter an einem bösen Ziel, wird der Lawyer zum Pursuer. Der Mod behandelte es wie eine Abwahl
    // und ließ ihn mitsterben.
    private static void ShiftVorher(byte targetId)
    {
        var shifter = Wer(_shifter);
        if (shifter == null || shifter.Data.IsDead || shifter != Wer(_mandant)) return;
        foreach (var p in PlayerControl.AllPlayerControls)
            if (p != null && p.PlayerId == targetId && (p.Data.Role.IsImpostor || (bool)_neutral.Invoke(null, new object[] { p })!)) _geraten.SetValue(null, true);
    }

    // Nice und Evil Guesser behielten den Schuss-Knopf auf Spieler, die gerade ein anderer Guesser erschossen hatte.
    // Aufgeräumt wurde nur im eigenen Guesser-Modus.
    private static void GeratenNachher(byte killerId)
    {
        var ich = PlayerControl.LocalPlayer;
        if (!MeetingHud.Instance || !ich || ich.PlayerId == killerId || ich.Data.IsDead) return;
        var ziel = Convert.ToInt32(_rateZiel.GetValue(null));
        foreach (var feld in MeetingHud.Instance.playerStates)
        {
            var spieler = GameData.Instance.GetPlayerById(feld.PlayerId);
            if (spieler == null || !spieler.IsDead) continue;
            var schuss = feld.transform.Find("ShootButton");
            if (schuss != null) UnityEngine.Object.Destroy(schuss.gameObject);
            if (ziel == feld.PlayerId && _rateFenster.GetValue(null) is GameObject fenster && fenster != null
                && _rateZu.GetValue(null) is PassiveButton zu && zu != null) zu.OnClick.Invoke();
        }
    }

    // Rettete den Sheriff oder Thief beim Fehlschuss die eigene Rüstung, konnte er sofort wieder schießen.
    private static void RuestungNachher(PlayerControl target, bool breakShield, bool __result)
    {
        if (!__result || !breakShield || !BinIch(target)) return;
        var knopf = target == Wer(_sheriff) ? _sheriffKnopf.GetValue(null) : target == Wer(_dieb) ? _diebKnopf.GetValue(null) : null;
        if (knopf != null) _zeit.SetValue(knopf, _maxZeit.GetValue(knopf));
    }

    // Vor der Siegerliste: Ein Jackal, der das Spiel verlassen hat, brach die ganze Auswertung ab.
    private static void EndeVorher()
    {
        Raus.Clear();
        try
        {
            ((List<PlayerControl>)_exJackals.GetValue(null)!).RemoveAll(p => p == null || p.Data == null);
            if ((int)_grund.GetValue(null)! == _jackalSieg && Wer(_jackal) == null && Wer(_sidekick) != null)
            {
                _jackal.SetValue(null, Wer(_sidekick));
                _sidekick.SetValue(null, null);
            }

            var dieb = Wer(_dieb);
            if (dieb != null) Merken(dieb);
            var pursuer = Wer(_pursuer);
            if (pursuer != null && pursuer.Data != null && pursuer.Data.IsDead) Merken(pursuer);
            var anwalt = Wer(_anwalt);
            var mandant = Wer(_mandant);
            // Mit einem Mandanten aus der Crew gewinnt der Lawyer zu Recht mit.
            if (anwalt != null && ((bool)_anklaeger.GetValue(null)! || mandant == null || mandant.Data.IsDead
                || (mandant != Wer(_lover1) && mandant != Wer(_lover2) && (mandant.Data.Role.IsImpostor || (bool)_neutral.Invoke(null, new object[] { mandant })!)))) Merken(anwalt);
        }
        catch (Exception e)
        {
            _log.LogError(e);
        }
    }

    private static void Merken(PlayerControl p)
    {
        if (p != Wer(_lover1) && p != Wer(_lover2) && p.Data != null) Raus.Add(p.Data.PlayerName);
    }

    // Gewinnt die Crew mit einem lebenden Liebespaar, zählte der Mod auch Thief, Prosecutor und tote Pursuer zu den Siegern.
    private static void EndeNachher()
    {
        if (Raus.Count == 0 || _siegArt.GetValue(null)!.ToString() != "LoversTeamWin") return;
        var sieger = EndGameResult.CachedWinners;
        for (var i = sieger.Count - 1; i >= 0; i--)
            if (Raus.Contains(sieger[i].PlayerName)) sieger.RemoveAt(i);
    }
}
