using HarmonyLib;
using UnityEngine;
using Object = UnityEngine.Object;

namespace MCI;

/// <summary>Anpassungen für The Other Roles, die nur beim Wechseln zwischen Bots nötig sind.</summary>
internal static class TorHilfe
{
    private static float _ruhigSeit = -1f;

    /// <summary>
    /// Jeder gesteuerte Spieler bekommt bei einer Sabotage eine eigene Aufgabe. Ist sie behoben, räumt das Spiel nur beim
    /// gerade gesteuerten auf. Bei den anderen bleibt sie stehen und sperrt den Notfallknopf.
    /// </summary>
    internal static void AlteSabotageAufraeumen()
    {
        if (!ShipStatus.Instance || !ShipStatus.Instance.Systems.TryGetValue(SystemTypes.Sabotage, out var system)
            || system.Cast<SabotageSystemType>().AnyActive)
        {
            _ruhigSeit = -1f;
            return;
        }

        // Eine Sekunde warten, damit das Spiel seine eigenen Aufgaben zuerst abschließen kann.
        if (_ruhigSeit < 0f) _ruhigSeit = Time.time;
        if (Time.time - _ruhigSeit < 1f) return;

        var spieler = PlayerControl.LocalPlayer;
        for (var i = spieler.myTasks.Count - 1; i >= 0; i--)
        {
            var aufgabe = spieler.myTasks[i];
            if (!aufgabe) spieler.myTasks.RemoveAt(i);
            else if (PlayerTask.TaskIsEmergency(aufgabe)) spieler.RemoveTask(aufgabe);
        }
    }

    /// <summary>
    /// TOR legt die Knöpfe für Swapper, Guesser und Mayor nur zu Beginn des Meetings an, und nur für den gerade gesteuerten
    /// Spieler. Nach einem Wechsel im Meeting werden sie hier für den neuen Spieler angelegt.
    /// </summary>
    internal static void MeetingKnoepfeNeu(MeetingHud meeting)
    {
        if (meeting.state >= MeetingHud.MeetingStates.Results) return;

        try
        {
            var patch = AccessTools.TypeByName("TheOtherRoles.Patches.MeetingHudPatch");
            var anlegen = AccessTools.Method(patch, "populateButtonsPostfix");
            if (anlegen == null) return;

            foreach (var feld in meeting.playerStates)
            {
                for (var i = feld.transform.childCount - 1; i >= 0; i--)
                {
                    var kind = feld.transform.GetChild(i).gameObject;
                    if (kind.name is "CancelButton(Clone)" or "ShootButton") Object.Destroy(kind);
                }
            }

            var beschriftung = AccessTools.Field(patch, "meetingExtraButtonLabel");
            if (beschriftung.GetValue(null) is TMPro.TextMeshPro alt && alt) Object.Destroy(alt.transform.parent.parent.gameObject);
            beschriftung.SetValue(null, null);

            anlegen.Invoke(null, new object[] { meeting });
        }
        catch (Exception e)
        {
            MCIPlugin.Logger.LogError($"Meeting-Knöpfe nach dem Wechsel nicht angelegt: {e}");
        }
    }
}
