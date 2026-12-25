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


// ------------------------------------------------ Helferlein: Blechroboter mit Glühbirnenkopf
const H={K:'#241208',F:'#d08b3c',S:'#8d4d20',L:'#f3c27c',M:'#9aa9b5',MS:'#5f6d7b',ML:'#d6e0e6',T:'#2f8f8a',TS:'#1c5c60',B:'#5a3320',BS:'#371c10'};
const LICHT={an:['#ffe066','#f0a92e','#fffbe0','#d9741a'],matt:['#ffd34f','#e09a2a','#fff1b8','#c9691a'],aus:['#a9b7bf','#74838e','#dbe5ea','#59656f'],rest:['#b3b6b4','#7a8185','#dbe5ea','#59656f'],rot:['#ff8a5c','#d9432b','#ffd9c2','#8e1f16'],rot2:['#c94f38','#8f2a20','#f3a98f','#64140f'],hell:['#fff08a','#ffc83a','#ffffff','#ef8a1c']};
function birne(x,y,rot,o){const [f,sch,l,draht]=LICHT[o.licht||'an'];const lt=o.licht||'an';
 const t=`translate(${x} ${y}) rotate(${rot})`;
 return [{t,f:H.M,d:'M-18 36 L20 36 L21 45 L18 49 L20 55 L14 63 H-13 L-19 55 L-16 49 L-20 44z',innen:`<path d="M2 30 H30 V70 H2z" fill="${H.MS}"/>`+strich('M-19 48 L20 45 M-17 57 L18 54',H.K,4)+strich('M-13 41 V44 M-12 51 V53',H.ML,4)},
  {t,f,d:'M-20 42 C-22 28 -42 18 -42 -8 C-42 -34 -22 -50 1 -50 C25 -50 45 -34 45 -8 C45 18 24 28 22 42 Q1 48 -20 42z',
   innen:`<path d="M-50 14 Q-30 30 -4 27 T36 6 T52 -22 V60 H-50z" fill="${sch}"/>`+(lt==='aus'||lt==='rest'?'':`<path d="${oval(1,-10,lt==='hell'?33:lt==='matt'?23:27,lt==='hell'?33:lt==='matt'?23:27)}" fill="${l}" opacity="${lt==='hell'?.75:.42}"/>`)
    +(lt==='aus'||lt==='rest'?strich('M-8 38 L-11 6 L-15 -8 L-8 -16 L-3 -4 M10 38 L12 8 L17 -3 L10 -8 M2 13 l5 4',draht,5.5)+(lt==='rest'?`<path d="${oval(-3,-4,4.5,4.5)} ${oval(10,-8,4,4)}" fill="#ff8a3c"/>`:'')
     :strich('M-8 38 L-12 4 L-17 -10 L-9 -25 L-3 -8 L2 -27 L8 -8 L13 -25 L20 -10 L13 4 L10 38',draht,5.5))+strich('M-31 -8 Q-31 -25 -19 -34',l,7)}]}
const hbein=(x,y,dx,hub)=>{const a=x+dx,b=201-hub;return [{f:H.MS,d:`M${x-5} ${y} L${a-5} ${b-10} H${a+5} L${x+5} ${y}z`},{f:H.T,d:`M${a-10} ${b-17} H${a+7} L${a+9} ${b-11} Q${a+21} ${b-10} ${a+20} ${b} H${a-10}z`,innen:`<path d="M${a-20} ${b-6} H${a+30} V${b+9} H${a-20}z" fill="${H.TS}"/>`}]};
const schluessel=(x,y,rot)=>[{t:`translate(${x} ${y}) rotate(${rot})`,f:H.ML,d:'M-5 6 L-5 -26 C-17 -31 -17 -46 -8 -52 L-8 -40 L0 -36 L8 -40 L8 -52 C17 -46 17 -31 5 -26 L5 6z',innen:`<path d="M1 -60 H20 V10 H1z" fill="${H.M}"/>`}];
const arm=(x1,y1,x2,y2,q)=>{const nx=(y2-y1),ny=-(x2-x1),l=Math.hypot(nx,ny),a=nx/l*5,b=ny/l*5,mx=(x1+x2)/2+q,my=(y1+y2)/2;return [{f:H.M,d:`M${x1+a} ${y1+b} Q${mx+a} ${my+b} ${x2+a} ${y2+b} L${x2-a} ${y2-b} Q${mx-a} ${my-b} ${x1-a} ${y1-b}z`}]};
const hand=(x,y)=>[{f:H.T,d:oval(x,y,8.5,8),innen:`<path d="M${x-12} ${y+2} h24 v12 h-24z" fill="${H.TS}"/>`}];
function helfer(o){const b=o.b||0,strahl=(o.strahl||[]).map(([x,y,r])=>({t:`translate(${x} ${y}) rotate(${r})`,duenn:1,f:'#ffd83d',d:'M-4 7 L-3 -7 H3 L4 7z'}));
 const rumpf=(y,rot)=>({t:`translate(128 ${y}) rotate(${rot})`,f:H.F,d:'M-31 -26 Q0 -33 31 -26 L34 20 Q0 31 -34 20z',innen:`<path d="M-40 10 Q-20 2 4 7 T44 0 V40 H-40z" fill="${H.S}"/>`+strich('M-22 -16 L-23 0',H.L,6)+`<path d="${oval(9,-3,12,12)}" fill="${H.K}"/><path d="${oval(9,-3,8,8)}" fill="#f4ecd8"/>`+strich(o.licht==='aus'?'M9 -3 L4 1':o.licht==='hell'||o.licht==='rot'?'M9 -3 L14 -7':'M9 -3 L9 -9','#c9293a',3.5)});
 if(o.liegt)return bild(H.K,[...arm(104,164,80,184,-8),...hand(78,188),
  {f:H.MS,d:'M112 186 L150 189 L150 197 L112 197z'},{f:H.TS,d:'M146 201 L147 180 Q160 176 164 184 L165 201z'},rumpf(172,-3),{f:H.MS,d:'M124 188 L176 190 L176 198 L124 198z'},{f:H.T,d:'M172 201 L173 178 Q188 174 192 184 L193 201z',innen:`<path d="M160 191 H200 V210 H160z" fill="${H.TS}"/>`},
  ...birne(142+(o.neig||0)*.5,103+b,15+(o.neig||0),o),...schluessel(196,190,82),...arm(152,164,190,183,8)].concat(hand(193,187)));
 const [p1,p2]=o.p,[ax,ay]=o.arm||[178,142],[hx,hy]=o.arm2||[80,166];
 return bild(H.K,[...strahl,...arm(100,136+b,hx,hy+b,-7),...hand(hx,hy+b),...hbein(141,158+b,...p2),...hbein(113,160+b,...p1),rumpf(150+b,o.r||0),...birne(130+(o.r||0),66+b,o.n||0,o),
  ...schluessel(ax,ay+b,o.w||18),...arm(154,140+b,ax-1,ay+b,-2),...hand(ax,ay+b)])}
const h0=[[0,0],[0,0]],RH=[[66,52,-72],[72,26,-50],[194,52,72],[188,26,50]],RH2=[[59,50,-72],[66,22,-50],[201,50,72],[194,22,50]];
const FROH=[0,1,2,3,4,5,6,7].map(k=>{const w=k*Math.PI/4,q=Math.sin(w),h=Math.abs(Math.sin(w))*13;return {b:3-h,p:h>5?[[-6*q,h*.7],[6*q,h*.7]]:h0,n:13*q,r:5*q,licht:k%4===0?'an':'hell',strahl:k%4===0?[]:(k%2?RH:RH2),w:20+24*q,arm:[186+4*q,118-10*Math.abs(q)],arm2:[70+4*q,122-10*Math.abs(q)]}});
const HB=[{p:h0},{b:2,p:h0,n:5,w:22},{b:3,p:h0,n:-4,w:16,licht:'matt'},{b:1,p:h0,n:11,licht:'matt',w:12},
 {b:-3,p:[[-15,5],[15,0]],r:2,n:6,arm:[172,150],arm2:[86,160],w:28},{b:1,p:[[0,0],[2,13]],r:2,n:-1},{b:-3,p:[[15,0],[-15,6]],r:2,n:6,arm:[184,138],arm2:[74,164],w:12},{b:1,p:[[2,13],[0,0]],r:2,n:-1},
 {liegt:1,b:4,neig:12,licht:'aus'},{liegt:1,b:7,neig:17,licht:'rest'},
 {b:3,p:h0,licht:'rot',n:-9,arm:[190,122],arm2:[70,116],w:8,r:-3},{b:0,p:h0,licht:'rot2',n:9,arm:[195,114],arm2:[66,110],w:38,r:3},
 ...FROH];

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

const H8=[...A8.map(k=>({p:h0,b:1.5-1.5*co(k),n:8*si(k),w:18+4*si(k,1,.1),licht:k===3||k===6?'matt':'an'})),
 ...A8.map(k=>({b:wipp(k),p:[schritt(k,.5,15,13),schritt(k,0,15,13)],r:2,n:3+4*si(k,2),arm:[178+7*si(k),144-5*co(k)],arm2:[80-7*si(k),163+4*co(k)],w:20+8*si(k)})),
 ...FROH,HB[8],HB[9],HB[10],HB[11]];
malen([['Helferlein',H8.map(v=>()=>helfer(v))]]);
