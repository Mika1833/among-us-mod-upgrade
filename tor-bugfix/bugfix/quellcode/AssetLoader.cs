using System.Reflection;
using Il2CppInterop.Runtime.InteropTypes.Arrays;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Bilder und Töne aus dem Ordner bahn, eingebettet in die DLL. Jede Datei wird beim ersten Gebrauch geladen und dann behalten.
/// Angesprochen wird alles über den Dateinamen ohne Endung.
/// </summary>
internal static class AssetLoader
{
    private static readonly Dictionary<string, Sprite> Bilder = new();
    private static readonly Dictionary<string, AudioClip> Toene = new();

    internal static Sprite Bild(string name) => Hole(Bilder, name, BildLaden);

    private static AudioClip Ton(string name) => Hole(Toene, name, TonLaden);

    internal static void Abspielen(string name, float lautstaerke = 0.8f)
    {
        if (Constants.ShouldPlaySfx()) SoundManager.Instance.PlaySound(Ton(name), false, lautstaerke, null);
    }

    /// <summary>Dasselbe Bild, so breit wie das Original und am selben Punkt verankert.</summary>
    internal static Sprite? Passend(string name, Sprite? original)
    {
        if (!original) return null;
        var bild = Bild(name);
        var anker = new Vector2(original!.pivot.x / original.rect.width, original.pivot.y / original.rect.height);
        return Sprite.Create(bild.texture, bild.rect, anker, bild.rect.width / original.bounds.size.x, 0, SpriteMeshType.FullRect);
    }

    private static T Hole<T>(Dictionary<string, T> vorrat, string name, Func<string, T> laden) where T : UnityEngine.Object
    {
        if (vorrat.TryGetValue(name, out var fund) && fund) return fund;
        fund = laden(name);
        fund.name = name;
        // Sonst räumt Unity sie beim nächsten Szenenwechsel weg.
        fund.hideFlags |= HideFlags.HideAndDontSave;
        return vorrat[name] = fund;
    }

    private static Sprite BildLaden(string name)
    {
        var bogen = new Texture2D(2, 2, TextureFormat.ARGB32, true);
        if (!ImageConversion.LoadImage(bogen, new Il2CppStructArray<byte>(Lesen(name + ".png")), false)) throw new InvalidDataException(name);
        bogen.wrapMode = TextureWrapMode.Clamp;
        bogen.hideFlags |= HideFlags.HideAndDontSave;
        return Sprite.Create(bogen, new Rect(0f, 0f, bogen.width, bogen.height), new Vector2(0.5f, 0.5f), 100f, 0, SpriteMeshType.FullRect);
    }

    // Nur für die Dateien aus werkzeuge/bahn/gong.py: 16 Bit, einkanalig, 44 Bytes Kopf
    private static AudioClip TonLaden(string name)
    {
        var datei = Lesen(name + ".wav");
        var werte = new float[(datei.Length - 44) / 2];
        for (var i = 0; i < werte.Length; i++) werte[i] = BitConverter.ToInt16(datei, 44 + i * 2) / 32768f;
        var ton = AudioClip.Create(name, werte.Length, 1, BitConverter.ToInt32(datei, 24), false);
        ton.SetData(new Il2CppStructArray<float>(werte), 0);
        return ton;
    }

    private static byte[] Lesen(string datei)
    {
        using var strom = Plugin.Da(Assembly.GetExecutingAssembly().GetManifestResourceStream(datei), datei);
        using var speicher = new MemoryStream();
        strom.CopyTo(speicher);
        return speicher.ToArray();
    }
}
