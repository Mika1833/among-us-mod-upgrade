using System.Collections;
using System.Reflection;
using System.Runtime.CompilerServices;
using HarmonyLib;
using UnityEngine;
using Object = UnityEngine.Object;

namespace MCI;

/// <summary>
/// Manches zeigt The Other Roles nur dem Spieler, der zu Rundenbeginn oder am Ende des Meetings gesteuert wird.
/// Hier wird es nach einem Wechsel für den neuen Spieler nachgeholt.
/// </summary>
internal static class TorRollen
{
    private static Assembly _tor = null!;
    private static readonly List<GameObject> SeerGeister = new();
    private static bool _seerGesehen;

    internal static void Patch(Harmony harmony)
    {
        _tor = AccessTools.TypeByName("TheOtherRoles.TheOtherRolesPlugin").Assembly;
        harmony.Patch(AccessTools.Method(Klasse("TheOtherRoles.Patches.ExileControllerWrapUpPatch"), "WrapUpPostfix"), postfix: new HarmonyMethod(typeof(TorRollen), nameof(NachMeeting)));
        // Nach dem Mod, denn der leert die Liste der Räume zuerst.
        harmony.Patch(AccessTools.Method(typeof(PlayerControl), nameof(PlayerControl.StartMeeting)), prefix: new HarmonyMethod(typeof(TorRollen), nameof(RaeumeMelden)) { priority = Priority.Last });
        harmony.Patch(AccessTools.Method(Klasse("TheOtherRoles.Objects.CustomButton"), "Update"), postfix: new HarmonyMethod(typeof(TorRollen), nameof(Abklingen)));
        harmony.Patch(AccessTools.Method(Klasse("TheOtherRoles.Objects.Bomb"), "explode"), prefix: new HarmonyMethod(typeof(TorRollen), nameof(Explosion)));
    }

    // Der Mod lässt nur die Abklingzeiten des gesteuerten Spielers laufen. Bei echten Mitspielern laufen alle gleichzeitig.
    private static void Abklingen(ref float ___Timer, bool ___isEffectActive, Func<bool> ___HasButton)
    {
        var ich = PlayerControl.LocalPlayer;
        if (!MCIPlugin.Enabled || ___isEffectActive || ___Timer <= 0f || !ich || !ShipStatus.Instance || !ich.moveable || ich.inVent
            || MeetingHud.Instance || ExileController.Instance || IntroCutscene.Instance || ___HasButton()) return;
        ___Timer -= Time.deltaTime;
    }

    // Bei der Explosion prüft jeder PC nur seinen eigenen Spieler. Für alle nicht gesteuerten Bots übernimmt das diese Methode.
    private static void Explosion(object __0)
    {
        try
        {
            var bomber = Spieler("Bomber", "bomber");
            if (!MCIPlugin.Enabled || __0 == null || !bomber || AccessTools.Field(__0.GetType(), "bomb").GetValue(__0) is not GameObject bombe || !bombe) return;
            var reichweite = (float)Rolle("Bomber", "destructionRange").GetValue(null)!;
            var toeten = AccessTools.Method(Klasse("TheOtherRoles.Helpers"), "checkMurderAttemptAndKill");
            var grund = AccessTools.Method(Klasse("TheOtherRoles.GameHistory"), "overrideDeathReasonAndKiller");
            var durchBombe = Enum.Parse(grund.GetParameters()[1].ParameterType, "Bomb");
            Vector2 ort = bombe.transform.position;

            foreach (var spieler in PlayerControl.AllPlayerControls.ToArray())
            {
                if (!spieler || spieler == PlayerControl.LocalPlayer || spieler.Data == null || spieler.Data.IsDead || spieler.Data.Disconnected
                    || Vector2.Distance(ort, spieler.transform.position) >= reichweite) continue;
                toeten.Invoke(null, new object[] { bomber, spieler, false, false, true, true });
                if (spieler.Data.IsDead) grund.Invoke(null, new object[] { spieler, durchBombe, bomber });
            }
        }
        catch (Exception e)
        {
            MCIPlugin.Logger.LogError($"Explosion für die Bots nicht geprüft: {e}");
        }
    }

    internal static void Gewechselt(PlayerControl neu)
    {
        try
        {
            // Die Lichtquelle wandert mit. Ohne das behielte der neue Spieler den Lichtkegel des Lighters.
            if (ShipStatus.Instance && neu.lightSource) neu.AdjustLighting();

            // Sonst spult der Time Master den neuen Spieler an Orte zurück, an denen der vorige war.
            ((IList)Feld(Klasse("TheOtherRoles.GameHistory"), "localPlayerPositions").GetValue(null)!).Clear();

            foreach (var geist in (List<SpriteRenderer>)Rolle("Medium", "souls").GetValue(null)!)
                if (geist) geist.gameObject.SetActive(neu == Spieler("Medium", "medium"));

            SeerGeisterZeigen(neu == Spieler("Seer", "seer"));

            // Die Beschriftung setzt der Mod nur beim Portalmaker, den Knopf haben aber alle.
            if (neu != Spieler("TheOtherRoles+Portalmaker", "portalmaker") && Feld(Klasse("TheOtherRoles.HudManagerStartPatch"), "portalmakerButtonText1").GetValue(null) is TMPro.TMP_Text text && text)
                text.text = "";

            Spielerbilder(neu);

            // Der Mod räumt die Pfeile zu den Leichen nur weg, solange der Vulture selbst gesteuert wird.
            if (neu != Spieler("Vulture", "vulture"))
            {
                var pfeile = (IList)Rolle("Vulture", "localArrows").GetValue(null)!;
                foreach (var pfeil in pfeile)
                    if (AccessTools.Field(pfeil.GetType(), "arrow").GetValue(pfeil) is GameObject objekt && objekt) Object.Destroy(objekt);
                pfeile.Clear();
            }

            // Dasselbe beim Bounty Hunter. Ohne Pfeil legt der Mod beim Zurückwechseln sofort einen neuen an.
            if (neu != Spieler("BountyHunter", "bountyHunter"))
            {
                var pfeil = Rolle("BountyHunter", "arrow");
                if (pfeil.GetValue(null) is { } alt && AccessTools.Field(alt.GetType(), "arrow").GetValue(alt) is GameObject objekt && objekt) Object.Destroy(objekt);
                pfeil.SetValue(null, null);
                Rolle("BountyHunter", "arrowUpdateTimer").SetValue(null, 0f);
                if (Rolle("BountyHunter", "cooldownText").GetValue(null) is TMPro.TMP_Text zeit && zeit) zeit.gameObject.SetActive(false);
            }

            // Das Spiel richtet den Geister-Knopf nur beim eigenen Tod ein. Bei Bots blieb er ein leerer Platzhalter ("Ability", 3).
            if (neu.Data.IsDead && neu.Data.Role && neu.Data.Role.IsDead) neu.Data.Role.InitializeAbilityButton();
        }
        catch (Exception e)
        {
            MCIPlugin.Logger.LogError($"Anzeigen nach dem Wechsel nicht erneuert: {e}");
        }
    }

    private static void Spielerbilder(PlayerControl neu)
    {
        var arsonist = Spieler("Arsonist", "arsonist");
        var jaeger = Spieler("BountyHunter", "bountyHunter");
        if (!arsonist && !jaeger) return;

        var bilder = (Dictionary<byte, PoolablePlayer>)Feld(Klasse("TheOtherRoles.TORMapOptions"), "playerIcons").GetValue(null)!;
        var ecke = (Vector3)Feld(Klasse("TheOtherRoles.Patches.IntroCutsceneOnDestroyPatch"), "bottomLeft").GetValue(null)!;
        var getraenkt = ((List<PlayerControl>)Rolle("Arsonist", "dousedPlayers").GetValue(null)!).Where(p => p).Select(p => p.PlayerId).ToHashSet();
        var ziel = Spieler("BountyHunter", "bounty");
        var durchsichtig = AccessTools.Method(Klasse("TheOtherRoles.Helpers"), "setSemiTransparent", new[] { typeof(PoolablePlayer), typeof(bool), typeof(float) });
        var platz = 0;

        foreach (var (id, bild) in bilder)
        {
            if (!bild) continue;
            var spieler = InstanceControl.PlayerById(id);
            if (arsonist && neu == arsonist)
            {
                var zeigen = spieler && id != arsonist.PlayerId && !spieler.Data.IsDead && !spieler.Data.Disconnected;
                bild.gameObject.SetActive(zeigen);
                if (!zeigen) continue;
                bild.transform.localPosition = ecke + new Vector3(-0.25f, -0.25f, 0f) + Vector3.right * (platz++ * 0.35f);
                bild.transform.localScale = Vector3.one * 0.2f;
                durchsichtig.Invoke(null, new object[] { bild, !getraenkt.Contains(id), 0.25f });
            }
            else
            {
                bild.transform.localPosition = ecke;
                bild.transform.localScale = Vector3.one * 0.4f;
                durchsichtig.Invoke(null, new object[] { bild, false, 0.25f });
                bild.gameObject.SetActive(jaeger && neu == jaeger && !neu.Data.IsDead && ziel && ziel.PlayerId == id);
            }
        }
    }

    // Die Geister des Seers verschwinden je nach Einstellung nach einiger Zeit. Die läuft hier ab dem ersten Hinsehen.
    private static void SeerGeisterZeigen(bool zeigen)
    {
        var start = zeigen && !_seerGesehen && (bool)Rolle("Seer", "limitSoulDuration").GetValue(null)!;
        if (zeigen) _seerGesehen = true;
        foreach (var geist in SeerGeister)
        {
            if (!geist) continue;
            geist.SetActive(zeigen);
            if (start) Object.Destroy(geist, (float)Rolle("Seer", "soulDuration").GetValue(null)!);
        }
    }

    private static GameObject Geist(string rolle, Vector3 ort)
    {
        var geist = new GameObject(rolle + "Geist") { layer = 5 };
        geist.transform.position = new Vector3(ort.x, ort.y, ort.y / 1000 - 1f);
        geist.AddComponent<SpriteRenderer>().sprite = (Sprite)AccessTools.Method(Klasse("TheOtherRoles." + rolle), "getSoulSprite").Invoke(null, null)!;
        geist.SetActive(false);
        return geist;
    }

    private static void SeerNachMeeting()
    {
        foreach (var alt in SeerGeister)
            if (alt) Object.Destroy(alt);
        SeerGeister.Clear();
        _seerGesehen = false;

        // Wird der Seer selbst gesteuert, hat der Mod seine Geister schon angelegt.
        var seer = Spieler("Seer", "seer");
        if (!MCIPlugin.Enabled || !seer || seer == PlayerControl.LocalPlayer) return;
        var orte = (List<Vector3>)Rolle("Seer", "deadBodyPositions").GetValue(null)!;
        if ((int)Rolle("Seer", "mode").GetValue(null)! != 1)
            foreach (var ort in orte) SeerGeister.Add(Geist("Seer", ort));
        orte.Clear();
    }

    // Der Mod legt die Geister nur an, wenn Seer oder Medium am Ende des Meetings gesteuert werden.
    private static void NachMeeting()
    {
        try
        {
            SeerNachMeeting();

            var medium = Spieler("Medium", "medium");
            if (!MCIPlugin.Enabled || !medium || medium == PlayerControl.LocalPlayer) return;

            var geister = (List<SpriteRenderer>)Rolle("Medium", "souls").GetValue(null)!;
            foreach (var alt in geister)
                if (alt) Object.Destroy(alt.gameObject);
            geister.Clear();

            var tote = Rolle("Medium", "futureDeadBodies");
            var liste = (IList)tote.GetValue(null)!;
            foreach (ITuple eintrag in liste)
                geister.Add(Geist("Medium", (Vector3)eintrag[1]!).GetComponent<SpriteRenderer>());

            Rolle("Medium", "deadBodies").SetValue(null, liste);
            tote.SetValue(null, Activator.CreateInstance(tote.FieldType));
        }
        catch (Exception e)
        {
            MCIPlugin.Logger.LogError($"Geister für Seer und Medium nicht angelegt: {e}");
        }
    }

    // Echte Mitspieler melden der Snitch ihren Raum selbst. Für die Bots übernimmt das diese Methode.
    private static void RaeumeMelden()
    {
        try
        {
            if (!MCIPlugin.Enabled || !Spieler("Snitch", "snitch") || !ShipStatus.Instance) return;
            var melden = AccessTools.Method(Klasse("TheOtherRoles.RPCProcedure"), "shareRoom");
            foreach (var spieler in PlayerControl.AllPlayerControls)
            {
                byte raum = 0;
                foreach (var r in ShipStatus.Instance.AllRooms)
                    if (r && r.roomArea && r.roomArea.OverlapPoint(spieler.GetTruePosition())) raum = (byte)r.RoomId;
                melden.Invoke(null, new object[] { spieler.PlayerId, raum });
            }
        }
        catch (Exception e)
        {
            MCIPlugin.Logger.LogError($"Räume für die Snitch nicht gemeldet: {e}");
        }
    }

    private static Type Klasse(string name) => _tor.GetType(name, true)!;
    private static FieldInfo Feld(Type klasse, string name) => AccessTools.Field(klasse, name) ?? throw new MissingFieldException(klasse.Name, name);
    private static FieldInfo Rolle(string rolle, string feld) => Feld(Klasse("TheOtherRoles." + rolle), feld);
    private static PlayerControl Spieler(string rolle, string feld) => (PlayerControl)Rolle(rolle, feld).GetValue(null)!;
}
