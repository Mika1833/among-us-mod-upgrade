// Orbit, Flimmer, Duplex und Strawberry Pi im Stil der übrigen Tiere. Aufruf: node technik/technik.js, danach python3 packen.py.
// 28 Bilder zu je 288x224: 0-7 Stehen, 8-15 Laufen, 16-23 Streicheln, 24-25 Trauern, 26-27 Erschrecken
// Keine Schrift ins Bild: Schaut ein Tier nach links, ist es gespiegelt.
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

const A8=[0,1,2,3,4,5,6,7],si=(k,m=1,v=0)=>Math.sin((k/8*m+v)*2*Math.PI),co=(k,m=1,v=0)=>Math.cos((k/8*m+v)*2*Math.PI);
// Schritt: halbe Runde am Boden nach hinten, halbe Runde angehoben nach vorn
const schritt=(k,v,w=12,h=13)=>{const t=(k/8+v)%1;if(t<.5)return [w-4*w*t,0];const s=(t-.5)*2;return [-w+2*w*s,h*Math.sin(Math.PI*s)]};
const gang=(k,w,h)=>[schritt(k,0,w,h),schritt(k,.5,w,h),schritt(k,.5,w,h),schritt(k,0,w,h)],wipp=(k,h=2)=>-1-h*co(k,2,.12);
async function malen(L){const b=await chromium.launch();
 for(const [name,B] of L){const z=Math.ceil(B.length/7),p=await b.newPage({viewport:{width:2016,height:z*224},deviceScaleFactor:2});
  const f=i=>`<svg width="288" height="224" viewBox="-24 0 288 224" style="display:block"><filter id="krumm${i}" filterUnits="userSpaceOnUse" x="-80" y="-80" width="440" height="420"><feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter><g transform="translate(${128*.06} ${211-216*.94}) scale(.94)">${B[i]().replaceAll('#krumm','#krumm'+i)}</g></svg>`;
  await p.setContent(`<body style="margin:0;background:transparent;display:grid;grid-template-columns:repeat(7,288px);grid-auto-rows:224px;align-content:start">`+B.map((_,i)=>f(i)).join(''));
  await p.screenshot({path:`${__dirname}/${name}.png`,omitBackground:true});await p.close()}
 await b.close()}


const rnd=k=>{const v=Math.sin(k*127.1+3.3)*43758.5453;return v-Math.floor(v)};
const rr=(x,y,w,h,r)=>`M${x+r} ${y} H${x+w-r} Q${x+w} ${y} ${x+w} ${y+r} V${y+h-r} Q${x+w} ${y+h} ${x+w-r} ${y+h} H${x+r} Q${x} ${y+h} ${x} ${y+h-r} V${y+r} Q${x} ${y} ${x+r} ${y}z`;
const kr=(x,y,r,f,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
const schat=(x,w,o=.38)=>`<ellipse cx="${x}" cy="203" rx="${w}" ry="${(w*.17).toFixed(1)}" fill="#000" opacity="${o}"/>`;
const led=(x,y,f,an,r=5)=>an?kr(x,y,r*2.1,f,.35)+kr(x,y,r,f)+kr(x-1.5,y-1.5,r*.4,'#fff'):kr(x,y,r,'#3a4450');
const auge=(K,x,y,a,m=1)=>a==='zu'?strich(`M${x-9*m} ${y} q${9*m} ${8*m} ${18*m} 0`,K,5.5):a==='froh'?strich(`M${x-9*m} ${y+5} q${9*m} ${-15*m} ${18*m} 0`,K,5.5)
 :a==='x'?strich(`M${x-7*m} ${y-7*m} l${14*m} ${14*m} M${x+7*m} ${y-7*m} l${-14*m} ${14*m}`,K,5.5)
 :`<path d="${oval(x,y,(a==='weit'?12:9)*m,(a==='weit'?15:12)*m)}" fill="${K}"/><path d="${oval(x+3*m,y-4*m,3.2*m,3.8*m)}" fill="#fff"/>`;
// ---------------- CubeSat
const CS={K:'#121a2c',F:'#d3dbe6',S:'#93a1b5',L:'#dbe5ea',G:'#f0b63c',GS:'#c07f1e',P:'#2f62c4',PS:'#1d4190',PL:'#7fb0ff'};
function sat(o){const y=o.y||0,l=o.liegt,r=o.r||0,T=l?'translate(128 149) rotate(11)':`translate(128 ${104+y}) rotate(${r})`;
 const fl=q=>({t:`${T} translate(${q*42} 0) rotate(${q*(o.fl||0)})`,f:CS.P,d:q>0?'M10 -25 H64 V25 H10z':'M-64 -25 H-10 V25 H-64z',innen:`<path d="M-70 3 H70 V30 H-70z" fill="${CS.PS}"/>`+strich([28,46].map(x=>`M${q*x} -30 V30`).join(' ')+' M-70 0 H70','#0f2350',3)+(l?'':strich(`M${q*17-3} -16 l7 -4`,CS.PL,4))});
 const arm=q=>({t:T,f:CS.S,d:q>0?'M30 -5 H56 V5 H30z':'M-56 -5 H-30 V5 H-56z'}),L=o.led||[0,0,0],W=o.wellen||0;
 const linse=l?strich('M-13 0 H13','#0b1220',5):`<path d="${oval(0,0,15,15)}" fill="#0b1220"/>`+(o.a==='froh'?strich('M-8 4 q8 -14 16 0','#6fe3ff',5):o.a==='zu'?strich('M-8 0 q8 7 16 0','#6fe3ff',5):`<path d="${oval(o.bx||0,2,o.a==='weit'?11:8.5,o.a==='weit'?11:8.5)}" fill="#35b9e8"/><path d="${oval((o.bx||0),2,4,4)}" fill="#0b1220"/><path d="${oval((o.bx||0)+4,-3,3.2,3.2)}" fill="#fff"/>`);
 const strahl=o.scan?`<g transform="${T}"><path d="M-12 38 L-46 ${92-y*.6} H46 L12 38z" fill="#6fe3ff" opacity=".28"/><path d="M${-40+o.scan*8} ${84-y*.6} h20" stroke="#dffaff" stroke-width="5" stroke-linecap="round" opacity=".9"/></g>`:'';
 const wel=W?`<g transform="${T}">`+[0,1].map(i=>W>i?strich(`M${29+i*12} ${-86-i*7} q${11+i*3} ${10+i*4} ${2} ${24+i*8}`,'#6fe3ff',5)+strich(`M${-11-i*12} ${-86-i*7} q${-11-i*3} ${10+i*4} ${-2} ${24+i*8}`,'#6fe3ff',5):'').join('')+'</g>':'';
 return schat(128,l?62:40-(y<0?3:0),l?.3:.36)+strahl+bild(CS.K,[arm(-1),arm(1),fl(-1),fl(1),{t:T,f:CS.S,d:'M6 -34 L7 -66 H11 L12 -34z'},{t:T,f:L[1]?'#ff5a4d':'#7c3a3a',d:oval(9,-70,7,7)},
  {t:T,f:CS.F,d:'M-34 -28 L-24 -42 H42 L36 -28z',innen:''},{t:T,f:CS.S,d:'M35 -28 L43 -42 V22 L35 36z'},
  {t:T,f:CS.F,d:rr(-36,-30,72,68,5),innen:`<path d="M-40 18 Q0 24 40 14 V50 H-40z" fill="${CS.S}"/><path d="M-40 24 H40 V44 H-40z" fill="${CS.G}"/><path d="M-40 33 H40 V44 H-40z" fill="${CS.GS}"/>`+strich('M-28 -20 h14',CS.L,4),
   drauf:`<g transform="translate(-2 0)">${kr(0,0,20,'#5c6a80')}${linse}</g>`+led(-25,29,'#5dff7a',L[0],4.5)+led(26,-20,'#ff5a4d',L[1],4.5)+led(25,29,'#ffd34f',L[2],4.5)}])+wel}
const LE=k=>[k%4<2,k%4>1,k%8===2||k%8===3||k%8===6].map(Number);
const SAT=[...A8.map(k=>({y:-4*si(k),r:9*si(k),bx:3.5*si(k),fl:2*co(k),led:LE(k),scan:2.5+2.5*si(k)||.01})),...A8.map(k=>({y:-8-4*si(k,2),r:12+2*si(k,2),fl:5*si(k,2),bx:4,led:LE(k)})),
 ...A8.map(k=>({y:-6-5*Math.abs(si(k)),r:9*si(k),a:'froh',led:[1,k%2,1],wellen:1+k%2,fl:8*si(k,2)})),{liegt:1,led:[0,1,0]},{liegt:1,led:[0,0,0]},{y:-14,r:-9,a:'weit',led:[1,1,1],fl:-14},{y:-10,r:8,a:'weit',led:[0,1,0],fl:-10}];
// ---------------- CRT
const CR={K:'#2a1f1a',F:'#e6d8bb',S:'#b79f7a',L:'#fffbe0',D:'#8d7656'};
const pix=(L,x0,y0,s,f)=>L.map((z,j)=>[...z].map((c,i)=>c==='#'?`<rect x="${x0+i*s}" y="${y0+j*s}" width="${s+.4}" height="${s+.4}" fill="${f}"/>`:'').join('')).join('');
function crt(o){const b=o.b||0,n=o.n||0,T=`rotate(${n} 128 190)`,[p1,p2]=o.p||[[0,0],[0,0]],X=76,Y=64+b;
 const rausch=Array.from({length:11*8},(_,i)=>{const v=Math.floor(rnd(i+o.z*97)*200)+35,h=v.toString(16).padStart(2,'0');return `<rect x="${X+(i%11)*8.6}" y="${Y+Math.floor(i/11)*8.8}" width="9" height="9.2" fill="#${h}${h}${Math.min(255,v+14).toString(16).padStart(2,'0')}"/>`}).join('')+`<rect x="${X}" y="${Y+(o.z*17)%64}" width="100" height="7" fill="#fff" opacity=".45"/>`;
 const s=o.s||'rausch',grund=f=>`<rect x="${X-6}" y="${Y-6}" width="112" height="90" fill="${f}"/>`;
 const bi=s==='rausch'?rausch
  :s==='blau'?grund('#1f5fe0')+pix(['...#','#.#.','..#.','..#.','#.#.','...#'],X+10,Y+8,6.5,'#fff')+[[46,14,38],[46,24,30],[46,34,36],[10,54,o.z?60:40]].map(([x,y,w])=>`<rect x="${X+x}" y="${Y+y}" width="${w}" height="5" fill="#cfe0ff"/>`).join('')
  :s==='froh'?grund('#12352b')+pix(['.##...##.','#..#.#..#','.........','.#.....#.','..#####..'],X+16,Y+16,7,'#6dff9a')
  :grund('#3a1212')+pix(['###...###','###...###','###...###','.........','...###...','...#.#...','...###...'],X+16,Y+9,7,'#ffd34f');
 const linien=Array.from({length:9},(_,i)=>`<rect x="${X-6}" y="${Y+i*8.5}" width="112" height="2.4" fill="#000" opacity=".16"/>`).join('');
 const fu=(x,[d,h])=>({f:CR.D,d:`M${x-13+d} ${188-h} H${x+13+d} Q${x+20+d} ${201-h} ${x+12+d} ${201-h} H${x-13+d} Q${x-18+d} ${199-h} ${x-13+d} ${188-h}z`});
 return bild(CR.K,[{t:T,linie:1,f:'#9aa6b2',d:`M118 ${48+b} L${96-(o.an||0)} ${16+b} L${100-(o.an||0)} ${14+b} L124 ${48+b}z`},{t:T,linie:1,f:'#9aa6b2',d:`M132 ${48+b} L${158+(o.an||0)} ${18+b} L${162+(o.an||0)} ${21+b} L138 ${48+b}z`},
  {t:T,f:'#c9293a',d:oval(98-(o.an||0),15+b,5.5,5.5)},{t:T,f:'#c9293a',d:oval(160+(o.an||0),19+b,5.5,5.5)},fu(152,p2),fu(104,p1),
  {t:T,f:CR.F,d:rr(56,46+b,144,132,16),innen:`<path d="M50 ${150+b} Q120 ${160+b} 210 ${146+b} V200 H50z" fill="${CR.S}"/>`+strich(`M66 ${76+b} V${60+b} Q67 ${54+b} 76 ${54+b}`,CR.L,6),
   drauf:`<path d="${rr(68,57+b,112,86,16)}" fill="${CR.K}"/><clipPath id="s${++n0}"><path d="${rr(74,62+b,100,76,13)}"/></clipPath><g clip-path="url(#s${n0})">${bi}${linien}<path d="M80 ${66+b} Q86 ${64+b} 104 ${64+b} L84 ${96+b} H76z" fill="#fff" opacity=".22"/></g>`
    +kr(78,162+b,7,CR.K)+strich(`M78 ${162+b} l3 -4`,CR.F,3)+kr(98,162+b,7,CR.K)+strich(`M98 ${162+b} l-3 -4`,CR.F,3)+[128,138,148].map(x=>strich(`M${x} ${157+b} v11`,CR.D,4)).join('')+led(186,163+b,s==='blau'||s==='weit'?'#ff5a4d':'#5dff7a',s!=='blau'||o.z,4)}])}
let n0=0;
const CRT=[...A8.map(k=>({z:k,b:1.5-1.5*co(k),an:2*si(k)})),...A8.map(k=>({z:k+9,b:-6-3*co(k,2),n:4*si(k),p:[schritt(k,0,11,10),schritt(k,.5,11,10)],an:4*si(k,2)})),
 ...A8.map(k=>({s:'froh',z:k,n:5*si(k),b:-2+2*co(k,2),an:5*co(k,2)})),{s:'blau',z:0,an:14,b:3},{s:'blau',z:1,an:14,b:3},{s:'weit',z:0,b:-6,n:-3,an:-8},{s:'weit',z:1,b:-2,n:3,an:-5}];
// ---------------- Quantenpaar
const QA={F:'#38c6f0',S:'#1c78b8',L:'#ece8f4'},QB={F:'#ff6fae',S:'#b5327a',L:'#ece8f4'},QK='#1a1236';
function quant(o){const X=128;
 const ball=(q,c)=>{const x=X+q*o.dx,y=o.y0+q*o.dy,m=(o.m||1)*(1+q*(o.dm||0)),g=o.tot;
  return {z:q*(o.dm||0),teil:{t:`translate(${x} ${y}) scale(${m})`,s:m,f:g?'#8b8896':c.F,d:oval(0,0,30,30),innen:`<path d="M-40 10 Q0 ${22} 40 8 V40 H-40z" fill="${g?'#5c5968':c.S}"/>`+`<g transform="scale(${-q} 1)">`+strich('M-21 0 Q-20 -13 -10 -19',c.L,5)+'</g>',
   drauf:`<g transform="scale(${-q} 1)">`+auge(QK,1,-3,o.a,g?.6:.7)+auge(QK,19,-3,o.a,g?.6:.7)+(g?strich('M5 15 q6 -6 12 0',QK,4):o.a==='weit'?`<path d="${oval(11,14,4,4.5)}" fill="${QK}"/>`:strich('M5 11 q6 7 12 0',QK,4))+'</g>'}}};
 if(o.tot){const l=ball(-1,QA),k=o.tot;return schat(80,34,.32)+schat(186,12+4*k,.22)
   +`<g fill="none" stroke="#ff9fcb" stroke-width="5"><circle cx="186" cy="168" r="${16+k*9}" opacity="${.75-k*.2}"/><circle cx="186" cy="168" r="${28+k*9}" opacity="${.4-k*.12}" stroke-dasharray="10 9"/></g>`
   +bild(QK,[l.teil,{f:'#ffd6ea',duenn:1,d:oval(186,168,7-k*1.5,7-k*1.5)}])}
 const B=[ball(-1,QA),ball(1,QB)].sort((a,b)=>a.z-b.z),x1=X-o.dx,y1=o.y0-o.dy,x2=X+o.dx,y2=o.y0+o.dy;
 const w=[1,-1].map((s,i)=>{let d='';for(let t=0;t<=20;t++){const u=t/20,L=Math.hypot(x2-x1,y2-y1)||1,a=s*13*Math.sin(u*Math.PI*3+o.ph)*Math.sin(u*Math.PI);d+=`${t?'L':'M'}${(x1+(x2-x1)*u-(y2-y1)/L*a).toFixed(1)} ${(y1+(y2-y1)*u+(x2-x1)/L*a).toFixed(1)} `}return {d,f:i?'#ff9fcb':'#8fe6ff'}});
 return schat(x1,24+(y1-90)*.08)+schat(x2,24+(y2-90)*.08)+w.map(e=>strich(e.d,QK,13)).join('')+w.map(e=>strich(e.d,e.f,5)).join('')+bild(QK,[B[0].teil])+bild(QK,[B[1].teil])
  +(o.funk?[[-1,'#8fe6ff'],[1,'#ff9fcb']].map(([q,f])=>`<path d="M${X+q*(o.dx+44)} ${o.y0+q*o.dy-34-o.funk} l4 9 l9 4 l-9 4 l-4 9 l-4 -9 l-9 -4 l9 -4z" fill="${f}" stroke="${QK}" stroke-width="3"/>`).join(''):'')}
const Q=[...A8.map(k=>({dx:56,y0:122,dy:15*si(k),ph:k*Math.PI/4,a:k===5?'zu':undefined})),...A8.map(k=>({dx:58*co(k),y0:112,dy:27*si(k),dm:.13*si(k),ph:k*Math.PI/4})),
 ...A8.map(k=>({dx:48-7*co(k,2),y0:118,dy:9*si(k,2),ph:k*Math.PI/2,a:'froh',funk:4+4*si(k)})),{tot:1,dx:48,y0:168,dy:0,a:'x'},{tot:2,dx:48,y0:168,dy:0,a:'x'},{dx:74,y0:104,dy:4,ph:0,a:'weit'},{dx:70,y0:108,dy:-4,ph:3,a:'weit'}];
// ---------------- Platinen-PC mit Augen
const PI={K:'#0d2118',F:'#3fa858',S:'#25753c',L:'#ffd994',G:'#f0b63c',M:'#c3ccd6',MS:'#8390a0',C:'#26302f'};
function pi(o){const b=(o.b||0)+(o.liegt?16:0),T=`rotate(${o.n||0} 128 192) translate(0 ${b})`,[p1,p2]=o.p||[[0,0],[0,0]];
 const be=(x,[d,h])=>({f:PI.MS,d:`M${x-6} ${166+b} L${x-6+d} ${190-h} H${x-9+d} Q${x-13+d} ${201-h} ${x-6+d} ${201-h} H${x+15+d} Q${x+20+d} ${194-h} ${x+10+d} ${190-h} H${x+6+d} L${x+6} ${166+b}z`});
 const w=o.ping?`<g transform="translate(74 ${152+b})" fill="none" stroke="#7dff9a">${[0,1,2].map(i=>{const r=12+((o.ping+i*2.7)%8)*5;return `<circle r="${r.toFixed(1)}" stroke-width="4.5" opacity="${Math.max(0,(1-r/52)).toFixed(2)}"/>`}).join('')}</g>`:'';
 return bild(PI.K,[...(o.liegt?[]:[be(158,p2),be(92,p1)]),
  ...[[74,20],[104,20]].map(([y,h])=>({t:T,f:PI.M,d:rr(196,y,24,h+4,3),innen:`<path d="M190 ${y+14} H230 V${y+40} H190z" fill="${PI.MS}"/>`,drauf:`<path d="M212 ${y+7} v10" stroke="${PI.K}" stroke-width="5"/>`})),{t:T,f:PI.M,d:rr(194,136,22,26,3),innen:`<path d="M190 152 H230 V170 H190z" fill="${PI.MS}"/>`},
  {t:T,f:PI.G,d:Array.from({length:9},(_,i)=>`M${70+i*12.5} 62 V50 H${76+i*12.5} V62z`)},
  {t:T,f:PI.F,d:rr(46,62,154,112,13),innen:`<path d="M40 146 Q110 160 210 142 V190 H40z" fill="${PI.S}"/>`+`<g transform="translate(183 119) scale(.8)"><path d="M0 13 C-14 6 -15 -7 -7 -9 Q0 -11 7 -9 C15 -7 14 6 0 13z" fill="#e8394a" stroke="${PI.K}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/><path d="M-9 -9 L-3 -10 L0 -15 L3 -10 L9 -9 L4 -5 L0 -7 L-4 -5z" fill="#a6f07a"/>${kr(-5,-1,1.4,'#ffe9a0')}${kr(4,0,1.4,'#ffe9a0')}${kr(-1,5,1.4,'#ffe9a0')}</g>`+strich('M58 138 H74 L82 130 M58 88 V108 L66 116','#8be07a',3)+[[58,75],[188,162]].map(([x,y])=>kr(x,y,6,PI.G)+kr(x,y,2.8,PI.K)).join(''),
   drauf:`<path d="${rr(64,57,118,12,3)}" fill="${PI.C}"/>`+Array.from({length:9},(_,i)=>`<path d="M${72+i*12.5} 63 h3" stroke="${PI.G}" stroke-width="4"/>`).join('')
    +`<path d="${rr(154,132,28,26,3)}" fill="${PI.C}"/>`+strich('M160 139 h9','#7d8f8a',3)
    +`<path d="${oval(100,102,17,20)} ${oval(148,102,17,20)}" fill="${o.a==='froh'||o.a==='zu'||o.a==='x'?'none':'#fff'}"/>`+(o.a==='froh'||o.a==='zu'||o.a==='x'?auge(PI.K,100,102,o.a,1.15)+auge(PI.K,148,102,o.a,1.15):[100,148].map(x=>`<path d="${oval(x+(o.bx||3),104,o.a==='weit'?5:9,o.a==='weit'?6:11)}" fill="${PI.K}"/><path d="${oval(x+(o.bx||3)+3,99,3,3.5)}" fill="#fff"/>`).join(''))
    +(o.a==='weit'?`<path d="${oval(124,134,6,7)}" fill="${PI.K}"/>`:o.liegt?strich('M114 136 q10 -8 20 0',PI.K,5):strich('M112 129 q12 11 24 0',PI.K,5))
    +led(74,152,o.rot?'#ff5a4d':'#7dff9a',o.led,6)}])+w}
const PIF=[...A8.map(k=>({b:1.5-1.5*co(k),a:k===5?'zu':undefined,led:k%4<2,bx:3*si(k)||.1})),...A8.map(k=>({b:wipp(k),n:3*si(k),p:[schritt(k,0,14,12),schritt(k,.5,14,12)],led:k%2,bx:5})),
 ...A8.map(k=>({a:'froh',b:-1+1.5*co(k,2),n:4*si(k),led:k%4!==3,ping:k+.01})),{liegt:1,a:'x',rot:1,led:1},{liegt:1,a:'x',rot:1,led:0},{a:'weit',b:-5,n:-3,rot:1,led:1,bx:.1},{a:'weit',b:-1,n:3,rot:1,led:0,bx:.1}];
malen([['Orbit',SAT.map(v=>()=>sat(v))],['Flimmer',CRT.map(v=>()=>'<g transform="translate(12.8 20.1) scale(.9)">'+crt(v)+'</g>')],['Duplex',Q.map(v=>()=>quant(v))],['StrawberryPi',PIF.map(v=>()=>pi(v))]]);
