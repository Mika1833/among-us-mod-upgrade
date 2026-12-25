using System.Reflection;
using HarmonyLib;
using UnityEngine;

namespace TorBugfix;

/// <summary>Karte und Options-Übersicht, Höhe von Ninja-Spur und Yoyo-Abbild.</summary>
internal static class Anzeige
{
    private static FieldInfo _seiten = null!;

    internal static void Patch(Harmony harmony, Assembly tor)
    {
        Type Typ(string name) => tor.GetType("TheOtherRoles." + name, true)!;
        HarmonyMethod Eigene(string name) => new(typeof(Anzeige), name);

        _seiten = Plugin.Da(AccessTools.Field(Typ("HudManagerUpdate"), "settingsTMPs"), "settingsTMPs");
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(HudManager), nameof(HudManager.ToggleMapVisible)), "ToggleMapVisible"), prefix: Eigene(nameof(KarteVorher)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(MapBehaviour), nameof(MapBehaviour.Show)), "MapBehaviour.Show"), prefix: Eigene(nameof(KarteVorher)));

        harmony.Patch(Plugin.Da(AccessTools.Constructor(Typ("Objects.NinjaTrace"), new[] { typeof(Vector2), typeof(float) }), "NinjaTrace"), postfix: Eigene(nameof(SpurNachher)));
        harmony.Patch(Plugin.Da(AccessTools.Constructor(Typ("Objects.Silhouette"), new[] { typeof(Vector3), typeof(float), typeof(bool) }), "Silhouette"), postfix: Eigene(nameof(AbbildNachher)));
    }

    // TAB blättert in der Options-Übersicht und öffnet im Spiel zugleich die Karte. Solange die Übersicht offen ist, bleibt die
    // Karte zu. Umgekehrt macht der Mod es schon so. Eine offene Karte lässt sich immer schließen.
    private static bool KarteVorher()
    {
        if (MapBehaviour.Instance && MapBehaviour.Instance.IsOpen) return true;
        return _seiten.GetValue(null) is not TMPro.TextMeshPro[] { Length: > 0 } seiten || !seiten[0];
    }

    // Wie bei den Portalen: Beides lag tiefer als Fallen und Bomben und verschwand im Landeschiff auf Polus unter dem Boden.
    private static void SpurNachher(GameObject ___trace) => Anheben(___trace);

    private static void AbbildNachher(GameObject ___gameObject) => Anheben(___gameObject);

    private static void Anheben(GameObject objekt)
    {
        var ort = objekt.transform.position;
        objekt.transform.position = new Vector3(ort.x, ort.y, ort.y / 1000f + 0.001f);
    }
}
