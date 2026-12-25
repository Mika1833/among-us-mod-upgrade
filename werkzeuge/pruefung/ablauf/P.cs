using UnityEngine;
namespace UnityEngine { static class Time{internal static float time=100f;} static class Mathf{internal static float Clamp(float v,float a,float b)=>Math.Clamp(v,a,b);internal static float Clamp01(float v)=>Math.Clamp(v,0,1);} struct Bounds{} struct Vector2{} class PetData{} class Sprite{} class Texture2D{} }
static class H {
    private sealed class Art
    {
        internal string Kennung = "", Name = "", Datei = "";
        // Zweites Bild mit Teilen, die trotz Spielerfarbe ihre eigene Farbe behalten
        internal string? Fest;
        internal float Groesse, Tempo = 14f;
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
        // Gezeichnet in Signalfarben, siehe Farbbild. Im Spiel in der Farbe des Besitzers.
        internal bool Spielerfarbe;
        internal PetData? Eintrag;
        internal Sprite? Symbol;
        internal Bounds SymbolGroesse;
        internal int SymbolSatz = Grundfarbe;
        // Je Farbe ein Satz. Ohne Spielerfarbe gibt es nur einen.
        internal readonly Dictionary<int, Texture2D> Boegen = new();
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

    // Bilder 32 bis 57: vom Phönix ist gerade nur Feuer, Asche oder das Küken zu sehen. Dann holt ihn die Flamme erst zurück.
    private const int AscheVon = 32, AscheBis = 57;
    private static readonly int[] Wiedergeburt = { 57, 58, 59, 60, 61, 62, 63 };
    private const float Mindeststand = 1.5f, Abbruchzeit = 0.5f;

    private const int Breite = 288, Hoehe = 224, Spalten = 7;
    // Im Bild: Mitte des Körpers von links, Pfoten von unten, Größe des stehenden Tiers
    private const float Mitte = 152f, Boden = 12f, Tiergroesse = 180f;

    // Dauer von Eingraben und Auftauchen. Aufgetaucht wird erst nach einer Pause, weil Haustiere oft nur kurz anhalten.
    private const float Uebergangszeit = 0.5f, Sprungzeit = 0.6f, Pause = 0.5f;

private const int Grundfarbe=-1; static readonly Dictionary<int,Gang> Gaenge=new(); static readonly Dictionary<int,Kunststueck> Kunststuecke=new(); static readonly System.Random Wuerfel=new(5);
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

 static int B(Art a,int n,int[] f,float r)=>Zwischenbild(a,n,f)??Kunstbild(a,n,f)??f[(int)(Time.time*r)%f.Length];
 static void Main(){
  foreach(var a in Arten){var max=a.Zeilen*7;var alle=a.Stehen.Concat(a.Laufen).Concat(a.Streicheln).Concat(a.Trauern).Concat(a.Erschrecken).Concat(a.Uebergang??new int[0]).Concat(a.Hinein??new int[0]).Concat(a.Besonderes??new int[0]).Distinct().OrderBy(x=>x).ToArray();
   Console.WriteLine($"BILDER {a.Datei} {a.Zeilen} {string.Join(",",alle)}");}
  foreach(var name in new[]{"Kermy","Ashley"}){var a=Arten.First(x=>x.Name==name);var st=new List<float>();var vor=0;float t0=Time.time;
   for(int i=0;i<60*3600;i++){Time.time+=1/60f;var b=B(a,1,a.Stehen,5);if(b>=28&&vor<28)st.Add(Time.time);vor=b;}
   var d=st.Zip(st.Skip(1),(x,y)=>y-x).ToArray();Console.WriteLine($"{name}: {st.Count}x je Stunde Stehen, Abstand {d.Min():0.0}-{d.Max():0.0} s");
   // nur Laufen: nie
   var n=0;for(int i=0;i<60*600;i++){Time.time+=1/60f;if(B(a,2,a.Laufen,14)>=28)n++;}Console.WriteLine($"  beim Laufen: {n} Bilder");
   // Abbruch in jeder Phase
   foreach(var ab in new[]{0.1f,0.6f,1.5f,2.5f,4.2f,5.5f}){var id=10+(int)(ab*10);float beg=-1;var f=a.Stehen;var folge=new List<int>();
    for(int i=0;i<60*90;i++){Time.time+=1/60f;var b=B(a,id,f,f==a.Laufen?14:5);if(beg<0&&b>=28)beg=Time.time;if(beg>0&&Time.time-beg>ab)f=a.Laufen;if(f==a.Laufen&&folge.Count<40&&(folge.Count==0||folge[^1]!=b))folge.Add(b);if(folge.Count>7)break;}
    Console.WriteLine($"  Abbruch nach {ab}: {string.Join(" ",folge.Take(7))}");}
   // kurzes Anhalten: 1 s stehen, 1 s laufen
   n=0;for(int i=0;i<60*1200;i++){Time.time+=1/60f;var l=i/60%2==0;var b=B(a,3,l?a.Laufen:a.Stehen,l?14:5);if(b>=28)n++;}Console.WriteLine($"  bei kurzem Anhalten: {n} Bilder");}
  {var a=Arten.First(x=>x.Name=="Pauli");var fo=new List<int>();foreach(var (f,s) in new[]{(a.Stehen,1f),(a.Laufen,2f),(a.Stehen,2f)}){for(int i=0;i<60*s;i++){Time.time+=1/60f;var b=B(a,7,f,9);if(fo.Count==0||fo[^1]!=b)fo.Add(b);}}Console.WriteLine("Pauli: "+string.Join(" ",fo));}
 }}
