using System.Reflection;
using BepInEx.Logging;
using HarmonyLib;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// "Lighter" und "Darker" nach echter Helligkeit, und vier Farben, die anderen zu ähnlich sind, werden ersetzt (1.7.0).
/// Der Mod vergab "Lighter" und "Darker" abwechselnd nach Spielernummer. Hier ist die hellere Hälfte der Runde "Lighter".
/// </summary>
internal static class Farben
{
    // Die Plätze bleiben gleich: Wer eine alte Farbe trägt, hat danach die neue.
    private static readonly (string Alt, string Neu, int Farbe, int Schatten)[] Tausch =
    {
        ("Slime", "Pistazie", 0xA5C369, 0x6C8A3A),
        ("Lemon", "Zucker\nRosa", 0xFFA5FF, 0xC468D6),
        ("Blurple", "Neon\nViolett", 0xC31EFF, 0x7A0FB8),
        ("Darkness", "Rostrot", 0x690F00, 0x3A0603),
    };

    // Reihenfolge in der Farbauswahl: 29 = Zuckerrosa, 32 = Neonviolett, 37 = Pistazie, 39 = Rostrot
    private static readonly int[] Auswahl =
    {
        7, 14, 5, 33, 41, 25, 4,
        30, 0, 35, 3, 27, 17, 13,
        29, 23, 32, 8, 38, 1, 21,
        40, 31, 10, 34, 22, 28, 36,
        2, 11, 37, 26, 20, 19, 18,
        39, 12, 9, 24, 16, 15, 6,
    };

    private static ManualLogSource _log = null!;
    private static FieldInfo _namen = null!, _reihenfolge = null!;
    private static readonly Dictionary<byte, bool> Hell = new();

    internal static void Patch(Harmony harmony, Assembly tor, ManualLogSource log)
    {
        _log = log;
        Type Typ(string name) => tor.GetType("TheOtherRoles." + name, true)!;
        MethodInfo Methode(string typ, string name) => Plugin.Da(AccessTools.Method(Typ(typ), name), $"{typ}.{name}");
        HarmonyMethod Eigene(string name) => new(typeof(Farben), name);

        _namen = Plugin.Da(AccessTools.Field(Typ("Modules.CustomColors"), "ColorStrings"), "ColorStrings");
        _reihenfolge = Plugin.Da(AccessTools.Field(Typ("Modules.CustomColors"), "ORDER"), "ORDER");
        harmony.Patch(Methode("Helpers", "isD"), postfix: Eigene(nameof(IstHellId)));
        harmony.Patch(Methode("Helpers", "isLighterColor"), postfix: Eigene(nameof(IstHellSpieler)));
        harmony.Patch(Methode("RPCProcedure", "resetVariables"), postfix: Eigene(nameof(RundeBeginnt)));
    }

    internal static void Tauschen()
    {
        var namen = (Dictionary<int, string>)_namen.GetValue(null)!;
        var erste = Palette.PlayerColors.Length - namen.Count;
        // Erst alles nachsehen, dann ändern: lieber gar kein Tausch als ein halber.
        var plaetze = Tausch.Select(t => namen.Single(n => n.Value == t.Alt).Key).ToArray();
        for (var i = 0; i < Tausch.Length; i++)
        {
            var platz = erste + plaetze[i] - 50000;
            namen[plaetze[i]] = Tausch[i].Neu;
            Palette.PlayerColors[platz] = Rgb(Tausch[i].Farbe);
            Palette.ShadowColors[platz] = Rgb(Tausch[i].Schatten);
        }

        var reihe = (List<int>)_reihenfolge.GetValue(null)!;
        if (reihe.Count != Auswahl.Length || reihe.Except(Auswahl).Any()) return;
        reihe.Clear();
        reihe.AddRange(Auswahl);
    }

    private static void IstHellId(byte __0, ref bool __result) => __result = IstHell(__0, __result);

    private static void IstHellSpieler(PlayerControl __0, ref bool __result)
    {
        if (__0) __result = IstHell(__0.PlayerId, __result);
    }

    private static bool IstHell(byte id, bool sonst)
    {
        if (!Hell.ContainsKey(id)) Einteilen();
        return Hell.TryGetValue(id, out var hell) ? hell : sonst;
    }

    // Alle bekommen dieses Signal vom Host zum selben Zeitpunkt, also kommt bei allen dasselbe heraus.
    private static void RundeBeginnt()
    {
        Einteilen();
        if (Hell.Count > 0) _log.LogInfo($"Lighter: {Namen(true)} | Darker: {Namen(false)}");
    }

    private static void Einteilen()
    {
        try
        {
            Hell.Clear();
            if (!GameData.Instance) return;
            var spieler = new List<(byte Id, int Farbe, float Wert)>();
            foreach (var p in GameData.Instance.AllPlayers)
            {
                if (p == null) continue;
                var farbe = p.DefaultOutfit.ColorId;
                if (farbe >= 0 && farbe < Palette.PlayerColors.Length) spieler.Add((p.PlayerId, farbe, Helligkeit(Palette.PlayerColors[farbe])));
            }

            // Bei ungerader Zahl ist "Lighter" einer mehr.
            var sortiert = spieler.OrderByDescending(s => s.Wert).ThenBy(s => s.Farbe).ThenBy(s => s.Id).ToList();
            for (var i = 0; i < sortiert.Count; i++) Hell[sortiert[i].Id] = i < (sortiert.Count + 1) / 2;
        }
        catch (Exception e)
        {
            _log.LogError(e);
        }
    }

    private static Color32 Rgb(int wert) => new((byte)(wert >> 16), (byte)(wert >> 8), (byte)wert, byte.MaxValue);

    // Wie hell das Auge eine Farbe sieht (relative Leuchtdichte)
    private static float Helligkeit(Color32 c)
    {
        static double Linear(byte wert)
        {
            var x = wert / 255d;
            return x <= 0.04045 ? x / 12.92 : Math.Pow((x + 0.055) / 1.055, 2.4);
        }

        return (float)(0.2126 * Linear(c.r) + 0.7152 * Linear(c.g) + 0.0722 * Linear(c.b));
    }

    private static string Namen(bool hell)
    {
        var namen = new List<string>();
        foreach (var p in GameData.Instance.AllPlayers)
            if (p != null && Hell.TryGetValue(p.PlayerId, out var h) && h == hell) namen.Add(p.PlayerName);
        return string.Join(", ", namen);
    }
}
