import re,subprocess,sys
Q='end/';Z='neu4/'
def ers(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
S={n:open(Q+n+'.js',encoding='utf-8').read() for n in('stil','nager','eule','grab','drei','frosch-signal','phoenix')}
# ---------- Erschrecken: gleiche Augenfarbe, nur größer
AU_A="""a==='weit'?`<path d="${oval(e,y,11*r,13*r)}" fill="#fff"/><path d="${oval(e+2,y+1,4*r,4.5*r)}" fill="${K}"/>`"""
AU_N="""a==='weit'?`<path d="${oval(e,y-1,11*r,14.5*r)}" fill="${f||K}"/>`+(f?`<path d="${oval(e+2,y,4.2*r,5.2*r)}" fill="${K}"/>`:'')+`<path d="${oval(e+4*r,y-6*r,3.8*r,4.4*r)} ${oval(e-4*r,y+5*r,2*r,2.2*r)}" fill="${f?'#fff':'#cfcbdc'}"/>`"""
AG_A="""a==='weit'?`<path d="${oval(x,y,13*r,14*r)}" fill="#f4f6fa"/><path d="${oval(x+2,y+1,4.5*r,5*r)}" fill="${K}"/>`"""
AG_N="""a==='weit'?`<path d="${oval(x,y-1,11.5*r,15*r)}" fill="${K}"/><path d="${oval(x+3*r,y-6*r,4.4*r,4.2*r)} ${oval(x-4*r,y+6*r,2.2*r,2.2*r)}" fill="${gl}"/>`"""
for n in S:
    if AU_A in S[n]: S[n]=S[n].replace(AU_A,AU_N)
    if AG_A in S[n]: S[n]=S[n].replace(AG_A,AG_N)
S['stil']=ers(S['stil'],"""`<path d="${oval(e,-3,11,12)}" fill="#fff"/><path d="${oval(e+2,-1,3.5,4)}" fill="${Z.K}"/>`""","""`<path d="${oval(e,-4,11,13.5)}" fill="${Z.G}"/><path d="${oval(e+2,-3,4,5)}" fill="${Z.K}"/><path d="${oval(e+4,-7,2.2,2.6)}" fill="#fff"/>`""")
S['stil']=ers(S['stil'],"""`<path d="${oval(e,1,13,13.5)}" fill="#fff"/><path d="${oval(e+2,3,4,4.5)}" fill="${C.K}"/>`""","""`<path d="${oval(e,0,13,15.5)}" fill="${C.G}"/><path d="${oval(e+2,1,4,7)}" fill="${C.K}"/><path d="${oval(e+4,-4,2.6,3.2)}" fill="#fff"/>`""")
for n in('drei','frosch-signal'): S[n]=ers(S[n],"A=o.a==='weit'?1.05:1.3","A=1.3")
# ---------- Professor: Kopf dreht als Ganzes
e=S['eule']
e=ers(e,"let g='';const gx=128+d,gy=94+ky;","""const th=o.th,gx=128+d,gy=94+ky,R=62,rad=Math.PI/180,sx=az=>R*Math.sin((az+(th||0))*rad),cz=az=>Math.cos((az+(th||0))*rad);
 const kuppe=x=>46+44*Math.pow(Math.min(1,Math.abs(x)/62),2.6);
 // Ohr auf einem gedachten Kreis: Ansatz bei 48 Grad, Spitze bei 75 Grad
 const ohr2=q=>{const m=sx(q*48)*.76,a=m-17,c=m+17,s=Math.max(-61,Math.min(61,sx(q*75))),A=Math.max(-55,a),D=Math.min(55,c);return `M${122+A} ${kuppe(A)+ky+3} L${122+s} ${24+ky} L${122+D} ${kuppe(D)+ky+3} L${122+m*.6} ${100+ky}z`};
 let g='';""")
e=ers(e,"for(const e of [-23,23]){const x=gx+e;","""if(th!==undefined){let s1='',s2='',s3='';const fx=122+6*Math.cos(th*rad)-(th>0?9*Math.sin(th*rad):0);
  for(const q of [-24,24]){const c=cz(q);if(c>.3)s1+=`<path d="${oval(fx+sx(q),gy,28*Math.pow(c,.8),29)}" fill="${E.B}"/>`;
   const c2=cz(q*.92),x=fx+sx(q*.92);if(c2>.16)s2+=`<path d="${oval(x,gy,18*c2,18)}" fill="${E.G}" stroke="${E.K}" stroke-width="5"/><path d="${oval(x+th*.05*c2+2*c2,gy,9*c2,10)}" fill="${E.K}"/><path d="${oval(x+4*c2,gy-5,3.4*c2,4)}" fill="#fff"/>`}
  if(cz(0)>.1){const x=fx+sx(0),w=8*cz(0);s3=`<path d="M${x-w} ${gy+13} Q${x} ${gy+7} ${x+w} ${gy+13} L${x+1+th*.06} ${gy+30}z" fill="${E.O}" stroke="${E.K}" stroke-width="4.5" stroke-linejoin="round"/>`}
  for(const [a,c] of [[-17,84],[0,84],[17,84],[-9,99],[9,99],[0,114]]){const k=-cz(a);if(k>.2){const x=126+R*Math.sin((180-a+th)*rad)*1;const w=7*k;s1+=strich(`M${x-w} ${c+y} l${w} 7 l${w} -7`,E.S,5)}}
  g='';o.kopf=s1+s2+s3}
 else for(const e of [-23,23]){const x=gx+e;""")
e=ers(e," g+=`<path d=\"M${gx-8}"," if(th===undefined)g+=`<path d=\"M${gx-8}")
e=ers(e,",ohr(-1),ohr(1)],",",...(th!==undefined?[ohr2(-1),ohr2(1)]:[ohr(-1),ohr(1)])],")
e=ers(e,"(o.hinten?[[104","(th!==undefined?o.kopf:o.hinten?[[104")
e=ers(e,"o.a==='weit'?'#fff':E.G","E.G"); e=ers(e,"o.a==='weit'?20:18","o.a==='weit'?21:18")
e=ers(e,"o.a==='weit'?5:9,o.a==='weit'?6:10","o.a==='weit'?6:9,o.a==='weit'?7:10")
e=ers(e,"{},{dreh:-9},{dreh:-18},{hinten:1},{dreh:18},{dreh:9},","{},{th:-18},{th:-38},{th:180},{th:38},{th:18},")
e=ers(e,"B1[10],B1[11]];\nmalen","B1[10],B1[11],{th:-68},{th:-105},{th:-142},{th:142},{th:105},{th:68}];\nmalen")
S['eule']=e
# ---------- Waddels: Hauer immer, Shelldon: Arme bis zur Schere
for n in('drei','frosch-signal'):
    d=S[n]
    d=ers(d,"+(t?'':`<path d=\"M-27 12 C-36 8 -38 -2 -35 -9 C-28 -6 -22 2 -19 11z\" fill=\"${WS.Z}\"/>`)+","+`<path d=\"M-27 12 C-36 8 -38 -2 -35 -9 C-28 -6 -22 2 -19 11z\" fill=\"${WS.Z}\"/>`+")
    d=ers(d,"arm(o.liegt?'M80 190 L50 190':`M84 ${164+y} L52 ${154+y+zl*.3}`),arm(o.liegt?'M180 190 L210 190':`M178 ${160+y} L208 ${146+y+zr*.3}`),\n","")
    a=d.index("  schere(o.liegt?32:42");b=d.index("muschel,{frei:1,f:KR.F,d:`M90 ${168+y}");d=d[:a]+"  "+d[b:]
    d=ers(d,"bn(152,p[2],KR.F)]),au(","bn(152,p[2],KR.F)]),...greifer(-1),...greifer(1),au(")
    d=ers(d," return bild(KR.K,[...(o.liegt?[]:[bn(88","""// Schulter, Ellbogen, Handgelenk; die Schere sitzt mit ihrem Fuß auf dem Handgelenk
 const greifer=q=>{const li=q<0,z=li?zl:zr,g=li?(o.gl||0):(o.gr||0),au=li?(o.al||0):(o.ar||0),m=li?.98:.74,l=o.liegt;
  const [hx,hy]=l?(li?[52,186]:[214,187]):(li?[45,157+z+y]:[213,155+z+y]),w=l?(li?-58:62):(li?-14:18)+g;
  const s=l?(li?[96,186]:[184,186]):(li?[99,172+y]:[181,169+y]),e=l?(li?[74,192]:[198,192]):(li?[67,177+y+z*.35]:[202,175+y+z*.35]);
  return [{linie:li?13:11,frei:1,f:KR.S,d:`M${s[0]} ${s[1]} Q${e[0]} ${e[1]} ${hx} ${hy}`},
   {frei:1,fein:1,t:`translate(${hx} ${hy}) rotate(${w}) scale(${m}) translate(0 -27)`,f:KR.F,d:`M-10 28 C-36 20 -40 -10 ${-20-au} -36 C${-14-au*.5} -20 -8 -8 1 -6 C8 -10 ${14+au*.4} -18 ${16+au} -30 C34 -10 30 22 10 28z`,innen:`<path d="M-50 6 C-24 18 6 18 12 4 S30 -8 50 -12 V50 H-50z" fill="${KR.S}"/>`+pinsel(-27,0,KR.L,-78,.6)}]};
 return bild(KR.K,[...(o.liegt?[]:[bn(88""")
    S[n]=d
# ---------- Brie: Hinterschenkel als Bogen, langer Fuß hinten, Vorderpfoten vorn, heller Bauch
m=S['nager']
m=ers(m,"...beine(102,170+b,p2,MA.S,MA.PS,MA.K)]),\n  {f:MA.F,","{f:MA.S,d:`M134 ${165+b} L${146+p2[0]} ${194-p2[1]} H${160+p2[0]} L160 ${165+b}z`},{f:MA.PS,d:`M${143+p2[0]} ${193-p2[1]} Q${156+p2[0]} ${187-p2[1]} ${168+p2[0]} ${193-p2[1]} Q${172+p2[0]} ${201-p2[1]} ${165+p2[0]} ${201-p2[1]} H${146+p2[0]} Q${139+p2[0]} ${199-p2[1]} ${143+p2[0]} ${193-p2[1]}z`}]),\n  {f:MA.F,")
m=ers(m,"${schenkel(76,168+b,p1)} ${schenkel(134,168+b,p3)}`,\n   innen:welle(l?184:168+b,MA.S)+(l?'':`<path d=\"M138 ${190+b} C132 ${166+b} 146 ${146+b} 180 ${146+b} V${200+b}z\" fill=\"${MA.B}\"/>`)",
 "${schenkel(126,168+b,p3,13)}`,\n   innen:(l?welle(184,MA.S):`<path d=\"M84 ${200+b} C92 ${172+b} 130 ${176+b} 142 ${148+b} H190 V${200+b}z\" fill=\"${MA.B}\"/>`)")
m=ers(m,"[zehen(76,p1,MA.P),zehen(134,p3,MA.P)]","""[zehen(126,p3,MA.P),
   {f:MA.P,d:`M${64+p1[0]} ${190-p1[1]} C${76+p1[0]} ${184-p1[1]} ${96+p1[0]} ${186-p1[1]} ${106+p1[0]} ${190-p1[1]} Q${113+p1[0]} ${195-p1[1]} ${108+p1[0]} ${201-p1[1]} H${66+p1[0]} Q${57+p1[0]} ${199-p1[1]} ${64+p1[0]} ${190-p1[1]}z`,drauf:strich(`M${98+p1[0]} ${200-p1[1]} l-1 -5 M${105+p1[0]} ${200-p1[1]} l-1 -5`,MA.PS,2.5)},
   {f:MA.F,d:`M50 ${162+b} C50 ${140+b} 68 ${132+b} 82 ${137+b} C98 ${142+b} 104 ${158+b} ${98+p1[0]*.4} ${174+b-p1[1]*.4} C${94+p1[0]*.6} ${186-p1[1]*.8} ${84+p1[0]} ${193-p1[1]} ${70+p1[0]} ${193-p1[1]} C${56+p1[0]*.7} ${192-p1[1]*.8} 50 ${178+b} 50 ${162+b}z`,innen:`<path d="M40 ${176+b} Q72 ${190+b} 110 ${168+b} V230 H40z" fill="${MA.S}"/>`}]""")
S['nager']=m
# ---------- Pauli: Krallen an den Füßen, Kopfsprung
g=S['grab']
g=ers(g,"{f:MW.H,d:oval(98,194+y,17,8)},{f:MW.H,d:oval(148,194+y,17,8)},","...[98,148].flatMap(x=>[{f:MW.C,d:[[4,197,14,206],[10,192,24,203],[11,187,29,196]].map(([a,b,c,e])=>`M${x+a-4} ${b-4+y} L${x+c} ${e+y} L${x+a+4} ${b-6+y}z`)},{f:MW.H,d:oval(x-4,193+y,17,8.5)}]),")
g=ers(g,"""`<path d="${oval(x,76+y,13,14)}" fill="#fff"/><path d="${oval(x+2,77+y,4.5,5)}" fill="${MW.K}"/>`""","""`<path d="${oval(x,78+y,10.5,13)}" fill="${MW.K}"/><path d="${oval(x+4,73+y,3.8,4.4)} ${oval(x-4,84+y,2,2.2)}" fill="#cfcbdc"/>`""")
g=ers(g,"function maulwurf(o){","""// Kopfsprung: der Körper dreht sich um seine Mitte, die Erde verdeckt alles unter der Kante
const loch=(x,w)=>({f:MW.E,d:`M${x-w/2} 201 C${x-w*.5} ${188} ${x-w*.3} 184 ${x} 184 C${x+w*.3} 184 ${x+w*.5} 188 ${x+w/2} 201z`,innen:`<path d="${oval(x,193,w*.36,6)}" fill="#2c1810"/>`});
function sprung(o){const [r,x,yy,sy]=o.sprung,m=o.m||1;
 const k=`<g transform="translate(${x} ${yy}) rotate(${r}) scale(${m*(2-sy)} ${m*sy}) translate(-122 -112)">`+maulkoerper(o)+'</g>';
 return (o.loch?bild(MW.K,[loch(o.loch[0],o.loch[1])]):'')+(o.zu?schneide(k)+bild(MW.K,[...brocken(o.st||[]),huegel(o.hx||128,o.hw||140,o.hh||26)]):k+(o.st?bild(MW.K,brocken(o.st)):''))}
function maulwurf(o){if(o.sprung)return sprung(o);""")
g=ers(g,"MWB[18],...UE];","""MWB[18],...UE,
 {sprung:[-6,118,124,.84],haende:[40,-4]},
 {sprung:[24,116,84,1.05],m:.9,haende:[-120,-20],loch:[140,110],a:'froh'},
 {sprung:[78,122,72,1],m:.86,haende:[-155,-20],loch:[140,120],a:'froh'},
 {sprung:[132,134,98,1.03],m:.86,haende:[-168,-26],zu:1,hh:20,hw:140,hx:138,a:'froh',st:[[56,170,6],[216,172,6]]},
 {sprung:[164,134,160,1.05],m:.88,haende:[-168,-26],zu:1,hh:28,hw:146,hx:134,st:[[52,138,7],[208,132,8],[226,166,6]]},
 {sprung:[176,130,216,1.02],m:.9,haende:[-168,-26],zu:1,hh:36,hw:144,hx:130,st:[[44,112,7],[206,104,8],[70,146,6],[220,150,7]]},
 {sprung:[180,128,262,1],m:.9,haende:[-168,-26],zu:1,hh:42,hw:140,hx:128,st:[[40,130,7],[214,126,7],[64,164,6]]}];""")
a=g.index("o.blick?`");b=g.index("`:''",a)
g=g[:a]+'''o.blick?`<path d="M${cx-6} ${cy+4} Q${cx+22} ${cy-27} ${cx+R-3} ${cy+1} Q${cx+24} ${cy+24} ${cx-6} ${cy+4}z" fill="${GT.H}" stroke="${GT.K}" stroke-width="6" stroke-linejoin="round"/><path d="${oval(cx+14,cy,6.5,9)} ${oval(cx+34,cy,6,8.5)}" fill="${GT.K}"/><path d="${oval(cx+16.5,cy-3.5,2.4,2.8)} ${oval(cx+36.5,cy-3.5,2.2,2.6)}" fill="#cfcbdc"/>'''+g[b:]
S['grab']=g
a=g.index("{linie:11,f:GT.HS,d:l?'M58 188");b=g.index(",\n",a)
g=g[:a]+'''(()=>{const w=o.w||0,d=l?'M64 176 C42 178 14 182 -14 195 C12 200 40 201 64 200z':`M64 ${155+b} C42 ${158+b} 12 ${160+b+w*.6} -14 ${187+b+w} C12 ${180+b+w*.6} 38 ${181+b} 64 ${182+b}z`;
  return {f:GT.HS,d,innen:strich(l?'M42 170 q5 16 2 34 M24 174 q4 14 1 30 M8 180 q3 10 0 22':`M42 ${150+b} q6 18 1 36 M24 ${152+b+w*.4} q6 16 2 36 M8 ${156+b+w*.7} q5 14 2 34`,'#8a5446',3.5)}})()'''+g[b:]
S['grab']=g
# ---------- Simba: Fell steht rundum ab
f=S['stil'];a=f.index("function fell(b,w){");b=f.index("function katze(o){")
f=f[:a]+r'''function fell(b,w){const s=w*.3,CX=117,CY=151,N=14,Z=[26,34,22,30,36,24,32,27,35,25,34,28,36,26];
 // Zacken rund um den Körper, jede zeigt nach außen und etwas zum Schwanz hin; unten kürzer, damit nichts durchhängt
 const P=[];for(let i=0;i<=N;i++){const a=(-28+i*250/N)*Math.PI/180,c=Math.cos(a),q=Math.sin(a),e=a+(125/N+2.5)*Math.PI/180,l=Z[i%14]*(q>.75?.6:q<0?.85:1);
  P.push([CX+66*c,CY+30*q+b,CX+(66+l)*Math.cos(e)+s*Math.cos(e),CY+(30+l)*Math.sin(e)+b])}
 let d=`M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;for(let i=0;i<N;i++){const [x,y,u,v]=P[i],[p,r]=P[i+1];d+=` Q${((x+u)/2+(v-y)*.12).toFixed(1)} ${((y+v)/2-(u-x)*.12).toFixed(1)} ${u.toFixed(1)} ${v.toFixed(1)} Q${((p+u)/2+(v-r)*.1).toFixed(1)} ${((r+v)/2-(u-p)*.1).toFixed(1)} ${p.toFixed(1)} ${r.toFixed(1)}`}
 const zack=(x0,x1,n,y,h)=>Array.from({length:n},(_,i)=>{const x=x0+(x1-x0)*i/n,k=(x1-x0)/n;return `L${x.toFixed(1)} ${y+b+(i%3)*2} L${(x+k*(x<117?.75:.25)).toFixed(1)} ${y+b-h*(i%2?.7:1)}`}).join(' ');
 return {f:C.F,d:d+` L70 ${133+b} L66 ${117+b} L80 ${126+b} L84 ${112+b} L96 ${124+b} L102 ${111+b} L112 ${123+b} L122 ${113+b} L130 ${125+b}z`,
  innen:`<path d="M72 ${104+b} H128 L118 ${146+b} L107 ${139+b} L95 ${153+b} L86 ${137+b}z" fill="${C.B}"/><path d="M10 ${230+b} L20 ${168+b} ${zack(30,214,13,177,17)} L230 ${170+b} V${230+b}z" fill="${C.S}"/>`
   +`<path d="M146 ${112+b} L152 ${136+b} L140 ${143+b} L151 ${153+b} L138 ${164+b} L151 ${170+b} L141 ${184+b} L152 ${186+b} L148 ${215+b} H240 V${112+b}z" fill="${C.C}"/><path d="M146 ${215+b} L153 ${186+b} L162 ${176+b} L166 ${186+b} L178 ${168+b} L181 ${181+b} L192 ${158+b} L196 ${168+b} L214 ${140+b} V${230+b}z" fill="${C.CS}"/>`
   +[[164,146,8,7],[176,154,10,4],[186,140,10,-3],[130,160,-3,11],[112,162,-7,10],[92,164,-10,7],[72,152,-12,3],[74,138,-10,-5]].map(([x,y,dx,dy])=>strich(`M${x} ${y+b} q${dx*.6} ${dy*.2} ${dx} ${dy}`,x>145?C.CS:C.S,4)).join('')}}
'''+f[b:]
S['stil']=f
# ---------- Ashley: durchgehende Wiedergeburt
p=S['phoenix']
a=p.index(" // Zerfall und Wiedergeburt");b=p.index("malen([['Phoenix',PH]]);")
p=p[:a]+r"""];
const mi=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
const mp=k=>Object.fromEntries(Object.keys(PF).map(x=>[x,mi(PF[x],glut[x],k)]));
const lin=(a,b,t)=>a+(b-a)*t,weich=t=>t*t*(3-2*t);
// Funken steigen fortlaufend auf, damit nichts springt
const fk=(z,n,v=1)=>Array.from({length:n},(_,i)=>{const f=(z*.11*v+i*.37)%1,s=i%2?1:-1;return funke(128+s*(62+22*Math.sin(i*2.3)+10*f),180-120*f,6.5*(1-f*.6))});
const fc=(z,n)=>Array.from({length:n},(_,i)=>{const f=(z*.09+i*.41)%1,s=i%2?1:-1;return flocke(128+s*(54+8*i)+6*Math.sin(z*.8+i),182-64*f,6*(1-f*.55))});
const PB=o=>{C=PF;return bild(PF.K,o.flat())},sw=(z,m)=>m*Math.sin(z*1.25);
const lohe=(z,h,w)=>gross(199,h,w,sw(z,9));
const vorn=(z,h,w)=>[flamme(96,199,h*.8,w*.62,sw(z+1,7),-8),flamme(160,199,h*.75,w*.6,sw(z+2,7),8),flamme(128,201,h,w*.8,sw(z,8),0,PF.O,PF.G,PF.H)];
let zz=0;const PZ=[],neu=f=>{const z=zz++;PZ.push(()=>f(z))};
// 28-31 glüht auf, Flammen wachsen davor hoch
[.15,.45,.75,1].forEach((t,i)=>neu(z=>malV({a:'zu',n:3+7*t,b:2+3*t,h:1.05+.25*t,s:sw(z,5),k:3-5*t,p:mp(t),hinter:gross(201,40+110*t,30+28*t,sw(z,8)).slice(0,2),vor:[...(i>1?vorn(z,[0,0,46,104][i],[0,0,40,54][i]):[]),...fk(z,2)]})));
// 32-33 nur Feuer
[0,1].forEach(()=>neu(z=>PB([lohe(z,176,64),fk(z,3)])));
// 34-38 brennt herunter, Asche bleibt
[[146,58,.4],[114,50,.65],[80,40,.85],[48,28,1],[22,16,1]].forEach(([h,w,a],i)=>neu(z=>i<2?PB([lohe(z,h,w),haufen(2,a),fk(z,2),fc(z,2)]):mal(flamme(128,176,h,w*.7,sw(z,6),0,PF.O,PF.G),haufen(2,a),fc(z,3),fk(z,1))));
// 39-40 Glut, hell und dunkel
neu(z=>mal(haufen(2,1),fc(z,2)));neu(z=>mal(haufen(1,1)));
// 41-43 ein Flämmchen wächst, die Asche hebt sich
[[14,8,1.02],[26,12,1.07],[40,15,1.12]].forEach(([h,w,a])=>neu(z=>mal(flamme(128,168-(a-1)*60,h,w,sw(z,4)),haufen(2,a),fk(z,2))));
// 44-49 das Küken schiebt sich heraus
[[171,'zu',1.24],[167,'zu',1.1],[161,'zu',.96],[153,'zu',.86],[145,undefined,.8],[141,undefined,.76]].forEach(([y,a,h],i)=>neu(z=>mal(kueken(y,a,sw(z,5),[4,-4,3,-3,0,4][i]),haufen(2,h),i>1?fc(z,2):fk(z,1))));
// 50-53 freut sich und wippt
[-8,-3,8,3].forEach((n,i)=>neu(z=>mal(kueken(140-3*(i%2),'froh',sw(z,6),n),haufen(2,.74),fc(z,1))));
// 54-57 Flamme schlägt um das Küken hoch
[.3,.55,.8,1].forEach((t,i)=>neu(z=>PB([gross(199,176*t,40+26*t,sw(z,9)).slice(0,2),flamme(128,199,176*t,40+26*t,sw(z,9),0,PF.G,PF.H,'#ffffff'),...(i<3?kueken(138-4*i,'froh',sw(z,5)):[]),...(i<3?[haufen(2,[.6,.4,.2][i])]:[]),fk(z,3)])));
// 58-63 aus der Flamme wird der Vogel, die Flügel öffnen sich, die Glut verblasst
[[1,14,120],[1,34,96],[.8,44,70],[.55,30,44],[.3,8,24],[.12,-14,0]].forEach(([t,dw,h],i)=>neu(z=>malV({a:'froh',dw,b:[4,-3,-9,-8,-3,0][i],flug:i>0&&i<4?1:undefined,h:1.3-.05*i,s:sw(z,5),k:sw(z,4),n:[6,0,-4,-2,1,1][i],p:mp(t),hinter:h?gross(201,h+30,30+h*.28,sw(z,8)).slice(0,2):[],vor:[...(i<2?vorn(z,[100,56][i],[54,40][i]):[]),...fk(z,3-(i>>1))]})));
PH.push(...PZ);
"""+p[b:]
S['phoenix']=p
for n,t in S.items(): open(Z+n+'.js','w',encoding='utf-8').write(t)
for n in (sys.argv[1:] or S): 
    r=subprocess.run(['node',Z+n+'.js'],capture_output=True,text=True);print(n,r.returncode,r.stdout[-300:],r.stderr[-900:])
