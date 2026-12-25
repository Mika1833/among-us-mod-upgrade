using System.Reflection;
using HarmonyLib;
using UnityEngine;

namespace TorBugfix;

/// <summary>
/// Zu Beginn eines Meetings schickt jeder seinen letzten Raum, und jeder leert dabei seine alte Liste. Der Host startet
/// zuerst, darum kommt sein Raum bei den anderen vor dem Leeren an und ging verloren. Er fehlte dann in der Snitch-Info.
/// </summary>
internal static class SnitchRaeume
{
    private static readonly Dictionary<byte, (byte Raum, float Zeit)> Gemeldet = new();
    private static FieldInfo _liste = null!;

    internal static void Patch(Harmony harmony, Assembly tor)
    {
        _liste = AccessTools.Field(tor.GetType("TheOtherRoles.Snitch", true), "playerRoomMap")
                 ?? throw new MissingMemberException("playerRoomMap");
        var melden = AccessTools.Method(tor.GetType("TheOtherRoles.RPCProcedure", true), "shareRoom") ?? throw new MissingMemberException("shareRoom");
        var start = AccessTools.Method(tor.GetType("TheOtherRoles.Patches.MeetingHudPatch+StartMeetingPatch", true), "Prefix") ?? throw new MissingMemberException("StartMeetingPatch");
        harmony.Patch(melden, postfix: new HarmonyMethod(typeof(SnitchRaeume), nameof(Merken)));
        harmony.Patch(start, postfix: new HarmonyMethod(typeof(SnitchRaeume), nameof(Zuruecklegen)));
    }

    private static void Merken(byte playerId, byte roomId) => Gemeldet[playerId] = (roomId, Time.realtimeSinceStartup);

    private static void Zuruecklegen()
    {
        var liste = (Dictionary<byte, byte>)_liste.GetValue(null)!;
        foreach (var (id, (raum, zeit)) in Gemeldet)
            if (Time.realtimeSinceStartup - zeit < 3f) liste[id] = raum;
    }
}
