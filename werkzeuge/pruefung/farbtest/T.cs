using System.Diagnostics; using TorBugfix;
var p=File.ReadAllBytes(args[0]); var c=new[]{((byte)0xc5,(byte)0x11,(byte)0x11,(byte)0x7a,(byte)8,(byte)0x38),((byte)0x3f,(byte)0x47,(byte)0x4e,(byte)0x1e,(byte)0x1f,(byte)0x26),((byte)0xf5,(byte)0xf5,(byte)0x57,(byte)0xc3,(byte)0x88,(byte)0x23)};
for(var i=0;i<3;i++){var u=Stopwatch.StartNew();var (a,b,d,e,f,g)=c[i];var o=Farbbild.Einfaerben(p,(a,b,d),(e,f,g),args.Length>1?File.ReadAllBytes(args[1]):null);Console.WriteLine(u.ElapsedMilliseconds+" ms "+o.Length);File.WriteAllBytes($"q{i}.png",o);}
