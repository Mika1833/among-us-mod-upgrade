using System.Collections;
using System.Reflection;
using BepInEx;
using BepInEx.Logging;
using BepInEx.Unity.IL2CPP;
using HarmonyLib;
using Il2CppInterop.Runtime.InteropTypes;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Repariert den Role Draft im Port The Other Roles 4.8.1.
/// Der Port hängt die Rollenwahl an IntroCutscene.ShowTeam. Neue Among-Us-Versionen rufen diese Methode nicht mehr
/// einzeln auf (der Compiler hat sie eingebaut), darum startet die Wahl nie. Hier hängt sie stattdessen am Ablauf
/// der Einblendung selbst. Gleiches gilt für die Rollentexte aus ShowRole und auf der Airship für alles, was der Mod
/// nach einem Meeting erledigt (Abklingzeiten, Geister für Medium und Seer, Sieg des Jesters).
/// Ebenso beim Töten ohne Sprung (z. B. Vampirbiss) und beim Verteilen der Einstellungen an neue Mitspieler.
/// </summary>
// Die Kennung stammt vom alten Namen Cl4ptpDraftFix.dll und bleibt: Liegt die alte Datei noch im Ordner, lädt BepInEx nur
// die neuere von beiden, statt alles doppelt zu ändern.
[BepInPlugin("de.cl4ptp.draftfix", "TOR 4.8.1 Bugfix", "1.9.1")]
[BepInProcess("Among Us.exe")]
[BepInDependency("me.eisbison.theotherroles")]
public class Plugin : BasePlugin
{
    // So lange wartet der Host über die Wahlzeit hinaus, bevor er für jemanden zufällig wählt.
    private const float Nachfrist = 5f;

    private static ManualLogSource _log = null!;
    private static FieldInfo _pickOrder = null!, _timer = null!, _isRunning = null!, _ohneSprung = null!, _wahlzeit = null!;
    private static PropertyInfo _isEnabled = null!;
    private static MethodInfo _coSelectRoles = null!, _rollenText = null!, _nachMeeting = null!, _einstellungen = null!, _soundStop = null!;

    private static IEnumerator? _draft;
    private static bool _erledigt, _modifier, _schacht;
    private static int _letzterSchritt; // Bildnummer
    private static PlayerControl? _host; // gesetzt, solange der Host für jemand anderen wählt

    public override void Load()
    {
        _log = Log;
        var tor = IL2CPPChainloader.Instance.Plugins["me.eisbison.theotherroles"];
        if (tor.Metadata.Version.ToString() != "4.8.1")
        {
            Log.LogWarning($"Nur für The Other Roles 4.8.1 gedacht, gefunden: {tor.Metadata.Version}. Der Fix bleibt aus.");
            return;
        }

        var asm = tor.Instance.GetType().Assembly;
        var draft = asm.GetType("TheOtherRoles.Modules.RoleDraft", true)!;
        _pickOrder = Da(AccessTools.Field(draft, "pickOrder"), "pickOrder");
        _timer = Da(AccessTools.Field(draft, "timer"), "timer");
        _isRunning = Da(AccessTools.Field(draft, "isRunning"), "isRunning");
        _isEnabled = Da(AccessTools.Property(draft, "isEnabled"), "isEnabled");
        _coSelectRoles = Da(AccessTools.Method(draft, "CoSelectRoles"), "CoSelectRoles");
        _wahlzeit = Da(AccessTools.Field(asm.GetType("TheOtherRoles.CustomOptionHolder", true), "draftModeTimeToChoose"), "draftModeTimeToChoose");
        _rollenText = Da(AccessTools.Method(asm.GetType("TheOtherRoles.Patches.IntroPatch+SetUpRoleTextPatch", true), "Prefix"), "SetUpRoleTextPatch");
        var alterStart = Da(AccessTools.Method(asm.GetType("TheOtherRoles.Modules.RoleDraft+ShowRolePatch", true), "Postfix"), "ShowRolePatch");

        var harmony = new Harmony("de.cl4ptp.draftfix");
        // Falls der alte Weg doch einmal greift, liefe die Wahl sonst doppelt.
        harmony.Patch(alterStart, prefix: new HarmonyMethod(typeof(Plugin), nameof(Ueberspringen)));
        harmony.Patch(Da(AccessTools.Method(draft, "receivePick"), "receivePick"), prefix: new HarmonyMethod(typeof(Plugin), nameof(WahlEintragen)));
        harmony.Patch(Ablauf("ShowTeam"), new HarmonyMethod(typeof(Plugin), nameof(TeamVorher)), new HarmonyMethod(typeof(Plugin), nameof(TeamNachher)));
        harmony.Patch(Ablauf("ShowRole"), prefix: new HarmonyMethod(typeof(Plugin), nameof(RolleVorher)));
        // Airship: erst den alten Weg abschalten, sonst liefe alles doppelt, falls er doch greift.
        var exil = asm.GetType("TheOtherRoles.Patches.ExileControllerWrapUpPatch", true)!;
        _nachMeeting = Da(AccessTools.Method(exil, "WrapUpPostfix"), "WrapUpPostfix");
        var alteAirship = Da(AccessTools.Method(asm.GetType("TheOtherRoles.Patches.ExileControllerWrapUpPatch+AirshipExileControllerPatch", true), "Postfix"), "AirshipExileControllerPatch");
        harmony.Patch(alteAirship, prefix: new HarmonyMethod(typeof(Plugin), nameof(Ueberspringen)));
        harmony.Patch(Ablauf("WrapUpAndSpawn", typeof(AirshipExileController)), prefix: new HarmonyMethod(typeof(Plugin), nameof(AirshipVorher)));
        _ohneSprung = Da(AccessTools.Field(asm.GetType("TheOtherRoles.Patches.KillAnimationCoPerformKillPatch", true), "hideNextAnimation"), "hideNextAnimation");
        harmony.Patch(Ablauf("CoPerformKill", typeof(KillAnimation)), prefix: new HarmonyMethod(typeof(Plugin), nameof(TotenVorher)));
        // Greift auch der alte Weg, gehen die Einstellungen nur zweimal raus. Das schadet nicht.
        _einstellungen = Da(AccessTools.Method(asm.GetType("TheOtherRoles.AmongUsClientOnPlayerJoinedPatch", true), "Postfix"), "AmongUsClientOnPlayerJoinedPatch");
        harmony.Patch(Ablauf("CoSpawnPlayer", typeof(PlayerPhysics)), prefix: new HarmonyMethod(typeof(Plugin), nameof(BeitrittVorher)));
        harmony.Patch(Da(AccessTools.Method(typeof(ShipStatus), "RpcUpdateSystem", new[] { typeof(SystemTypes), typeof(byte) }), "RpcUpdateSystem"), prefix: new HarmonyMethod(typeof(Plugin), nameof(ReparaturVorher)));
        Schacht.Patch(harmony);
        SnitchRaeume.Patch(harmony, asm);
        Knoepfe.Patch(harmony, asm);
        Versuche("Rollen", () => Rollen.Patch(harmony, asm, Log));
        Versuche("Rollen (Teil 2)", () => Rollen2.Patch(harmony, asm, Log));
        Versuche("Modifier", () =>
        {
            Modifikatoren.Patch(harmony, asm);
            _modifier = true;
        });
        Versuche("Schacht-Regeln", () =>
        {
            SchachtRegeln.Patch(harmony, asm, Log);
            _schacht = true;
        });
        Versuche("Gemeldete Fehler", () => Meldungen.Patch(harmony, asm, Log));
        Versuche("Farben", () =>
        {
            Farben.Patch(harmony, asm, Log);
            Farben.Tauschen();
        });
        Versuche("Opportunist", () =>
        {
            Opportunist.Patch(harmony, asm, Log);
            Opportunist.Anmelden();
        });
        Versuche("Anzeige", () => Anzeige.Patch(harmony, asm));
        Versuche("Haustier", () => Haustier.Patch(harmony, asm, Log));
        Versuche("Hüte", () => Huete.Patch(harmony, asm, Log));
        Versuche("Zufall", () => Zufall.Patch(harmony, Log));
        Versuche("Bahn-Karte", () => BahnKarte.Patch(harmony, Log));
        Versuche("Bahn-WLAN", () => BahnWlan.Patch(harmony, Log));
        Versuche("Bahn-Ticket", () => BahnTicket.Patch(harmony, Log));
        Versuche("Bahn-HU", () => BahnHu.Patch(harmony, Log));
        Versuche("Bahn-Durchsage", () => BahnDurchsage.Patch(harmony, Log));
        harmony.Patch(Da(AccessTools.Method(typeof(ChatController), nameof(ChatController.AddChat)), "AddChat"), prefix: new HarmonyMethod(typeof(Plugin), nameof(ChatVorher)));
        _soundStop = Da(AccessTools.Method(asm.GetType("TheOtherRoles.SoundEffectsManager", true), "stop"), "stop");
        harmony.Patch(Da(AccessTools.Method(typeof(HudManager), nameof(HudManager.Update)), "HudManager.Update"), postfix: new HarmonyMethod(typeof(Plugin), nameof(NachHud)) { priority = Priority.Last });
        Log.LogInfo("Bugfix aktiv");
    }

    // Scheitert eine dieser Korrekturen, sollen die übrigen trotzdem greifen.
    private static void Versuche(string name, Action patch)
    {
        try
        {
            patch();
        }
        catch (Exception e)
        {
            _log.LogError($"{name}: Korrektur nicht möglich: {e}");
        }
    }

    internal static T Da<T>(T? wert, string name) where T : class => wert ?? throw new MissingMemberException(name);

    // Die Nummer im Namen (z. B. _ShowTeam_d__38) kann sich mit jedem Update ändern.
    internal static MethodInfo Ablauf(string methode, Type? klasse = null)
    {
        var typ = (klasse ?? typeof(IntroCutscene)).GetNestedTypes(AccessTools.all).Single(t => t.Name.Contains($"{methode}_d__"));
        return Da(AccessTools.Method(typ, "MoveNext"), methode);
    }

    internal static object? Lies(object ablauf, string feld) => AccessTools.Property(ablauf.GetType(), feld).GetValue(ablauf);

    private static bool Ueberspringen() => false;

    // Die Wahl ist verschickt. Ab hier gilt wieder der echte Spieler, sonst sähe der Host die fremde Rolle als seine eigene.
    private static void WahlEintragen()
    {
        if (_host != null) PlayerControl.LocalPlayer = _host;
    }

    private static void TeamVorher(Il2CppObjectBase __instance)
    {
        if ((int)Lies(__instance, "__1__state")! != 0) return;
        _draft = null;
        _erledigt = false;
    }

    // Ist die Team-Einblendung fertig, läuft an ihrer Stelle die Rollenwahl weiter, ein Schritt pro Bild.
    private static void TeamNachher(Il2CppObjectBase __instance, ref bool __result)
    {
        if (__result || _erledigt) return;
        try
        {
            if (_draft == null)
            {
                if (!(bool)_isEnabled.GetValue(null)!)
                {
                    _erledigt = true;
                    return;
                }

                _log.LogInfo("Rollenwahl beginnt");
                ((List<byte>)_pickOrder.GetValue(null)!).RemoveAll(id => Spieler(id) == null);
                _draft = (IEnumerator)_coSelectRoles.Invoke(null, new[] { Lies(__instance, "__4__this") })!;
            }

            _letzterSchritt = Time.frameCount;
            if (Schritt(_draft))
            {
                AccessTools.Property(__instance.GetType(), "__2__current").SetValue(__instance, null);
                __result = true;
                return;
            }

            _log.LogInfo("Rollenwahl beendet");
        }
        catch (Exception e)
        {
            _log.LogError($"Rollenwahl abgebrochen: {e}");
            DraftBeenden();
        }

        _erledigt = true;
        _draft = null;
    }

    private static void NachHud()
    {
        DraftPruefen();
        Knoepfe.PortalZiel();
        Knoepfe.ArsonistReihe();
        if (_modifier) Modifikatoren.OrtMerken();
        if (_schacht) SchachtRegeln.Pruefen();
    }

    // Solange der Mod glaubt, dass die Wahl läuft, hält er alle Abklingzeiten an und spielt die Musik weiter.
    // Bricht die Einblendung mittendrin ab, bliebe das bis zum Ende der Runde so.
    private static void DraftPruefen()
    {
        if (!(bool)_isRunning.GetValue(null)! || Time.frameCount - _letzterSchritt < 60) return;
        _log.LogWarning("Die Rollenwahl hing fest und wurde beendet");
        DraftBeenden();
    }

    private static void DraftBeenden()
    {
        _isRunning.SetValue(null, false);
        _soundStop.Invoke(null, new object[] { "draft" });
    }

    // Ohne Schimpfwortfilter. Er machte auch aus "Trap 1:" ein "T*****:".
    private static void ChatVorher(ref string chatText, ref bool censor)
    {
        censor = false;
        // Der Mod schreibt den Zusatz weiß auf die weiße Sprechblase.
        if (chatText != null) chatText = chatText.Replace("<color=#FFFFFFFF> (Guesser)", "<color=#606060FF> (Guesser)");
    }

    private static void RolleVorher(Il2CppObjectBase __instance)
    {
        try
        {
            if ((int)Lies(__instance, "__1__state")! == 0) _rollenText.Invoke(null, new[] { Lies(__instance, "__4__this") });
        }
        catch (Exception e)
        {
            _log.LogError(e);
        }
    }

    private static void AirshipVorher(Il2CppObjectBase __instance)
    {
        try
        {
            if ((int)Lies(__instance, "__1__state")! != 0) return;
            var exil = (AirshipExileController)Lies(__instance, "__4__this")!;
            var verbannt = exil.initData.networkedPlayer;
            _nachMeeting.Invoke(null, new object?[] { verbannt != null ? verbannt.Object : null });
        }
        catch (Exception e)
        {
            _log.LogError(e);
        }
    }

    // Auf der Airship heißt die Absturz-Sabotage HeliSabotage. Der Engineer des Mods meldet sie noch als Reactor.
    private static void ReparaturVorher(ShipStatus __instance, ref SystemTypes systemType)
    {
        if (systemType == SystemTypes.Reactor && __instance.Systems.ContainsKey(SystemTypes.HeliSabotage)) systemType = SystemTypes.HeliSabotage;
    }

    private static void TotenVorher(Il2CppObjectBase __instance)
    {
        try
        {
            if ((int)Lies(__instance, "__1__state")! != 0) return;
            // Der Mod will, dass der Täter nicht zum Opfer springt: Dann gilt das Opfer selbst als Täter der Animation.
            if ((bool)_ohneSprung.GetValue(null)!)
                AccessTools.Property(__instance.GetType(), "source").SetValue(__instance, Lies(__instance, "target"));
            _ohneSprung.SetValue(null, false);
        }
        catch (Exception e)
        {
            _log.LogError(e);
        }
    }

    private static void BeitrittVorher(Il2CppObjectBase __instance)
    {
        try
        {
            if ((int)Lies(__instance, "__1__state")! == 0) _einstellungen.Invoke(null, null);
        }
        catch (Exception e)
        {
            _log.LogError(e);
        }
    }

    private static PlayerControl? Spieler(byte id)
    {
        foreach (var p in PlayerControl.AllPlayerControls)
            if (p != null && p.PlayerId == id && p.Data != null && !p.Data.Disconnected) return p;
        return null;
    }

    private static bool Schritt(IEnumerator draft)
    {
        var reihe = (List<byte>)_pickOrder.GetValue(null)!;

        // Wer das Spiel verlassen hat, würde die Wahl für alle blockieren.
        var erster = reihe.Count > 0 ? reihe[0] : (byte?)null;
        if (reihe.RemoveAll(id => Spieler(id) == null) > 0 && (reihe.Count == 0 || reihe[0] != erster)) _timer.SetValue(null, 0f);

        if (reihe.Count == 0 || !AmongUsClient.Instance.AmHost) return draft.MoveNext();
        var dran = Spieler(reihe[0])!;
        var ich = PlayerControl.LocalPlayer;
        if (dran.PlayerId == ich.PlayerId) return draft.MoveNext();

        var option = _wahlzeit.GetValue(null)!;
        var wahlzeit = (float)AccessTools.Method(option.GetType(), "getFloat").Invoke(option, null)!;
        var bot = IstBot(dran.PlayerId);
        if (!bot && (float)_timer.GetValue(null)! < wahlzeit + Nachfrist) return draft.MoveNext();

        // Bots und Spieler, die nicht antworten: Der Host lässt die Zufallswahl des Mods in deren Namen laufen.
        if (!bot) _log.LogWarning($"{dran.Data.PlayerName} wählt nicht, der Host wählt zufällig");
        _timer.SetValue(null, wahlzeit);
        var platzhalter = new GameObject("RoleButton"); // Mit ihm erzeugt der Mod keine Knöpfe für den fremden Zug.
        _host = ich;
        PlayerControl.LocalPlayer = dran;
        try
        {
            return draft.MoveNext();
        }
        finally
        {
            PlayerControl.LocalPlayer = ich;
            _host = null;
            UnityEngine.Object.DestroyImmediate(platzhalter);
        }
    }

    // Bots gibt es nur mit der Test-Bot-Mod.
    private static bool IstBot(byte id) =>
        AccessTools.Field(AccessTools.TypeByName("MCI.InstanceControl"), "PlayerClientIDs")?.GetValue(null) is Dictionary<byte, int> bots
        && bots.ContainsKey(id);
}
