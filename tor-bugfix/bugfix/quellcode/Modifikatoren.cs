using System.Collections;
using System.Reflection;
using HarmonyLib;
using UnityEngine;

namespace TorBugfix;

/// <summary>Fehler einzelner Modifier.</summary>
internal static class Modifikatoren
{
    private static FieldInfo _antiTp = null!, _antiTpOrt = null!, _blutet = null!, _blutVon = null!, _chameleons = null!, _fallen = null!;
    private static FieldInfo _ninja = null!, _unsichtbar = null!;
    private static MethodInfo _antiTpSetzen = null!, _sichtbarkeit = null!;
    private static Vector3 _letzterOrt, _warteplatz;

    internal static void Patch(Harmony harmony, Assembly tor)
    {
        Type Typ(string name) => tor.GetType("TheOtherRoles." + name, true)!;
        FieldInfo Feld(string typ, string name) => Plugin.Da(AccessTools.Field(Typ(typ), name), $"{typ}.{name}");
        MethodInfo Methode(string typ, string name) => Plugin.Da(AccessTools.Method(Typ(typ), name), $"{typ}.{name}");
        HarmonyMethod Eigene(string name) => new(typeof(Modifikatoren), name);

        _antiTp = Feld("AntiTeleport", "antiTeleport");
        _antiTpOrt = Feld("AntiTeleport", "position");
        _antiTpSetzen = Methode("AntiTeleport", "setPosition");
        _blutet = Feld("Bloody", "active");
        _blutVon = Feld("Bloody", "bloodyKillerMap");
        _chameleons = Feld("Chameleon", "chameleon");
        _sichtbarkeit = Methode("Chameleon", "visibility");
        _fallen = Feld("Objects.Trap", "traps");
        _ninja = Feld("Ninja", "ninja");
        _unsichtbar = Feld("Ninja", "isInvisble");

        harmony.Patch(_antiTpSetzen, prefix: Eigene(nameof(SetzenVorher)), postfix: Eigene(nameof(GesetztNachher)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(SpawnInMinigame), nameof(SpawnInMinigame.Begin)), "SpawnInMinigame.Begin"), prefix: Eigene(nameof(StartortVorher)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(ExileController), nameof(ExileController.BeginForGameplay)), "BeginForGameplay"), postfix: Eigene(nameof(EinblendungNachher)));
        harmony.Patch(Plugin.Da(AccessTools.Method(typeof(PlayerControl), nameof(PlayerControl.StartMeeting)), "StartMeeting"),
            prefix: new HarmonyMethod(typeof(Modifikatoren), nameof(MeetingVorher)) { priority = Priority.First });
        harmony.Patch(Methode("Patches.PlayerControlFixedUpdatePatch", "bloodyUpdate"), prefix: Eigene(nameof(BlutVorher)));
        harmony.Patch(Methode("Patches.PlayerControlFixedUpdatePatch", "setBasePlayerOutlines"), postfix: Eigene(nameof(UmrisseNachher)));
    }

    private static bool Ich() => PlayerControl.LocalPlayer && ((List<PlayerControl>)_antiTp.GetValue(null)!).Any(p => p != null && p.PlayerId == PlayerControl.LocalPlayer.PlayerId);

    // Läuft jedes Bild: der letzte Ort, an dem man normal stand.
    internal static void OrtMerken()
    {
        var ich = PlayerControl.LocalPlayer;
        if (!ich || !ShipStatus.Instance)
        {
            _letzterOrt = _warteplatz = Vector3.zero;
            return;
        }

        if (MeetingHud.Instance || ExileController.Instance || !(ich.moveable || ich.inVent) || ich.inMovingPlat || ich.onLadder) return;
        _letzterOrt = ich.transform.position;
    }

    private static void MeetingVorher()
    {
        // Durfte man sich beim Meeting nicht bewegen (z. B. in einer Falle), nahm der Mod den Ort vom Meeting davor.
        if (_letzterOrt != Vector3.zero && Ich()) _antiTpOrt.SetValue(null, _letzterOrt);

        // Verließ jemand das Spiel, der in einer Falle stand, brach beim Trapper der Beginn des Meetings ab.
        foreach (var falle in (IEnumerable)_fallen.GetValue(null)!)
            ((List<byte>)AccessTools.Field(falle.GetType(), "trappedPlayer").GetValue(falle)!).RemoveAll(id => Spieler(id) == null);
    }

    // Der Mod setzt Anti-TP-Spieler erst zurück, wenn die Einblendung nach dem Meeting schon endet. Die Kamera fährt dann
    // sichtbar hinterher, und die anderen sehen den Sprung. Jetzt passiert es schon zu Beginn, solange alles verdeckt ist.
    private static void EinblendungNachher(ExileController __instance)
    {
        // Airship: Dort wählt man erst danach einen Startort, vorher bringt das nichts.
        if (__instance.TryCast<AirshipExileController>() == null) _antiTpSetzen.Invoke(null, null);
    }

    // Airship: Bis man den Startort wählt, steht man außerhalb der Karte. Kam genau dann ein Meeting, merkte sich der Mod
    // diesen Platz für Anti-TP und setzte den Spieler danach dorthin. In dem Fall gilt jetzt der gewählte Startort.
    private static void StartortVorher()
    {
        if (PlayerControl.LocalPlayer) _warteplatz = PlayerControl.LocalPlayer.transform.position;
    }

    private static bool SetzenVorher() =>
        _warteplatz == Vector3.zero || Vector2.Distance((Vector3)_antiTpOrt.GetValue(null)!, _warteplatz) > 1f;

    private static void GesetztNachher()
    {
        if ((Vector3)_antiTpOrt.GetValue(null)! != Vector3.zero && Ich() && HudManager.Instance) HudManager.Instance.PlayerCam.SnapToTarget();
    }

    // Verlässt der Täter mit der Blutspur (oder sein Opfer) das Spiel, stürzte die Spur bei allen in Dauerschleife ab.
    private static void BlutVorher()
    {
        var blutet = (Dictionary<byte, float>)_blutet.GetValue(null)!;
        if (blutet.Count == 0) return;
        var von = (Dictionary<byte, byte>)_blutVon.GetValue(null)!;
        foreach (var id in blutet.Keys.ToList())
            if (Spieler(id) == null || !von.TryGetValue(id, out var opfer) || Spieler(opfer) == null) blutet.Remove(id);
    }

    // Der Umriss des Schilds blieb sichtbar, während Chameleon oder Ninja darunter unsichtbar waren.
    private static void UmrisseNachher()
    {
        foreach (var p in (List<PlayerControl>)_chameleons.GetValue(null)!)
        {
            if (p == null || p.cosmetics?.currentBodySprite?.BodySprite == null) continue;
            var material = p.cosmetics.currentBodySprite.BodySprite.material;
            if (material.GetFloat("_Outline") <= 0f) continue;
            var farbe = material.GetColor("_OutlineColor");
            farbe.a = (float)_sichtbarkeit.Invoke(null, new object[] { p.PlayerId })!;
            material.SetColor("_OutlineColor", farbe);
        }

        var ich = PlayerControl.LocalPlayer.Data;
        if (!(bool)_unsichtbar.GetValue(null)! || ich.IsDead || ich.Role.IsImpostor) return;
        if (_ninja.GetValue(null) is PlayerControl ninja && ninja != null && ninja.cosmetics?.currentBodySprite?.BodySprite != null)
            ninja.cosmetics.currentBodySprite.BodySprite.material.SetFloat("_Outline", 0f);
    }

    private static PlayerControl? Spieler(byte id)
    {
        foreach (var p in PlayerControl.AllPlayerControls)
            if (p != null && p.PlayerId == id && p.Data != null) return p;
        return null;
    }
}
