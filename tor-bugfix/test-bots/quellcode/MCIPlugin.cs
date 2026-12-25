// Angepasste Fassung von https://github.com/AU-Avengers/TOU-Mira-MultiClientInstancing (Commit 4a73780), GPLv3.
// Geändert am 23.12.2026: ohne Town of Us und MiraAPI, ohne Debug-Fenster, neue Tasten F7 und F8,
// alle Funktionen nur noch in lokalen Lobbys aktiv.
using BepInEx;
using BepInEx.Logging;
using BepInEx.Unity.IL2CPP;
using HarmonyLib;
using Il2CppInterop.Runtime.Injection;

namespace MCI;

[BepInPlugin(Id, "MCI Test-Bots fuer The Other Roles", "1.0.8")]
[BepInProcess("Among Us.exe")]
[BepInDependency("me.eisbison.theotherroles")]
[BepInDependency(SubmergedCompatibility.SUBMERGED_GUID, BepInDependency.DependencyFlags.SoftDependency)]
public class MCIPlugin : BasePlugin
{
    public const string Id = "de.cl4ptp.testbots";

    internal static ManualLogSource Logger { get; private set; } = null!;

    public static string RobotName { get; set; } = "Bot";
    public static bool Enabled { get; set; }
    public static bool IKnowWhatImDoing { get; set; }
    public static bool Persistence { get; set; } = true;

    public override void Load()
    {
        Logger = Log;
        ClassInjector.RegisterTypeInIl2Cpp<Embedded.ReactorCoroutines.Coroutines.Component>();
        AddComponent<Embedded.ReactorCoroutines.Coroutines.Component>();
        new Harmony(Id).PatchAll(typeof(MCIPlugin).Assembly);
        SubmergedCompatibility.Initialize();
        TorRollen.Patch(new Harmony(Id));
        Log.LogInfo("Bereit. Nur in lokalen Lobbys: F5 Bot dazu, F9/F10 Spieler wechseln, F8 Meeting, F7 Runde beenden, F11 Bots weg");
    }
}
