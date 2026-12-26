using BepInEx.Logging;
using HarmonyLib;
using Hazel;
using TMPro;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Modul 4, „Verspätung ansagen“: Wer auf Mira im Funkraum steht, kann eine Durchsage starten. Alle hören den Gong und lesen den Grund.
/// Nur ein Spaß, zählt nicht als Aufgabe. Wer sie gestartet hat, wird nicht verraten.
/// </summary>
internal static class BahnDurchsage
{
    // The Other Roles belegt 100 bis etwa 175. Muss bei allen Mitspielern gleich sein.
    private const byte Rpc = 213;
    private const float Pause = 20f, Anzeigedauer = 5f;

    private static readonly string[] Gruende = { "Verzögerungen im Betriebsablauf", "Personen im Gleis", "Warten auf Anschlussfahrgäste" };
    private static Color Blau => new(0.08f, 0.2f, 0.45f);
    private static Color Feldblau => new(0.25f, 0.42f, 0.75f);
    private static Color Rot => new(0.89f, 0f, 0.1f);
    private static Color Orange => new(0.9f, 0.5f, 0.05f);

    private static ManualLogSource _log = null!;
    private static bool _aus;
    private static GameObject? _knopf, _fenster, _meldung;
    private static SpriteRenderer _knopfBild = null!, _start = null!;
    private static readonly List<SpriteRenderer> Felder = new();
    private static TextMeshPro _knopfText = null!, _zu = null!;
    private static PlainShipRoom? _funkraum;
    private static int _gewaehlt;
    private static float _zuletzt = -Pause, _meldungBis;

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
        _meldung = Gruppe("BahnMeldung", new Vector3(0f, 1.9f, -30f));
        BahnUi.Flaeche(_meldung.transform, "db_feld", Vector3.zero, 5f, Blau);
        BahnUi.Schrift(_meldung.transform, "Verspätung. Grund: " + Gruende[grund], new Vector3(0f, 0f, -0.1f), new Vector2(4.6f, 0.6f), 2.2f, Color.white);
        _meldungBis = Time.time + Anzeigedauer;
    }

    private static void JedesBild()
    {
        if (_aus) return;
        try
        {
            if (_meldung && Time.time > _meldungBis) UnityEngine.Object.Destroy(_meldung);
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
