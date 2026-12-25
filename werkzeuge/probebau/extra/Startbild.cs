using System.Reflection;
using BepInEx.Logging;
using HarmonyLib;
using Il2CppInterop.Runtime.InteropTypes.Arrays;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Im Hauptmenü schweben die eigenen Haustiere und Figuren statt der normalen Crewmates.
/// Das Spiel setzt Bild, Tempo und Drehung jeder schwebenden Figur selbst, hier wird nur das Bild ausgetauscht.
/// Der Bogen kommt aus werkzeuge/startbild/packen.py.
/// </summary>
internal static class Startbild
{
    private const int Feld = 304, Spalten = 6, Anzahl = 29;

    private static ManualLogSource _log = null!;
    private static bool _aus;
    private static Material? _material;
    private static Texture2D? _bogen;
    private static readonly List<Sprite> Bilder = new();
    private static readonly HashSet<int> Eigene = new();
    // Gemischter Stapel: Jedes Bild kommt einmal dran, bevor sich eines wiederholt.
    private static readonly List<Sprite> Stapel = new();
    private static readonly System.Random Wuerfel = new();

    internal static void Patch(Harmony harmony, ManualLogSource log)
    {
        _log = log;
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(PlayerParticle), "Update"), "PlayerParticle.Update"), postfix: new HarmonyMethod(typeof(Startbild), nameof(Nachher)));
    }

    // Kommt eine Figur neu ins Bild, hat ihr das Spiel gerade wieder eines der normalen Bilder gegeben.
    private static void Nachher(PlayerParticle __instance)
    {
        if (_aus) return;
        try
        {
            var maler = __instance.myRend;
            if (!maler || !maler.sprite || Eigene.Contains(maler.sprite.GetInstanceID())) return;
            if (Bilder.Count == 0 || !Bilder[0]) Laden();

            // Gleich groß wie die Figur, die hier geschwebt wäre. Kleinere Tiere sind schon im Bogen kleiner.
            var vorher = maler.sprite.bounds.size;
            var groesse = Mathf.Max(vorher.x, vorher.y) / (Feld / 100f);
            maler.sprite = Naechstes();
            // Das Material der Crewmates würde Rot, Grün und Blau durch Spielerfarben ersetzen.
            maler.sharedMaterial = _material;
            maler.flipX = false;
            maler.transform.localScale *= groesse;
        }
        catch (Exception e)
        {
            _aus = true;
            _log.LogError($"Startbild: eigene Figuren abgeschaltet: {e}");
        }
    }

    private static Sprite Naechstes()
    {
        if (Stapel.Count == 0) Stapel.AddRange(Bilder.OrderBy(_ => Wuerfel.Next()));
        var bild = Stapel[^1];
        Stapel.RemoveAt(Stapel.Count - 1);
        return bild;
    }

    private static void Laden()
    {
        Bilder.Clear();
        Eigene.Clear();
        Stapel.Clear();
        using var strom = Plugin.Da(Assembly.GetExecutingAssembly().GetManifestResourceStream("Startbild.png"), "Startbild.png");
        using var speicher = new MemoryStream();
        strom.CopyTo(speicher);
        _bogen = new Texture2D(2, 2, TextureFormat.ARGB32, true);
        if (!ImageConversion.LoadImage(_bogen, new Il2CppStructArray<byte>(speicher.ToArray()), false)) throw new InvalidDataException("Startbild.png");
        _bogen.hideFlags |= HideFlags.HideAndDontSave;

        for (var i = 0; i < Anzahl; i++)
        {
            var ort = new Rect(i % Spalten * Feld, _bogen.height - (i / Spalten + 1) * Feld, Feld, Feld);
            var bild = Sprite.Create(_bogen, ort, new Vector2(0.5f, 0.5f), 100f, 0, SpriteMeshType.FullRect);
            bild.hideFlags |= HideFlags.HideAndDontSave;
            Bilder.Add(bild);
            Eigene.Add(bild.GetInstanceID());
        }

        // Ein frischer SpriteRenderer hat das normale Material für Bilder.
        var probe = new GameObject("StartbildMaterial");
        _material = probe.AddComponent<SpriteRenderer>().sharedMaterial;
        UnityEngine.Object.Destroy(probe);
        _log.LogInfo($"Startbild: {Bilder.Count} Figuren geladen");
    }
}
