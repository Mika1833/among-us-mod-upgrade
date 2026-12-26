using BepInEx.Logging;
using HarmonyLib;
using Il2CppInterop.Runtime.InteropTypes;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Modul 2, „WIFIonICE Login“: Auf Mira hängt die Aufgabe „Process Data“ bei 98 % drei Sekunden lang fest.
/// Den Fortschritt zählt der Ablauf CoDoAnimation, ein Update gibt es nicht. Für die Pause setzt er einfach aus.
/// </summary>
internal static class BahnWlan
{
    private const float Grenze = 0.98f, Dauer = 3f;
    private const string Meldung = "Verbindung zum Bordserver wird wiederhergestellt...";

    private static ManualLogSource _log = null!;
    // Beginn der Pause, -1 solange sie noch aussteht
    private static float _beginn = -1f;
    private static bool _haengt;
    private static SpriteRenderer? _lok;

    internal static void Patch(Harmony harmony, ManualLogSource log)
    {
        _log = log;
        HarmonyMethod Eigene(string name) => new(typeof(BahnWlan), name);
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(ProcessDataMinigame), nameof(ProcessDataMinigame.Begin)), "ProcessDataMinigame.Begin"), postfix: Eigene(nameof(Geoeffnet)));
        harmony.Patch(Plugin.Ablauf("CoDoAnimation", typeof(ProcessDataMinigame)), prefix: Eigene(nameof(FortschrittVorher)));
        harmony.Patch(Plugin.Ablauf("DoText", typeof(ProcessDataMinigame)), prefix: Eigene(nameof(TextVorher)));
    }

    private static void Geoeffnet(ProcessDataMinigame __instance)
    {
        _haengt = false;
        _beginn = -1f;
        if (!BahnKarte.Aktiv) return;
        try
        {
            // Welches Bild der Hintergrund ist, steht in keinem Feld. Genommen wird das größte, das nicht zur Landschaft gehört.
            SpriteRenderer? grund = null;
            var flaeche = 0f;
            foreach (var maler in __instance.GetComponentsInChildren<SpriteRenderer>(true))
            {
                if (!maler.sprite || (__instance.scenery && maler.transform.IsChildOf(__instance.scenery.transform))) continue;
                var groesse = maler.bounds.size;
                _log.LogInfo($"Bahn: Process Data hat {maler.name}, {groesse.x:F2} x {groesse.y:F2}");
                if (groesse.x * groesse.y <= flaeche) continue;
                (grund, flaeche) = (maler, groesse.x * groesse.y);
            }

            if (grund && AssetLoader.Passend("wifionice_bg", grund!.sprite) is { } bild) grund.sprite = bild;
            LokAnhaengen(__instance.Runner);
        }
        catch (Exception e)
        {
            _log.LogError($"Bahn: WLAN-Hintergrund: {e}");
        }
    }

    // Die Dampflok hängt an der laufenden Figur und fährt deshalb genau dort, wo das Spiel die Figur laufen lässt.
    // Die Figur selbst wird unsichtbar. Ihr Bild auszutauschen ginge nicht, ihre Animation setzt es ständig neu.
    private static void LokAnhaengen(SpriteRenderer figur)
    {
        _lok = null;
        if (!figur || !figur.sprite) return;
        var platz = figur.sprite.bounds;
        var ding = new GameObject("BahnLok") { layer = figur.gameObject.layer };
        ding.transform.SetParent(figur.transform, false);
        var lok = ding.AddComponent<SpriteRenderer>();
        lok.sprite = AssetLoader.Bild("lok_0");
        lok.flipX = figur.flipX;
        lok.maskInteraction = figur.maskInteraction;
        lok.sortingLayerID = figur.sortingLayerID;
        lok.sortingOrder = figur.sortingOrder;
        // Etwas höher als die Figur, wegen des Dampfs, und mit den Rädern auf dem Boden
        var hoch = platz.size.y * 1.5f;
        ding.transform.localScale = Vector3.one * (hoch / lok.sprite.bounds.size.y);
        ding.transform.localPosition = new Vector3(platz.center.x, platz.min.y + hoch / 2f, -0.01f);
        figur.enabled = false;
        _lok = lok;
    }

    private static void LokBewegen(SpriteRenderer figur)
    {
        if (!_lok || !figur) return;
        figur.enabled = false;
        // Bei der Störung steht sie.
        if (!_haengt) _lok!.sprite = AssetLoader.Bild("lok_" + (int)(Time.time * 10f) % 4);
    }

    private static bool FortschrittVorher(Il2CppObjectBase __instance, ref bool __result)
    {
        if (!BahnKarte.Aktiv) return true;
        try
        {
            var spiel = (ProcessDataMinigame)Plugin.Lies(__instance, "__4__this")!;
            LokBewegen(spiel.Runner);
            if ((int)Plugin.Lies(__instance, "__1__state")! == 0)
            {
                _haengt = false;
                _beginn = -1f;
                return true;
            }

            if (_beginn < 0f)
            {
                if (spiel.Gauge.Value < Grenze * spiel.Gauge.MaxValue) return true;
                _haengt = true;
                _beginn = Time.time;
                spiel.Gauge.Value = Grenze * spiel.Gauge.MaxValue;
                spiel.PercentText.text = "98%";
                spiel.EstimatedText.text = Meldung;
            }

            if (!_haengt) return true;
            if (Time.time - _beginn < Dauer) return Aussetzen(__instance, ref __result);
            _haengt = false;
        }
        catch (Exception e)
        {
            // Die Aufgabe muss in jedem Fall fertig werden.
            _haengt = false;
            _log.LogError($"Bahn: WLAN-Pause: {e}");
        }

        return true;
    }

    // Sonst überschriebe das Spiel die Meldung mit seiner geschätzten Restzeit.
    private static bool TextVorher(Il2CppObjectBase __instance, ref bool __result) => !_haengt || Aussetzen(__instance, ref __result);

    // Der Ablauf bleibt an seiner Stelle stehen und kommt im nächsten Bild wieder dran.
    private static bool Aussetzen(Il2CppObjectBase ablauf, ref bool ergebnis)
    {
        AccessTools.Property(ablauf.GetType(), "__2__current").SetValue(ablauf, null);
        ergebnis = true;
        return false;
    }
}
