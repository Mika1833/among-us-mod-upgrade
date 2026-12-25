using System.Net.Http;

namespace TorBugfix;

/// <summary>Lädt Dateien im Hintergrund, ohne Unity zu berühren.</summary>
internal sealed class HutLader
{
    private const int Gleichzeitig = 6;
    private const int MaxFehlerInFolge = 12;

    private int _fertig, _fehlerInFolge;
    private int _fehler;

    internal int Fertig => Volatile.Read(ref _fertig);
    internal int Fehler => Volatile.Read(ref _fehler);

    internal async Task Laden(string adresse, string ordner, IReadOnlyCollection<string> dateien)
    {
        using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(30) };
        using var platz = new SemaphoreSlim(Gleichzeitig);
        await Task.WhenAll(dateien.Select(async datei =>
        {
            await platz.WaitAsync().ConfigureAwait(false);
            try
            {
                await Datei(client, adresse, ordner, datei).ConfigureAwait(false);
            }
            finally
            {
                Interlocked.Increment(ref _fertig);
                platz.Release();
            }
        })).ConfigureAwait(false);
    }

    private async Task Datei(HttpClient client, string adresse, string ordner, string datei)
    {
        for (var versuch = 0; versuch < 3; versuch++)
        {
            // Ohne Internet nicht für jede der rund 1000 Dateien einzeln warten.
            if (Volatile.Read(ref _fehlerInFolge) >= MaxFehlerInFolge) break;
            try
            {
                var daten = await client.GetByteArrayAsync($"{adresse}/hats/{Uri.EscapeDataString(datei)}").ConfigureAwait(false);
                // Erst vollständig schreiben, dann umbenennen: Nach einem Abbruch bleibt kein halbes Bild liegen.
                var ziel = Path.Combine(ordner, datei);
                await File.WriteAllBytesAsync(ziel + ".neu", daten).ConfigureAwait(false);
                File.Move(ziel + ".neu", ziel, true);
                Interlocked.Exchange(ref _fehlerInFolge, 0);
                return;
            }
            catch (Exception)
            {
                Interlocked.Increment(ref _fehlerInFolge);
                await Task.Delay(500).ConfigureAwait(false);
            }
        }

        Interlocked.Increment(ref _fehler);
    }
}
