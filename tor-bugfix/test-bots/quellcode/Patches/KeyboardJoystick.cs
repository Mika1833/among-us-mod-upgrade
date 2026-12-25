using HarmonyLib;
using UnityEngine;

namespace MCI.Patches;

[HarmonyPatch(typeof(KeyboardJoystick), nameof(KeyboardJoystick.Update))]
public static class Keyboard_Joystick
{
    public static int ControllingFigure;

    public static void Postfix()
    {
        if (!MCIPlugin.Enabled || !PlayerControl.LocalPlayer || !LobbyOderSpiel())
            return;

        TorHilfe.AlteSabotageAufraeumen();

        if (Input.GetKeyDown(KeyCode.F5))
        {
            CreatePlayer();
        }

        if (Input.GetKeyDown(KeyCode.F9))
        {
            Switch(true);
        }

        if (Input.GetKeyDown(KeyCode.F10))
        {
            Switch(false);
        }

        if (Input.GetKey(KeyCode.LeftShift) && Input.GetKeyDown(KeyCode.F6))
        {
            IKnowWhatImDoingToggle();
        }
        else if (Input.GetKeyDown(KeyCode.F6))
            MCIPlugin.Persistence = !MCIPlugin.Persistence;

        if (Input.GetKeyDown(KeyCode.F11))
            InstanceControl.RemoveAllPlayers();

        if (AmongUsClient.Instance.GameState != InnerNet.InnerNetClient.GameStates.Started)
            return;

        if (Input.GetKeyDown(KeyCode.F7))
            GameManager.Instance.RpcEndGame(GameOverReason.ImpostorsBySabotage, false);

        if (Input.GetKeyDown(KeyCode.F8) && !MeetingHud.Instance)
        {
            PlayerControl.LocalPlayer.RemainingEmergencies++;
            PlayerControl.LocalPlayer.CmdReportDeadBody(null);
        }
    }
    
    private static bool LobbyOderSpiel() => AmongUsClient.Instance && AmongUsClient.Instance.NetworkMode == NetworkModes.LocalGame;

    internal static void IKnowWhatImDoingToggle()
    {
        MCIPlugin.IKnowWhatImDoing = !MCIPlugin.IKnowWhatImDoing;
        InstanceControl.UpdateNames(MCIPlugin.RobotName);
    }

    internal static void CreatePlayer()
    {
        ControllingFigure = PlayerControl.LocalPlayer.PlayerId;

        if (PlayerControl.AllPlayerControls.Count == 15 && !Input.GetKey(KeyCode.LeftShift))
            return; //press shift and f5 to bypass limit

        InstanceControl.CleanUpLoad();
        InstanceControl.CreatePlayerInstance();
    }

    internal static void Switch(bool increment)
    {
        Cycle(increment);
        InstanceControl.SwitchTo((byte)ControllingFigure);
    }

    private static void Cycle(bool increment)
    {
        if (increment)
            ControllingFigure++;
        else
            ControllingFigure--;

        if (ControllingFigure < 0)
            ControllingFigure = InstanceControl.Clients.Count;
        else if (ControllingFigure > InstanceControl.Clients.Count)
            ControllingFigure = 0;
    }
}
