"""Legt den Bugfix in eine Kopie des Quellcodes von The Other Roles 4.8.1. Aufruf: zusammenfuehren.py <TOR-Kopie> <Bugfix-Quellcode>"""
import glob,os,re,shutil,sys
Z,Q=sys.argv[1]+'/TheOtherRoles/',sys.argv[2]
FASSUNG='4.9.0'
BUGFIX=re.search('<Version>(.*)</Version>',open(Q+'/TorBugfix.csproj',encoding='utf-8').read())[1]
def tausche(s,a,b):
    assert s.count(a)==1,a
    return s.replace(a,b)
def lies(f): return open(f,encoding='utf-8-sig').read().replace('\r\n','\n')
def schreib(f,s): open(f,'w',encoding='utf-8').write(s)

# Projekt: Pakete aus gesperrten Quellen durch vorhandene DLLs ersetzen.
f=Z+'TheOtherRoles.csproj'; s=lies(f)
s=re.sub(r'\s*<PackageReference Include="(AmongUs\.GameLibs\.Steam|BepInEx\.IL2CPP\.MSBuild|Reactor)"[^>]*/>','',s)
s=tausche(s,'<RestorePackagesWithLockFile>true','<RestorePackagesWithLockFile>false')
s=tausche(s,'<Folder Include="Players\\" />','<Reference Include="$(InteropDir)/*.dll" Private="false" />\n\t  <Reference Include="$(ReactorDll)" Private="false" />')
s=tausche(s,'<Version>4.8.1</Version>',f'<Version>{FASSUNG}</Version>')
s=tausche(s,'<EmbeddedResource Include="Resources\\**" />','<EmbeddedResource Include="Resources\\**" />\n        <EmbeddedResource Include="Bugfix\\Bilder\\*.png" LogicalName="%(Filename)%(Extension)" />\n        <EmbeddedResource Include="Bugfix\\Bilder\\*.bundle" LogicalName="%(Filename)%(Extension)" />')
schreib(f,s); os.remove(Z+'packages.lock.json'); shutil.copy(Q+'/nuget.config',sys.argv[1]+'/nuget.config')

# Start: Der Bugfix läuft am Ende von Load, wie vorher als eigene Mod danach.
f=Z+'Main.cs'; s=lies(f); x='            TheOtherRolesPlugin.Logger.LogInfo("Loading TOR completed!");\n'
s=tausche(s,x,x+'''            // Eigenes Protokoll, damit die Zeilen des Bugfixes in der LogOutput.log weiter erkennbar sind.
            try {
                TorBugfix.Plugin.Start(BepInEx.Logging.Logger.CreateLogSource("TOR-Bugfix"));
            } catch (Exception e) {
                Logger.LogError($"Bugfix: {e}");
            }
''')
schreib(f,tausche(s,'VersionString = "4.8.1"',f'VersionString = "{FASSUNG}"'))

# Bugfix-Quellcode: Das Projekt von TOR kennt keine automatischen usings.
os.makedirs(Z+'Bugfix/Bilder')
for f in glob.glob(Q+'/*.png')+glob.glob(Q+'/*.bundle'): shutil.copy(f,Z+'Bugfix/Bilder')
for f in glob.glob(Q+'/*.cs'):
    s=lies(f); da=set(re.findall(r'^using [\w.]+;$',s,re.M))
    kopf=['using '+n+';' for n in ('System','System.Collections.Generic','System.IO','System.Linq','System.Net.Http','System.Threading','System.Threading.Tasks')]
    s='#nullable enable\n'+''.join(k+'\n' for k in kopf if k not in da)+s
    if os.path.basename(f)=='Plugin.cs':
        s=s[:s.index('[BepInPlugin(')]+'public static class Plugin\n{\n'+s[s.index('    // So lange wartet'):]
        s=s[:s.index('    public override void Load()')]+'''    internal static void Start(ManualLogSource log)
    {
        _log = log;
        var asm = typeof(Plugin).Assembly;
'''+s[s.index('        var draft = asm.GetType('):]
        s=tausche(s,'"Bugfix aktiv"',f'"Bugfix aktiv ({BUGFIX} in The Other Roles {FASSUNG})"')
        c=s.index('    // Scheitert eine dieser')
        s=re.sub(r', Log\)',', log)',re.sub(r'\bLog\.LogInfo','log.LogInfo',s[:c]))+s[c:]
    schreib(Z+'Bugfix/'+os.path.basename(f),s)

# Startbildschirm: eigene Figuren und Texte. Nur in der gemeinsamen Mod, nicht in TorBugfix.dll.
E=os.path.dirname(os.path.abspath(__file__))+'/extra/'
s=lies(E+'Startbild.cs'); schreib(Z+'Bugfix/Startbild.cs','#nullable enable\n'+''.join(k+'\n' for k in kopf)+s); shutil.copy(E+'Startbild.png',Z+'Bugfix/Bilder')
f=Z+'Bugfix/Plugin.cs'; s=lies(f)
schreib(f,tausche(s,'        Versuche("Hüte",','        Versuche("Startbild", () => Startbild.Patch(harmony, log));\n        Versuche("Hüte",'))
f=Z+'Patches/CredentialsPatch.cs'; s=lies(f)
s=tausche(s,'Design by <color=#FCCE03FF>Bavari</color>";','Design by <color=#FCCE03FF>Bavari</color>\nErweitert von <color=#FF8D1CFF>Mika</color>";')
s=tausche(s,'"-BETA" : "")}\\n<size=30f%>',f'"-BETA" : "")}} <size=75%><color=#BBBBBBFF>mit Bugfix {BUGFIX}</color></size>\\n<size=30f%>')
s=tausche(s,'Vector3.down * 1.25f','Vector3.down * 1.37f'); s=tausche(s,'Vector3.down * 2.25f','Vector3.down * 2.37f')
SPRUECHE=['Dutzende Fehler gejagt, 20 Haustiere adoptiert. Cerby hat alle drei Köpfe dafür gebraucht!',
 'Professor hat den Code gelesen. Zweimal. Mit Kopfdrehung.',
 'Pauli hat noch einen Bug ausgegraben. Wir haben ihn wieder zugeschüttet.',
 'Ashley ist abgestürzt und neu gestartet. Das gehört so.',
 'Brie schwört, der Käse war schon weg.']
s=tausche(s,'motds = new List<string>();','motds = new List<string> {\n'+''.join(f'                "{x}",\n' for x in SPRUECHE)+'            };')
schreib(f,s)
