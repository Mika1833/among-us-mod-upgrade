using Mono.Cecil;
var d=ModuleDefinition.ReadModule(args[0]); int n=0,bad=0;
foreach(var dir in args[1..]){n=bad=0;var mods=Directory.GetFiles(dir,"*.dll").Select(f=>ModuleDefinition.ReadModule(f)).ToDictionary(m=>m.Assembly.Name.Name);
foreach(var r in d.GetMemberReferences()){var sc=r.DeclaringType.GetElementType().Scope.Name;if(!mods.TryGetValue(sc,out var m))continue;n++;
 var ok=false;for(var t=m.GetType(r.DeclaringType.GetElementType().FullName);t!=null&&!ok;){ok=t.Methods.Any(x=>x.Name==r.Name&&(r as MethodReference)?.Parameters.Count==x.Parameters.Count&&x.ReturnType.Name==((MethodReference)r).ReturnType.Name)||t.Fields.Any(x=>x.Name==r.Name);t=t.BaseType==null?null:mods.Values.Select(q=>q.GetType(t.BaseType.GetElementType().FullName)).FirstOrDefault(q=>q!=null);}
 if(!ok){bad++;Console.WriteLine("FEHLT "+r.FullName);}}
Console.WriteLine($"{Path.GetFileName(dir)}: {n} Spielzugriffe geprüft, {bad} fehlen");}
foreach(var a in d.AssemblyReferences)Console.Write(a.Name+" "+a.Version+"; ");
