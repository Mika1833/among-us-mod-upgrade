// Zerberus und Katze im Stil der Haustiere aus dem Spiel: dicke farbige Kontur, zwei Farbtöne, wenig Details, leicht krumme Linien.
// 14 Bilder zu je 288x224, Mitte x=152 (viewBox beginnt bei -24), Boden bei y=211
const {chromium}=require('playwright');let n=0;
const oval=(x,y,a,b)=>`M${x-a} ${y} a${a} ${b} 0 1 0 ${2*a} 0 a${a} ${b} 0 1 0 ${-2*a} 0z`;
const AUSSEN=13.5,INNEN=4.6;
// Teile: {d, f, t:transform, innen: Zeichnung im Teil, drauf: Zeichnung darüber, frei: ohne Innenkontur}
const tint=(f,K,k)=>/^#[0-9a-f]{6}$/i.test(f)?'#'+[1,3,5].map(i=>Math.round(parseInt(f.substr(i,2),16)*(1-k)+parseInt(K.substr(i,2),16)*k).toString(16).padStart(2,'0')).join(''):K;
function bild(KA,teile){
 const s=(p,b,K1)=>{const K=K1||KA;return (Array.isArray(p.d)?p.d:[p.d]).map(d=>`<path d="${d}" fill="${K}" stroke="${K}" stroke-width="${b*2/(p.s||1)}" stroke-linejoin="round" stroke-linecap="round"/>`).join('')};
 const g=(p,x)=>`<g transform="${p.t||''}">${x}</g>`;
 let o=teile.map(p=>g(p,s(p,p.duenn?AUSSEN*.45:AUSSEN))).join('');
 let unter='';const alles=p=>(Array.isArray(p.d)?p.d:p.d.split(/(?<=z) (?=M)/)).map(d=>`<path d="${d}" transform="${p.t||''}"/>`).join('');
 for(const p of teile){{const u='u'+(n++);if(unter)o+=`<clipPath id="${u}">${unter}</clipPath><g clip-path="url(#${u})">${g(p,s(p,3,tint(p.f,KA,.58)))}</g>`;if(!p.linie)unter+=alles(p)}
 const id='k'+(n++),ds=Array.isArray(p.d)?p.d:[p.d];
  o+=g(p,''+`<clipPath id="${id}">${ds.map(d=>`<path d="${d}"/>`).join('')}</clipPath><g clip-path="url(#${id})"><rect x="-300" y="-300" width="900" height="900" fill="${p.f}"/>${p.innen||''}</g>${p.drauf||''}`)}
 return `<g filter="url(#krumm)">${o}</g>`}
const bein=(x,y,dx,hub)=>{const a=x+dx,b=201-hub;return `M${x-13} ${y} L${a-11} ${b-8} Q${a-11} ${b} ${a-4} ${b} L${a+8} ${b} Q${a+16} ${b} ${a+14} ${b-8} L${a+10} ${b-14} L${x+12} ${y}z`};
const welle=(y,f)=>`<path d="M-20 ${y+2} Q0 ${y-7} 24 ${y} T64 ${y+2} T104 ${y-1} T144 ${y+3} T184 ${y-6} T224 ${y-10} V260 H-20z" fill="${f}"/>`;
const GLANZ=new Set(['#9280b3','#ffc98a','#f3c27c','#fffbe0','#fff1b8','#dbe5ea','#ffd9c2','#f3a98f','#ece8f4','#bda491','#93aae0','#9d89a8','#ffd994','#fff0a8','#808000','#00ff00']);
const strich=(d,f,w)=>GLANZ.has(f)&&w>=5?`<g fill="none" stroke="${f}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke-width="${w*.85}" stroke-dasharray="14 9 4 9 1 90"/><path d="${d}" transform="translate(6 7)" stroke-width="${w*.62}" stroke-dasharray="0 5 9 90"/></g>`:`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const s0=[[0,0],[0,0],[0,0],[0,0]];
const L1=[[12,0],[-11,8],[-11,9],[13,0]],L2=[[2,0],[0,13],[0,13],[2,0]],L3=[[-11,9],[13,0],[13,0],[-11,8]],L4=[[0,13],[2,0],[2,0],[0,13]];

// ------------------------------------------------ Zerberus
const Z={K:'#150b22',F:'#665389',S:'#33244e',L:'#9280b3',R:'#c9293a',RS:'#861528',G:'#ffc52e',D:'#4c3d66',DS:'#30234a'};
function zkopf(x,y,s,rot,a,hinten){const f=hinten?Z.D:Z.F,sch=hinten?Z.DS:Z.S,o=a.o||0;let auge='';
 for(const e of [-11,19])auge+=a.a==='zu'?strich(`M${e-8} -3 q8 8 16 0`,Z.K,6):a.a==='froh'?strich(`M${e-8} 1 q8 -12 16 0`,Z.K,6)
  :a.a==='weit'?`<path d="${oval(e,-4,11,13.5)}" fill="${Z.G}"/><path d="${oval(e+2,-3,4,5)}" fill="${Z.K}"/><path d="${oval(e+4,-7,2.2,2.6)}" fill="#fff"/>`
  :`<path d="${oval(e,-3,9,a.a==='trau'?8:11)}" fill="${Z.G}"/><path d="${oval(e+3,-1,4.5,a.a==='trau'?5:7)}" fill="${Z.K}"/>`+(a.a==='trau'?strich(`M${e-12} ${e<0?-6:-16} L${e+11} ${e<0?-16:-6}`,Z.K,6):`<path d="${oval(e+5,-5,2,2.4)}" fill="#fff"/>`);
 const maul=a.m==='zunge'?`<path d="M5 22 h13 v8 q-1 8 -7 8 q-6 0 -6 -8z" fill="#f0719b" stroke="${Z.K}" stroke-width="5" stroke-linejoin="round"/>`+strich('M-2 21 Q12 26 26 20',Z.K,5)
  :a.m==='trau'?strich('M2 27 Q12 18 22 27',Z.K,5):a.m==='auf'?`<path d="${oval(13,26,7,6)}" fill="${Z.RS}" stroke="${Z.K}" stroke-width="5"/>`
  :strich('M-2 21 Q12 27 26 20',Z.K,5)+`<path d="M1 23 l4 9 l5 -7z M15 25 l4 8 l4 -10z" fill="#fff"/>`;
 return {s,t:`translate(${x} ${y}) rotate(${rot}) scale(${s})`,f,
  d:['M-34 2 C-36 -26 -14 -33 4 -33 C28 -33 40 -20 39 2 C39 24 26 34 5 34 C-18 34 -33 24 -34 2z',`M-32 -6 L${-35-o} ${-54+o*1.7} L-2 -28z`,`M10 -28 L${36+o} ${-54+o*1.7} L38 -4z`],
  innen:`<path d="M-24 -24 L${-31-o*.9} ${-44+o*1.5} L-12 -30z M20 -30 L${33+o*.9} ${-44+o*1.5} L32 -22z" fill="${Z.R}"/><path d="M-44 10 Q-30 24 -8 22 T30 14 T50 -4 V60 H-44z" fill="${sch}"/>`+(hinten?'':strich('M-23 -14 Q-17 -24 -7 -26',Z.L,5)),
  drauf:`<path d="${oval(14,12,8,5.5)}" fill="${Z.K}"/>${auge}${maul}`}}
const zband=(x,y,rot,s)=>[{s,t:`translate(${x} ${y}) rotate(${rot}) scale(${s})`,f:'#e9e2f2',d:['M-24 3 l7 17 l8 -17z','M-7 3 l8 18 l8 -18z','M11 3 l8 17 l7 -17z']},{s,t:`translate(${x} ${y}) rotate(${rot}) scale(${s})`,f:Z.R,d:'M-27 -7 Q0 -1 27 -7 L27 6 Q0 12 -27 6z',innen:`<path d="M-30 2 Q0 9 30 2 V20 H-30z" fill="${Z.RS}"/>`}];
function zerberus(o){const b=o.b||0,[l,m,r]=o.k,y=o.liegt?46:b;
 const schwanz=[{t:`translate(58 ${146+y}) rotate(${o.w})`,f:Z.S,d:'M10 -8 C-10 -8 -18 -22 -14 -44 L-28 -44 C-34 -16 -22 8 8 10z'},
  {t:`translate(58 ${146+y}) rotate(${o.w})`,f:Z.R,d:'M-22 -40 C-42 -48 -36 -66 -38 -84 C-28 -78 -22 -72 -20 -64 C-14 -68 -12 -74 -14 -80 C4 -64 4 -44 -22 -40z',innen:`<path d="M-21 -40 C-32 -48 -25 -58 -24 -65 C-11 -55 -9 -44 -21 -40z" fill="${Z.G}"/>`}];
 if(o.liegt)return bild(Z.K,[...schwanz,{f:Z.F,d:['M48 184 C42 156 74 144 118 146 C168 146 204 164 202 186 C201 202 180 201 124 201 C76 201 52 202 48 184z'],innen:welle(182,Z.S)+strich('M66 166 Q78 155 94 153',Z.L,6)},
  zkopf(86,165+b,.8,-7,l,1),zkopf(203,169+b,.8,9,r,1),zkopf(146,167+b,.94,1,m)]);
 const [p1,p2,p3,p4]=o.p;
 return bild(Z.K,[...schwanz,{f:Z.DS,d:bein(92,160+b,...p1)},{f:Z.DS,d:bein(170,156+b,...p2)},
  {f:Z.F,d:[`M44 ${150+b} C42 ${122+b} 72 ${112+b} 104 ${115+b} C140 ${108+b} 186 ${108+b} 186 ${142+b} C188 ${172+b} 160 ${176+b} 142 ${175+b} C118 ${171+b} 100 ${172+b} 82 ${176+b} C58 ${179+b} 44 ${172+b} 44 ${150+b}z`,bein(64,160+b,...p3),bein(144,160+b,...p4)],innen:welle(158+b,Z.S)+strich(`M60 ${138+b} Q68 ${125+b} 84 ${123+b}`,Z.L,6)},
  zkopf(84,80+b+(o.l||0),.8,-9,l,1),zkopf(205,86+b+(o.r||0),.8,11,r,1),...zband(151,129+b,2,1.05),zkopf(148,86+b+(o.m||0),1.02,0,m)])}

// ------------------------------------------------ Katze
const C={K:'#331105',F:'#f6892b',S:'#b8481a',L:'#ffc98a',B:'#6a3018',BS:'#45190c',C:'#ffd6a0',CS:'#d9925a',G:'#7ed348',P:'#f0839b'};
function ckopf(x,y,rot,a){const o=a.o||0;let auge='';
 for(const e of [-17,21])auge+=a.a==='zu'?strich(`M${e-9} 1 q9 8 18 0`,C.K,6):a.a==='froh'?strich(`M${e-9} 5 q9 -13 18 0`,C.K,6)
  :a.a==='weit'?`<path d="${oval(e,0,13,15.5)}" fill="${C.G}"/><path d="${oval(e+2,1,4,7)}" fill="${C.K}"/><path d="${oval(e+4,-4,2.6,3.2)}" fill="#fff"/>`
  :`<path d="${oval(e,1,10.5,a.a==='trau'?9:13)}" fill="${C.G}"/><path d="${oval(e+3,3,5,a.a==='trau'?6:9)}" fill="${C.K}"/>`+(a.a==='trau'?strich(`M${e-13} ${e<0?-5:-16} L${e+12} ${e<0?-16:-5}`,C.K,6):`<path d="${oval(e+5,-3,2.4,3)}" fill="#fff"/>`);
 const maul=a.m==='trau'?strich('M-1 30 Q8 20 17 30',C.K,5):a.m==='auf'?`<path d="${oval(8,28,6.5,6)}" fill="#8e1f2c" stroke="${C.K}" stroke-width="5"/>`:strich('M-6 22 Q1 30 8 22 Q15 30 22 22',C.K,5);
 return {t:`translate(${x} ${y}) rotate(${rot})`,f:C.F,
  d:['M-46 -4 C-44 -28 -20 -36 4 -36 C30 -36 50 -26 50 -2 L63 9 L53 14 L58 28 L42 28 C30 38 -22 38 -34 28 L-52 28 L-48 14 L-59 9z',`M-46 -4 Q-52 -32 ${-45-o} ${-57+o*1.6} L-4 -30z`,`M12 -30 L${51+o} ${-57+o*1.6} Q58 -32 50 -2z`],
  innen:`<path d="M-70 -70 H-4 L-6 -26 L-16 -16 L-24 -18 L-34 -4 L-70 0z" fill="${C.B}"/><path d="M4 -40 h22 l-5 16 l-6 -5 l-5 9z" fill="${C.B}"/>
   <path d="M-37 -20 L${-39-o*.9} ${-43+o*1.4} L-18 -30z M25 -31 L${45+o*.9} ${-43+o*1.4} L43 -18z" fill="${C.P}"/>
   <path d="M-64 14 Q-44 26 -24 22 T20 24 T54 6 L70 0 V50 H-64z" fill="${C.S}"/><path d="M-18 22 Q-14 10 8 10 Q30 10 34 21 Q30 36 8 37 Q-16 36 -18 22z" fill="${C.C}"/>`,
  drauf:`<path d="M1 11 h14 l-7 8z" fill="${C.K}"/>${auge}${maul}`}}
// Zotteln entlang einer Linie: [x, y der Spitze] im Wechsel mit den Kerben dazwischen
const zotteln=(x0,x1,y,h,n,oben)=>{const w=(x1-x0)/n;let d=`M${x0} ${oben} L${x0} ${y}`;for(let i=0;i<n;i++){const a=x0+i*w,t=h*(i%2?.72:1);d+=` Q${a+w*.1} ${y+t*.7} ${a+w*.3} ${y+t} Q${a+w*.75} ${y+t*.6} ${a+w} ${y}`}return d+` L${x1} ${oben}z`};
// Langes Fell: Strähnen verschieden lang, in verschiedene Richtungen, Bauch hängt in der Mitte durch
const straehnen=(P,k=.0)=>{let d='';for(let i=1;i<P.length;i++){const [x0,y0]=P[i-1],[x,y]=P[i],mx=(x0+x)/2,my=(y0+y)/2,dx=x-x0,dy=y-y0,q=i%2?.2:-.16;d+=` Q${(mx-dy*q).toFixed(1)} ${(my+dx*q).toFixed(1)} ${x} ${y}`}return d};
function fell(b,w){const s=w*.3,CX=117,CY=151,N=14,Z=[26,34,22,30,36,24,32,27,35,25,34,28,36,26];
 // Zacken rund um den Körper, jede zeigt nach außen und etwas zum Schwanz hin; unten kürzer, damit nichts durchhängt
 const P=[];for(let i=0;i<=N;i++){const a=(-28+i*250/N)*Math.PI/180,c=Math.cos(a),q=Math.sin(a),e=a+(125/N+2.5)*Math.PI/180,l=Z[i%14]*(q>.75?.6:q<0?.85:1);
  P.push([CX+66*c,CY+30*q+b,CX+(66+l)*Math.cos(e)+s*Math.cos(e),CY+(30+l)*Math.sin(e)+b])}
 let d=`M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;for(let i=0;i<N;i++){const [x,y,u,v]=P[i],[p,r]=P[i+1];d+=` Q${((x+u)/2+(v-y)*.12).toFixed(1)} ${((y+v)/2-(u-x)*.12).toFixed(1)} ${u.toFixed(1)} ${v.toFixed(1)} Q${((p+u)/2+(v-r)*.1).toFixed(1)} ${((r+v)/2-(u-p)*.1).toFixed(1)} ${p.toFixed(1)} ${r.toFixed(1)}`}
 const zack=(x0,x1,n,y,h)=>Array.from({length:n},(_,i)=>{const x=x0+(x1-x0)*i/n,k=(x1-x0)/n;return `L${x.toFixed(1)} ${y+b+(i%3)*2} L${(x+k*(x<117?.75:.25)).toFixed(1)} ${y+b-h*(i%2?.7:1)}`}).join(' ');
 return {f:C.F,d:d+` L70 ${133+b} L66 ${117+b} L80 ${126+b} L84 ${112+b} L96 ${124+b} L102 ${111+b} L112 ${123+b} L122 ${113+b} L130 ${125+b}z`,
  innen:`<path d="M72 ${104+b} H128 L118 ${146+b} L107 ${139+b} L95 ${153+b} L86 ${137+b}z" fill="${C.B}"/><path d="M10 ${230+b} L20 ${168+b} ${zack(30,214,13,177,17)} L230 ${170+b} V${230+b}z" fill="${C.S}"/>`
   +`<path d="M146 ${112+b} L152 ${136+b} L140 ${143+b} L151 ${153+b} L138 ${164+b} L151 ${170+b} L141 ${184+b} L152 ${186+b} L148 ${215+b} H240 V${112+b}z" fill="${C.C}"/><path d="M146 ${215+b} L153 ${186+b} L162 ${176+b} L166 ${186+b} L178 ${168+b} L181 ${181+b} L192 ${158+b} L196 ${168+b} L214 ${140+b} V${230+b}z" fill="${C.CS}"/>`
   +[[164,146,8,7],[176,154,10,4],[186,140,10,-3],[130,160,-3,11],[112,162,-7,10],[92,164,-10,7],[72,152,-12,3],[74,138,-10,-5]].map(([x,y,dx,dy])=>strich(`M${x} ${y+b} q${dx*.6} ${dy*.2} ${dx} ${dy}`,x>145?C.CS:C.S,4)).join('')}}
function katze(o){const b=o.b||0,y=o.liegt?28:b;
 const sd='M12 -8 C-6 -6 -16 -16 -12 -34 C-8 -50 -10 -72 -40 -86 L-38 -74 L-56 -70 L-48 -56 L-62 -46 L-50 -36 L-58 -20 L-42 -16 C-36 4 -14 14 12 14z';
 const schwanz={t:`translate(66 ${156+y}) rotate(${o.w})`,f:C.F,d:sd,innen:`<path d="M-80 -100 H10 V-64 L-14 -56 L-26 -62 L-40 -50 L-80 -58z" fill="${C.B}"/><path d="M-80 -30 L-44 -34 L-30 -26 L0 -34 V-20 L-28 -12 L-44 -20 L-80 -12z" fill="${C.B}"/><path d="M-20 -14 L14 -4 V30 H-46 L-36 -10z" fill="${C.S}"/>`};
 if(o.liegt)return bild(C.K,[schwanz,{f:C.S,d:'M60 180 L46 203 L72 197 L80 208 L98 198 L112 207 L126 198 L142 206 L160 196 L190 190z'},{f:C.F,d:'M56 186 C50 162 80 150 116 152 C164 152 194 168 192 188 C190 202 164 201 122 201 C82 201 60 202 56 186z',innen:`<path d="M78 140 H124 L118 162 L104 158 L96 168z" fill="${C.B}"/>`+`<path d="M30 188 L62 172 L64 186 L78 170 L84 187 L98 173 L106 188 L118 174 L128 188 L140 172 V230 H30z" fill="${C.S}"/><path d="M30 198 L60 188 L66 199 L82 189 L92 200 L106 190 L118 200 L132 190 L150 200 V230 H30z" fill="${C.BS}" opacity=".35"/>`+strich('M66 174 Q70 164 80 160',C.L,5)},ckopf(168,163+b,4,o.k)]);
 const [p1,p2,p3,p4]=o.p;
 return bild(C.K,[schwanz,{f:C.S,d:bein(96,170+b,...p1)},{f:C.BS,d:bein(170,168+b,...p2)},
  {f:C.F,d:[`M54 ${162+b} C52 ${136+b} 78 ${128+b} 106 ${131+b} C140 ${126+b} 186 ${126+b} 186 ${154+b} C187 ${178+b} 160 ${182+b} 142 ${181+b} C120 ${177+b} 104 ${178+b} 88 ${181+b} C66 ${184+b} 54 ${178+b} 54 ${162+b}z`,bein(72,170+b,...p3),bein(146,170+b,...p4)],
   innen:`<path d="M78 ${120+b} H124 L118 ${146+b} L106 ${141+b} L96 ${152+b}z" fill="${C.B}"/>`+welle(166+b,C.S)+`<path d="M150 ${120+b} H200 L190 ${158+b} L180 ${153+b} L171 ${170+b} L163 ${156+b} L152 ${160+b}z" fill="${C.C}"/>`+strich(`M64 ${151+b} Q67 ${142+b} 76 ${139+b}`,C.L,5)},
  fell(b,o.w||0),
  ckopf(170,95+b+(o.m||0),0,o.k)])}

const N={},T={m:'zunge'},Zu={a:'zu'},FR={a:'froh',m:'zunge',o:5},FT={a:'froh',o:5},S1={a:'trau',m:'trau',o:11},S2={a:'zu',m:'trau',o:11},A={a:'weit',m:'auf',o:9};
const ZB=[{w:0,p:s0,k:[N,T,N]},{w:10,b:2,p:s0,k:[N,T,N],l:-1},{w:0,b:3,p:s0,k:[Zu,T,N],r:1},{w:-6,b:1,p:s0,k:[N,Zu,Zu]},
 {w:7,b:-3,p:L1,k:[N,T,N],l:2},{w:-3,b:1,p:L2,k:[N,T,N],r:2},{w:-7,b:-3,p:L3,k:[N,T,N],r:2},{w:4,b:1,p:L4,k:[N,T,N],l:2},
 {liegt:1,w:-14,k:[S1,S1,S1]},{liegt:1,w:-18,b:3,k:[S1,S2,S1]},{w:-8,b:3,p:s0,k:[A,A,A]},{w:-12,b:5,p:s0,k:[A,A,A],l:2,r:-2},
 {w:12,b:4,p:s0,k:[FT,FR,FT],l:-3,r:2},{w:-8,b:2,p:s0,k:[FT,FR,FT],l:2,r:-3}];
const CB=[{w:0,p:s0,k:N},{w:7,b:2,p:s0,k:N},{w:-2,b:3,p:s0,k:N},{w:-6,b:1,p:s0,k:Zu},
 {w:7,b:-3,p:L1,k:N},{w:-3,b:1,p:L2,k:N},{w:-7,b:-3,p:L3,k:N},{w:4,b:1,p:L4,k:N},
 {liegt:1,w:-16,k:S1},{liegt:1,w:-20,b:2,k:S2},{w:10,b:2,p:s0,k:A},{w:14,b:4,p:s0,k:A},{w:12,b:3,p:s0,k:FT},{w:-7,b:1,p:s0,k:FT,m:2}];

const A8=[0,1,2,3,4,5,6,7],si=(k,m=1,v=0)=>Math.sin((k/8*m+v)*2*Math.PI),co=(k,m=1,v=0)=>Math.cos((k/8*m+v)*2*Math.PI);
// Schritt: halbe Runde am Boden nach hinten, halbe Runde angehoben nach vorn
const schritt=(k,v,w=12,h=13)=>{const t=(k/8+v)%1;if(t<.5)return [w-4*w*t,0];const s=(t-.5)*2;return [-w+2*w*s,h*Math.sin(Math.PI*s)]};
const gang=(k,w,h)=>[schritt(k,0,w,h),schritt(k,.5,w,h),schritt(k,.5,w,h),schritt(k,0,w,h)],wipp=(k,h=2)=>-1-h*co(k,2,.12);
async function malen(L){const b=await chromium.launch();
 for(const [name,B] of L){const z=Math.ceil(B.length/7),p=await b.newPage({viewport:{width:2016,height:z*224},deviceScaleFactor:2});
  const f=i=>`<svg width="288" height="224" viewBox="-24 0 288 224" style="display:block"><filter id="krumm${i}" filterUnits="userSpaceOnUse" x="-80" y="-80" width="440" height="420"><feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter><g transform="translate(${128*.06} ${211-216*.94}) scale(.94)">${B[i]().replaceAll('#krumm','#krumm'+i)}</g></svg>`;
  await p.setContent(`<body style="margin:0;background:transparent;display:grid;grid-template-columns:repeat(7,288px);grid-auto-rows:224px;align-content:start">`+B.map((_,i)=>f(i)).join(''));
  await p.screenshot({path:`${__dirname}/${name}.png`,omitBackground:true});await p.close()}
 await b.close()}

const zk=(k,a,z)=>[a===1||a===3?Zu:N,a===2||a===3?Zu:T,a===3?Zu:N];
const Z8=[...A8.map(k=>({w:9*si(k),b:1.5-1.5*co(k),l:-si(k),r:si(k,1,.2),m:-.8*co(k,1,.1),p:s0,k:zk(k,k===4?1:k===7?3:0)})),
 ...A8.map(k=>({w:8*si(k),b:wipp(k),l:1.5*si(k,2),r:-1.5*si(k,2),p:gang(k),k:[N,T,N]})),
 ...A8.map(k=>({w:15*si(k,2),b:2-2*co(k,2),l:3*si(k),r:-3*si(k),m:2*co(k,1),p:s0,k:[FT,FR,FT]})),ZB[8],ZB[9],ZB[10],ZB[11]];
const C8=[...A8.map(k=>({w:8*si(k),b:1.5-1.5*co(k),m:-.7*co(k,1,.1),p:s0,k:k===5?Zu:N})),
 ...A8.map(k=>({w:8*si(k),b:wipp(k),m:si(k,2),p:gang(k),k:N})),
 ...A8.map(k=>({w:13*si(k),b:2-2*co(k),m:2*si(k,1,.15),p:s0,k:FT})),CB[8],CB[9],CB[10],CB[11]];
malen([['Zerberus',Z8.map(v=>()=>zerberus(v))],['Katze',C8.map(v=>()=>katze(v))]]);
