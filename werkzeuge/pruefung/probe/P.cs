using System.Reflection; using System.Text.Json; using System.Security.Cryptography; using HarmonyLib;
class P { 
 const BindingFlags A=BindingFlags.Static|BindingFlags.Instance|BindingFlags.NonPublic|BindingFlags.Public;
 static void Main(string[] a){ var S=a[0];
  AppDomain.CurrentDomain.AssemblyResolve+=(o,e)=>{var n=new AssemblyName(e.Name).Name+".dll"; foreach(var d in new[]{S+"/interop-2026.9.29",S+"/rel/new/BepInEx/core",S+"/rel/new/BepInEx/plugins",S+"/dfout"}) if(File.Exists(d+"/"+n)) return Assembly.LoadFrom(d+"/"+n); return null;};
  Run(a); }
 static void Leer(){}
 static void Run(string[] a){ var S=a[0]; var fix=Assembly.LoadFrom(S+"/dfout/TorBugfix.dll");
  if(a[1]=="hats"){ var man=JsonDocument.Parse(File.ReadAllText(S+"/hats.json")); var want=new Dictionary<string,string>();
   foreach(var h in man.RootElement.GetProperty("hats").EnumerateArray()) foreach(var (k,m) in new[]{("resource","reshasha"),("backresource","reshashb"),("climbresource","reshashc"),("flipresource","reshashf"),("backflipresource","reshashbf")}) if(h.TryGetProperty(k,out var v)&&v.GetString()!=null) want[v.GetString()]=h.TryGetProperty(m,out var q)?q.GetString():null;
   var t=fix.GetType("TorBugfix.HutLader"); var l=Activator.CreateInstance(t,true); var sw=System.Diagnostics.Stopwatch.StartNew();
   ((Task)t.GetMethod("Laden",A).Invoke(l,new object[]{a[2],S+"/probe/hats",want.Keys.ToList()})).Wait();
   int ok=0,bad=0,miss=0; foreach(var (f,m) in want){var p=S+"/probe/hats/"+f; if(!File.Exists(p)){miss++;continue;} var x=Convert.ToHexString(MD5.HashData(File.ReadAllBytes(p))).ToLower(); if(m==null||x==m) ok++; else bad++;}
   Console.WriteLine($"{want.Count} Dateien ok={ok} falsch={bad} fehlen={miss} fertig={t.GetProperty("Fertig",A).GetValue(l)} fehler={t.GetProperty("Fehler",A).GetValue(l)} {sw.Elapsed.TotalSeconds:F0}s"); return; }
  var tor=Assembly.LoadFrom(S+"/rel/new/BepInEx/plugins/TheOtherRoles.dll"); var log=new BepInEx.Logging.ManualLogSource("t"); var h2=new Harmony("t");
  if(a[1]=="one"){ var m0=AccessTools.Method(tor.GetType("TheOtherRoles."+a[2],true),a[3]); h2.Patch(m0,postfix:new HarmonyMethod(typeof(P).GetMethod("Leer",A))); Console.WriteLine(a[2]+"."+a[3]+" ok"); return; }
  foreach(var (k,f) in new[]{("HudManagerStartPatch","usePortalButton"),("HudManagerStartPatch","portalmakerMoveToPortalButton"),("Objects.CustomButton","PositionOffset"),("BountyHunter","bountyHunter"),("Arsonist","arsonist"),("TORMapOptions","playerIcons"),("Patches.IntroCutsceneOnDestroyPatch","bottomLeft"),("Objects.Portal","portalGameObject")}) Console.WriteLine(k+"."+f+": "+(AccessTools.Field(tor.GetType("TheOtherRoles."+k,true),f)?.FieldType.ToString()??"FEHLT"));
  { var c=AccessTools.Constructor(tor.GetType("TheOtherRoles.Objects.Portal",true),new[]{AccessTools.Field(tor.GetType("TheOtherRoles.Objects.CustomButton",true),"PositionOffset").FieldType.Assembly.GetType("UnityEngine.Vector2",true)}); Console.WriteLine("ctor "+c); try{ h2.Patch(c,postfix:new HarmonyMethod(typeof(PN),"N")); Console.WriteLine("ctor-Patch ok"); }catch(Exception e){Console.WriteLine(e);} }
  foreach(var n in new[]{"Rollen","Rollen2","Modifikatoren","SchachtRegeln","Huete","Meldungen","Farben","Opportunist","Anzeige","Haustier"}) { try{ fix.GetType("TorBugfix."+n).GetMethod("Patch",A).Invoke(null,(n=="Modifikatoren"||n=="Anzeige"?new object[]{h2,tor}:new object[]{h2,tor,log})); Console.WriteLine(n+" ok"); }catch(Exception e){Console.WriteLine(n+" "+e.InnerException);} }
  foreach(var m in h2.GetPatchedMethods()) Console.WriteLine("  "+m.DeclaringType.Name+"."+m.Name);
 } }

public static class PN{ public static void N(object ___portalGameObject){} }
