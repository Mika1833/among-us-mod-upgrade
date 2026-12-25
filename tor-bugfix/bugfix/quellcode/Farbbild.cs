using System.Buffers.Binary;
using System.IO.Compression;

namespace TorBugfix;

/// <summary>
/// Färbt ein Bild in Signalfarben ein: Rot wird zur Spielerfarbe, Blau zur Schattenfarbe, Grün zu Weiß.
/// Ein zweites, gleich großes Bild kann Teile in fester Farbe enthalten. Sie sind im ersten schwarz und werden addiert.
/// Erwartet PNG mit 8 Bit RGBA und ungefilterten Zeilen. Kommt ohne Unity aus.
/// </summary>
internal static class Farbbild
{
    private static readonly uint[] Tabelle = Enumerable.Range(0, 256).Select(i =>
    {
        var wert = (uint)i;
        for (var k = 0; k < 8; k++) wert = (wert & 1) != 0 ? 0xEDB88320u ^ (wert >> 1) : wert >> 1;
        return wert;
    }).ToArray();

    internal static byte[] Einfaerben(byte[] png, (byte R, byte G, byte B) koerper, (byte R, byte G, byte B) schatten, byte[]? fest = null)
    {
        using var ziel = new MemoryStream();
        var (breite, punkte) = Auspacken(png, ziel);
        var dazu = fest == null ? null : Auspacken(fest, null).Punkte;
        if (dazu != null && dazu.Length != punkte.Length) throw new InvalidDataException("Farbbild: zweites Bild hat eine andere Größe");
        var zeile = breite * 4 + 1;
        for (var anfang = 0; anfang < punkte.Length; anfang += zeile)
        {
            if (punkte[anfang] != 0) throw new InvalidDataException("Farbbild: gefilterte Zeile");
            for (var i = anfang + 1; i < anfang + zeile; i += 4)
            {
                if (punkte[i + 3] == 0) continue;
                int r = punkte[i], w = punkte[i + 1], b = punkte[i + 2];
                punkte[i] = Mischen(r, koerper.R, b, schatten.R, w);
                punkte[i + 1] = Mischen(r, koerper.G, b, schatten.G, w);
                punkte[i + 2] = Mischen(r, koerper.B, b, schatten.B, w);
                if (dazu == null) continue;
                for (var k = 0; k < 3; k++) punkte[i + k] = (byte)Math.Min(255, punkte[i + k] + dazu[i + k]);
            }
        }

        using var neu = new MemoryStream();
        using (var packen = new ZLibStream(neu, CompressionLevel.Fastest, true)) packen.Write(punkte, 0, punkte.Length);
        Abschnitt(ziel, "IDAT", neu.ToArray());
        Abschnitt(ziel, "IEND", Array.Empty<byte>());
        return ziel.ToArray();
    }

    // Kopf und Bildgröße gehen unverändert nach vorn in das neue Bild.
    private static (int Breite, byte[] Punkte) Auspacken(byte[] png, Stream? kopf)
    {
        using var gepackt = new MemoryStream();
        kopf?.Write(png, 0, 8);
        var breite = 0;
        for (var ort = 8; ort < png.Length;)
        {
            var laenge = BinaryPrimitives.ReadInt32BigEndian(png.AsSpan(ort));
            var art = System.Text.Encoding.ASCII.GetString(png, ort + 4, 4);
            if (art == "IHDR")
            {
                breite = BinaryPrimitives.ReadInt32BigEndian(png.AsSpan(ort + 8));
                if (png[ort + 16] != 8 || png[ort + 17] != 6) throw new InvalidDataException("Farbbild: kein RGBA mit 8 Bit");
                kopf?.Write(png, ort, laenge + 12);
            }
            else if (art == "IDAT") gepackt.Write(png, ort + 8, laenge);

            ort += laenge + 12;
        }

        gepackt.Position = 0;
        using var roh = new MemoryStream();
        using (var auspacken = new ZLibStream(gepackt, CompressionMode.Decompress)) auspacken.CopyTo(roh);
        return (breite, roh.ToArray());
    }

    private static byte Mischen(int r, int koerper, int b, int schatten, int weiss) => (byte)Math.Min(255, (r * koerper + b * schatten) / 255 + weiss);

    private static void Abschnitt(Stream ziel, string art, byte[] inhalt)
    {
        var zahl = new byte[4];
        BinaryPrimitives.WriteInt32BigEndian(zahl, inhalt.Length);
        ziel.Write(zahl, 0, 4);
        var daten = System.Text.Encoding.ASCII.GetBytes(art).Concat(inhalt).ToArray();
        ziel.Write(daten, 0, daten.Length);
        var summe = 0xFFFFFFFFu;
        foreach (var wert in daten) summe = Tabelle[(summe ^ wert) & 0xFF] ^ (summe >> 8);
        BinaryPrimitives.WriteUInt32BigEndian(zahl, ~summe);
        ziel.Write(zahl, 0, 4);
    }
}
