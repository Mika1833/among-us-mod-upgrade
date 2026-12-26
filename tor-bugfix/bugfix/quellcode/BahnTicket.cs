using BepInEx.Logging;
using HarmonyLib;
using TMPro;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Modul 3, „QR-Ticketscanner“: Auf Mira wird aus „Enter ID Code“ ein Scanner. Handy mit der Maus hineinziehen und ruhig halten.
/// Tastenfeld und Portemonnaie sind solange unsichtbar und ohne Wirkung.
/// </summary>
internal static class BahnTicket
{
    private const float Haltezeit = 1.5f, Wackeln = 0.15f, Naehe = 0.6f, Breite = 5.2f;
    private static Vector2 Start => new(-1.45f, -0.4f);
    private static Vector2 Scanner => new(1.25f, -0.4f);
    // Das Lesefeld sitzt im Bild des Scanners etwas über der Mitte
    private static Vector2 Lesefeld => Scanner + new Vector2(0f, 0.2f);
    private static Color Rot => new(1f, 0.45f, 0.4f);
    private static Color Gruen => new(0.5f, 1f, 0.6f);

    private static ManualLogSource _log = null!;
    private static EnterCodeMinigame? _spiel;
    private static Transform _aufbau = null!, _handy = null!;
    private static SpriteRenderer _handyBild = null!;
    private static TextMeshPro _text = null!;
    private static bool _gezogen, _fertig;
    private static float _gehalten, _vorn;
    private static Vector2 _griff, _ruhepunkt;
    private static readonly List<Renderer> Versteckt = new();

    internal static void Patch(Harmony harmony, ManualLogSource log)
    {
        _log = log;
        HarmonyMethod Eigene(string name) => new(typeof(BahnTicket), name);
        void Vorher(string name, string eigene) => harmony.Patch(Plugin.Da(AccessTools.Method(typeof(EnterCodeMinigame), name), name), prefix: Eigene(eigene));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(EnterCodeMinigame), nameof(EnterCodeMinigame.Begin)), "EnterCodeMinigame.Begin"), postfix: Eigene(nameof(Geoeffnet)));
        Vorher(nameof(EnterCodeMinigame.EnterDigit), nameof(Taste));
        Vorher(nameof(EnterCodeMinigame.ClearDigits), nameof(Taste));
        Vorher(nameof(EnterCodeMinigame.AcceptDigits), nameof(Taste));
        Vorher(nameof(EnterCodeMinigame.ShowCard), nameof(Taste));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(HudManager), nameof(HudManager.Update)), "HudManager.Update"), postfix: Eigene(nameof(JedesBild)));
    }

    private static bool Taste() => !_spiel;

    private static void Geoeffnet(EnterCodeMinigame __instance)
    {
        _spiel = null;
        if (!BahnKarte.Aktiv) return;
        GameObject? aufbau = null;
        try
        {
            // Vor allem, was das Spiel hier zeichnet
            _vorn = 0f;
            foreach (var maler in __instance.GetComponentsInChildren<Renderer>(true))
                _vorn = Mathf.Min(_vorn, __instance.transform.InverseTransformPoint(maler.transform.position).z);
            _vorn -= 1f;

            Verstecken(__instance);
            aufbau = new GameObject("BahnTicket") { layer = __instance.gameObject.layer };
            _aufbau = aufbau.transform;
            _aufbau.SetParent(__instance.transform, false);
            _aufbau.localPosition = new Vector3(0f, 0f, _vorn);
            BahnUi.Flaeche(_aufbau, "db_tafel", Vector3.zero, Breite);
            BahnUi.Schrift(_aufbau, "Fahrscheinkontrolle", new Vector3(0f, 1.67f, -0.1f), new Vector2(4.4f, 0.4f), 2.6f, Color.white);
            _text = BahnUi.Schrift(_aufbau, "", new Vector3(0f, 1.02f, -0.1f), new Vector2(4.6f, 0.42f), 2.2f, Color.white);
            BahnUi.Flaeche(_aufbau, "db_scanner", new Vector3(Scanner.x, Scanner.y, -0.1f), 1.7f);
            _handyBild = BahnUi.Flaeche(_aufbau, "handy_ticket", new Vector3(Start.x, Start.y, -0.3f), 1.05f);
            _handy = _handyBild.transform;

            // Der Knopf zum Schließen soll nicht verdeckt sein.
            if (__instance.BackButton)
            {
                var knopf = __instance.BackButton.transform;
                var ort = __instance.transform.InverseTransformPoint(knopf.position);
                knopf.position = __instance.transform.TransformPoint(new Vector3(ort.x, ort.y, _vorn - 1f));
            }

            (_gezogen, _fertig, _gehalten) = (false, false, 0f);
            Sagen("Bitte das Handy in den Scanner halten", Color.white);
            _spiel = __instance;
        }
        catch (Exception e)
        {
            // Dann eben mit Ziffern
            if (aufbau) UnityEngine.Object.Destroy(aufbau);
            Zeigen();
            _log.LogError($"Bahn: Ticketscanner: {e}");
        }
    }

    // Tastenfeld, Portemonnaie und Ziffern ausblenden. Der Knopf zum Schließen sitzt neben dem Hintergrund und bleibt.
    private static void Verstecken(EnterCodeMinigame spiel)
    {
        Versteckt.Clear();
        var alle = spiel.GetComponentsInChildren<Renderer>(true);
        var grund = new Bounds();
        foreach (var maler in alle)
            if (maler.bounds.size.x * maler.bounds.size.y > grund.size.x * grund.size.y) grund = maler.bounds;
        foreach (var maler in alle)
        {
            var mitte = maler.bounds.center;
            if (!maler.enabled || Mathf.Abs(mitte.x - grund.center.x) > grund.extents.x || Mathf.Abs(mitte.y - grund.center.y) > grund.extents.y) continue;
            if (maler.name.Contains("close", StringComparison.OrdinalIgnoreCase)) continue;
            if (spiel.BackButton && maler.transform.IsChildOf(spiel.BackButton.transform)) continue;
            maler.enabled = false;
            Versteckt.Add(maler);
        }
    }

    private static void Zeigen()
    {
        foreach (var maler in Versteckt)
            if (maler) maler.enabled = true;
        Versteckt.Clear();
    }

    private static void JedesBild()
    {
        if (!_spiel || _fertig || _spiel!.amClosing != Minigame.CloseState.None) return;
        try
        {
            Ziehen(_spiel);
        }
        catch (Exception e)
        {
            UnityEngine.Object.Destroy(_aufbau.gameObject);
            Zeigen();
            _spiel = null;
            _log.LogError($"Bahn: Ticketscanner: {e}");
        }
    }

    private static void Ziehen(EnterCodeMinigame spiel)
    {
        Vector2 maus = _aufbau.InverseTransformPoint(BahnUi.Maus());
        Vector2 ort = _handy.localPosition;
        if (!_gezogen)
        {
            if (BahnUi.Geklickt(_handyBild))
            {
                _gezogen = true;
                _griff = ort - maus;
                Sagen("Bitte das Handy in den Scanner halten", Color.white);
            }
            else Setzen(Vector2.Lerp(ort, Start, Time.deltaTime * 8f));
            return;
        }

        if (!Input.GetMouseButton(0))
        {
            _gezogen = false;
            if (_gehalten > 0f) Ablehnen(spiel);
            return;
        }

        ort = maus + _griff;
        ort = new Vector2(Mathf.Clamp(ort.x, -2f, 2f), Mathf.Clamp(ort.y, -0.9f, 0.6f));
        Setzen(ort);
        if (Vector2.Distance(ort, Lesefeld) > Naehe)
        {
            if (_gehalten > 0f) Ablehnen(spiel);
            return;
        }

        if (_gehalten <= 0f || Vector2.Distance(ort, _ruhepunkt) > Wackeln)
        {
            _ruhepunkt = ort;
            _gehalten = 0f;
        }

        _gehalten += Time.deltaTime;
        Sagen($"Ruhig halten ... {Mathf.FloorToInt(Mathf.Clamp01(_gehalten / Haltezeit) * 100f)} %", Color.yellow);
        if (_gehalten < Haltezeit) return;

        _fertig = true;
        spiel.done = true;
        Sagen("Ticket gültig. Gute Fahrt!", Gruen);
        Ton(spiel.AcceptSound);
        if (spiel.MyNormTask) spiel.MyNormTask.NextStep();
        spiel.StartCoroutine(spiel.CoStartClose(0.75f));
    }

    private static void Ablehnen(EnterCodeMinigame spiel)
    {
        _gehalten = 0f;
        Sagen("Display zu dunkel / Ticket nicht lesbar", Rot);
        Ton(spiel.RejectSound);
    }

    private static void Setzen(Vector2 ort) => _handy.localPosition = new Vector3(ort.x, ort.y, -0.3f);

    private static void Sagen(string text, Color farbe)
    {
        _text.text = text;
        _text.color = farbe;
    }

    private static void Ton(AudioClip ton)
    {
        if (ton && Constants.ShouldPlaySfx()) SoundManager.Instance.PlaySound(ton, false, 1f, null);
    }
}
