namespace TorBugfix;

/// <summary>Erzeugt von werkzeuge/haustiere/raender.py, nicht von Hand ändern. Leerer Rand um alle Bilder eines Bogens.</summary>
internal static class Raender
{
    internal static readonly Dictionary<string, (int Links, int Unten, int Rechts, int Oben)> Von = new()
    {
        ["Argus.png"] = (65, 6, 18, 10),
        ["Duplex.png"] = (40, 10, 23, 48),
        ["Einsiedlerkrebs.png"] = (5, 7, 3, 35),
        ["Eule.png"] = (25, 11, 17, 31),
        ["Flimmer.png"] = (68, 13, 51, 14),
        ["Frosch.png"] = (32, 5, 23, 16),
        ["Glitch.png"] = (2, 14, 2, 22),
        ["Guerteltier.png"] = (2, 1, 1, 71),
        ["Helferlein.png"] = (71, 11, 7, 0),
        ["Katze.png"] = (0, 3, 17, 25),
        ["Maulwurf.png"] = (37, 3, 2, 2),
        ["Maus.png"] = (17, 11, 7, 11),
        ["Orbit.png"] = (33, 13, 17, 1),
        ["Phoenix.png"] = (11, 0, 32, 23),
        ["Quader.png"] = (31, 7, 22, 38),
        ["Quassel.png"] = (34, 12, 9, 2),
        ["Ratte.png"] = (10, 11, 3, 39),
        ["StrawberryPi.png"] = (49, 11, 27, 33),
        ["Symbole.png"] = (2, 7, 3, 8),
        ["Wildschwein.png"] = (34, 11, 21, 10),
        ["Zerberus.png"] = (4, 9, 4, 15),
    };
}
