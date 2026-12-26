using BepInEx.Logging;
using HarmonyLib;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Modul 5, „HU / Prüfplakette“: Auf Mira werden die Sechsecke von „Prime Shields“ zu Prüfplaketten, erst rot, dann grün.
/// Die Regeln der Aufgabe bleiben, wie sie sind.
/// </summary>
internal static class BahnHu
{
    private static ManualLogSource _log = null!;
    private static ShieldMinigame? _spiel;
    private static bool _bestanden;
    private static readonly List<(SpriteRenderer Feld, Sprite Rot, Sprite Gruen)> Plaketten = new();

    internal static void Patch(Harmony harmony, ManualLogSource log)
    {
        _log = log;
        HarmonyMethod Eigene(string name) => new(typeof(BahnHu), name);
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(ShieldMinigame), nameof(ShieldMinigame.Begin)), "ShieldMinigame.Begin"), prefix: Eigene(nameof(Oeffnen)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(ShieldMinigame), nameof(ShieldMinigame.Update)), "ShieldMinigame.Update"), postfix: Eigene(nameof(JedesBild)));
    }

    private static void Oeffnen(ShieldMinigame __instance)
    {
        _spiel = null;
        _bestanden = false;
        Plaketten.Clear();
        if (!BahnKarte.Aktiv) return;
        try
        {
            foreach (var feld in __instance.Shields)
                if (AssetLoader.Passend("tuev_rot", feld.sprite) is { } rot && AssetLoader.Passend("tuev_gruen", feld.sprite) is { } gruen) Plaketten.Add((feld, rot, gruen));

            // Das Spiel färbt die Felder mit diesen beiden Farben. Fast weiß bleiben die Plaketten, wie sie gezeichnet sind,
            // und am kleinen Unterschied ist weiter zu erkennen, welches Feld an ist.
            __instance.OnColor = Color.white;
            __instance.OffColor = new Color(1f, 1f, 0.9f);
            _spiel = __instance;
        }
        catch (Exception e)
        {
            Plaketten.Clear();
            _log.LogError($"Bahn: Prüfplaketten: {e}");
        }
    }

    private static void JedesBild(ShieldMinigame __instance)
    {
        if (!_spiel || _spiel != __instance) return;
        try
        {
            foreach (var (feld, rot, gruen) in Plaketten)
            {
                var bild = feld.color.b > 0.95f ? gruen : rot;
                if (feld.sprite != bild) feld.sprite = bild;
            }

            if (_bestanden || !__instance.MyNormTask || !__instance.MyNormTask.IsComplete) return;
            _bestanden = true;
            var vorn = 0f;
            foreach (var maler in __instance.GetComponentsInChildren<Renderer>(true))
                vorn = Mathf.Min(vorn, __instance.transform.InverseTransformPoint(maler.transform.position).z);
            BahnUi.Flaeche(__instance.transform, "db_feld", new Vector3(0f, 0f, vorn - 1f), 4.8f, new Color(0.1f, 0.45f, 0.18f));
            BahnUi.Schrift(__instance.transform, "HU bestanden – Plakette erteilt!", new Vector3(0f, 0f, vorn - 1.1f), new Vector2(4.4f, 0.6f), 2.4f, Color.white);
        }
        catch (Exception e)
        {
            _spiel = null;
            _log.LogError($"Bahn: Prüfplaketten: {e}");
        }
    }
}
