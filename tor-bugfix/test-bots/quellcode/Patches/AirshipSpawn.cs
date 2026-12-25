using HarmonyLib;

namespace MCI.Patches;

[HarmonyPatch(typeof(SpawnInMinigame), nameof(SpawnInMinigame.Begin))]
public static class AirshipSpawn
{
    public static void Postfix(SpawnInMinigame __instance)
    {
        if (!MCIPlugin.Enabled)
            return;

        foreach (var player in PlayerControl.AllPlayerControls)
        {
            // Auch der eigene Spieler: Wer beim Wählen des Startorts einen Bot steuert, ließe ihn sonst außerhalb der Karte stehen.
            if (!player || player.Data == null || player.Data.Disconnected)
                continue;

            var rand = UnityEngine.Random.Range(0, __instance.Locations.Count);
            player.gameObject.SetActive(true);
            player.NetTransform.RpcSnapTo(__instance.Locations[rand].Location);
        }
    }
}
