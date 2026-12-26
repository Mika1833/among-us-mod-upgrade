using BepInEx.Logging;
using HarmonyLib;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Mira HQ im Bahn-Look, Modul 1: Schächte, Notfallknopf mit Gong und Zugfenster im Gang.
/// Rein optisch, an Wänden, Wegen und Reichweiten ändert sich nichts.
/// </summary>
internal static class BahnKarte
{
    private static ManualLogSource _log = null!;
    private static ShipStatus? _karte;
    private static bool _neu;
    private static readonly List<(Vent Schacht, SpriteRenderer Maler, Sprite Bild)> Schaechte = new();

    internal static bool Aktiv => _karte;
    internal static ShipStatus? Karte => _karte;

    internal static void Patch(Harmony harmony, ManualLogSource log)
    {
        _log = log;
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(ShipStatus), nameof(ShipStatus.Awake)), "ShipStatus.Awake"), postfix: new HarmonyMethod(typeof(BahnKarte), nameof(KarteNachher)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(HudManager), nameof(HudManager.Update)), "HudManager.Update"), postfix: new HarmonyMethod(typeof(BahnKarte), nameof(JedesBild)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(PlayerControl), nameof(PlayerControl.StartMeeting)), "PlayerControl.StartMeeting"), postfix: new HarmonyMethod(typeof(BahnKarte), nameof(MeetingNachher)));
    }

    // ShipStatus.Instance ist hier womöglich noch nicht gesetzt, darum __instance.
    private static void KarteNachher(ShipStatus __instance)
    {
        _karte = null;
        Schaechte.Clear();
        if (__instance.Type != ShipStatus.MapType.Hq) return;
        try
        {
            var knopf = __instance.EmergencyButton ? __instance.EmergencyButton.Image : null;
            if (knopf != null)
            {
                _log.LogInfo($"Bahn: Notfallknopf ist {knopf.name}, {knopf.bounds.size.x:F2} x {knopf.bounds.size.y:F2}");
                if (AssetLoader.Passend("notbremse", knopf.sprite) is { } bremse) knopf.sprite = bremse;
            }

            _karte = __instance;
            _neu = true;
        }
        catch (Exception e)
        {
            Schaechte.Clear();
            _log.LogError($"Bahn: Karte bleibt normal: {e}");
        }
    }

    private static void JedesBild()
    {
        if (!_karte) return;
        try
        {
            // Erst hier, in Awake haben die Schächte noch kein Bild und die Wände fehlen.
            if (_neu)
            {
                _neu = false;
                SchaechteSammeln(_karte!);
                try
                {
                    BahnFenster.Setzen(_karte!, _log);
                }
                catch (Exception e)
                {
                    _log.LogError($"Bahn: keine Fenster: {e}");
                }
            }

            SchaechteHalten();
        }
        catch (Exception e)
        {
            _karte = null;
            _log.LogError($"Bahn: abgeschaltet: {e}");
        }
    }

    private static void SchaechteSammeln(ShipStatus karte)
    {
        foreach (var schacht in karte.GetComponentsInChildren<Vent>(true))
        {
            var maler = schacht.myRend ? schacht.myRend : schacht.GetComponent<SpriteRenderer>();
            if (!maler) maler = schacht.GetComponentInChildren<SpriteRenderer>(true);
            if (maler && AssetLoader.Passend("lueftung_defekt", maler.sprite) is { } bild) Schaechte.Add((schacht, maler, bild));
        }

        _log.LogInfo($"Bahn: {Schaechte.Count} Schächte umgestaltet");
    }

    // Die Klappe geht beim Benutzen wie gewohnt auf und zu, damit jeder sieht, dass jemand im Schacht verschwindet.
    // Danach kommt das eigene Bild zurück.
    private static void SchaechteHalten()
    {
        for (var i = Schaechte.Count - 1; i >= 0; i--)
        {
            var (schacht, maler, bild) = Schaechte[i];
            // Der Security Guard des Mods hat ihn versiegelt, das muss man sehen.
            if (!schacht || schacht.name.Contains("SealedVent_"))
            {
                Schaechte.RemoveAt(i);
                continue;
            }

            if (maler.sprite == bild) continue;
            var klappe = schacht.myAnim;
            if (klappe)
            {
                // Nur auf Auf- und Zugehen warten. Eine Ruheanimation liefe ewig.
                var film = klappe.Playing ? klappe.Clip : null;
                if (film && (film == schacht.EnterVentAnim || film == schacht.ExitVentAnim)) continue;
                klappe.Stop();
            }

            maler.sprite = bild;
        }
    }

    // Läuft bei jedem Spieler, wenn ein Meeting beginnt. Ein eigener RPC würde den Gong doppelt abspielen.
    // Ohne Leiche war es der Notfallknopf.
    private static void MeetingNachher(NetworkedPlayerInfo target)
    {
        if (!Aktiv || target) return;
        try
        {
            AssetLoader.Abspielen("db_gong");
        }
        catch (Exception e)
        {
            _log.LogError($"Bahn: Gong: {e}");
        }
    }
}
