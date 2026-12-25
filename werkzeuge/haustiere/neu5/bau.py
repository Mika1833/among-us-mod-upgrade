# Überarbeitung nach dem Test von 1.8.6: ändert die Vorlagen aus neu4/ (Wattson: end/) und zeichnet nach neu5/.
# Aufruf in werkzeuge/haustiere: python3 neu5/bau.py. Änderungen hier eintragen, nicht in den erzeugten neu5/*.js.
import subprocess,re,os
A='neu4/'
rd=lambda p:open(p,encoding='utf-8').read()
S={n:rd(A+n+'.js') for n in('stil','grab','eule','phoenix','brie')};S['wattson']=rd('end/wattson.js')
def r(n,a,b,k=1):
    assert S[n].count(a)==k,(n,S[n].count(a),a[:80]);S[n]=S[n].replace(a,b)
def bereich(n,a,b,neu):
    i=S[n].index(a);j=S[n].index(b,i);S[n]=S[n][:i]+neu+S[n][j:]
# --- ruhigere Linien, damit Augen rund bleiben
for n,k in(('phoenix',3),('brie',3),('stil',6)): r(n,'scale="10"',f'scale="{k}"')
# --- Wattson: orange Hände und Füße
r('wattson',"T:'#2f8f8a',TS:'#1c5c60'","T:'#ff7a1f',TS:'#c04a0c'")
# --- Flug höher, Schatten am Boden, Bild oben 40 höher
SCH="const schatten=(h)=>`<ellipse cx=\"126\" cy=\"203\" rx=\"${46-h*.25}\" ry=\"${8-h*.04}\" fill=\"#000\" opacity=\".38\"/>`;\n"
for n in('eule','phoenix'):
    r(n,'height:z*224','height:z*264');r(n,'height="224" viewBox="-24 0 288 224"','height="264" viewBox="-24 -40 288 264"');r(n,'grid-auto-rows:224px','grid-auto-rows:264px')
r('eule',"({fl:'mitte',dw:4+38*co(k),b:-20+6*si(k),n:3})","({fl:'mitte',dw:4+38*co(k),b:-52+6*si(k),n:3,schatten:1})")
r('eule',"malen([['Eule',E8.map(v=>()=>{E=EF.nacht;return eule(v)})]]);",SCH+"malen([['Eule',E8.map(v=>()=>{E=EF.nacht;return (v.schatten?schatten(-v.b-46):'')+eule(v)})]]);")
r('phoenix',"b:-16+6*si(k),k:6*si(k,1,.3)","b:-46+6*si(k),schatten:1,k:6*si(k,1,.3)")
r('phoenix',"const st=o=>()=>malV(o);",SCH+"const st=o=>()=>(o.schatten?schatten(-o.b-40):'')+malV(o);")
# --- Pauli: stumpfere Schnauze, Lampe
i=S['grab'].index("f:MW.SN,d:`M130 ${98+y}");j=S['grab'].index(",innen:",i)
S['grab']=S['grab'][:i]+"f:MW.SN,d:`M130 ${97+y} C146 ${88+y} 172 ${87+y} 188 ${93+y} C203 ${99+y} 205 ${121+y} 192 ${129+y} C172 ${137+y} 134 ${135+y} 126 ${117+y} C124 ${108+y} 126 ${101+y} 130 ${97+y}z`"+S['grab'][j:]
r('grab',"oval(206,107+y,13,11)","oval(193,102+y,14.5,12)");r('grab',"`M202 ${102+y} q4 -3 8 -1`","`M188 ${97+y} q4 -3 8 -1`")
r('grab',"{f:'#fffbe0',d:oval(152,38+y,10,10),innen:`<path d=\"${oval(152,38+y,6,6)}\" fill=\"#ffe88a\"/>`}",
 "{f:['#8d8a86','#ffe9a0','#fffdf0'][o.lampe||0],d:oval(152,38+y,10.5,10.5),innen:o.lampe?`<path d=\"${oval(152,38+y,6,6)}\" fill=\"${o.lampe>1?'#ffffff':'#ffd34f'}\"/>`:`<path d=\"${oval(154,41+y,9,8)}\" fill=\"#66625f\"/>`+strich(`M147 ${36+y} q2 -4 6 -4`,'#c9c6c0',3)}")
i=S['grab'].index("teile.push(hand(84,130+hh,hr),ballen(84,130+hh,hr));");j=S['grab'].index("+bild(MW.K,teile)+'</g>'}",i)
j0=S['grab'].rindex('return `<g',0,j);S['grab']=S['grab'][:j0]+"const licht=o.lampe>1?`<path d=\"M152 ${28+y} L262 ${4+y} Q274 ${42+y} 262 ${82+y} L152 ${49+y} A10.5 10.5 0 0 1 152 ${28+y}z\" fill=\"#ffe88a\" opacity=\".38\"/><path d=\"M152 ${31+y} L238 ${20+y} Q246 ${42+y} 238 ${66+y} L152 ${46+y} A7.5 7.5 0 0 1 152 ${31+y}z\" fill=\"#fff6c4\" opacity=\".5\"/><path d=\"${oval(152,38+y,7,7)}\" fill=\"#fff\"/>`:o.lampe?`<path d=\"${oval(152,38+y,21,21)}\" fill=\"#ffe88a\" opacity=\".4\"/>`:'';return `<g transform=\"rotate(${n0} 122 ${196+y})\">`+bild(MW.K,teile)+licht+'</g>'}"+S['grab'][j+len("+bild(MW.K,teile)+'</g>'}"):]
r('grab',"const M8=[","UE.forEach((u,k)=>u.lampe=[0,1,2,2,2,2][k]);\nconst M8=[")
for a,l in(('24,116',1),('78,122',2),('132,134',2),('164,134',2),('176,130',2),('180,128',2)): r('grab','{sprung:['+a,'{lampe:%d,sprung:['%l+a)
r('grab','sprung:[24,116,84,1.05]','sprung:[24,116,92,1.05]')
# --- Dillo: Punkte und Platten überall
r('grab',"[[66,128],[58,148],[74,148],[66,167]].map(([a,c])=>`<path d=\"${oval(a,c+y,4.5,4.5)}\" fill=\"${GT.F}\"/>`).join('')",
 "[[78,113],[66,130],[82,133],[57,149],[73,151],[63,170],[82,171],[152,107],[150,126],[167,124],[154,146],[172,144],[150,166],[168,165]].map(([a,c])=>`<path d=\"${oval(a,c+y,4.5,4.5)}\" fill=\"${GT.F}\"/>`).join('')+[[102,102],[106,121],[106,140],[105,159],[102,176],[123,102],[128,121],[128,140],[127,159],[124,176]].map(([a,c])=>`<path d=\"${oval(a,c+y,3.6,4.2)}\" fill=\"${GT.B}\"/>`).join('')")
r('grab',"84 ${230} H20z\" fill=\"${GT.B}\"/>","84 ${230} H20z M132 ${60+y} Q146 ${130+y} 130 230 H220 V${60+y}z\" fill=\"${GT.B}\"/>")
r('grab',"H${cx-70}z\" fill=\"${GT.B}\"/>`+[-2,20]","H${cx-70}z M${cx+20} ${cy-70} Q${cx+38} ${cy} ${cx+20} ${cy+70} H${cx+70} V${cy-70}z\" fill=\"${GT.B}\"/>`+[-2,20]")
r('grab',"+`<path d=\"${oval(cx-38,cy-16,5,5)}\"","+[[-9,-34],[-5,-12],[-5,12],[-9,34],[13,-36],[18,-12],[18,12],[13,36]].map(([a,c])=>`<path d=\"${oval(cx+a,cy+c,3.6,4.2)}\" fill=\"${GT.B}\"/>`).join('')+[[37,-24],[43,-4],[37,17]].map(([a,c])=>`<path d=\"${oval(cx+a,cy+c,5,5)}\" fill=\"${GT.F}\"/>`).join('')+`<path d=\"${oval(cx-38,cy-16,5,5)}\"")
# --- Cerby: Köpfe auseinander, eigene Hälse, Schweif nach hinten
r('stil',"d:'M10 -8 C-10 -8 -18 -22 -14 -44 L-28 -44 C-34 -16 -22 8 8 10z'","d:'M10 -8 C-16 -4 -34 -8 -40 -36 L-54 -36 C-54 0 -28 14 8 10z'")
r('stil',"f:Z.R,d:'M-22 -40","f:Z.R,t:`translate(58 ${146+y}) rotate(${o.w}) translate(-26 6)`,d:'M-22 -40")
r('stil',"zkopf(84,80+b+(o.l||0),.8,-9,l,1),zkopf(205,86+b+(o.r||0),.8,11,r,1),...zband(151,129+b,2,1.05),zkopf(148,86+b+(o.m||0),1.02,0,m)",
 "zkopf(70,90+b+(o.l||0),.76,-8,l,1),zkopf(217,91+b+(o.r||0),.76,7,r,1),...zband(148,127+b,2,1.05),zkopf(146,78+b+(o.m||0),1,0,m)")
r('stil',"{f:Z.DS,d:bein(170,156+b,...p2)},","{f:Z.DS,d:bein(170,156+b,...p2)},{f:Z.DS,d:`M50 ${104+b} L88 ${104+b} L112 ${140+b} L48 ${146+b}z`},{f:Z.DS,d:`M196 ${104+b} L226 ${108+b} C220 ${126+b} 204 ${142+b} 176 ${152+b} L160 ${122+b}z`},")
r('stil',"zkopf(86,165+b,.8,-7,l,1),zkopf(203,169+b,.8,9,r,1),zkopf(146,167+b,.94,1,m)","zkopf(80,168+b,.74,-7,l,1),zkopf(213,170+b,.74,8,r,1),zkopf(146,163+b,.94,1,m)")
r('stil',"{liegt:1,w:-14,k:[S1,S1,S1]},{liegt:1,w:-18","{liegt:1,w:12,k:[S1,S1,S1]},{liegt:1,w:8")
r('stil',"M60 180 L46 203 L72 197 L80 208 L98 198 L112 207 L126 198 L142 206 L160 196 L190 190z","M60 180 Q44 192 52 201 Q62 206 72 199 Q80 209 97 200 Q110 209 125 200 Q142 208 158 198 L190 190z")
r('stil',"M30 188 L62 172 L64 186 L78 170 L84 187 L98 173 L106 188 L118 174 L128 188 L140 172 V230 H30z","M30 188 Q44 172 62 184 Q70 170 84 183 Q94 170 106 183 Q118 171 128 184 L140 176 V230 H30z")
# --- Simba: runde Fellbüschel
i=S['stil'].index("function fell(b,w){");j=S['stil'].index("function katze(o){")
S['stil']=S['stil'][:i]+r'''function fell(b,w){const s=w*.25,F=x=>x.toFixed(1),ra=k=>{const v=Math.sin(k*127.1+11.7)*43758.5453;return v-Math.floor(v)};
 // Strähne: schmal, leicht gebogen, weich auslaufend; Ansatz x/y, Richtung in Grad, Länge, Breite
 const str=(x,y,g,l,br,bg)=>{const a=g*Math.PI/180,c=Math.cos(a),q=Math.sin(a),X=(u,v)=>`${F(x+u*c-v*q)} ${F(y+b+u*q+v*c)}`;return `M${X(-3,-br/2)} C${X(l*.4,-br*.62+bg*.2)} ${X(l*.8,bg*.55-br*.3)} ${X(l,bg-.9)} Q${X(l+1.6,bg)} ${X(l,bg+.9)} C${X(l*.7,bg*.6+br*.45)} ${X(l*.35,br*.66)} ${X(-3,br/2)}z`};
 // Umriss: oben liegt das Fell nach hinten an, an den Seiten und unten hängt es
 const rand=[];for(let i=0;i<34;i++){const t=(-18+i*226/33)*Math.PI/180,c=Math.cos(t),q=Math.sin(t),v=ra(i),g=q>.35?98+(c<0?26*-c:-32*c)+22*(v-.5):c>0?58-22*c+16*(v-.5):140+22*(v-.5)-q*14;
  rand.push(str(118+62*c,150+25*q,g+s*(q>0?.8:.3),(q>.35?21:20)+13*ra(i+50),12+5*ra(i+90),(c<0?4:-4)+3*(v-.5)))}
 const oben=[[64,146,200,24],[64,138,206,25],[70,130,212,24],[80,125,210,25],[92,123,206,26],[106,122,204,25],[120,121,203,24],[132,122,200,22]].map(([x,y,g,l],i)=>str(x,y,g+10*(ra(i+400)-.5)-s*.5,l,13,4));
 const rumpf=`M56 ${150+b} C54 ${130+b} 78 ${121+b} 104 ${121+b} C140 ${118+b} 184 ${120+b} 184 ${148+b} C184 ${170+b} 160 ${180+b} 120 ${180+b} C78 ${180+b} 56 ${172+b} 56 ${150+b}z`;
 const lage=(n,x0,x1,y,g,l,br,f,k)=>`<path d="${Array.from({length:n},(_,i)=>{const t=i/(n-1),x=x0+(x1-x0)*t;return str(x+4*(ra(i+k)-.5),y+7*(ra(i+k+9)-.5)+9*Math.pow(2*t-1,2)*(t<.5?.8:.1),g+(t<.5?16*(1-2*t):-6*t)+26*(ra(i+k+20)-.5)+s*.6,l*(.8+.45*ra(i+k+31)),br,t<.5?4:-3)}).join(' ')}" fill="${f}"/>`;
 return {f:C.F,d:[rumpf,...oben,...rand],
  innen:`<path d="M10 ${180+b} H230 V${240+b} H10z" fill="${C.S}"/>`+lage(13,46,150,186,100,-26,9,C.S,3)+lage(12,56,146,166,102,20,9,C.F,60)
   +lage(6,78,122,112,102,31,12,C.B,120)+`<path d="M74 ${100+b} H128 V${122+b} H74z" fill="${C.B}"/>`
   +`<path d="M146 ${112+b} H240 V${160+b} H146z" fill="${C.C}"/>`+lage(8,146,196,152,90,27,12,C.CS,160)+lage(9,142,198,140,92,29,11,C.C,200)
   +[[66,146,112,15],[82,150,106,16],[98,156,102,14],[134,150,98,15],[120,140,104,13]].map(([x,y,g,l])=>`<path d="${str(x,y,g,l,3.6,3)}" fill="${C.S}"/>`).join('')
   +[[78,138,118,13],[108,152,100,11]].map(([x,y,g,l])=>`<path d="${str(x,y,g,l,4,3)}" fill="${C.L}" opacity=".7"/>`).join('')
   +[[160,140,92,16],[172,146,84,15],[183,138,78,14]].map(([x,y,g,l])=>`<path d="${str(x,y,g,l,3.6,-3)}" fill="${C.CS}"/>`).join('')}}
'''+S['stil'][j:]
# --- Brie: Schenkel fließend, hintere Pfote greift um den Käse
r('brie',"tint(p.f,KA,.58)","tint(p.f,KA,p.zart||.58)")
r('brie',"...(f===MA.S?[]:[{f,d:`M${x-31}","...(f===MA.S?[]:[{zart:.17,f,d:`M${x-31}")
r('brie',"{t:V,linie:12,f:MA.S,d:`M140 ${136+b} Q152 ${138+b} ${166+kx} ${146+ky}`}","{t:V,linie:13,f:MA.S,d:`M136 ${138+b} Q158 ${134+b} ${172+kx} ${149+ky}`}")
r('brie',"{t:V,f:MA.PS,d:oval(172+kx,143+ky,9.5,7)},","")
r('brie',"{...kaese(0,0,0),t:`${V} translate(${171+kx}","{t:V,f:MA.PS,d:oval(174+kx,147+ky,10,8)},{...kaese(0,0,0),t:`${V} translate(${171+kx}")
r('stil',"function fell(b,w){","const locke=(x,y,g,l,br,bg)=>{const a=g*Math.PI/180,c=Math.cos(a),q=Math.sin(a),X=(u,v)=>`${(x+u*c-v*q).toFixed(1)} ${(y+u*q+v*c).toFixed(1)}`;return `M${X(-4,-br/2)} C${X(l*.4,-br*.62+bg*.2)} ${X(l*.8,bg*.55-br*.3)} ${X(l,bg-.9)} Q${X(l+1.6,bg)} ${X(l,bg+.9)} C${X(l*.7,bg*.6+br*.45)} ${X(l*.35,br*.66)} ${X(-4,br/2)}z`};\nfunction fell(b,w){")
# Schweif: buschig, Strähnen laufen zur Spitze
i=S['stil'].index("const sd='M12 -8");j=S['stil'].index("\n",S['stil'].index("const schwanz=",i))
S['stil']=S['stil'][:i]+r'''const M=[[-6,2],[-18,-6],[-27,-18],[-31,-32],[-33,-46],[-38,-58]],sd=['M12 -8 C-6 -6 -14 -16 -12 -34 C-10 -52 -18 -68 -42 -74 C-52 -60 -52 -36 -46 -18 C-38 4 -14 14 12 14z',
   ...M.flatMap(([x,y],i)=>{const g=[196,214,236,256,262,240][i],v=i%2*4;return [locke(x-9,y+5,g-24,25+v,13,-4),locke(x+(i>2?8:5),y-3,g+(i>3?18:22),20+v,12,4)]}),locke(-40,-66,222,26,13,-4),locke(-36,-68,246,25,13,3),locke(-44,-62,204,24,12,-4)];
 const ring=(y,h,f)=>`<path d="M-90 ${y+14} L10 ${y} V${y+h} ${[0,1,2,3,4,5,6,7].map(i=>`L${-2-i*11} ${y+h+2+i*1.6+(i%2?8:-3)}`).join(' ')} L-90 ${y+h+14}z" fill="${f}"/>`;
 const schwanz={t:`translate(${o.liegt?76:66} ${156+y}) rotate(${o.w+(o.liegt?8:0)})`,f:C.F,d:sd,innen:`<path d="M-100 -120 H20 V-64 L-14 -60 L-22 -50 L-30 -62 L-38 -48 L-46 -60 L-54 -46 L-62 -56 L-100 -48z" fill="${C.B}"/>`+ring(-34,11,C.B)+`<path d="M-14 -8 L14 -4 V30 H-60 L-36 -4z" fill="${C.S}"/>`};'''+S['stil'][j:]
# Wangen: mehrere weiche Strähnen statt drei Ecken
r('stil',"d:['M-46 -4 C-44 -28 -20 -36 4 -36 C30 -36 50 -26 50 -2 L63 9 L53 14 L58 28 L42 28 C30 38 -22 38 -34 28 L-52 28 L-48 14 L-59 9z',","d:['M-46 -4 C-44 -28 -20 -36 4 -36 C30 -36 50 -26 50 -2 C54 20 34 35 4 35 C-28 35 -50 20 -46 -4z',...[[-40,2,172,22],[-41,9,160,23],[-38,16,146,23],[-31,22,132,20],[-22,27,118,16]].flatMap(([x,y,g,l],i)=>[locke(x,y,g,l,12,-3),locke(6-x,y,180-g,l,12,3)]),")
# Liegen: dieselben Strähnen
i=S['stil'].index("{f:C.S,d:'M60 180 Q44");j=S['stil'].index(",ckopf(168,163+b",i)
S['stil']=S['stil'][:i]+r'''{f:C.F,d:['M56 186 C50 162 80 150 116 152 C164 152 194 168 192 188 C190 200 164 200 122 200 C82 200 60 200 56 186z',...[[62,168,196],[70,160,204],[84,155,204],[98,153,202],[58,178,176],[60,186,164]].map(([x,y,g],i)=>locke(x,y,g,22+i%3*3,13,3)),...Array.from({length:14},(_,i)=>locke(60+i*9,186,112-i*3+(i%3)*7,15+i%4*2,11,3))],
  innen:`<path d="M30 190 H220 V230 H30z" fill="${C.S}"/><path d="${Array.from({length:11},(_,i)=>locke(56+i*10,190,-72+(i%3)*9,15+i%4*3,9,2)).join(' ')}" fill="${C.S}"/><path d="${[82,92,102,112,122].map((x,i)=>locke(x,152,102+i%2*8,22+i%3*4,12,3)).join(' ')}" fill="${C.B}"/>`}'''+S['stil'][j:]
S['stil']=S['stil'].replace('translate(58 ${146+y}) rotate(${o.w})','translate(60 ${146+y}) rotate(${o.w<0?o.w*.45:o.w})').replace('rotate(${o.w+(o.liegt?8:0)})','rotate(${o.liegt?o.w+8:o.w<0?o.w*.7:o.w})')
# Halsband je vorderem Kopf: folgt der Neigung und wölbt sich um den Hals
r('stil',"function zerberus(o){","const reif=(x,y,g)=>{const t=`translate(${x} ${y}) rotate(${g}) scale(.84) translate(3 32)`;return [{s:.84,t,f:'#e9e2f2',d:['M-21 8 L-17 25 L-7 14z','M-5 14 L2 31 L9 14z','M11 14 L21 25 L25 8z']},{s:.84,t,f:Z.R,d:'M-31 -12 Q0 10 31 -12 L30 3 Q0 25 -30 3z',innen:`<path d=\"M-34 -2 Q0 20 34 -2 V30 H-34z\" fill=\"${Z.RS}\"/>`}]};\nfunction zerberus(o){")
# --- Cerby: der hintere Kopf lunzt zwischen den vorderen hervor
def cerby(t,koepfe,hals):
    i=t.index("zkopf(70,90+b");j=t.index("])}",i);t=t[:i]+koepfe+t[j:]
    i=t.index("{f:Z.DS,d:`M50 ${104+b}");j=t.index("{f:Z.F,d:[`M44",i) if "{f:Z.F,d:[`M44" in t[i:] else t.index("\n",i)
    t=t[:i]+hals+t[j:]
    return t
S['stil']=cerby(S['stil'],"...reif(149,77+b+(o.m||0)*1.6,0),zkopf(149,74+b+(o.m||0)*1.6,.9,0,m,1),...reif(100,115+b+(o.l||0),-13),...reif(198,115+b+(o.r||0),13),zkopf(100,115+b+(o.l||0),.84,-13,l),zkopf(198,115+b+(o.r||0),.84,13,r)","{f:Z.DS,d:`M132 ${80+b} H174 L180 ${140+b} H122z`},\n  ")
for n,t in S.items(): open(f'neu5/{n}.js','w',encoding='utf-8').write(t)
P={n:subprocess.Popen(['node',f'neu5/{n}.js'],stderr=subprocess.PIPE,text=True) for n in S}
for n,q in P.items(): print(n,q.wait(),q.stderr.read()[-500:])
