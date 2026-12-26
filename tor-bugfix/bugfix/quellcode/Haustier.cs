using System.Diagnostics;
using System.Reflection;
using AmongUs.Data;
using BepInEx.Logging;
using HarmonyLib;
using Il2CppInterop.Runtime.InteropTypes;
using Il2CppInterop.Runtime.InteropTypes.Arrays;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Eigene Haustiere als eigene Kacheln im Haustier-Menü. Jedes ist eine Kopie des Eintrags vom Hund mit eigener Kennung und
/// eigenen Bildern. Folgen, Streicheln und Trauern, Speichern und Übertragen der Wahl erledigt das Spiel.
/// Bildbögen: 7 Bilder je Zeile zu je 288 x 224 Punkten. Reihenfolge bei allen: 0-7 Stehen, 8-15 Laufen, 16-23 Streicheln,
/// 24-25 Trauern, 26-27 Erschrecken, ab 28 Besonderes (Eingraben, Einrollen, Kopfdrehen, Fliegenfang, Asche).
/// </summary>
internal static class Haustier
{
    private sealed class Art
    {
        internal string Kennung = "", Name = "", Datei = "";
        // Zweites Bild mit Teilen, die trotz Spielerfarbe ihre eigene Farbe behalten
        internal string? Fest;
        internal float Groesse, Tempo = 14f, Stehtempo = 5f;
        internal int[] Stehen = Ruhe(5);
        internal readonly int[] Laufen = { 8, 9, 10, 11, 12, 13, 14, 15 }, Streicheln = { 16, 17, 18, 19, 20, 21, 22, 23 };
        internal readonly int[] Trauern = { 24, 25 }, Erschrecken = { 26, 27 };
        // Eingraben oder Einrollen zwischen Stehen und Laufen, rückwärts beim Anhalten
        internal int[]? Uebergang;
        // Eigene Bilder für den Weg hinein, wenn er anders aussieht als der Rückweg
        internal int[]? Hinein;
        // Läuft beim Stehen ab und zu einmal ab, nach so vielen Sekunden Stehzeit
        internal int[]? Besonderes;
        internal float Fruehestens, Spaetestens, KunststueckTempo = 7.7f;
        // Ist zwischendurch Asche und kommt beim Loslaufen erst als Flamme zurück
        internal bool Asche;
        internal int Zeilen = 4;
        // Höhe eines Bildes im Bogen. Wer hoch fliegt, braucht mehr Platz nach oben, der Boden bleibt gleich weit unten.
        internal int Hoch = Hoehe;
        // Gezeichnet in Signalfarben, siehe Farbbild. Im Spiel in der Farbe des Besitzers.
        internal bool Spielerfarbe;
        // Statt der Farbe des Besitzers deren Gegenfarbe, siehe Farbbild
        internal bool Gegenfarbe;
        internal PetData? Eintrag;
        internal Sprite? Symbol;
        internal Bounds SymbolGroesse;
        internal int SymbolSatz = Grundfarbe;
        // Je Farbe ein Satz. Ohne Spielerfarbe gibt es nur einen.
        internal readonly Dictionary<int, Texture2D> Boegen = new();
        // Bilder, die gerade nebenher eingefärbt werden
        internal readonly Dictionary<int, Task<byte[]>> InArbeit = new();
        internal readonly Dictionary<int, Sprite[]> Bilder = new();
    }

    // Wie weit ein Tier mit Übergang gerade eingegraben oder eingerollt ist: 0 steht, 1 läuft
    private sealed class Gang
    {
        internal float Stand, Gelaufen = -9f, Zuletzt;
    }

    // Wie lange ein Tier seit der letzten Besonderheit gestanden hat und seit wann die laufende spielt
    private sealed class Kunststueck
    {
        internal float Gestanden, AmStueck, Faellig, Zuletzt, Beginn = -1f, Abbruch = -1f;
    }

    // Drei Runden Atmen. Geblinzelt wird nur in der ersten, in den anderen steht dort das Bild davor.
    private static int[] Ruhe(int blinzeln) =>
        Enumerable.Range(0, 24).Select(i => i % 8 == blinzeln && i >= 8 ? blinzeln - 1 : i % 8).ToArray();

    private static readonly int[] Durchgehend = { 0, 1, 2, 3, 4, 5, 6, 7 };

    private const string Vorsilbe = "pet_tor_";

    private static readonly Art[] Arten =
    {
        // Die Kennungen bleiben, wie sie sind: Das Spiel speichert die Wahl darunter. Reihenfolge wie in Symbole.png.
        // Bei Cerby blinzelt erst ein Kopf, in der nächsten Runde alle drei.
        Neu("Zerberus", "Cerby", 1.15f, new[] { 0, 1, 2, 3, 4, 5, 6, 6, 0, 1, 2, 3, 3, 5, 6, 6, 0, 1, 2, 3, 3, 5, 6, 7 }),
        Neu("Katze", "Simba", 1.05f),
        Neu("Helferlein", "Wattson", 1.05f, new[] { 0, 1, 2, 3, 4, 5, 6, 7 }),
        Neu("Maus", "Brie", 0.85f),
        Neu("Ratte", "Splinter", 1f),
        Neu("Quader", "Cubix", 1.1f, new[] { 0, 1, 2, 3, 4, 5, 6, 7 }, 13f, spielerfarbe: true),
        Professor(),
        Pauli(),
        MitUebergang("Guerteltier", "Dillo", 0.95f, 12f),
        Neu("Wildschwein", "Waddels", 1.1f, Ruhe(6)),
        Neu("Einsiedlerkrebs", "Shelldon", 1f, Ruhe(6)),
        Kermy(),
        Ashley(),
        Glitch(),
        // Orbit, Flimmer, Duplex und Argus laufen im Stehen glatt durch, ein übersprungenes Bild fiele bei ihnen auf.
        Neu("Orbit", "Orbit", 1.05f, Durchgehend, 8f),
        Flimmer(),
        Neu("Duplex", "Duplex", 1.1f, Durchgehend, 9f),
        Neu("StrawberryPi", "Strawberry Pi", 0.9f),
        Quassel(),
        Argus(),
    };

    private static Art Neu(string datei, string name, float groesse, int[]? stehen = null, float tempo = 14f, bool spielerfarbe = false) => new()
    {
        Kennung = Vorsilbe + datei, Name = name, Datei = datei + ".png", Groesse = groesse, Tempo = tempo,
        Stehen = stehen ?? Ruhe(5), Spielerfarbe = spielerfarbe,
    };

    private static Art MitUebergang(string datei, string name, float groesse, float tempo)
    {
        var art = Neu(datei, name, groesse, tempo: tempo);
        art.Zeilen = 5;
        art.Uebergang = new[] { 28, 29, 30, 31, 32, 33 };
        return art;
    }

    // Dreht ab und zu den Kopf ganz nach hinten und auf der anderen Seite wieder nach vorn
    private static Art Professor()
    {
        var art = Neu("Eule", "Professor", 1.1f, new[]
        {
            0, 0, 7, 7, 0, 0, 6, 0, 0, 7, 7, 0, 0, 1, 2, 2, 2, 2, 1, 0, 0, 7, 7, 0, 6, 0, 0,
            1, 2, 28, 29, 30, 3, 3, 3, 3, 31, 32, 33, 4, 5, 0, 0, 7, 7, 0,
        });
        art.Zeilen = 5;
        art.Hoch = Flughoehe;
        return art;
    }

    // Springt kopfüber in sein Loch und taucht mit dem Kopf zuerst wieder auf
    private static Art Pauli()
    {
        var art = MitUebergang("Maulwurf", "Pauli", 1.1f, 9f);
        art.Zeilen = 6;
        art.Hinein = new[] { 34, 35, 36, 37, 38, 39, 40 };
        return art;
    }

    // Fängt ab und zu eine Fliege
    private static Art Kermy()
    {
        var art = Neu("Frosch", "Kermy", 1f, new[] { 0, 1, 2, 3, 3, 2, 1, 0, 0, 4, 0, 0, 1, 2, 3, 3, 2, 1, 0, 0, 5, 5, 5, 0, 0, 6, 6, 6, 0, 4, 0, 7 }, 13f, true);
        art.Fest = "FroschFest.png";
        art.Zeilen = 5;
        art.Besonderes = new[] { 28, 29, 28, 29, 30, 31, 32, 32, 33, 33 };
        (art.Fruehestens, art.Spaetestens) = (10f, 15f);
        return art;
    }

    // Zerfällt ab und zu zu Asche und entsteht neu
    private static Art Ashley()
    {
        var art = Neu("Phoenix", "Ashley", 1.15f);
        art.Zeilen = 10;
        art.Hoch = Flughoehe;
        art.Asche = true;
        art.KunststueckTempo = 12f;
        art.Besonderes = new[]
        {
            28, 29, 30, 31, 32, 33, 32, 33, 34, 35, 36, 37, 38, 39, 39, 39, 40, 40, 40, 39, 39, 40, 40, 39, 41, 42, 43, 43,
            44, 45, 46, 47, 47, 48, 49, 49, 49, 49, 49, 50, 51, 52, 53, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63,
        };
        (art.Fruehestens, art.Spaetestens) = (20f, 30f);
        return art;
    }

    // Trägt die Gegenfarbe seines Besitzers und stürzt ab und zu ab: erstarrt, Bildfehler, blauer Bildschirm, Neustart
    private static Art Glitch()
    {
        var art = Neu("Glitch", "Glitch", 0.95f, Ruhe(5), 12f, true);
        art.Gegenfarbe = true;
        art.Fest = "GlitchFest.png";
        art.Zeilen = 6;
        art.KunststueckTempo = 9f;
        art.Besonderes = new[]
        {
            28, 28, 28, 28, 28, 28, 28, 29, 28, 30, 31, 33, 32, 33, 34, 34, 34, 34, 34, 33, 34, 34, 34, 33, 34, 34, 34, 34, 34, 34, 34, 34, 33, 33,
            35, 36, 36, 37, 38, 38, 38, 39, 40, 40, 40, 40, 41, 41, 26, 26, 26, 16, 16, 17, 17, 16, 16,
        };
        (art.Fruehestens, art.Spaetestens) = (20f, 30f);
        return art;
    }

    // Winkt und plappert ab und zu
    private static Art Quassel()
    {
        var art = Neu("Quassel", "Quassel", 1.05f);
        art.Zeilen = 5;
        art.Besonderes = new[] { 28, 29, 30, 29, 30, 29, 31, 32, 33, 32, 33, 32, 34, 34 };
        (art.Fruehestens, art.Spaetestens) = (10f, 15f);
        return art;
    }

    // Tastet ab und zu mit einem Strahl den Boden ab
    private static Art Argus()
    {
        var art = Neu("Argus", "Argus", 1f, Durchgehend, 9f);
        art.Zeilen = 5;
        art.Besonderes = new[] { 28, 29, 30, 31, 32, 32, 32, 33, 34, 29, 30, 31, 32, 32, 33, 34, 28 };
        (art.Fruehestens, art.Spaetestens) = (15f, 20f);
        return art;
    }

    private static Art Flimmer()
    {
        var art = Neu("Flimmer", "Flimmer", 1f, Durchgehend, 12f);
        art.Stehtempo = 9f;
        return art;
    }

    // Bilder 32 bis 57: vom Phönix ist gerade nur Feuer, Asche oder das Küken zu sehen. Dann holt ihn die Flamme erst zurück.
    private const int AscheVon = 32, AscheBis = 57;
    private static readonly int[] Wiedergeburt = { 57, 58, 59, 60, 61, 62, 63 };
    private const float Mindeststand = 1.5f, Abbruchzeit = 0.5f;

    private const int Breite = 288, Hoehe = 224, Flughoehe = 264, Spalten = 7;
    // Im Bild: Mitte des Körpers von links, Pfoten von unten, Größe des stehenden Tiers
    private const float Mitte = 152f, Boden = 12f, Tiergroesse = 180f;

    // Dauer von Eingraben und Auftauchen. Aufgetaucht wird erst nach einer Pause, weil Haustiere oft nur kurz anhalten.
    private const float Uebergangszeit = 0.5f, Sprungzeit = 0.6f, Pause = 0.5f;

    private static ManualLogSource _log = null!;
    private static FieldInfo _morphling = null!, _morphZiel = null!, _morphZeit = null!;
    private static bool _aus, _ohneMenue, _gemeldet;
    private static int _verwalter;

    private static readonly Dictionary<int, bool> IstVorlage = new();
    private static readonly Dictionary<int, Sprite?[]> Original = new();
    private static readonly Dictionary<int, Gang> Gaenge = new();
    private static readonly Dictionary<int, Kunststueck> Kunststuecke = new();
    private static readonly System.Random Wuerfel = new();
    private static Texture2D? _symbole;
    private static Bounds? _hund;

    // Figuren ohne Spieler, z. B. im Menü oder am Rundenende: welche Kennung ihr Haustier zuletzt bekam.
    private static readonly Dictionary<int, (CosmeticsLayer Figur, string Kennung)> Figuren = new();
    private static readonly List<(Art Art, SpriteRenderer Bild)> Kacheln = new();
    private static float _menueSeit;
    private static int _zuletztGeladen = -1;

    internal static void Patch(Harmony harmony, Assembly tor, ManualLogSource log)
    {
        _log = log;
        FieldInfo Feld(string name) => Plugin.Da(AccessTools.Field(tor.GetType("TheOtherRoles.Morphling", true)!, name), name);
        HarmonyMethod Eigene(string name) => new(typeof(Haustier), name);
        MethodInfo Methode(Type typ, string name) => Plugin.Da(AccessTools.Method(typ, name), $"{typ.Name}.{name}");
        _morphling = Feld("morphling");
        _morphZiel = Feld("morphTarget");
        _morphZeit = Feld("morphTimer");

        harmony.Patch(Methode(typeof(HatManager), nameof(HatManager.GetPetById)), prefix: Eigene(nameof(Anmelden)));
        harmony.Patch(Methode(typeof(HatManager), nameof(HatManager.GetUnlockedPets)), prefix: Eigene(nameof(Anmelden)));
        harmony.Patch(Methode(typeof(PetBehaviour), nameof(PetBehaviour.LateUpdate)), postfix: Eigene(nameof(Nachher)));

        harmony.Patch(Methode(typeof(PetsTab), nameof(PetsTab.OnEnable)), postfix: Eigene(nameof(MenueOffen)));
        harmony.Patch(Methode(typeof(PetsTab), nameof(PetsTab.Update)), postfix: Eigene(nameof(MenueNachher)));
        harmony.Patch(Methode(typeof(PetsTab), nameof(PetsTab.SelectPet)), postfix: Eigene(nameof(Ausgewaehlt)));
        harmony.Patch(Methode(typeof(CosmeticData), nameof(CosmeticData.GetItemName)), prefix: Eigene(nameof(NameVorher)));

        harmony.Patch(Plugin.Ablauf("CoLoadAndSetPetIdle", typeof(CosmeticsLayer)), prefix: Eigene(nameof(LadenVorher)));
        harmony.Patch(Methode(typeof(PoolablePlayer), nameof(PoolablePlayer.UpdateFromPlayerOutfit)), prefix: Eigene(nameof(FigurAusOutfit)));
        harmony.Patch(Methode(typeof(PoolablePlayer), nameof(PoolablePlayer.UpdateFromEitherPlayerDataOrCache)), prefix: Eigene(nameof(FigurAusDaten)));
    }

    private static Art? Eigenes(string? kennung)
    {
        if (kennung == null || !kennung.StartsWith(Vorsilbe, StringComparison.Ordinal)) return null;
        return Arten.FirstOrDefault(a => a.Kennung == kennung);
    }

    // ---------------------------------------------------------------- Einträge

    // Wie bei den Hüten des Mods: vor der ersten Suche in die Liste des Spiels.
    private static void Anmelden(HatManager __instance)
    {
        if (_aus || !__instance || __instance.GetInstanceID() == _verwalter) return;
        try
        {
            var liste = __instance.allPets;
            if (liste == null || liste.Length == 0) return;
            _verwalter = __instance.GetInstanceID();
            var alle = liste.Where(p => p).ToList();
            var hund = alle.FirstOrDefault(p => string.Equals(p.ProductId, "pet_Doggy", StringComparison.OrdinalIgnoreCase))
                       ?? alle.FirstOrDefault(p => p.ProductId?.Contains("dog", StringComparison.OrdinalIgnoreCase) == true);
            if (hund == null) throw new MissingMemberException("Hund, vorhanden: " + string.Join(", ", alle.Select(p => p.ProductId)));

            foreach (var art in Arten)
            {
                if (alle.Any(p => p.ProductId == art.Kennung)) continue;
                var eintrag = UnityEngine.Object.Instantiate(hund);
                eintrag.name = art.Kennung;
                eintrag.ProductId = art.Kennung;
                // Eigene Bilder, nichts Gekauftes: für alle wählbar.
                eintrag.Free = true;
                eintrag.NotInStore = true;
                eintrag.beanCost = 0;
                eintrag.starCost = 0;
                eintrag.PreviewCrewmateColor = false;
                eintrag.hideFlags |= HideFlags.HideAndDontSave;
                art.Eintrag = eintrag;
                alle.Add(eintrag);
            }

            __instance.allPets = new Il2CppReferenceArray<PetData>(alle.ToArray());
            _log.LogInfo($"Haustier: {string.Join(", ", Arten.Select(a => a.Name))} angemeldet, Vorlage {hund.ProductId}");
        }
        catch (Exception e)
        {
            _aus = true;
            _log.LogError($"Haustier: eigene Haustiere nicht möglich: {e}");
        }
    }

    private static bool NameVorher(CosmeticData __instance, ref string __result)
    {
        if (Eigenes(__instance.ProductId) is not { } art) return true;
        __result = art.Name;
        return false;
    }

    // ---------------------------------------------------------------- Menü

    private static void MenueOffen(PetsTab __instance)
    {
        Kacheln.Clear();
        _menueSeit = Time.time;
        if (_aus || _ohneMenue) return;
        try
        {
            var chips = __instance.ColorChips;
            for (var i = 0; chips != null && i < chips.Count; i++)
            {
                var chip = chips[i];
                if (!chip || !chip.Inner || !chip.Inner.FrontLayer) continue;
                if (Eigenes(chip.Tag?.TryCast<PetData>()?.ProductId ?? chip.ProductId) is { } art) Kacheln.Add((art, chip.Inner.FrontLayer));
            }

            _log.LogInfo($"Haustier: {Kacheln.Count} eigene von {chips?.Count ?? 0} Kacheln");
        }
        catch (Exception e)
        {
            MenueAus(e);
        }
    }

    // Das Spiel lädt das Kachelbild des Hundes verzögert. Dessen Größe wird übernommen, dann kommt das eigene Bild hinein.
    private static void MenueNachher()
    {
        if (_aus || _ohneMenue) return;
        try
        {
            // In der Lobby kann die eigene Farbe schon vergeben sein. Dann zählt die, die man dort wirklich hat.
            var ich = PlayerControl.LocalPlayer;
            var farbe = ich && ich.Data && ich.Data.DefaultOutfit != null ? ich.Data.DefaultOutfit.ColorId : DataManager.Player.Customization.Color;
            foreach (var (art, bild) in Kacheln)
            {
                if (!bild) continue;
                var satz = Satz(art, farbe);
                if (!art.Symbol)
                {
                    if (bild.sprite) art.SymbolGroesse = bild.sprite.bounds;
                    else if (Time.time - _menueSeit > 2f) art.SymbolGroesse = new Bounds(Vector3.zero, Vector3.one * 0.8f);
                    else continue;
                }

                if (!art.Symbol || art.SymbolSatz != satz)
                {
                    if (Symbol(art, art.SymbolGroesse, satz) is not { } symbol) continue;
                    art.Symbol = symbol;
                    art.SymbolSatz = satz;
                }

                if (bild.sprite != art.Symbol) bild.sprite = art.Symbol;
            }
        }
        catch (Exception e)
        {
            MenueAus(e);
        }
    }

    private static void MenueAus(Exception e)
    {
        _ohneMenue = true;
        _log.LogError($"Haustier: Kachelbilder nicht möglich: {e}");
    }

    private static void Ausgewaehlt(PetsTab __instance, PetData __1)
    {
        Sicher(() =>
        {
            if (!__1) return;
            if (__instance.PlayerPreview) Merken(__instance.PlayerPreview.cosmetics, __1.ProductId);
            if (Eigenes(__1.ProductId) is { } art && PlayerCustomizationMenu.Instance) PlayerCustomizationMenu.Instance.SetItemName(art.Name);
        });
    }

    // ---------------------------------------------------------------- Welches Haustier ist es?

    private static void Merken(CosmeticsLayer? figur, string? kennung)
    {
        if (!figur) return;
        if (Figuren.Count > 60)
            foreach (var weg in Figuren.Where(f => !f.Value.Figur).Select(f => f.Key).ToArray()) Figuren.Remove(weg);
        Figuren[figur!.GetInstanceID()] = (figur, kennung ?? "");
    }

    // Ein Fehler hier darf das Laden im Spiel nicht aufhalten. Gemeldet wird nur der erste.
    private static void Sicher(Action schritt)
    {
        try
        {
            schritt();
        }
        catch (Exception e)
        {
            if (!_gemeldet) _log.LogError($"Haustier: Zuordnung gescheitert: {e}");
            _gemeldet = true;
        }
    }

    private static void LadenVorher(Il2CppObjectBase __instance)
    {
        Sicher(() =>
        {
            if ((int)Plugin.Lies(__instance, "__1__state")! != 0) return;
            Merken(Plugin.Lies(__instance, "__4__this") as CosmeticsLayer, (Plugin.Lies(__instance, "petData") as PetData)?.ProductId);
        });
    }

    private static void FigurAusOutfit(PoolablePlayer __instance, NetworkedPlayerInfo.PlayerOutfit __0)
    {
        Sicher(() =>
        {
            if (__0 != null) Merken(__instance.cosmetics, __0.PetId);
        });
    }

    private static void FigurAusDaten(PoolablePlayer __instance, NetworkedPlayerInfo __0)
    {
        Sicher(() =>
        {
            if (__0 && __0.DefaultOutfit != null) Merken(__instance.cosmetics, __0.DefaultOutfit.PetId);
        });
    }

    // Die Farbe ist die, die der Körper gerade zeigt. Verwandlung und Pilz-Sabotage stimmen damit von selbst.
    private static (string? Kennung, int Farbe) Zuordnung(PetBehaviour tier)
    {
        var besitzer = tier.TargetPlayer;
        if (besitzer && besitzer.Data)
        {
            var farbe = besitzer.cosmetics ? besitzer.cosmetics.ColorId : besitzer.Data.DefaultOutfit?.ColorId ?? 0;
            // Der verwandelte Morphling trägt das Haustier seines Opfers, ohne dass sich sein Outfit ändert.
            if (besitzer == _morphling.GetValue(null) as PlayerControl && (float)_morphZeit.GetValue(null)! > 0f
                && _morphZiel.GetValue(null) is PlayerControl ziel && ziel && ziel.Data) return (ziel.Data.DefaultOutfit?.PetId, farbe);
            return (besitzer.CurrentOutfit?.PetId, farbe);
        }

        foreach (var (figur, kennung) in Figuren.Values)
            if (figur && figur.currentPet && figur.currentPet.GetInstanceID() == tier.GetInstanceID()) return (kennung, figur.ColorId);
        return (DataManager.Player.Customization.Pet, DataManager.Player.Customization.Color);
    }

    // ---------------------------------------------------------------- Zeichnen

    // Die Animation des Spiels setzt ihr Bild vor LateUpdate. Danach kommt hier das eigene an seine Stelle.
    private static void Nachher(PetBehaviour __instance)
    {
        if (_aus) return;
        try
        {
            if (!Vorlage(__instance)) return;
            var (kennung, farbe) = Zuordnung(__instance);
            if (Eigenes(kennung) is { } art) Zeichnen(__instance, art, farbe);
            else Zuruecksetzen(__instance);
        }
        catch (Exception e)
        {
            _aus = true;
            _log.LogError($"Haustier: eigene Bilder abgeschaltet: {e}");
        }
    }

    // Nur Hunde können eines der eigenen Haustiere sein. Beim Wechsel im Menü bleibt so ein anderes Tier unberührt.
    private static bool Vorlage(PetBehaviour tier)
    {
        var nummer = tier.GetInstanceID();
        if (IstVorlage.TryGetValue(nummer, out var ja)) return ja;
        var name = $"{(tier.data ? tier.data.ProductId : "")} {tier.name}";
        ja = name.Contains("dog", StringComparison.OrdinalIgnoreCase) || name.Contains(Vorsilbe, StringComparison.Ordinal);
        return IstVorlage[nummer] = ja;
    }

    private static void Zeichnen(PetBehaviour tier, Art art, int farbe)
    {
        var teile = tier.renderers;
        if (teile == null || teile.Length == 0) return;
        var clip = tier.animator ? tier.animator.GetCurrentAnimation() : null;

        if (_hund == null)
        {
            // Größe und Pfotenhöhe vom stehenden Hund übernehmen. Bis er einmal steht, bleibt er ein Hund.
            if (!Ist(clip, tier.idleClip) || !teile[0] || !teile[0].sprite) return;
            _hund = teile[0].sprite.bounds;
        }

        var satz = Satz(art, farbe);
        var nummer = tier.GetInstanceID();
        if (!Original.ContainsKey(nummer)) Original[nummer] = teile.Select(t => t ? t.sprite : null).ToArray();
        if (!art.Bilder.TryGetValue(satz, out var bilder) || !bilder[0])
        {
            bilder = Laden(art, _hund.Value, satz);
            if (bilder == null)
            {
                // Noch nicht fertig: kurz unsichtbar, sonst blitzt der Hund auf.
                foreach (var teil in teile)
                    if (teil) teil.sprite = null;
                return;
            }

            art.Bilder[satz] = bilder;
        }

        var folge = Ist(clip, tier.walkClip) ? art.Laufen
            : Ist(clip, tier.sadClip) ? art.Trauern
            : Ist(clip, tier.petClip) ? art.Streicheln
            : Ist(clip, tier.scaredClip) ? art.Erschrecken
            : art.Stehen;
        var proSekunde = folge == art.Laufen ? art.Tempo : folge == art.Streicheln ? 10f : folge == art.Erschrecken ? 8f : folge == art.Trauern ? 1f : art.Stehtempo;
        teile[0].sprite = bilder[Zwischenbild(art, nummer, folge) ?? Kunstbild(art, nummer, folge) ?? folge[(int)(Time.time * proSekunde) % folge.Length]];
        for (var i = 1; i < teile.Length; i++)
            if (teile[i]) teile[i].sprite = null;
    }

    // Das Bild während des Übergangs, sonst nichts.
    private static int? Zwischenbild(Art art, int nummer, int[] folge)
    {
        if (art.Uebergang == null) return null;
        if (Gaenge.Count > 100) Gaenge.Clear();
        if (!Gaenge.TryGetValue(nummer, out var gang)) Gaenge[nummer] = gang = new Gang { Zuletzt = Time.time };
        var jetzt = Time.time;
        var vergangen = Mathf.Clamp(jetzt - gang.Zuletzt, 0f, 0.1f);
        gang.Zuletzt = jetzt;
        if (folge != art.Laufen && folge != art.Stehen)
        {
            gang.Stand = 0f;
            return null;
        }

        var laeuft = folge == art.Laufen;
        if (laeuft) gang.Gelaufen = jetzt;
        var hinein = laeuft || jetzt - gang.Gelaufen < Pause;
        var bilder = hinein && art.Hinein != null ? art.Hinein : art.Uebergang;
        gang.Stand = Mathf.Clamp01(gang.Stand + (hinein ? vergangen / (art.Hinein != null ? Sprungzeit : Uebergangszeit) : -vergangen / Uebergangszeit));
        if (gang.Stand <= 0f) return laeuft ? bilder[0] : null;
        if (gang.Stand < 1f) return bilder[Math.Min((int)(gang.Stand * bilder.Length), bilder.Length - 1)];
        return laeuft ? null : art.Laufen[0];
    }

    // Das Bild der Besonderheit, die gerade abläuft, sonst nichts. Gezählt wird nur die Zeit im Stehen.
    private static int? Kunstbild(Art art, int nummer, int[] folge)
    {
        if (art.Besonderes == null) return null;
        var jetzt = Time.time;
        float Frist() => art.Fruehestens + (float)Wuerfel.NextDouble() * (art.Spaetestens - art.Fruehestens);
        if (Kunststuecke.Count > 100) Kunststuecke.Clear();
        if (!Kunststuecke.TryGetValue(nummer, out var stand)) Kunststuecke[nummer] = stand = new Kunststueck { Zuletzt = jetzt, Faellig = Frist() };
        var schritt = Mathf.Clamp(jetzt - stand.Zuletzt, 0f, 0.1f);
        stand.Zuletzt = jetzt;

        if (stand.Beginn >= 0f)
        {
            var ort = (int)((jetzt - stand.Beginn) * art.KunststueckTempo);
            if (ort >= 0 && ort < art.Besonderes.Length)
            {
                var bild = art.Besonderes[ort];
                if (folge == art.Stehen) return bild;
                if (art.Asche && bild is >= AscheVon and <= AscheBis) stand.Abbruch = jetzt;
            }

            stand.Beginn = -1f;
            stand.Gestanden = stand.AmStueck = 0f;
            stand.Faellig = Frist();
        }

        if (stand.Abbruch >= 0f)
        {
            var vergangen = jetzt - stand.Abbruch;
            if (vergangen >= 0f && vergangen < Abbruchzeit) return Wiedergeburt[(int)(vergangen / Abbruchzeit * Wiedergeburt.Length)];
            stand.Abbruch = -1f;
        }

        if (folge != art.Stehen)
        {
            stand.AmStueck = 0f;
            return null;
        }

        stand.Gestanden += schritt;
        stand.AmStueck += schritt;
        if (stand.Gestanden < stand.Faellig || stand.AmStueck < Mindeststand) return null;
        stand.Beginn = jetzt;
        return art.Besonderes[0];
    }

    private static void Zuruecksetzen(PetBehaviour tier)
    {
        if (!Original.Remove(tier.GetInstanceID(), out var original)) return;
        for (var i = 0; i < original.Length && i < tier.renderers.Length; i++)
            if (tier.renderers[i]) tier.renderers[i].sprite = original[i];
    }

    private static bool Ist(AnimationClip? clip, AnimationClip? gesucht) => clip && gesucht && clip!.GetInstanceID() == gesucht!.GetInstanceID();

    // ---------------------------------------------------------------- Bilder

    // Ohne Spielerfarbe oder mit unbekannter Farbe
    private const int Grundfarbe = -1;

    private static int Satz(Art art, int farbe) => art.Spielerfarbe && farbe >= 0 && farbe < Palette.PlayerColors.Length ? farbe : Grundfarbe;

    // Das Einfärben dauert bis zu einer Zehntelsekunde und braucht das Spiel nicht, also läuft es nebenher.
    private static Task<byte[]> Gefaerbt(Art art, int satz)
    {
        Color32 koerper = new(0x34, 0xB6, 0xE8, 255), schatten = new(0x1A, 0x5C, 0x9C, 255);
        if (satz != Grundfarbe)
        {
            koerper = Palette.PlayerColors[satz];
            schatten = Palette.ShadowColors[satz];
        }

        // Farben hier schon lesen, der Hintergrund darf nichts vom Spiel anfassen.
        var (k, s) = ((koerper.r, koerper.g, koerper.b), (schatten.r, schatten.g, schatten.b));
        if (art.Gegenfarbe) (k, s) = Farbbild.Gegenfarbe(k);
        return Task.Run(() => Farbbild.Einfaerben(Datei(art.Datei), k, s, art.Fest == null ? null : Datei(art.Fest)));
    }

    private static byte[] Datei(string name)
    {
        using var strom = Plugin.Da(Assembly.GetExecutingAssembly().GetManifestResourceStream(name), name);
        using var speicher = new MemoryStream();
        strom.CopyTo(speicher);
        return speicher.ToArray();
    }

    private static Texture2D Textur(byte[] png, string name)
    {
        var bogen = new Texture2D(2, 2, TextureFormat.ARGB32, true);
        if (!ImageConversion.LoadImage(bogen, new Il2CppStructArray<byte>(png), false)) throw new InvalidDataException(name);
        bogen.hideFlags |= HideFlags.HideAndDontSave;
        return bogen;
    }

    // Nichts heißt: noch nicht so weit, im nächsten Bild wieder fragen.
    private static Texture2D? Bogen(Art art, int satz)
    {
        if (art.Boegen.TryGetValue(satz, out var fertig) && fertig) return fertig;
        Task<byte[]>? arbeit = null;
        if (art.Spielerfarbe)
        {
            if (!art.InArbeit.TryGetValue(satz, out arbeit)) art.InArbeit[satz] = arbeit = Gefaerbt(art, satz);
            if (!arbeit.IsCompleted) return null;
        }

        // Höchstens ein Bogen pro Bild des Spiels, damit sich mehrere neue Tiere nicht aufstauen.
        if (_zuletztGeladen == Time.frameCount) return null;
        _zuletztGeladen = Time.frameCount;
        art.InArbeit.Remove(satz);
        var uhr = Stopwatch.StartNew();
        var bogen = Textur(arbeit?.GetAwaiter().GetResult() ?? Datei(art.Datei), art.Datei);
        _log.LogInfo($"Haustier: Bogen von {art.Name} in {uhr.ElapsedMilliseconds} ms geladen");
        return art.Boegen[satz] = bogen;
    }

    // Als Rechteck. Den genauen Umriss, den Unity sonst für jedes Bild berechnet, braucht hier niemand, und er kostet viel Zeit.
    // Der leere Rand bleibt weg, damit an den Kanten nicht das Nachbarbild durchscheint.
    private static Sprite Bild(Texture2D bogen, string datei, int zeilen, int hoch, int nummer, Vector2 anker, float proEinheit)
    {
        var rand = Raender.Von[datei];
        var ausschnitt = new Rect(nummer % Spalten * Breite + rand.Links, (zeilen - 1 - nummer / Spalten) * hoch + rand.Unten,
            Breite - rand.Links - rand.Rechts, hoch - rand.Unten - rand.Oben);
        var mitte = new Vector2((anker.x * Breite - rand.Links) / ausschnitt.width, (anker.y * hoch - rand.Unten) / ausschnitt.height);
        var bild = Sprite.Create(bogen, ausschnitt, mitte, proEinheit, 0, SpriteMeshType.FullRect);
        bild.hideFlags |= HideFlags.HideAndDontSave;
        return bild;
    }

    private static Sprite[]? Laden(Art art, Bounds hund, int satz)
    {
        if (Bogen(art, satz) is not { } bogen) return null;
        var proEinheit = Tiergroesse / (Mathf.Max(hund.size.y, 0.1f) * art.Groesse);
        var anker = new Vector2((Mitte - hund.center.x * proEinheit) / Breite, (Boden - hund.min.y * proEinheit) / art.Hoch);
        var uhr = Stopwatch.StartNew();
        var bilder = Enumerable.Range(0, Spalten * art.Zeilen).Select(i => Bild(bogen, art.Datei, art.Zeilen, art.Hoch, i, anker, proEinheit)).ToArray();
        _log.LogInfo($"Haustier: {art.Name}{(art.Spielerfarbe ? $" in Farbe {satz}" : "")}, Hund {hund.size.x:0.00} x {hund.size.y:0.00}, unten {hund.min.y:0.00}, Maßstab {proEinheit:0}, {bilder.Length} Bilder in {uhr.ElapsedMilliseconds} ms");
        return bilder;
    }

    // Das stehende Tier, mittig und so groß wie der Hund auf seiner Kachel.
    private static Sprite? Symbol(Art art, Bounds hund, int satz)
    {
        var proEinheit = Mathf.Max(235f / Mathf.Max(hund.size.x, 0.1f), Tiergroesse / Mathf.Max(hund.size.y, 0.1f)) / 1.1f;
        var anker = new Vector2((Mitte - hund.center.x * proEinheit) / Breite, (Boden + Tiergroesse / 2f - hund.center.y * proEinheit) / Hoehe);
        // Tiere in Spielerfarbe zeigen auch auf der Kachel die Farbe, die gerade gewählt ist
        if (satz != Grundfarbe) return Bogen(art, satz) is { } bogen ? Bild(bogen, art.Datei, art.Zeilen, Hoehe, 0, anker, proEinheit) : null;
        // Eigener kleiner Bogen mit allen Tieren, damit das Menü nicht jeden großen laden muss
        if (!_symbole) _symbole = Textur(Datei("Symbole.png"), "Symbole.png");
        return Bild(_symbole!, "Symbole.png", 3, Hoehe, Array.IndexOf(Arten, art), anker, proEinheit);
    }
}
