namespace Cl4ptpHostStats;

/// <summary>Eine laufende Runde. Kennt weder Spiel noch Netzwerk und entscheidet nur, was zählt.</summary>
public sealed class Runde
{
    private readonly Dictionary<byte, string> _namen;
    private readonly HashSet<byte> _getoetet = new();
    private readonly object[] _spieler;

    public Runde(IEnumerable<(byte Id, string Name, bool Impostor)> spieler)
    {
        // Tragen zwei Spieler denselben Namen, wäre die Zuordnung geraten. Dann zählt der Name nicht.
        var eindeutig = spieler
            .Where(s => !string.IsNullOrWhiteSpace(s.Name))
            .GroupBy(s => s.Name.Trim(), StringComparer.OrdinalIgnoreCase)
            .Where(g => g.Count() == 1)
            .Select(g => g.Single())
            .ToList();
        _namen = eindeutig.ToDictionary(s => s.Id, s => s.Name);
        _spieler = eindeutig.Select(s => (object)new { name = s.Name, impostor = s.Impostor }).ToArray();
    }

    public string Id { get; } = NeueId();

    public object Start() => new { type = "start", id = NeueId(), gameId = Id, players = _spieler };

    /// <summary>Selbsttötungen (Liebende, falscher Guess, Rundenabbruch) zählen nicht, jeder Tod nur einmal.</summary>
    public object? Kill(byte taeter, byte opfer) =>
        taeter == opfer || !_getoetet.Add(opfer)
            ? null
            : new { type = "kill", id = NeueId(), gameId = Id, killer = Name(taeter), victim = Name(opfer) };

    public object? Rauswurf(byte spieler) =>
        Name(spieler) is { } name ? new { type = "exile", id = NeueId(), gameId = Id, player = name } : null;

    private static string NeueId() => Guid.NewGuid().ToString("N");

    private string? Name(byte id) => _namen.TryGetValue(id, out var name) ? name : null;
}
