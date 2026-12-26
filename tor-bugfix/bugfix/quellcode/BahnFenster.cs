using System.Text;
using BepInEx.Logging;
using Il2CppInterop.Runtime.InteropTypes.Arrays;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Zugfenster an den Wänden der Gänge von Mira. Ein Fenster kommt nur an gerade Wände, die man vom Startpunkt aus wirklich
/// erreichen kann, und nur dorthin, wo noch nichts hängt.
/// </summary>
internal static class BahnFenster
{
    // Höhe eines Fensters, Höhe seiner Mitte über der Wandkante, Mindestabstand und Raster der Wegsuche
    private const float Hoch = 0.5f, UeberKante = 0.38f, Abstand = 2.4f, Raster = 0.5f;
    // Mehr Felder hat keine Karte. Dann wäre irgendwo ein Loch in der Wand.
    private const int Hoechstens = 12000;

    private static Il2CppStructArray<RaycastHit2D>? _puffer;

    internal static void Setzen(ShipStatus karte, ManualLogSource log)
    {
        var uhr = System.Diagnostics.Stopwatch.StartNew();
        var bild = AssetLoader.Bild("ice_fenster");
        var breit = Hoch * bild.bounds.size.x / bild.bounds.size.y;
        var wege = Begehbar(karte);
        var gaenge = karte.GetComponentsInChildren<PlainShipRoom>().Where(r => r.RoomId == SystemTypes.Hallway && r.roomArea).ToList();
        // Kleine Bilder wie Poster, Lampen, Pflanzen und Konsolen. Große sind Böden und Wände.
        var belegt = karte.GetComponentsInChildren<SpriteRenderer>().Where(m => m.enabled && m.sprite).Select(m => m.bounds).Where(b => b.size.x is > 0.15f and < 2.5f && b.size.y is > 0.15f and < 2.5f).ToList();

        var orte = new List<Vector2>();
        int imGang = 0, gerade = 0, behaengt = 0;
        foreach (var (x, y) in wege.OrderBy(f => f.Y).ThenBy(f => f.X))
        {
            var fuss = new Vector2(x * Raster, y * Raster);
            if (!gaenge.Any(r => r.roomArea.OverlapPoint(fuss))) continue;
            imGang++;
            if (GeradeWand(fuss, breit / 2f + 0.05f) is not { } kante) continue;
            gerade++;
            var mitte = new Vector2(fuss.x, kante + UeberKante);
            if (orte.Any(o => Vector2.Distance(o, mitte) < Abstand)) continue;
            // Berühren ist erlaubt, nur was mit seiner Mitte hinter dem Fenster läge, soll sichtbar bleiben.
            if (belegt.Any(b => Mathf.Abs(b.center.x - mitte.x) < breit / 2f + 0.1f && Mathf.Abs(b.center.y - mitte.y) < Hoch / 2f + 0.1f))
            {
                behaengt++;
                continue;
            }

            orte.Add(mitte);
            var fenster = new GameObject("BahnFenster") { layer = karte.gameObject.layer };
            fenster.transform.SetParent(karte.transform);
            // Was weiter oben auf der Karte ist, liegt weiter hinten. Etwas Zugabe, damit das Fenster nie vor einer Figur ist.
            fenster.transform.position = new Vector3(mitte.x, mitte.y, (mitte.y + 1f) / 1000f);
            fenster.transform.localScale = Vector3.one * (Hoch / bild.bounds.size.y / karte.transform.lossyScale.y);
            fenster.AddComponent<SpriteRenderer>().sprite = bild;
        }

        log.LogInfo($"Bahn: {orte.Count} Fenster. Felder: {wege.Count} begehbar, {imGang} davon in {gaenge.Count} Gängen, {gerade} an gerader Wand, {behaengt} verdeckt. {uhr.ElapsedMilliseconds} ms");
        try
        {
            Aufschreiben(karte, wege, orte, log);
        }
        catch (Exception e)
        {
            log.LogWarning($"Bahn: Kartenplan nicht geschrieben: {e.Message}");
        }
    }

    // Die Unterkante der Wand über dieser Stelle, wenn sie auf ganzer Breite gerade ist
    private static float? GeradeWand(Vector2 fuss, float halb)
    {
        if (Strahl(fuss, Vector2.up, 0.75f) is not { } mitte || Strahl(fuss, Vector2.left, halb) != null || Strahl(fuss, Vector2.right, halb) != null) return null;
        foreach (var seite in new[] { -halb, halb })
            if (Strahl(fuss + new Vector2(seite, 0f), Vector2.up, 0.85f) is not { } rand || Mathf.Abs(rand - mitte) > 0.03f) return null;
        return fuss.y + mitte;
    }

    // Entfernung zur nächsten festen Wand. Raumflächen und Schalter sind durchlässig, die findet Unity sonst auch.
    private static float? Strahl(Vector2 von, Vector2 richtung, float weit)
    {
        _puffer ??= new Il2CppStructArray<RaycastHit2D>(16);
        var treffer = Physics2D.RaycastNonAlloc(von, richtung, _puffer, weit, Constants.ShipOnlyMask);
        float? nah = null;
        for (var i = 0; i < treffer; i++)
        {
            var t = _puffer[i];
            if (!t.collider || t.collider.isTrigger) continue;
            if (nah == null || t.distance < nah) nah = t.distance;
        }

        return nah;
    }

    // Alle Stellen, die man vom Startpunkt aus zu Fuß erreicht
    private static HashSet<(int X, int Y)> Begehbar(ShipStatus karte)
    {
        var wege = new HashSet<(int X, int Y)>();
        var offen = new Queue<(int X, int Y)>();
        foreach (var start in new[] { karte.InitialSpawnCenter, karte.MeetingSpawnCenter })
        {
            var feld = (Mathf.RoundToInt(start.x / Raster), Mathf.RoundToInt(start.y / Raster));
            if (wege.Add(feld)) offen.Enqueue(feld);
        }

        while (offen.Count > 0)
        {
            var (x, y) = offen.Dequeue();
            foreach (var (dx, dy) in new[] { (1, 0), (-1, 0), (0, 1), (0, -1) })
            {
                var feld = (x + dx, y + dy);
                if (wege.Contains(feld) || Strahl(new Vector2(x * Raster, y * Raster), new Vector2(dx, dy), Raster) != null) continue;
                wege.Add(feld);
                offen.Enqueue(feld);
            }

            if (wege.Count > Hoechstens) return new HashSet<(int X, int Y)>();
        }

        return wege;
    }

    // Plan der Karte für den Entwurf: BepInEx/Bahn-Karte.txt. Nur solange die Optik entsteht, danach kann das weg.
    private static void Aufschreiben(ShipStatus karte, HashSet<(int X, int Y)> wege, List<Vector2> orte, ManualLogSource log)
    {
        var text = new StringBuilder();
        string Z(float wert) => wert.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture);
        string B(Bounds b) => $"{Z(b.center.x)} {Z(b.center.y)} z{b.center.z.ToString("0.0000", System.Globalization.CultureInfo.InvariantCulture)} {Z(b.size.x)}x{Z(b.size.y)}";
        text.AppendLine($"START {Z(karte.InitialSpawnCenter.x)} {Z(karte.InitialSpawnCenter.y)} / {Z(karte.MeetingSpawnCenter.x)} {Z(karte.MeetingSpawnCenter.y)}");
        foreach (var ort in orte) text.AppendLine($"FENSTER {Z(ort.x)} {Z(ort.y)}");
        foreach (var raum in karte.GetComponentsInChildren<PlainShipRoom>())
            if (raum.roomArea) text.AppendLine($"RAUM {(int)raum.RoomId} {raum.name} {B(raum.roomArea.bounds)}");
        foreach (var schacht in karte.GetComponentsInChildren<Vent>(true))
            text.AppendLine($"SCHACHT {schacht.name} {Z(schacht.transform.position.x)} {Z(schacht.transform.position.y)} Film={(schacht.myAnim && schacht.myAnim.Clip ? schacht.myAnim.Clip.name : "-")}");
        foreach (var maler in karte.GetComponentsInChildren<SpriteRenderer>())
            if (maler.sprite) text.AppendLine($"BILD {maler.name} | {maler.sprite.name} | {B(maler.bounds)} e{maler.gameObject.layer}");
        foreach (var wand in karte.GetComponentsInChildren<EdgeCollider2D>())
        {
            if (wand.isTrigger) continue;
            text.Append($"WAND {wand.name} e{wand.gameObject.layer}");
            foreach (var punkt in wand.points)
            {
                var ort = wand.transform.TransformPoint(punkt + wand.offset);
                text.Append($" {Z(ort.x)},{Z(ort.y)}");
            }

            text.AppendLine();
        }

        foreach (var reihe in wege.GroupBy(f => f.Y).OrderByDescending(r => r.Key))
            text.AppendLine($"WEG {Z(reihe.Key * Raster)}: {string.Join(" ", reihe.Select(f => f.X).OrderBy(x => x))}");
        var datei = Path.Combine(BepInEx.Paths.BepInExRootPath, "Bahn-Karte.txt");
        File.WriteAllText(datei, text.ToString());
        log.LogInfo($"Bahn: Kartenplan liegt in {datei}");
    }
}
