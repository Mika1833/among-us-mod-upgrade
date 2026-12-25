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
const reif=(x,y,g)=>{const t=`translate(${x} ${y}) rotate(${g}) scale(.84) translate(3 32)`;return [{s:.84,t,f:'#e9e2f2',d:['M-21 8 L-17 25 L-7 14z','M-5 14 L2 31 L9 14z','M11 14 L21 25 L25 8z']},{s:.84,t,f:Z.R,d:'M-31 -12 Q0 10 31 -12 L30 3 Q0 25 -30 3z',innen:`<path d="M-34 -2 Q0 20 34 -2 V30 H-34z" fill="${Z.RS}"/>`}]};
function zerberus(o){const b=o.b||0,[l,m,r]=o.k,y=o.liegt?46:b;
 const schwanz=[{t:`translate(60 ${146+y}) rotate(${o.w<0?o.w*.45:o.w})`,f:Z.S,d:'M10 -8 C-16 -4 -34 -8 -40 -36 L-54 -36 C-54 0 -28 14 8 10z'},
  {t:`translate(60 ${146+y}) rotate(${o.w<0?o.w*.45:o.w})`,f:Z.R,t:`translate(60 ${146+y}) rotate(${o.w<0?o.w*.45:o.w}) translate(-26 6)`,d:'M-22 -40 C-42 -48 -36 -66 -38 -84 C-28 -78 -22 -72 -20 -64 C-14 -68 -12 -74 -14 -80 C4 -64 4 -44 -22 -40z',innen:`<path d="M-21 -40 C-32 -48 -25 -58 -24 -65 C-11 -55 -9 -44 -21 -40z" fill="${Z.G}"/>`}];
 if(o.liegt)return bild(Z.K,[...schwanz,{f:Z.F,d:['M48 184 C42 156 74 144 118 146 C168 146 204 164 202 186 C201 202 180 201 124 201 C76 201 52 202 48 184z'],innen:welle(182,Z.S)+strich('M66 166 Q78 155 94 153',Z.L,6)},
  zkopf(80,168+b,.74,-7,l,1),zkopf(213,170+b,.74,8,r,1),zkopf(146,163+b,.94,1,m)]);
 const [p1,p2,p3,p4]=o.p;
 return bild(Z.K,[...schwanz,{f:Z.DS,d:bein(92,160+b,...p1)},{f:Z.DS,d:bein(170,156+b,...p2)},{f:Z.DS,d:`M132 ${80+b} H174 L180 ${140+b} H122z`},
  {f:Z.F,d:[`M44 ${150+b} C42 ${122+b} 72 ${112+b} 104 ${115+b} C140 ${108+b} 186 ${108+b} 186 ${142+b} C188 ${172+b} 160 ${176+b} 142 ${175+b} C118 ${171+b} 100 ${172+b} 82 ${176+b} C58 ${179+b} 44 ${172+b} 44 ${150+b}z`,bein(64,160+b,...p3),bein(144,160+b,...p4)],innen:welle(158+b,Z.S)+strich(`M60 ${138+b} Q68 ${125+b} 84 ${123+b}`,Z.L,6)},
  ...reif(149,77+b+(o.m||0)*1.6,0),zkopf(149,74+b+(o.m||0)*1.6,.9,0,m,1),...reif(100,115+b+(o.l||0),-13),...reif(198,115+b+(o.r||0),13),zkopf(100,115+b+(o.l||0),.84,-13,l),zkopf(198,115+b+(o.r||0),.84,13,r)])}

// ------------------------------------------------ Katze
const C={K:'#331105',F:'#f6892b',S:'#b8481a',L:'#ffc98a',B:'#6a3018',BS:'#45190c',C:'#ffd6a0',CS:'#d9925a',G:'#7ed348',P:'#f0839b'};
function ckopf(x,y,rot,a){const o=a.o||0;let auge='';
 for(const e of [-17,21])auge+=a.a==='zu'?strich(`M${e-9} 1 q9 8 18 0`,C.K,6):a.a==='froh'?strich(`M${e-9} 5 q9 -13 18 0`,C.K,6)
  :a.a==='weit'?`<path d="${oval(e,0,13,15.5)}" fill="${C.G}"/><path d="${oval(e+2,1,4,7)}" fill="${C.K}"/><path d="${oval(e+4,-4,2.6,3.2)}" fill="#fff"/>`
  :`<path d="${oval(e,1,10.5,a.a==='trau'?9:13)}" fill="${C.G}"/><path d="${oval(e+3,3,5,a.a==='trau'?6:9)}" fill="${C.K}"/>`+(a.a==='trau'?strich(`M${e-13} ${e<0?-5:-16} L${e+12} ${e<0?-16:-5}`,C.K,6):`<path d="${oval(e+5,-3,2.4,3)}" fill="#fff"/>`);
 const maul=a.m==='trau'?strich('M-1 30 Q8 20 17 30',C.K,5):a.m==='auf'?`<path d="${oval(8,28,6.5,6)}" fill="#8e1f2c" stroke="${C.K}" stroke-width="5"/>`:strich('M-6 22 Q1 30 8 22 Q15 30 22 22',C.K,5);
 return {t:`translate(${x} ${y}) rotate(${rot})`,f:C.F,
  d:['M-46 -4 C-44 -28 -20 -36 4 -36 C30 -36 50 -26 50 -2 C54 20 34 35 4 35 C-28 35 -50 20 -46 -4z',...[[-40,2,172,22],[-41,9,160,23],[-38,16,146,23],[-31,22,132,20],[-22,27,118,16]].flatMap(([x,y,g,l],i)=>[locke(x,y,g,l,12,-3),locke(6-x,y,180-g,l,12,3)]),`M-46 -4 Q-52 -32 ${-45-o} ${-57+o*1.6} L-4 -30z`,`M12 -30 L${51+o} ${-57+o*1.6} Q58 -32 50 -2z`],
  innen:`<path d="M-70 -70 H-4 L-6 -26 L-16 -16 L-24 -18 L-34 -4 L-70 0z" fill="${C.B}"/><path d="M4 -40 h22 l-5 16 l-6 -5 l-5 9z" fill="${C.B}"/>
   <path d="M-37 -20 L${-39-o*.9} ${-43+o*1.4} L-18 -30z M25 -31 L${45+o*.9} ${-43+o*1.4} L43 -18z" fill="${C.P}"/>
   <path d="M-64 14 Q-44 26 -24 22 T20 24 T54 6 L70 0 V50 H-64z" fill="${C.S}"/><path d="M-18 22 Q-14 10 8 10 Q30 10 34 21 Q30 36 8 37 Q-16 36 -18 22z" fill="${C.C}"/>`,
  drauf:`<path d="M1 11 h14 l-7 8z" fill="${C.K}"/>${auge}${maul}`}}
// Zotteln entlang einer Linie: [x, y der Spitze] im Wechsel mit den Kerben dazwischen
const zotteln=(x0,x1,y,h,n,oben)=>{const w=(x1-x0)/n;let d=`M${x0} ${oben} L${x0} ${y}`;for(let i=0;i<n;i++){const a=x0+i*w,t=h*(i%2?.72:1);d+=` Q${a+w*.1} ${y+t*.7} ${a+w*.3} ${y+t} Q${a+w*.75} ${y+t*.6} ${a+w} ${y}`}return d+` L${x1} ${oben}z`};
// Langes Fell: Strähnen verschieden lang, in verschiedene Richtungen, Bauch hängt in der Mitte durch
const straehnen=(P,k=.0)=>{let d='';for(let i=1;i<P.length;i++){const [x0,y0]=P[i-1],[x,y]=P[i],mx=(x0+x)/2,my=(y0+y)/2,dx=x-x0,dy=y-y0,q=i%2?.2:-.16;d+=` Q${(mx-dy*q).toFixed(1)} ${(my+dx*q).toFixed(1)} ${x} ${y}`}return d};
const locke=(x,y,g,l,br,bg)=>{const a=g*Math.PI/180,c=Math.cos(a),q=Math.sin(a),X=(u,v)=>`${(x+u*c-v*q).toFixed(1)} ${(y+u*q+v*c).toFixed(1)}`;return `M${X(-4,-br/2)} C${X(l*.4,-br*.62+bg*.2)} ${X(l*.8,bg*.55-br*.3)} ${X(l,bg-.9)} Q${X(l+1.6,bg)} ${X(l,bg+.9)} C${X(l*.7,bg*.6+br*.45)} ${X(l*.35,br*.66)} ${X(-4,br/2)}z`};
function fell(b,w){const s=w*.25,F=x=>x.toFixed(1),ra=k=>{const v=Math.sin(k*127.1+11.7)*43758.5453;return v-Math.floor(v)};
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
function katze(o){const b=o.b||0,y=o.liegt?28:b;
 const M=[[-6,2],[-18,-6],[-27,-18],[-31,-32],[-33,-46],[-38,-58]],sd=['M12 -8 C-6 -6 -14 -16 -12 -34 C-10 -52 -18 -68 -42 -74 C-52 -60 -52 -36 -46 -18 C-38 4 -14 14 12 14z',
   ...M.flatMap(([x,y],i)=>{const g=[196,214,236,256,262,240][i],v=i%2*4;return [locke(x-9,y+5,g-24,25+v,13,-4),locke(x+(i>2?8:5),y-3,g+(i>3?18:22),20+v,12,4)]}),locke(-40,-66,222,26,13,-4),locke(-36,-68,246,25,13,3),locke(-44,-62,204,24,12,-4)];
 const ring=(y,h,f)=>`<path d="M-90 ${y+14} L10 ${y} V${y+h} ${[0,1,2,3,4,5,6,7].map(i=>`L${-2-i*11} ${y+h+2+i*1.6+(i%2?8:-3)}`).join(' ')} L-90 ${y+h+14}z" fill="${f}"/>`;
 const schwanz={t:`translate(${o.liegt?76:66} ${156+y}) rotate(${o.liegt?o.w+8:o.w<0?o.w*.7:o.w})`,f:C.F,d:sd,innen:`<path d="M-100 -120 H20 V-64 L-14 -60 L-22 -50 L-30 -62 L-38 -48 L-46 -60 L-54 -46 L-62 -56 L-100 -48z" fill="${C.B}"/>`+ring(-34,11,C.B)+`<path d="M-14 -8 L14 -4 V30 H-60 L-36 -4z" fill="${C.S}"/>`};
 if(o.liegt)return bild(C.K,[schwanz,{f:C.F,d:['M56 186 C50 162 80 150 116 152 C164 152 194 168 192 188 C190 200 164 200 122 200 C82 200 60 200 56 186z',...[[62,168,196],[70,160,204],[84,155,204],[98,153,202],[58,178,176],[60,186,164]].map(([x,y,g],i)=>locke(x,y,g,22+i%3*3,13,3)),...Array.from({length:14},(_,i)=>locke(60+i*9,186,112-i*3+(i%3)*7,15+i%4*2,11,3))],
  innen:`<path d="M30 190 H220 V230 H30z" fill="${C.S}"/><path d="${Array.from({length:11},(_,i)=>locke(56+i*10,190,-72+(i%3)*9,15+i%4*3,9,2)).join(' ')}" fill="${C.S}"/><path d="${[82,92,102,112,122].map((x,i)=>locke(x,152,102+i%2*8,22+i%3*4,12,3)).join(' ')}" fill="${C.B}"/>`},ckopf(168,163+b,4,o.k)]);
 const [p1,p2,p3,p4]=o.p;
 return bild(C.K,[schwanz,{f:C.S,d:bein(96,170+b,...p1)},{f:C.BS,d:bein(170,168+b,...p2)},
  {f:C.F,d:[`M54 ${162+b} C52 ${136+b} 78 ${128+b} 106 ${131+b} C140 ${126+b} 186 ${126+b} 186 ${154+b} C187 ${178+b} 160 ${182+b} 142 ${181+b} C120 ${177+b} 104 ${178+b} 88 ${181+b} C66 ${184+b} 54 ${178+b} 54 ${162+b}z`,bein(72,170+b,...p3),bein(146,170+b,...p4)],
   innen:`<path d="M78 ${120+b} H124 L118 ${146+b} L106 ${141+b} L96 ${152+b}z" fill="${C.B}"/>`+welle(166+b,C.S)+`<path d="M150 ${120+b} H200 L190 ${158+b} L180 ${153+b} L171 ${170+b} L163 ${156+b} L152 ${160+b}z" fill="${C.C}"/>`+strich(`M64 ${151+b} Q67 ${142+b} 76 ${139+b}`,C.L,5)},
  fell(b,o.w||0),
  ckopf(170,95+b+(o.m||0),0,o.k)])}

const N={},T={m:'zunge'},Zu={a:'zu'},FR={a:'froh',m:'zunge',o:5},FT={a:'froh',o:5},S1={a:'trau',m:'trau',o:11},S2={a:'zu',m:'trau',o:11},A={a:'weit',m:'auf',o:9};
const ZB=[{w:0,p:s0,k:[N,T,N]},{w:10,b:2,p:s0,k:[N,T,N],l:-1},{w:0,b:3,p:s0,k:[Zu,T,N],r:1},{w:-6,b:1,p:s0,k:[N,Zu,Zu]},
 {w:7,b:-3,p:L1,k:[N,T,N],l:2},{w:-3,b:1,p:L2,k:[N,T,N],r:2},{w:-7,b:-3,p:L3,k:[N,T,N],r:2},{w:4,b:1,p:L4,k:[N,T,N],l:2},
 {liegt:1,w:12,k:[S1,S1,S1]},{liegt:1,w:8,b:3,k:[S1,S2,S1]},{w:-8,b:3,p:s0,k:[A,A,A]},{w:-12,b:5,p:s0,k:[A,A,A],l:2,r:-2},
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
  const f=i=>`<svg width="288" height="224" viewBox="-24 0 288 224" style="display:block"><filter id="krumm${i}" filterUnits="userSpaceOnUse" x="-80" y="-80" width="440" height="420"><feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter><g transform="translate(${128*.06} ${211-216*.94}) scale(.94)">${B[i]().replaceAll('#krumm','#krumm'+i)}</g></svg>`;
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
