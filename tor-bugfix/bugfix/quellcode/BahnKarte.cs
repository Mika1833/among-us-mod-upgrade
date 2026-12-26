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
    // Abstand der Fenster im Gang, Höhe eines Fensters und Höhe seiner Mitte über der Wandkante. Im Spiel nachstellen.
    private const float Abstand = 3f, Fensterhoehe = 1f, UeberKante = 0.9f;

    private static ManualLogSource _log = null!;
    private static ShipStatus? _karte;
    private static bool _fensterFehlen;
    private static readonly List<(Vent Schacht, Sprite Bild)> Schaechte = new();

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
            foreach (var schacht in __instance.GetComponentsInChildren<Vent>(true))
                if (schacht.myRend && AssetLoader.Passend("wc_defekt", schacht.myRend.sprite) is { } bild) Schaechte.Add((schacht, bild));

            var knopf = __instance.EmergencyButton ? __instance.EmergencyButton.Image : null;
            if (knopf != null)
            {
                _log.LogInfo($"Bahn: Notfallknopf ist {knopf.name}, {knopf.bounds.size.x:F2} x {knopf.bounds.size.y:F2}");
                if (AssetLoader.Passend("notbremse", knopf.sprite) is { } bremse) knopf.sprite = bremse;
            }

            _karte = __instance;
            _fensterFehlen = true;
            _log.LogInfo($"Bahn: Mira umgestaltet, {Schaechte.Count} Schächte");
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
            // Erst hier, in Awake sind die Wände noch nicht da.
            if (_fensterFehlen)
            {
                _fensterFehlen = false;
                FensterSetzen(_karte!);
            }

            SchaechteHalten();
        }
        catch (Exception e)
        {
            _karte = null;
            _log.LogError($"Bahn: abgeschaltet: {e}");
        }
    }

    // Die Klappe geht beim Benutzen wie gewohnt auf und zu, damit jeder sieht, dass jemand im Schacht verschwindet.
    // Danach kommt das eigene Bild zurück.
    private static void SchaechteHalten()
    {
        for (var i = Schaechte.Count - 1; i >= 0; i--)
        {
            var (schacht, bild) = Schaechte[i];
            // Der Security Guard des Mods hat ihn versiegelt, das muss man sehen.
            if (!schacht || schacht.name.Contains("SealedVent_"))
            {
                Schaechte.RemoveAt(i);
                continue;
            }

            if (schacht.myRend.sprite == bild) continue;
            var klappe = schacht.myAnim;
            if (klappe)
            {
                if (klappe.Playing) continue;
                klappe.Stop();
            }

            schacht.myRend.sprite = bild;
        }
    }

    // Von jeder Stelle im Gang nach oben bis zur Wand. Wo keine kommt, ist ein Durchgang.
    private static void FensterSetzen(ShipStatus karte)
    {
        var bild = AssetLoader.Bild("ice_fenster");
        var anzahl = 0;
        foreach (var raum in karte.GetComponentsInChildren<PlainShipRoom>())
        {
            if (raum.RoomId != SystemTypes.Hallway || !raum.roomArea) continue;
            var flaeche = raum.roomArea.bounds;
            for (var x = flaeche.min.x + Abstand / 2f; x < flaeche.max.x; x += Abstand)
            {
                var y = flaeche.max.y;
                while (y > flaeche.min.y && !raum.roomArea.OverlapPoint(new Vector2(x, y))) y -= 0.25f;
                if (y <= flaeche.min.y) continue;
                // Etwas tiefer anfangen, falls die Fläche des Raums in die Wand reicht
                var wand = Physics2D.Raycast(new Vector2(x, y - 1f), Vector2.up, 2.5f, Constants.ShipOnlyMask);
                if (!wand.collider || wand.normal.y > -0.9f) continue;

                var fenster = new GameObject("BahnFenster") { layer = karte.gameObject.layer };
                fenster.transform.SetParent(karte.transform);
                // Wie bei Figuren: Was weiter oben steht, liegt weiter hinten.
                fenster.transform.position = new Vector3(x, wand.point.y + UeberKante, wand.point.y / 1000f);
                fenster.transform.localScale = Vector3.one * (Fensterhoehe / bild.bounds.size.y / karte.transform.lossyScale.y);
                fenster.AddComponent<SpriteRenderer>().sprite = bild;
                anzahl++;
                _log.LogInfo($"Bahn: Fenster bei {x:F1} / {wand.point.y:F1}");
            }
        }

        _log.LogInfo($"Bahn: {anzahl} Fenster gesetzt");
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
