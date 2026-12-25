using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json.Serialization;
using System.Threading.Channels;

namespace Cl4ptpHostStats;

public sealed record LinkErgebnis(
    [property: JsonPropertyName("ok")] bool Ok,
    [property: JsonPropertyName("grund")] string? Grund);

/// <summary>Schickt Ereignisse im Hintergrund an den Discord-Bot. Das Spiel wartet nie darauf.</summary>
public sealed class BotVerbindung
{
    private static readonly TimeSpan MaxAlter = TimeSpan.FromMinutes(5);

    private readonly HttpClient _http;
    private readonly Action<string> _log;
    private readonly Channel<object> _warteschlange = Channel.CreateBounded<object>(
        new BoundedChannelOptions(1000) { FullMode = BoundedChannelFullMode.DropWrite, SingleReader = true });

    public BotVerbindung(Uri adresse, string schluessel, Action<string> log)
    {
        _log = log;
        _http = new HttpClient { BaseAddress = adresse, Timeout = TimeSpan.FromSeconds(8) };
        _http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", schluessel);
        _ = Task.Run(SendeSchleifeAsync);
    }

    public void Melde(object? ereignis)
    {
        if (ereignis != null) _warteschlange.Writer.TryWrite(ereignis);
    }

    public async Task<LinkErgebnis?> VerknuepfeAsync(string code, string name)
    {
        using var antwort = await _http.PostAsJsonAsync("/link", new { code, name }).ConfigureAwait(false);
        antwort.EnsureSuccessStatusCode();
        return await antwort.Content.ReadFromJsonAsync<LinkErgebnis>().ConfigureAwait(false);
    }

    private async Task SendeSchleifeAsync()
    {
        await foreach (var ereignis in _warteschlange.Reader.ReadAllAsync().ConfigureAwait(false))
        {
            var start = DateTime.UtcNow;
            for (var warten = 1; ; warten = Math.Min(warten * 2, 30))
            {
                string fehler;
                try
                {
                    using var antwort = await _http.PostAsJsonAsync("/events", ereignis).ConfigureAwait(false);
                    if (antwort.IsSuccessStatusCode) break;
                    fehler = $"HTTP {(int)antwort.StatusCode}";
                    if ((int)antwort.StatusCode < 500)
                    {
                        _log($"Der Bot hat ein Ereignis abgelehnt ({fehler}). Stimmen Adresse und Schlüssel?");
                        break;
                    }
                }
                catch (Exception e)
                {
                    fehler = e.Message;
                }

                if (DateTime.UtcNow - start > MaxAlter)
                {
                    _log($"Ereignis verworfen, der Bot ist nicht erreichbar: {fehler}");
                    break;
                }

                _log($"Bot nicht erreichbar ({fehler}), neuer Versuch in {warten} s");
                await Task.Delay(TimeSpan.FromSeconds(warten)).ConfigureAwait(false);
            }
        }
    }
}
