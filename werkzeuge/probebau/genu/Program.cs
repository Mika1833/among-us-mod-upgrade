using Mono.Cecil; using Il2CppInterop.Generator; using Il2CppInterop.Common; using Il2CppInterop.Generator.Runners;
R Lade(string d){var r=new R();foreach(var f in Directory.GetFiles(d,"*.dll")){var a=AssemblyDefinition.ReadAssembly(f,new ReaderParameters{AssemblyResolver=r});r.D[a.Name.Name]=a;}return r;}
var r=Lade(args[0]);
Directory.CreateDirectory(args[1]);
var o=new GeneratorOptions{Source=r.D.Values.ToList(),OutputDir=args[1],UnityBaseLibsDir=args[2]};
Il2CppInteropGenerator.Create(o).AddInteropAssemblyGenerator().Run(); Console.WriteLine(Directory.GetFiles(args[1]).Length+" dlls");
class R:IAssemblyResolver{public Dictionary<string,AssemblyDefinition> D=new();
 public AssemblyDefinition Resolve(AssemblyNameReference n)=>D.TryGetValue(n.Name,out var a)?a:throw new AssemblyResolutionException(n);
 public AssemblyDefinition Resolve(AssemblyNameReference n,ReaderParameters p)=>Resolve(n); public void Dispose(){}}
