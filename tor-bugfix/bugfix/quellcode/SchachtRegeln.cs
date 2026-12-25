using System.Reflection;
using AmongUs.GameOptions;
using BepInEx.Logging;
using HarmonyLib;
using UnityEngine;

namespace TorBugfix;

/// <summary>Wer in den Schacht darf, wie lange, und was passiert, wenn man darin hängen bleibt.</summary>
internal static class SchachtRegeln
{
    private static ManualLogSource _log = null!;
    private static MethodInfo _darfSchacht = null!;
    private static readonly List<(FieldInfo Wer, FieldInfo? Darf)> Rollen = new();
    private static readonly Dictionary<byte, float> HaengtSeit = new();
    private static readonly Dictionary<byte, float> UnsichtbarSeit = new();
    private static readonly HashSet<byte> ImMeetingDrin = new();
    private static FieldInfo _propHunt = null!;
    private static float _naechstePruefung, _meetingEnde;
    private static bool _warMeeting, _ichAmSchacht;

    internal static void Patch(Harmony harmony, Assembly tor, ManualLogSource log)
    {
        _log = log;
        Type Typ(string name) => tor.GetType("TheOtherRoles." + name, true)!;
        FieldInfo Feld(string typ, string name) => Plugin.Da(AccessTools.Field(Typ(typ), name), $"{typ}.{name}");

        _propHunt = Feld("CustomGameModes.PropHunt", "isPropHuntGM");
        Rollen.Clear();
        Rollen.Add((Feld("TheOtherRoles+Engineer", "engineer"), null));
        Rollen.Add((Feld("Jackal", "jackal"), Feld("Jackal", "canUseVents")));
        Rollen.Add((Feld("Sidekick", "sidekick"), Feld("Sidekick", "canUseVents")));
        Rollen.Add((Feld("Spy", "spy"), Feld("Spy", "canEnterVents")));
        Rollen.Add((Feld("Vulture", "vulture"), Feld("Vulture", "canUseVents")));
        Rollen.Add((Feld("Thief", "thief"), Feld("Thief", "canUseVents")));

        _darfSchacht = Plugin.Da(AccessTools.Method(Typ("Helpers"), "roleCanUseVents"), "roleCanUseVents");
        harmony.Patch(_darfSchacht, postfix: new HarmonyMethod(typeof(SchachtRegeln), nameof(DarfNachher)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(EngineerRole), nameof(EngineerRole.FixedUpdate)), "EngineerRole.FixedUpdate"),
            prefix: new HarmonyMethod(typeof(SchachtRegeln), nameof(IngenieurVorher)));
    }

    // Der Mod gibt allen Schacht-Rollen zusätzlich den Engineer des Grundspiels. Wer die Rolle durch Shifter oder Eraser
    // verlor, behielt ihn und konnte weiter in den Schacht.
    private static void DarfNachher(PlayerControl player, ref bool __result)
    {
        if (!__result || player == null || player.Data == null || player.Data.Role == null || player.Data.Role.Role != RoleTypes.Engineer) return;
        foreach (var (wer, darf) in Rollen)
            if (wer.GetValue(null) is PlayerControl p && p != null && p == player && (darf == null || (bool)darf.GetValue(null)!)) return;
        __result = false;
    }

    // Damit galten für sie auch dessen Regeln: Nach Ablauf der Zeit im Schacht wirft das Grundspiel den Engineer hinaus.
    // The Other Roles kennt keine solche Grenze.
    private static void IngenieurVorher(EngineerRole __instance)
    {
        if (GameOptionsManager.Instance.currentGameOptions.GameMode == GameModes.HideNSeek) return;
        __instance.inVentTimeRemaining = Mathf.Max(1f, __instance.GetVentTime());
        __instance.cooldownSecondsRemaining = 0f;
    }

    // Läuft jedes Bild, prüft aber nur zweimal pro Sekunde.
    internal static void Pruefen()
    {
        if (_darfSchacht == null || !ShipStatus.Instance || !PlayerControl.LocalPlayer || (bool)_propHunt.GetValue(null)!)
        {
            HaengtSeit.Clear();
            UnsichtbarSeit.Clear();
            ImMeetingDrin.Clear();
            _warMeeting = _ichAmSchacht = false;
            return;
        }

        if (MeetingHud.Instance || ExileController.Instance)
        {
            HaengtSeit.Clear();
            UnsichtbarSeit.Clear();
            _warMeeting = true;
            foreach (var p in PlayerControl.AllPlayerControls)
            {
                if (p == null) continue;
                if (!p.inVent) ImMeetingDrin.Remove(p.PlayerId);
                else if (MeetingHud.Instance) ImMeetingDrin.Add(p.PlayerId);
            }

            return;
        }

        if (_warMeeting) NachMeeting();
        NachlaufPruefen();

        if (Time.time < _naechstePruefung) return;
        _naechstePruefung = Time.time + 0.5f;

        var ich = PlayerControl.LocalPlayer;
        var knopf = HudManager.Instance.ImpostorVentButton;
        if (ich.Data != null && ich.Data.Role != null && ich.Data.Role.Role == RoleTypes.Engineer && !ich.inVent && knopf.isActiveAndEnabled
            && !(bool)_darfSchacht.Invoke(null, new object[] { ich })!) knopf.Hide();

        foreach (var p in PlayerControl.AllPlayerControls)
        {
            if (p == null || p.Data == null) continue;
            SichtbarkeitPruefen(p);
            if (!p.inVent || p.inMovingPlat || (!p.Data.IsDead && AmSchacht(p)))
            {
                HaengtSeit.Remove(p.PlayerId);
                continue;
            }

            if (!HaengtSeit.TryGetValue(p.PlayerId, out var seit)) HaengtSeit[p.PlayerId] = Time.time;
            else if (Time.time - seit >= 2f)
            {
                // Trifft ein Meeting genau auf den Sprung, gilt man danach als "im Schacht", obwohl man woanders steht:
                // unsichtbar, ohne Bewegung und mit stehenden Abklingzeiten.
                _log.LogWarning($"Spieler {p.PlayerId} hing als \"im Schacht\" fest und wurde befreit");
                HaengtSeit.Remove(p.PlayerId);
                Befreien(p);
            }
        }
    }

    // Wer das ganze Meeting über als "im Schacht" galt, steckt fest, auch wenn er zufällig neben einem Schacht steht.
    private static void NachMeeting()
    {
        _warMeeting = false;
        _meetingEnde = Time.time;
        foreach (var p in PlayerControl.AllPlayerControls)
            if (p != null && p.inVent && ImMeetingDrin.Contains(p.PlayerId))
            {
                _log.LogWarning($"Spieler {p.PlayerId} galt nach dem Meeting noch als \"im Schacht\" und wurde befreit");
                Befreien(p);
            }

        ImMeetingDrin.Clear();
    }

    // Brach das Meeting den eigenen Sprung ab, kann danach die Bewegung gesperrt bleiben.
    private static void NachlaufPruefen()
    {
        var ich = PlayerControl.LocalPlayer;
        if (_meetingEnde > 0f)
        {
            if (Time.time - _meetingEnde < 2f || Minigame.Instance) return;
            _meetingEnde = 0f;
            if (_ichAmSchacht && !ich.moveable && !ich.inVent && !ich.walkingToVent && !ich.inMovingPlat && !ich.onLadder)
            {
                _log.LogWarning("Bewegung war nach dem Meeting noch gesperrt und wurde freigegeben");
                ich.moveable = true;
            }
        }

        _ichAmSchacht = ich.inVent || ich.walkingToVent;
    }

    // Die zweite Form: Das Spiel führt einen nicht mehr als "im Schacht", hat ihn aber unsichtbar gelassen.
    // Ninja und Chameleon sind nicht betroffen, sie werden nur durchsichtig gezeichnet.
    private static void SichtbarkeitPruefen(PlayerControl p)
    {
        if (p.Visible || p.Data.IsDead || p.Data.Disconnected || p.inVent || p.walkingToVent || p.inMovingPlat || p.onLadder || p.shouldAppearInvisible)
            UnsichtbarSeit.Remove(p.PlayerId);
        else if (!UnsichtbarSeit.TryGetValue(p.PlayerId, out var seit)) UnsichtbarSeit[p.PlayerId] = Time.time;
        else if (Time.time - seit >= 2f)
        {
            _log.LogWarning($"Spieler {p.PlayerId} war ohne Grund unsichtbar und ist wieder sichtbar");
            UnsichtbarSeit.Remove(p.PlayerId);
            p.Visible = true;
        }
    }

    private static void Befreien(PlayerControl p)
    {
        p.MyPhysics.ExitAllVents();
        p.inVent = false;
        if (!p.Data.IsDead) p.Visible = true;
        if (p == PlayerControl.LocalPlayer) p.moveable = true;
    }

    private static bool AmSchacht(PlayerControl p)
    {
        var ort = (Vector2)p.transform.position;
        foreach (var schacht in ShipStatus.Instance.AllVents)
            if (schacht && Vector2.Distance(ort, schacht.transform.position) < 1.5f) return true;
        return false;
    }
}
