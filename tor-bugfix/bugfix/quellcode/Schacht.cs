using HarmonyLib;
using UnityEngine;

namespace TorBugfix;

/// <summary>Leertaste und Benutzen-Taste führen auch in den Schacht und wieder heraus.</summary>
internal static class Schacht
{
    internal static void Patch(Harmony harmony) =>
        harmony.Patch(AccessTools.Method(typeof(KeyboardJoystick), nameof(KeyboardJoystick.Update)), postfix: new HarmonyMethod(typeof(Schacht), nameof(NachTasten)));

    private static void NachTasten()
    {
        var ich = PlayerControl.LocalPlayer;
        if (!ich || !ShipStatus.Instance || MeetingHud.Instance || ExileController.Instance || Minigame.Instance) return;
        if (!Input.GetKeyDown(KeyCode.Space) && !Rewired.ReInput.players.GetPlayer(0).GetButtonDown(RewiredConsts.Action.ActionPrimary)) return;

        var hud = HudManager.Instance;
        if (!hud || hud.Chat.IsOpenOrOpening || (!ich.inVent && !ich.CanMove)) return;
        // Aufgaben, Türen und Leitern haben Vorrang. Nur wenn es sonst nichts zu benutzen gibt, geht es in den Schacht.
        if (!ich.inVent && hud.UseButton.isActiveAndEnabled && hud.UseButton.currentTarget != null) return;

        var knopf = hud.ImpostorVentButton;
        if (knopf.isActiveAndEnabled && knopf.currentTarget) knopf.DoClick();
    }
}
