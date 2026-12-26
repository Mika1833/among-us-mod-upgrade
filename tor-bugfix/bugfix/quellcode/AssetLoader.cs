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

    private static AudioClip TonLaden(string name)
    {
        var (werte, kanaele, rate) = WavLesen(Lesen(name + ".wav"));
        var ton = AudioClip.Create(name, werte.Length / kanaele, kanaele, rate, false);
        ton.SetData(new Il2CppStructArray<float>(werte), 0);
        return ton;
    }

    // WAV mit 16 Bit PCM, ein- oder mehrkanalig. Zusätzliche Abschnitte wie LIST schreiben viele Programme mit hinein, sie werden übersprungen.
    internal static (float[] Werte, int Kanaele, int Rate) WavLesen(byte[] datei)
    {
        string Kennung(int ort) => System.Text.Encoding.ASCII.GetString(datei, ort, 4);
        if (datei.Length < 12 || Kennung(0) != "RIFF" || Kennung(8) != "WAVE") throw new InvalidDataException("keine WAV-Datei");
        int kanaele = 0, rate = 0;
        for (var ort = 12; ort + 8 <= datei.Length;)
        {
            var laenge = BitConverter.ToInt32(datei, ort + 4);
            var inhalt = ort + 8;
            if (laenge < 0) break;
            switch (Kennung(ort))
            {
                case "fmt ":
                    int art = BitConverter.ToUInt16(datei, inhalt), bits = BitConverter.ToUInt16(datei, inhalt + 14);
                    // 0xFFFE ist dieselbe Art mit längerem Kopf
                    if (art is not (1 or 0xFFFE) || bits != 16) throw new InvalidDataException($"WAV braucht 16 Bit PCM, ist aber Art {art} mit {bits} Bit");
                    kanaele = BitConverter.ToUInt16(datei, inhalt + 2);
                    rate = BitConverter.ToInt32(datei, inhalt + 4);
                    break;
                case "data" when kanaele > 0:
                    var werte = new float[Math.Min(laenge, datei.Length - inhalt) / 2 / kanaele * kanaele];
                    for (var i = 0; i < werte.Length; i++) werte[i] = BitConverter.ToInt16(datei, inhalt + i * 2) / 32768f;
                    return (werte, kanaele, rate);
            }

            // Abschnitte beginnen immer auf einer geraden Stelle.
            ort = inhalt + laenge + (laenge & 1);
        }

        throw new InvalidDataException("WAV ohne Tondaten");
    }

    private static byte[] Lesen(string datei)
    {
        using var strom = Plugin.Da(Assembly.GetExecutingAssembly().GetManifestResourceStream(datei), datei);
        using var speicher = new MemoryStream();
        strom.CopyTo(speicher);
        return speicher.ToArray();
    }
}
