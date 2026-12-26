using System.Reflection;
using BepInEx.Logging;
using Il2CppInterop.Runtime.InteropTypes.Arrays;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Lädt das eingebettete AssetBundle db_assets.bundle einmal und hält Bilder und Töne im Speicher.
/// Angesprochen wird alles über den Dateinamen ohne Endung, der Ordner im Unity-Projekt ist egal.
/// </summary>
internal static class AssetLoader
{
    private const string Datei = "db_assets.bundle";

    private static readonly Dictionary<string, Sprite> Bilder = new(StringComparer.OrdinalIgnoreCase);
    private static readonly Dictionary<string, AudioClip> Toene = new(StringComparer.OrdinalIgnoreCase);
    private static readonly HashSet<string> Vermisst = new(StringComparer.OrdinalIgnoreCase);
    private static bool _geladen;

    internal static ManualLogSource Log = null!;

    internal static bool Vorhanden => Assembly.GetExecutingAssembly().GetManifestResourceInfo(Datei) != null;

    internal static Sprite? Bild(string name) => Hole(Bilder, name);

    internal static AudioClip? Ton(string name) => Hole(Toene, name);

    internal static void Abspielen(string name, float lautstaerke = 0.8f)
    {
        var ton = Ton(name);
        if (ton && Constants.ShouldPlaySfx()) SoundManager.Instance.PlaySound(ton, false, lautstaerke, null);
    }

    /// <summary>Dasselbe Bild, so breit wie das Original und am selben Punkt verankert.</summary>
    internal static Sprite? Passend(string name, Sprite? original)
    {
        var bild = Bild(name);
        if (!bild || !original) return null;
        var anker = new Vector2(original!.pivot.x / original.rect.width, original.pivot.y / original.rect.height);
        return Sprite.Create(bild!.texture, bild.rect, anker, bild.rect.width / original.bounds.size.x, 0, SpriteMeshType.FullRect);
    }

    private static T? Hole<T>(Dictionary<string, T> vorrat, string name) where T : UnityEngine.Object
    {
        if (!_geladen) Laden();
        if (vorrat.TryGetValue(name, out var fund) && fund) return fund;
        if (Vermisst.Add(name)) Log.LogWarning($"Bahn: {name} fehlt in {Datei}");
        return null;
    }

    private static void Laden()
    {
        _geladen = true;
        var uhr = System.Diagnostics.Stopwatch.StartNew();
        using var strom = Plugin.Da(Assembly.GetExecutingAssembly().GetManifestResourceStream(Datei), Datei);
        using var speicher = new MemoryStream();
        strom.CopyTo(speicher);
        var paket = AssetBundle.LoadFromMemory(new Il2CppStructArray<byte>(speicher.ToArray()));
        if (!paket) throw new InvalidDataException($"{Datei} passt nicht zur Unity-Version des Spiels ({Application.unityVersion})");
        // LoadAsset und GetAllAssetNames fehlen im Spiel, dieser Weg ist da. allAssets wartet, bis alles geladen ist.
        foreach (var inhalt in paket.LoadAllAssetsAsync().allAssets)
        {
            if (inhalt.TryCast<Sprite>() is { } bild) Merken(Bilder, bild);
            else if (inhalt.TryCast<AudioClip>() is { } ton) Merken(Toene, ton);
        }

        // Nur das Archiv schließen, die geladenen Bilder und Töne bleiben.
        paket.Unload(false);
        Log.LogInfo($"Bahn: {Bilder.Count} Bilder und {Toene.Count} Töne in {uhr.ElapsedMilliseconds} ms geladen");
    }

    private static void Merken<T>(Dictionary<string, T> vorrat, T inhalt) where T : UnityEngine.Object
    {
        // Sonst räumt Unity sie beim nächsten Szenenwechsel weg.
        inhalt.hideFlags |= HideFlags.DontUnloadUnusedAsset;
        vorrat[inhalt.name] = inhalt;
    }
}
