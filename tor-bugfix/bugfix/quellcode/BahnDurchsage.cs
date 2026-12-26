using BepInEx.Logging;
using HarmonyLib;
using Hazel;
using TMPro;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Modul 4, „Verspätung ansagen“: Wer auf Mira im Funkraum steht, kann eine Durchsage starten. Alle hören den Gong und sehen eine Bahnsteiganzeige mit Lauftext.
/// Nur ein Spaß, zählt nicht als Aufgabe. Wer sie gestartet hat, wird nicht verraten.
/// </summary>
internal static class BahnDurchsage
{
    // The Other Roles belegt 100 bis etwa 175. Muss bei allen Mitspielern gleich sein.
    private const byte Rpc = 213;
    private const float Pause = 20f;
    // Lauftext: Zeichen je Sekunde, sichtbare Zeichen und Schriftgröße
    private const float Lauftempo = 14f, Laufschrift = 2.6f;
    private const int Sichtbar = 38;

    private static readonly string[] Zuege = { "ICE 1337   Airship Hbf", "RE 4711   Polus Süd", "S 6   The Skeld" };
    private static readonly int[] Minuten = { 45, 90, 25 };
    private static readonly string[] Gruende = { "Verzögerungen im Betriebsablauf", "Personen im Gleis", "Warten auf Anschlussfahrgäste" };
    private static Color Blau => new(0.08f, 0.2f, 0.45f);
    private static Color Feldblau => new(0.25f, 0.42f, 0.75f);
    private static Color Rot => new(0.89f, 0f, 0.1f);
    private static Color Bernstein => new(1f, 0.72f, 0.15f);
    private static Color Orange => new(0.9f, 0.5f, 0.05f);

    private static ManualLogSource _log = null!;
    private static bool _aus;
    private static GameObject? _knopf, _fenster, _meldung;
    private static SpriteRenderer _knopfBild = null!, _start = null!;
    private static readonly List<SpriteRenderer> Felder = new();
    private static TextMeshPro _knopfText = null!, _zu = null!, _lauf = null!;
    private static string _lauftext = "";
    private static PlainShipRoom? _funkraum;
    private static int _gewaehlt;
    private static float _zuletzt = -Pause, _meldungSeit;

    internal static void Patch(Harmony harmony, ManualLogSource log)
    {
        _log = log;
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(PlayerControl), nameof(PlayerControl.HandleRpc)), "PlayerControl.HandleRpc"), prefix: new HarmonyMethod(typeof(BahnDurchsage), nameof(RpcVorher)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(HudManager), nameof(HudManager.Update)), "HudManager.Update"), postfix: new HarmonyMethod(typeof(BahnDurchsage), nameof(JedesBild)));
    }

    // Vor dem Spiel, denn das stolpert über Nummern, die es nicht kennt.
    private static bool RpcVorher(byte callId, MessageReader reader)
    {
        if (callId != Rpc) return true;
        try
        {
            Ansagen(reader.ReadByte());
        }
        catch (Exception e)
        {
            _log.LogError($"Bahn: Durchsage: {e}");
        }

        return false;
    }

    private static void Senden(int grund)
    {
        var paket = AmongUsClient.Instance.StartRpcImmediately(PlayerControl.LocalPlayer.NetId, Rpc, SendOption.Reliable, -1);
        paket.Write((byte)grund);
        AmongUsClient.Instance.FinishRpcImmediately(paket);
        Ansagen(grund);
    }

    private static void Ansagen(int grund)
    {
        if (!BahnKarte.Aktiv || grund >= Gruende.Length) return;
        _zuletzt = Time.time;
        AssetLoader.Abspielen("db_gong");
        if (_meldung) UnityEngine.Object.Destroy(_meldung);
        // Wie eine Anzeige am Bahnsteig: oben Zug und Verspätung, darunter läuft der Grund durch.
        _meldung = Gruppe("BahnMeldung", new Vector3(0f, 2.1f, -30f));
        var t = _meldung.transform;
        BahnUi.Flaeche(t, "db_anzeige", Vector3.zero, 6.2f);
        Zeile(BahnUi.Schrift(t, Zuege[grund], new Vector3(-0.9f, 0.14f, -0.1f), new Vector2(3.9f, 0.4f), 2.4f, Color.white));
        BahnUi.Schrift(t, $"ca. {Minuten[grund]} Min. später", new Vector3(1.95f, 0.14f, -0.1f), new Vector2(1.9f, 0.4f), 2.1f, Color.white);
        _lauf = BahnUi.Schrift(t, "", new Vector3(0f, -0.285f, -0.1f), new Vector2(5.8f, 0.3f), Laufschrift, Bernstein);
        Zeile(_lauf);
        _lauf.enableAutoSizing = false;
        _lauf.fontSize = Laufschrift;
        // Vorn und hinten leer, damit der Text rechts hereinkommt und links ganz verschwindet
        var leer = new string(' ', Sichtbar);
        _lauftext = $"{leer}+++ Achtung am Gleis +++ {Zuege[grund].Replace("   ", " nach ")} heute ca. {Minuten[grund]} Minuten später +++ Grund: {Gruende[grund]} +++ Wir bitten um Entschuldigung +++{leer}";
        _meldungSeit = Time.time;
    }

    private static void Zeile(TextMeshPro schrift)
    {
        schrift.enableWordWrapping = false;
        schrift.alignment = TextAlignmentOptions.Left;
    }

    // Rückt wie eine echte Leuchtschrift Zeichen für Zeichen weiter. Gleich breite Zeichen, sonst würde sie zittern.
    private static void Laufen()
    {
        var stelle = (int)((Time.time - _meldungSeit) * Lauftempo);
        if (stelle + Sichtbar > _lauftext.Length)
        {
            UnityEngine.Object.Destroy(_meldung);
            _meldung = null;
            return;
        }

        _lauf.text = $"<mspace=0.58em>{_lauftext.Substring(stelle, Sichtbar)}</mspace>";
    }

    private static void JedesBild()
    {
        if (_aus) return;
        try
        {
            if (_meldung) Laufen();
            var darf = BahnKarte.Aktiv && Darf();
            if (!darf && _fenster) UnityEngine.Object.Destroy(_fenster);
            if (!darf || _fenster)
            {
                if (_knopf) _knopf!.SetActive(false);
                if (darf) Fenster();
                return;
            }

            if (!_knopf) KnopfBauen();
            _knopf!.SetActive(true);
            var rest = _zuletzt + Pause - Time.time;
            _knopfText.text = rest > 0f ? $"Durchsage in {Mathf.CeilToInt(rest)} s" : "Verspätung ansagen";
            _knopfBild.color = rest > 0f ? Color.gray : Rot;
            if (rest <= 0f && BahnUi.Geklickt(_knopfBild)) FensterBauen();
        }
        catch (Exception e)
        {
            _aus = true;
            if (_fenster) UnityEngine.Object.Destroy(_fenster);
            if (_knopf) UnityEngine.Object.Destroy(_knopf);
            _log.LogError($"Bahn: Durchsage abgeschaltet: {e}");
        }
    }

    // CanMove ist auch bei Meeting, offener Aufgabe, Karte und Chat falsch.
    private static bool Darf()
    {
        var ich = PlayerControl.LocalPlayer;
        if (!ich || ich.Data == null || ich.Data.IsDead || !ich.CanMove || ich.inVent) return false;
        if (!_funkraum)
        {
            foreach (var raum in BahnKarte.Karte!.GetComponentsInChildren<PlainShipRoom>())
                if (raum.RoomId == SystemTypes.Comms) _funkraum = raum;
        }

        if (!_funkraum || !_funkraum!.roomArea || !_funkraum.roomArea.OverlapPoint(ich.GetTruePosition())) return false;
        // Bei gestörtem Funk gibt es keine Durchsage.
        foreach (var aufgabe in ich.myTasks)
            if (aufgabe && aufgabe.TaskType == TaskTypes.FixComms) return false;
        return true;
    }

    private static GameObject Gruppe(string name, Vector3 ort)
    {
        var hud = HudManager.Instance;
        var gruppe = new GameObject(name) { layer = hud.KillButton.gameObject.layer };
        gruppe.transform.SetParent(hud.transform, false);
        gruppe.transform.localPosition = ort;
        return gruppe;
    }

    private static void KnopfBauen()
    {
        _knopf = Gruppe("BahnKnopf", new Vector3(0f, -1.8f, -30f));
        _knopfBild = BahnUi.Flaeche(_knopf.transform, "db_feld", Vector3.zero, 2.8f, Rot);
        _knopfText = BahnUi.Schrift(_knopf.transform, "", new Vector3(0f, 0f, -0.1f), new Vector2(2.5f, 0.36f), 2f, Color.white);
    }

    private static void FensterBauen()
    {
        _fenster = Gruppe("BahnFensterDurchsage", new Vector3(0f, 0f, -31f));
        var t = _fenster.transform;
        BahnUi.Flaeche(t, "db_tafel", Vector3.zero, 4.8f);
        BahnUi.Schrift(t, "Verspätung ansagen", new Vector3(0f, 1.53f, -0.1f), new Vector2(3.6f, 0.4f), 2.6f, Color.white);
        _zu = BahnUi.Schrift(t, "X", new Vector3(2.1f, 1.53f, -0.1f), new Vector2(0.4f, 0.4f), 3f, Color.white);
        Felder.Clear();
        for (var i = 0; i < Gruende.Length; i++)
        {
            var y = 0.8f - i * 0.7f;
            Felder.Add(BahnUi.Flaeche(t, "db_feld", new Vector3(0f, y, -0.1f), 4.2f));
            BahnUi.Schrift(t, Gruende[i], new Vector3(0f, y, -0.2f), new Vector2(3.8f, 0.5f), 2.2f, Color.white);
        }

        _start = BahnUi.Flaeche(t, "db_feld", new Vector3(0f, -1.33f, -0.1f), 2.8f, Rot);
        BahnUi.Schrift(t, "Durchsage starten", new Vector3(0f, -1.33f, -0.2f), new Vector2(2.5f, 0.36f), 2f, Color.white);
        Waehlen(0);
    }

    private static void Fenster()
    {
        for (var i = 0; i < Felder.Count; i++)
            if (BahnUi.Geklickt(Felder[i])) Waehlen(i);

        var senden = BahnUi.Geklickt(_start);
        if (!senden && !BahnUi.Geklickt(_zu.GetComponent<Renderer>())) return;
        UnityEngine.Object.Destroy(_fenster);
        _fenster = null;
        // Vielleicht war in der Zwischenzeit jemand anderes schneller.
        if (senden && Time.time - _zuletzt >= Pause) Senden(_gewaehlt);
    }

    private static void Waehlen(int nr)
    {
        _gewaehlt = nr;
        for (var i = 0; i < Felder.Count; i++) Felder[i].color = i == nr ? Orange : Feldblau;
    }
}
