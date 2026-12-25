using System.Reflection;
using HarmonyLib;
using TMPro;
using UnityEngine;

namespace TorBugfix;

/// <summary>Einheitliches Aussehen der Fähigkeiten-Knöpfe.</summary>
internal static class Knoepfe
{
    private static readonly int Entsaettigt = Shader.PropertyToID("_Desat");
    private static FieldInfo _zumZweiten = null!, _benutzen = null!, _versatz = null!, _kopfgeld = null!, _arsonist = null!, _text = null!, _portalmaker = null!, _ueberall = null!, _beideDa = null!, _erstes = null!, _zweites = null!;
    private static FieldInfo _bilder = null!, _ecke = null!;
    private static MethodInfo _amPortal = null!, _ausgang = null!;

    internal static void Patch(Harmony harmony, Assembly tor)
    {
        Type Klasse(string name) => tor.GetType("TheOtherRoles." + name, true)!;
        FieldInfo Feld(string klasse, string name) => AccessTools.Field(Klasse(klasse), name) ?? throw new MissingMemberException(klasse, name);
        MethodInfo Methode(string klasse, string name) => AccessTools.Method(Klasse(klasse), name) ?? throw new MissingMemberException(klasse, name);

        _zumZweiten = Feld("HudManagerStartPatch", "portalmakerMoveToPortalButton");
        _benutzen = Feld("HudManagerStartPatch", "usePortalButton");
        _versatz = Feld("Objects.CustomButton", "PositionOffset");
        _kopfgeld = Feld("BountyHunter", "bountyHunter");
        _arsonist = Feld("Arsonist", "arsonist");
        _bilder = Feld("TORMapOptions", "playerIcons");
        _ecke = Feld("Patches.IntroCutsceneOnDestroyPatch", "bottomLeft");
        _text = Feld("HudManagerStartPatch", "portalmakerButtonText1");
        _portalmaker = Feld("TheOtherRoles+Portalmaker", "portalmaker");
        _ueberall = Feld("TheOtherRoles+Portalmaker", "canPortalFromAnywhere");
        _beideDa = Feld("Objects.Portal", "bothPlacedAndEnabled");
        _erstes = Feld("Objects.Portal", "firstPortal");
        _zweites = Feld("Objects.Portal", "secondPortal");
        _amPortal = Methode("Objects.Portal", "locationNearEntry");
        _ausgang = Methode("Objects.Portal", "findExit");

        harmony.Patch(AccessTools.Constructor(Klasse("Objects.Portal"), new[] { typeof(Vector2) }) ?? throw new MissingMemberException("Portal", ".ctor"),
            postfix: new HarmonyMethod(typeof(Knoepfe), nameof(PortalNachher)));
        harmony.Patch(Methode("Objects.CustomButton", "setActive"), prefix: new HarmonyMethod(typeof(Knoepfe), nameof(Sichtbar)));
        harmony.Patch(Methode("Objects.CustomButton", "Update"), postfix: new HarmonyMethod(typeof(Knoepfe), nameof(Faerben)));
    }

    // Der Mod legte Portale tiefer als Fallen und Bomben. Im Landeschiff auf Polus verdeckte sie deshalb der Boden.
    private static void PortalNachher(GameObject ___portalGameObject)
    {
        var ort = ___portalGameObject.transform.position;
        ___portalGameObject.transform.position = new Vector3(ort.x, ort.y, ort.y / 1000f + 0.001f);
    }

    // Die Bilder des Arsonists reichten bis unter seinen Knopf und rückten nach dem Meeting noch weiter nach rechts.
    // Jetzt beginnt die Reihe immer am linken Bildschirmrand.
    internal static void ArsonistReihe()
    {
        var ich = PlayerControl.LocalPlayer;
        if (!ich || !ShipStatus.Instance || ich != (PlayerControl?)_arsonist.GetValue(null)) return;
        if (_bilder.GetValue(null) is not Dictionary<byte, PoolablePlayer> bilder) return;
        var ecke = (Vector3)_ecke.GetValue(null)!;
        var rand = -HalbeBreite();
        var platz = 0;
        foreach (var spieler in PlayerControl.AllPlayerControls)
        {
            if (!spieler || !bilder.TryGetValue(spieler.PlayerId, out var bild) || !bild || !bild.gameObject.activeSelf) continue;
            bild.transform.localPosition = new Vector3(rand + 0.3f + platz++ * 0.35f, ecke.y - 0.25f, ecke.z);
        }
    }

    // Der Mod rechnet seine Ecke aus der halben Bildbreite: x = 0,875 - 0,85 * Breite.
    private static float HalbeBreite() => (0.875f - ((Vector3)_ecke.GetValue(null)!).x) / 0.85f;

    private static void Sichtbar(object __instance, ref bool isActive, bool ___isHandcuffed, Func<bool> ___HasButton)
    {
        var ich = PlayerControl.LocalPlayer;
        var hud = HudManager.Instance;
        if (!ich || !hud || !ShipStatus.Instance) return;

        // Der Portal-Knopf lag genau auf dem Ziel des Bounty Hunters und auf den Spielerbildern des Arsonists.
        // Bei beiden rückt er eine Reihe höher. Dort sitzt sonst nur der zweite Knopf des Portalmakers.
        // Links daneben ist kein Platz, dort sitzt der Knoblauch.
        if (ReferenceEquals(__instance, _benutzen.GetValue(null)))
        {
            var bilder = ich == (PlayerControl?)_kopfgeld.GetValue(null) || ich == (PlayerControl?)_arsonist.GetValue(null);
            _versatz.SetValue(__instance, new Vector3(0.9f, bilder ? 1f : -0.06f, 0f));
        }

        // Wer kurz nicht laufen darf (z. B. Hacker nach dem Admin-Tisch), hat weder Benutzen- noch Haustier-Knopf.
        // Der Mod blendet dann auch alle Fähigkeiten aus, samt der Restzeit. Hier bleiben sie sichtbar.
        if (!isActive && !ich.moveable && !___isHandcuffed && !MeetingHud.Instance && !ExileController.Instance
            && hud.ReportButton.isActiveAndEnabled && !hud.UseButton.isActiveAndEnabled && !hud.PetButton.isActiveAndEnabled
            && ich.Data != null && ___HasButton())
            isActive = true;

        // Auf einem Portal führt der untere Knopf zum anderen. Der obere war dann immer grau und ist jetzt weg.
        if (isActive && ReferenceEquals(__instance, _zumZweiten.GetValue(null)) && AufPortal(ich)) isActive = false;
    }

    // Grau heißt: gerade nicht nutzbar. Bisher galt das nur bei fehlendem Ziel oder leerer Ladung, nicht in der Abklingzeit.
    private static void Faerben(float ___Timer, bool ___HasEffect, bool ___isEffectActive, GameObject ___actionButtonGameObject,
        SpriteRenderer ___actionButtonRenderer, Material ___actionButtonMat, TextMeshPro ___actionButtonLabelText)
    {
        if (!___actionButtonGameObject || !___actionButtonGameObject.activeSelf) return;

        if (___Timer > 0f && !(___HasEffect && ___isEffectActive))
        {
            ___actionButtonRenderer.color = ___actionButtonLabelText.color = Palette.DisabledClear;
            ___actionButtonMat.SetFloat(Entsaettigt, 1f);
        }
    }

    // Auf einem Portal stand am unteren Knopf nichts. Jetzt steht dort, wohin er führt.
    internal static void PortalZiel()
    {
        var ich = PlayerControl.LocalPlayer;
        if (!ich || _text.GetValue(null) is not TMP_Text text || !text || !AufPortal(ich)) return;
        var ort = (Vector2)ich.transform.position;
        var ziel = (Vector2)_ausgang.Invoke(null, new object[] { ort })!;
        var zweites = _zweites.GetValue(null)!;
        var objekt = (GameObject)AccessTools.Field(zweites.GetType(), "portalGameObject").GetValue(zweites)!;
        var zumZweiten = Vector2.Distance(ziel, objekt.transform.position) < 0.01f;
        var portal = zumZweiten ? zweites : _erstes.GetValue(null)!;
        text.text = $"{(zumZweiten ? 2 : 1)}. {AccessTools.Field(portal.GetType(), "room").GetValue(portal)}";
    }

    private static bool AufPortal(PlayerControl ich) =>
        (bool)_beideDa.GetValue(null)! && (bool)_ueberall.GetValue(null)! && (PlayerControl?)_portalmaker.GetValue(null) == ich
        && (bool)_amPortal.Invoke(null, new object[] { (Vector2)ich.transform.position })!;
}
