// Zerberus und Katze im Stil der Haustiere aus dem Spiel: dicke farbige Kontur, zwei Farbtöne, wenig Details, leicht krumme Linien.
// 14 Bilder zu je 288x224, Mitte x=152 (viewBox beginnt bei -24), Boden bei y=211
const {chromium}=require('playwright');let n=0;
const oval=(x,y,a,b)=>`M${x-a} ${y} a${a} ${b} 0 1 0 ${2*a} 0 a${a} ${b} 0 1 0 ${-2*a} 0z`;
const AUSSEN=15.9,INNEN=5.4;
// Teile: {d, f, t:transform, innen: Zeichnung im Teil, drauf: Zeichnung darüber, frei: ohne Innenkontur}
const tint=(f,K,k)=>/^#[0-9a-f]{6}$/i.test(f)?'#'+[1,3,5].map(i=>Math.round(parseInt(f.substr(i,2),16)*(1-k)+parseInt(K.substr(i,2),16)*k).toString(16).padStart(2,'0')).join(''):K;
function bild(KA,teile){
 const ds=p=>Array.isArray(p.d)?p.d:p.d.split(/(?<=z) (?=M)/);
 const s=(p,b,K1)=>{const K=K1||KA;return ds(p).map(d=>p.linie?`<path d="${d}" fill="none" stroke="${K}" stroke-width="${p.linie+b*2}" stroke-linejoin="round" stroke-linecap="round"/>`:`<path d="${d}" fill="${K}" stroke="${K}" stroke-width="${b*2}" stroke-linejoin="round" stroke-linecap="round"/>`).join('')};
 const g=(p,x)=>`<g transform="${p.t||''}">${x}</g>`;
 let o=teile.map(p=>g(p,s(p,p.duenn?AUSSEN*.45:AUSSEN))).join('');
 let unter='';const alles=p=>(Array.isArray(p.d)?p.d:p.d.split(/(?<=z) (?=M)/)).map(d=>`<path d="${d}" transform="${p.t||''}"/>`).join('');
 for(const p of teile){{const u='u'+(n++);if(unter)o+=`<clipPath id="${u}">${unter}</clipPath><g clip-path="url(#${u})">${g(p,s(p,3,tint(p.f,KA,.58)))}</g>`;if(!p.linie)unter+=alles(p)}
 if(p.linie){o+=g(p,''+ds(p).map(d=>strich(d,p.f,p.linie)).join('')+(p.drauf||''));continue}
  const id='k'+(n++);o+=g(p,''+`<clipPath id="${id}">${ds(p).map(d=>`<path d="${d}"/>`).join('')}</clipPath><g clip-path="url(#${id})"><rect x="-300" y="-300" width="900" height="900" fill="${p.f}"/>${p.innen||''}</g>${p.drauf||''}`)}
 return `<g filter="url(#krumm)">${o}</g>`}
const bein=(x,y,dx,hub)=>{const a=x+dx,b=201-hub;return `M${x-13} ${y} L${a-11} ${b-8} Q${a-11} ${b} ${a-4} ${b} L${a+8} ${b} Q${a+16} ${b} ${a+14} ${b-8} L${a+10} ${b-14} L${x+12} ${y}z`};
const welle=(y,f)=>`<path d="M-20 ${y+2} Q0 ${y-7} 24 ${y} T64 ${y+2} T104 ${y-1} T144 ${y+3} T184 ${y-6} T224 ${y-10} V260 H-20z" fill="${f}"/>`;
const GLANZ=new Set(['#9280b3','#ffc98a','#f3c27c','#fffbe0','#fff1b8','#dbe5ea','#ffd9c2','#f3a98f','#ece8f4','#bda491','#93aae0','#9d89a8','#ffd994','#fff0a8','#808000','#00ff00']);
const strich=(d,f,w)=>GLANZ.has(f)&&w>=5?`<g fill="none" stroke="${f}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke-width="${w*.85}" stroke-dasharray="14 9 4 9 1 90"/><path d="${d}" transform="translate(6 7)" stroke-width="${w*.62}" stroke-dasharray="0 5 9 90"/></g>`:`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const s0=[[0,0],[0,0],[0,0],[0,0]];
const L1=[[12,0],[-11,8],[-11,9],[13,0]],L2=[[2,0],[0,13],[0,13],[2,0]],L3=[[-11,9],[13,0],[13,0],[-11,8]],L4=[[0,13],[2,0],[2,0],[0,13]];



// ------------------------------------------------ Vorschläge: Maus, Ratte, Marienkäfer, Geist (Stehen, Laufen, Trauern, Streicheln)
function augen(K,a,x1,x2,y,f,r=1){let o='';for(const e of [x1,x2])o+=a==='zu'?strich(`M${e-8*r} ${y+2} q${8*r} ${7*r} ${16*r} 0`,K,6):a==='weit'?`<path d="${oval(e,y-1,11*r,14.5*r)}" fill="${f||K}"/>`+(f?`<path d="${oval(e+2,y,4.2*r,5.2*r)}" fill="${K}"/>`:'')+`<path d="${oval(e+4*r,y-6*r,3.8*r,4.4*r)} ${oval(e-4*r,y+5*r,2*r,2.2*r)}" fill="${f?'#fff':'#cfcbdc'}"/>`:a==='froh'?strich(`M${e-9*r} ${y+4} q${9*r} ${-14*r} ${18*r} 0`,K,6)
 :a==='trau'?`<path d="${oval(e,y+1,7*r,7*r)}" fill="${f||K}"/><path d="${oval(e+2,y+2,f?4*r:0.1,f?5*r:0.1)}" fill="${K}"/><path d="${oval(e+3,y-2,2.2,2.6)}" fill="#fff"/>`+strich(`M${e-10*r} ${y+(e===x1?-8:-15)} L${e+10*r} ${y+(e===x1?-15:-8)}`,K,5)
 :`<path d="${oval(e,y,9*r,12*r)}" fill="${f||K}"/>`+(f?`<path d="${oval(e+3,y+2,5*r,7*r)}" fill="${K}"/>`:'')+`<path d="${oval(e+4*r,y-4*r,2.8*r,3.4*r)}" fill="#cfcbdc"/>`;return o}
const fuss=(x,dx,hub,f)=>({f,d:oval(x+dx,193-hub,15,9)});

const pfote=(x,y,dx,hub,f,z,K)=>{const a=x+dx,b=201-hub;return {f:z,d:`M${x-12} ${y} L${a-9} ${b-12} H${a+9} L${x+12} ${y}z`,fuss:1,a,b}};
const beine=(x,y,[dx,h],fell,haut,K)=>{const a=x+dx,b=201-h;return [{f:fell,d:`M${x-13} ${y} L${a-8} ${b-7} H${a+7} L${x+12} ${y}z`},{f:haut,d:`M${a-10} ${b-9} Q${a+4} ${b-14} ${a+17} ${b-7} Q${a+20} ${b} ${a+13} ${b} H${a-9} Q${a-14} ${b-4} ${a-10} ${b-9}z`,drauf:strich(`M${a+6} ${b-1} v-4`,K,3)}]};
const schenkel=(x,y,[dx,h],w=15)=>{const a=x+dx,b=201-h;return `M${x-w} ${y-8} C${x-w} ${y+10} ${a-10} ${b-16} ${a-9} ${b-5} H${a+9} C${a+9} ${b-16} ${x+w} ${y+10} ${x+w} ${y-8}z`};
const zehen=(x,[dx,h],f,K)=>{const a=x+dx,b=201-h;return {f,d:`M${a-10} ${b-8} Q${a+2} ${b-14} ${a+16} ${b-8} Q${a+21} ${b} ${a+13} ${b} H${a-8} Q${a-14} ${b-3} ${a-10} ${b-8}z`}};
const MA={K:'#2a1d2b',F:'#bdb6cb',S:'#877e9d',L:'#ece8f4',P:'#f7a8b8',PS:'#d0708a',B:'#efe6ee',KA:'#ffd24a',KS:'#e39a24',KL:'#ffe88f'};
const kaese=(x,y,r)=>({t:`translate(${x} ${y}) rotate(${r})`,f:MA.KS,d:'M-23 14 L-23 0 L20 -17 Q29 -8 28 14z',innen:`<path d="M-30 1 L20 -18 Q30 -10 30 -4 L-30 6z" fill="${MA.KL}"/><path d="M-30 5 L30 -5 V30 H-30z" fill="${MA.KA}"/><path d="${oval(-6,9,5,4)} ${oval(15,4,5.5,5)}" fill="${MA.KS}"/>`});
function maus(o){const b=o.b||0,l=o.liegt,y=l?27:b,t=o.a==='trau'||o.traurig,fr=o.a==='froh',[p1,p2,p3]=o.p||[[0,0],[0,0],[0,0]],w=o.w||0;
 const schwanz={linie:9,f:MA.PS,d:l?'M64 190 C36 198 8 194 6 176 C6 164 22 162 26 172':`M66 ${168+b} C38 ${182+b} 14 ${170+w/2} 18 ${146+w} C22 ${126+w} 44 ${134+w} 38 ${116+w} C36 ${106+w} 26 ${102+w} 20 ${106+w}`};
 const ko=y+(l?0:0);
 return bild(MA.K,[schwanz,...(l?[]:[...beine(102,170+b,p2,MA.S,MA.PS,MA.K)]),
  {f:MA.F,d:l?'M54 184 C54 156 84 142 118 146 C158 148 180 166 178 186 C176 202 150 201 116 201 C78 201 54 202 54 184z':`M52 ${162+b} C48 ${132+b} 72 ${114+b} 104 ${116+b} C136 ${112+b} 170 ${124+b} 172 ${152+b} C172 ${178+b} 148 ${186+b} 116 ${184+b} C82 ${188+b} 56 ${184+b} 52 ${162+b}z ${schenkel(76,168+b,p1)} ${schenkel(134,168+b,p3)}`,
   innen:welle(l?184:168+b,MA.S)+(l?'':`<path d="M138 ${190+b} C132 ${166+b} 146 ${146+b} 180 ${146+b} V${200+b}z" fill="${MA.B}"/>`)+strich(l?'M68 172 Q76 160 92 157':`M64 ${146+b} Q70 ${131+b} 86 ${127+b}`,MA.L,6)},
  ...(l?[]:[zehen(76,p1,MA.P),zehen(134,p3,MA.P)]),
  {t:`translate(176 ${70+y+(t?12:0)}) rotate(${t?52:fr?6:18})`,f:MA.S,d:'M-15 14 C-24 -10 -16 -34 2 -34 C20 -34 24 -8 13 14z',innen:`<path d="M-7 12 C-13 -8 -8 -23 3 -23 C13 -22 15 -6 8 12z" fill="${MA.PS}"/>`},
  {t:`translate(164 ${112+y}) rotate(${o.n||0})`,f:MA.F,d:'M-46 0 C-46 -26 -26 -40 -2 -39 C24 -38 40 -22 54 0 C64 9 66 20 56 26 C40 36 20 38 -2 37 C-28 37 -46 24 -46 0z',
   innen:`<path d="M-60 16 Q-34 30 -8 25 Q10 12 34 12 T80 6 V60 H-60z" fill="${MA.S}"/><path d="M-4 40 C0 18 24 10 70 12 V60 H-4z" fill="${MA.B}"/>`,
   drauf:strich('M2 8 L-14 4 M1 15 L-15 16',MA.K,3)+`<path d="${oval(57,10,8,7)}" fill="${MA.P}" stroke="${MA.K}" stroke-width="5"/>`+augen(MA.K,o.a,6,33,-6,null,.95)+(t?strich('M26 30 Q34 23 43 28',MA.K,5):`<path d="M36 27 h9 v10 h-9z" fill="#fff" stroke="${MA.K}" stroke-width="3"/>`+strich('M24 23 Q37 30 49 24',MA.K,4.5))},
  {t:`translate(130 ${82+y+(t?14:0)}) rotate(${t?-62:fr?-14:-28})`,f:MA.F,d:'M-17 20 C-32 -4 -24 -38 2 -38 C28 -38 34 -4 17 20 Q0 28 -17 20z',innen:`<path d="M-9 14 C-19 -5 -13 -26 3 -26 C19 -25 21 -4 10 14 Q0 19 -9 14z" fill="${MA.P}"/>`+strich('M-20 -6 Q-19 -24 -8 -31',MA.L,5)},
  ...(l?[kaese(221,184,3)]:[kaese(192+(o.kx||0),166+b+(o.ky||0),o.kr||-6),{f:MA.P,d:`M146 ${156+b} C154 ${148+b} 166 ${152+b+(o.ky||0)} 176 ${158+b+(o.ky||0)} C184 ${164+b+(o.ky||0)} 178 ${174+b+(o.ky||0)} 168 ${172+b+(o.ky||0)} C158 ${170+b} 146 ${168+b} 146 ${156+b}z`}])])}
const RA={K:'#1b1310',F:'#86705f',S:'#55423a',L:'#bda491',P:'#eba6a0',PS:'#b9665f',B:'#dcc7a8',R:'#ffd23f',D:'#3f302b'};
function ratte(o){const b=o.b||0,l=o.liegt,y=l?36:b,t=o.a==='trau'||o.traurig,fr=o.a==='froh',[p1,p2,p3,p4]=o.p||[[0,0],[0,0],[0,0],[0,0]],w=o.w||0;
 const ring=l?'M30 188 l-3 9 M12 180 l-8 5':`M44 ${176+b} l-4 9 M20 ${156+w/2} l-10 4 M18 ${132+w} l-10 -3 M30 ${112+w} l-8 -7`;
 return bild(RA.K,[{linie:12,f:RA.PS,d:l?'M62 190 C36 198 8 196 2 178 C0 168 8 162 16 166':`M62 ${170+b} C34 ${184+b} 8 ${162+w/2} 14 ${134+w} C18 ${110+w} 42 ${110+w} 42 ${88+w} C42 ${78+w} 36 ${72+w} 28 ${74+w}`,drauf:strich(ring,RA.K,3.5)},
  ...(l?[]:[...beine(104,168+b,p2,RA.S,RA.PS,RA.K),...beine(168,162+b,p4,RA.S,RA.PS,RA.K)]),
  {f:RA.F,d:l?'M46 186 C42 152 72 134 104 136 L110 127 L119 138 L128 131 L134 142 C168 148 190 166 188 186 C186 202 160 201 118 201 C76 201 48 202 46 186z'
    :`M44 ${160+b} C38 ${118+b} 66 ${88+b} 98 ${88+b} L103 ${77+b} L113 ${89+b} L121 ${80+b} L129 ${93+b} L139 ${87+b} L143 ${100+b} C174 ${110+b} 188 ${128+b} 184 ${152+b} C182 ${174+b} 158 ${180+b} 128 ${177+b} C92 ${184+b} 48 ${184+b} 44 ${160+b}z ${schenkel(74,164+b,p1,18)} ${schenkel(144,164+b,p3,16)}`,
   innen:welle(l?184:162+b,RA.S)+strich(l?'M62 170 Q70 154 88 150':`M58 ${136+b} Q64 ${112+b} 84 ${104+b}`,RA.L,7)},
  ...(l?[]:[zehen(74,p1,RA.P),zehen(144,p3,RA.P)]),
  {t:`translate(${t?186:180} ${78+y+(t?14:0)}) rotate(${t?64:fr?4:20})`,f:RA.S,d:'M-13 14 C-22 -6 -14 -26 0 -27 L4 -17 L13 -22 C22 -8 20 6 11 14z',innen:`<path d="M-6 12 C-12 -4 -7 -15 -2 -17 L3 -7 L10 -11 C14 -2 12 6 6 12z" fill="${RA.PS}"/>`},
  {t:`translate(172 ${116+y}) rotate(${o.n||0})`,f:RA.F,d:'M-42 0 C-42 -26 -22 -36 0 -34 C24 -32 38 -16 58 -5 C74 1 82 8 80 17 C77 27 62 28 48 30 C30 35 18 37 4 35 L-2 45 L-12 35 L-22 41 L-27 29 C-38 24 -42 14 -42 0z',
   innen:`<path d="M-60 14 Q-34 26 -10 22 L10 60 H-60z" fill="${RA.S}"/><path d="M-12 50 C-6 22 22 8 90 11 V60 H-12z" fill="${RA.B}"/>`,
   drauf:strich('M-2 11 L-18 8 M-1 18 L-17 21',RA.K,3)+`<path d="${oval(75,8,9,7.5)}" fill="${RA.P}" stroke="${RA.K}" stroke-width="5"/>`+augen(RA.K,o.a,2,31,-7,RA.R,.92)+(t||fr?'':(o.a?'':strich('M-9 -22 L10 -16 M24 -15 L40 -20',RA.K,6)))+(t?strich('M40 28 Q50 20 61 25',RA.K,5):`<path d="M52 23 l2 15 l6 0 l1 -14z M61 24 l1 13 l6 -1 l0 -14z" fill="#fff3c9" stroke="${RA.K}" stroke-width="3" stroke-linejoin="round"/>`+strich('M30 23 Q46 29 68 21',RA.K,4.5))},
  {t:`translate(140 ${88+y+(t?12:0)}) rotate(${t?-66:fr?-12:-26})`,f:RA.F,d:'M-14 16 C-26 -4 -18 -30 2 -30 C22 -30 27 -4 14 16 Q0 22 -14 16z',innen:`<path d="M-7 11 C-14 -4 -9 -19 3 -19 C14 -18 16 -3 8 11 Q0 15 -7 11z" fill="${RA.P}"/>`}])}

// ------------------------------------------------ Springender Quader: beim Laufen hüpft er, dabei staucht und streckt er sich
const QU={K:'#0d2440',F:'#34b6e8',S:'#1f7fc0',T:'#9be8ff',R:'#1a5c9c',RS:'#124479',P:'#ff9fc0'};
function quader(o){const w=o.b||112,h=o.h||82,z=o.z||0,tx=26,ty=22,x0=128-w/2-tx/2+6,x1=x0+w,u=201-z,t0=u-h,k=o.kipp||0,sk=o.sk||0,t=o.a==='trau',mx=x0+w/2+8,my=t0+h*.44;
 const v=`rotate(${k} ${128} ${u-h/2})`;
 const f={t:v,f:QU.F,d:`M${x0+7} ${t0} H${x1-7} Q${x1} ${t0} ${x1+sk} ${t0+7} L${x1} ${u-7} Q${x1} ${u} ${x1-7} ${u} H${x0+7} Q${x0} ${u} ${x0} ${u-7} L${x0+sk*-1} ${t0+7} Q${x0} ${t0} ${x0+7} ${t0}z`,
  innen:`<path d="M${x0-20} ${u-h*.24} Q${x0+w*.3} ${u-h*.34} ${x0+w*.6} ${u-h*.22} T${x1+20} ${u-h*.3} V${u+20} H${x0-20}z" fill="${QU.S}"/>`+strich(`M${x0+12} ${t0+h*.42} V${t0+13} H${x0+28}`,QU.T,7)+`<path d="${oval(mx-31,my+h*.2,8,5)} ${oval(mx+33,my+h*.2,8,5)}" fill="${QU.P}"/>`,
  drauf:`<g transform="translate(${mx} ${my})">`+(o.a==='weit'?[-17,19].map(e=>`<path d="${oval(e,0,12,13)}" fill="#fff"/><path d="${oval(e+2,1,4.5,5)}" fill="${QU.K}"/>`).join(''):augen(QU.K,o.a==='zu'?'zu':o.a,-17,19,0,null,1.05*(o.auge||1)))
   +(t?strich('M-7 25 Q2 16 11 24',QU.K,5):o.m==='auf'?`<path d="M-9 14 Q2 19 13 14 Q12 31 2 31 Q-8 31 -9 14z" fill="#8c2450" stroke="${QU.K}" stroke-width="5" stroke-linejoin="round"/>`:o.m==='o'?`<path d="${oval(2,24,6,7)}" fill="#8c2450" stroke="${QU.K}" stroke-width="5"/>`:strich('M-8 16 Q2 26 12 16',QU.K,5))+'</g>'};
 return bild(QU.K,[...(o.linien?[{f:'#ffffff',d:'M86 206 h2 v-14 h-2z'},{f:'#ffffff',d:'M124 210 h2 v-20 h-2z'},{f:'#ffffff',d:'M160 206 h2 v-14 h-2z'}]:[]),
  {t:v,f:QU.T,d:`M${x0+3} ${t0-2} L${x0+tx} ${t0-ty} H${x1+tx-3} L${x1-2} ${t0-2}z`,innen:strich(`M${x0+tx+8} ${t0-ty+8} H${x0+tx+34}`,'#ffffff',6)},
  {t:v,f:QU.R,d:`M${x1+2} ${t0+1} L${x1+tx} ${t0-ty+3} V${u-ty+2} L${x1+2} ${u-3}z`,innen:`<path d="M${x1-9} ${u-h*.28} L${x1+tx+9} ${u-ty-h*.32} V${u+20} H${x1-9}z" fill="${QU.RS}"/>`},f])}
const p0=[[0,0],[0,0],[0,0],[0,0]];


const A8=[0,1,2,3,4,5,6,7],si=(k,m=1,v=0)=>Math.sin((k/8*m+v)*2*Math.PI),co=(k,m=1,v=0)=>Math.cos((k/8*m+v)*2*Math.PI);
// Schritt: halbe Runde am Boden nach hinten, halbe Runde angehoben nach vorn
const schritt=(k,v,w=12,h=13)=>{const t=(k/8+v)%1;if(t<.5)return [w-4*w*t,0];const s=(t-.5)*2;return [-w+2*w*s,h*Math.sin(Math.PI*s)]};
const gang=(k,w,h)=>[schritt(k,0,w,h),schritt(k,.5,w,h),schritt(k,.5,w,h),schritt(k,0,w,h)],wipp=(k,h=2)=>-1-h*co(k,2,.12);
async function malen(L){const b=await chromium.launch();
 for(const [name,B] of L){const z=Math.ceil(B.length/7),p=await b.newPage({viewport:{width:2016,height:z*264},deviceScaleFactor:2});
  const f=i=>`<svg width="288" height="264" viewBox="-24 -40 288 264" style="display:block"><filter id="krumm${i}" filterUnits="userSpaceOnUse" x="-80" y="-80" width="440" height="420"><feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter><g transform="translate(${128*.06} ${211-216*.94}) scale(.94)">${B[i]().replaceAll('#krumm','#krumm'+i)}</g></svg>`;
  await p.setContent(`<body style="margin:0;background:transparent;display:grid;grid-template-columns:repeat(7,288px);grid-auto-rows:264px;align-content:start">`+B.map((_,i)=>f(i)).join(''));
  await p.screenshot({path:`${__dirname}/${name}.png`,omitBackground:true});await p.close()}
 await b.close()}

GLANZ.add('#ffb48c');
const PF={K:'#33100f',F:'#dc4a2e',S:'#8e2523',L:'#ffa585',G:'#f6b03a',D:'#cc7124',O:'#ec8430',H:'#fff0c4',W:'#c03a2c',WS:'#7c1f22',B:'#fbd793',BS:'#dc9a4c'},
 PM={K:'#241a1e',F:'#8a5450',S:'#523036',L:'#b18079',G:'#b39468',D:'#7d6044',O:'#8f6247',H:'#d9c8aa',W:'#75423f',WS:'#472a2f',B:'#c4ab84',BS:'#927654'};
let C=PF;
// Flamme: Fuß bei 0/0, Spitze nach oben, sw = Schwanken
const fl=(h,w,sw=0)=>`M${-w*.62} 0 C${-w*1.25} ${-h*.36} ${-w*.35+sw*.3} ${-h*.55} ${sw} ${-h} C${w*.35+sw*.5} ${-h*.66} ${w*1.3} ${-h*.42} ${w*.62} 0 Q0 ${w*.42} ${-w*.62} 0z`;
const flamme=(x,y,h,w,sw,rot=0,f=C.O,i=C.G,x2)=>({t:`translate(${x} ${y}) rotate(${rot})`,f,d:fl(h,w,sw),innen:`<path d="${fl(h*.66,w*.62,sw*.6)}" fill="${i}"/>`+(x2?`<path d="${fl(h*.36,w*.36,sw*.3)}" fill="${x2}"/>`:'')});
// Schweiffeder: schmaler Kiel, breites Ende mit Flammenzacken und Auge
const schweif=(x,y,rot,l,k)=>{const Y=(q,v)=>(v+k*q*q*3).toFixed(1),X=q=>(-l*q).toFixed(1),p=(q,v)=>`${X(q)} ${Y(q,v)}`;return {t:`translate(${x} ${y}) rotate(${rot})`,f:C.F,
 d:`M6 -7 C${p(.25,-8)} ${p(.42,-6)} ${p(.56,-11)} Q${p(.7,-23)} ${p(.88,-24)} L${p(.86,-15)} Q${p(1.02,-20)} ${p(1.2,-11)} Q${p(1.09,-5)} ${p(1.06,0)} Q${p(1.12,6)} ${p(1.08,15)} Q${p(.98,10)} ${p(.88,11)} L${p(.86,18)} Q${p(.68,17)} ${p(.56,7)} C${p(.42,4)} ${p(.25,7)} 6 8z`,
 innen:`<path d="M10 2 C${p(.25,1)} ${p(.42,0)} ${p(.6,1)} V60 H10z" fill="${C.S}"/><path d="M${p(.5,-40)} L${p(.6,-7)} L${p(.52,0)} L${p(.6,6)} L${p(.5,40)} H${-l*1.5} V-60z" fill="${C.G}"/><path d="M${p(.52,3)} Q${p(.8,8)} ${p(1.2,-1)} V80 H${X(.5)}z" fill="${C.D}"/>`
  +`<path d="${oval(-l*.79,+Y(.79,-3),7,6)}" fill="${C.S}"/><path d="${oval(-l*.79-1.5,+Y(.79,-4.5),2.6,2.2)}" fill="${C.H}"/>`}};
// Schwungfeder nach links, mit Kiel und goldener Spitze
const blatt=(x,y,rot,l,w,f,q=.62)=>({t:`translate(${x} ${y}) rotate(${rot})`,f,d:`M6 ${-w*.7} C${-l*.3} ${-w*1.15} ${-l*.75} ${-w*1.1} ${-l} ${-w*.1} C${-l*.86} ${w*.95} ${-l*.4} ${w*1.1} 6 ${w*.8}z`,
 innen:`<path d="M${-l*(q+.12)} -40 L${-l*(q+.2)} 0 L${-l*(q+.12)} 40 H-140 V-40z" fill="${f===C.WS?C.D:C.G}"/>`});
const FAN='M18 -15 C2 -24 -22 -12 -30 8 Q-32 17 -24 17 Q-24 27 -13 24 Q-9 33 0 27 Q9 28 12 18 C20 8 24 -4 18 -15z',
 FLG='M14 -10 C-2 -20 -26 -20 -40 -13 Q-46 -7 -39 -2 Q-43 8 -31 10 Q-29 20 -17 17 Q-10 26 0 19 Q12 20 16 8z';
const schuppen=L=>L.map(([x,y])=>strich(`M${x-6} ${y-3} q0 7 6 7 q6 0 6 -7`,C.S,2.8)).join('');
// Flügel als Liste von Teilen; dw = Schlagwinkel, ohne dw angelegt
const schwinge=(x,y,sp,dw,f,sch)=>{const m=p=>({...p,t:`translate(${x} ${y}) scale(${sp} 1) ${dw===undefined?'':`rotate(${dw} 6 6)`} ${p.t||''}`});
 return (dw===undefined?[blatt(4,16,-62,42,9,sch),blatt(0,12,-46,54,9.5,f),blatt(-4,6,-31,62,10,f),
   {f,d:FAN,innen:`<path d="M-50 9 Q-22 16 -6 7 T30 5 V60 H-50z" fill="${C.WS}"/>`+strich('M-20 -1 Q-11 -13 4 -14',C.L,5)}]
  :[blatt(0,14,-62,44,9,sch),blatt(-10,12,-40,54,9.5,sch),blatt(-18,8,-20,60,10,f),blatt(-22,2,-2,64,10,f),blatt(-22,-5,15,60,9.5,f),
   {f,d:FLG,innen:`<path d="M-60 3 Q-30 9 -10 2 T30 0 V60 H-60z" fill="${sch}"/>`+(f===C.WS?'':strich('M-30 -6 Q-18 -12 -4 -12',C.L,5))}]).map(m)};
// Haubenfeder, nach hinten geschwungen
const haube=(kopf,x,y,rot,h,s)=>({t:`${kopf} translate(${x} ${y}) rotate(${rot})`,f:C.F,d:`M-7 5 C-9 ${-h*.35} -15 ${-h*.55} ${-22+s} ${-h*1.02} C${-6+s*.7} ${-h*.98} 13 ${-h*.62} 8 5z`,
 innen:`<path d="M-40 ${-h*.42} L-7 ${-h*.34} L20 ${-h*.48} V${-h*1.3} H-40z" fill="${C.G}"/>`});
const hinten=(x,y,dw)=>{const c=C;C={...c,G:c.D};const t=schwinge(x,y,-1,dw,c.WS,c.WS);C=c;return t};
const spitzen=(y,x0,n,w,h,f)=>`<path d="M${x0} ${y-60}`+` V${y} `+Array.from({length:n},(_,i)=>`Q${x0+i*w+w*.12} ${y+h*.8} ${x0+i*w+w*.5} ${y+h} Q${x0+i*w+w*.88} ${y+h*.8} ${x0+(i+1)*w} ${y}`).join(' ')+` V${y-60}z" fill="${f}"/>`;
// o: b Höhe, n Kopfneigung, k Schweif, s Flammen, dw Flügel, h Haubengröße, liegt
function vogel(o){const l=o.liegt,b=l?16:(o.b||0),k=o.k||0,s=o.s||0,h=o.h||1,fl2=o.flug,fr=o.a==='froh',t=l;
 const kopf=`translate(0 ${b+(l?10:0)}) rotate(${(o.n||0)+(l?10:0)} 140 118)`;
 const bein=x=>({f:C.O,d:fl2?`M${x-6} ${178+b} h12 l-3 16 l-6 4 l-7 -4z`:`M${x-6} 182 L${x-6} 192 L${x-13} 196 Q${x-13} 202 ${x-7} 201 H${x+12} Q${x+18} 201 ${x+15} 195 L${x+6} 191 V182z`});
 const auf=o.dw!==undefined,u=l?201:188+b;
 return [schweif(98,152+b,(o.sr||0)+42+(l?-36:0),92,-6-k),schweif(92,160+b,(o.sr||0)+16+(l?-15:0),l?92:102,-5+k*.7),schweif(94,170+b,(o.sr||0)-8+(l?6:0),l?70:88,-4-k*.6),
  ...(auf?hinten(150,136+b,o.dw*.62-14):[]),
  ...(l?[]:[bein(112),bein(140)]),
  haube(kopf,122,78,-52,40*h,s-3),haube(kopf,132,66,-27,52*h,s-1),haube(kopf,146,60,-4,50*h,s+1),haube(kopf,159,60,16,34*h,s+2),
  {f:C.F,d:`M84 ${150+b} C84 ${128+b} 104 ${118+b} 116 ${108+b} C126 ${96+b} 160 ${96+b} 165 ${116+b} C174 ${132+b} 174 ${152+b} 166 ${168+b} C158 ${l?198:184+b} 140 ${u} 122 ${u} C98 ${u} 84 ${l?196:172+b} 84 ${150+b}z`,
   innen:`<path d="M60 ${164+b} Q90 ${178+b} 118 ${170+b} V${230+b} H60z" fill="${C.S}"/><path d="M200 ${100+b} H142 C126 ${124+b} 114 ${158+b} 122 ${u+20} H200z" fill="${C.B}"/><path d="M108 ${230+b} L117 ${164+b} Q126 ${174+b} 135 ${165+b} Q144 ${175+b} 153 ${165+b} Q162 ${174+b} 180 ${160+b} V${230+b}z" fill="${C.BS}"/>`+[[141,132],[158,134],[149,148]].map(([x,y])=>strich(`M${x-6} ${y+b} l6 6 l6 -6`,C.BS,5)).join('')+``},
  {t:kopf,f:C.F,d:'M108 90 C106 68 124 53 147 53 C171 53 186 68 186 90 C186 111 170 121 148 121 C140 121 134 120 129 117 L112 126 L117 111 L99 113 L110 101z',
   innen:`<path d="M90 104 Q124 116 146 111 T200 106 V140 H90z" fill="${C.S}"/>`+strich('M118 88 Q120 75 128 70',C.L,5),
   drauf:augen(C.K,o.a,142,173,82,null,.92)},
  {t:kopf,f:C.D,d:'M149 99 Q155 91 163 92 Q176 94 180 107 Q181 117 175 121 Q172 113 165 113 Q154 111 149 99z',innen:`<path d="M140 104 Q160 102 170 107 T186 120 V84 H140z" fill="${C.G}"/>`+strich('M157 98 Q161 95 166 97',C.H,3)},
  ...(auf?schwinge(100,128+b,1,o.dw,C.W,C.WS):schwinge(110,(l?134:136)+(l?22:b),1,undefined,C.W,C.WS))]}
const funke=(x,y,r,f=PF.G)=>({f,duenn:1,d:`M${x} ${y-r*1.5} L${x+r} ${y} L${x} ${y+r*1.5} L${x-r} ${y}z`});
const flocke=(x,y,r)=>({f:'#a9a3ac',duenn:1,d:oval(x,y,r,r*.8)});
const AS={K:'#26202a',F:'#8f8994',S:'#5f5967',L:'#c3bec7'};
const haufen=(g,h=1)=>({f:AS.F,d:`M66 201 C70 ${201-16*h} 86 ${201-20*h} 98 ${201-31*h} C108 ${201-44*h} 124 ${201-38*h} 132 ${201-45*h} C146 ${201-47*h} 152 ${201-32*h} 164 ${201-26*h} C178 ${201-20*h} 188 ${201-12*h} 190 201z`,
 innen:`<path d="M40 190 Q80 178 118 187 T220 180 V230 H40z" fill="${AS.S}"/>`+(g?[[104,184,9],[134,172,8],[156,188,9],[124,193,7]].map(([x,y,r],i)=>`<path d="${oval(x,y,r*1.35,r*.8)}" fill="${g>1?PF.O:'#a8443a'}"/><path d="${oval(x+1,y,r*.7,r*.4)}" fill="${g>1?PF.G:PF.O}"/>`).join(''):'')+strich(`M88 ${201-20*h} Q98 ${201-25*h} 106 ${201-34*h}`,AS.L,5)});
const kueken=(y,a,s,n=0)=>[{...flamme(0,0,30,9,s-3),t:`translate(120 ${y-22}) rotate(${-24+n})`},{...flamme(0,0,34,10,s),t:`translate(132 ${y-24}) rotate(${4+n})`},
 {t:`translate(130 ${y}) rotate(${n})`,f:PF.F,d:oval(0,0,32,29),innen:`<path d="M-40 10 Q-10 20 40 8 V40 H-40z" fill="${PF.S}"/>`+strich('M-22 -4 Q-20 -18 -8 -22',PF.L,5),drauf:augen(PF.K,a,-3,20,-6,null,.8)},
 {t:`translate(130 ${y}) rotate(${n})`,f:PF.G,d:'M2 7 Q6 2 11 3 Q20 5 21 15 Q13 13 10 15 Q3 14 2 7z'}];
const gross=(y,h,w,s)=>[flamme(98,y,h*.72,w*.62,s-10,-12),flamme(160,y,h*.68,w*.6,s+8,12),flamme(128,y,h,w,s,0,PF.O,PF.G,PF.H)];
const malV=o=>{C=o.p||PF;return `<g transform="translate(${128*.13} ${201*.13}) scale(.87)">`+bild(C.K,[...(o.hinter||[]),...vogel(o),...(o.vor||[])])+'</g>'};
const mal=(...t)=>{C=PF;return bild(AS.K,t.flat())};
const glut={...PF,F:'#f6b03a',S:'#dd7a2a',W:'#ee9a34',WS:'#cc6a26',G:'#fff0c4',D:'#f3c56a',B:'#fff0c4',BS:'#f3c56a'};
const schatten=(h)=>`<ellipse cx="126" cy="203" rx="${46-h*.25}" ry="${8-h*.04}" fill="#000" opacity=".38"/>`;
const st=o=>()=>(o.schatten?schatten(-o.b-40):'')+malV(o);
const PH=[...A8.map(k=>st({b:1.5-1.5*co(k),k:4*si(k),s:5*si(k,2),n:1.5*si(k,1,.2),h:1+.08*co(k,2),a:k===5?'zu':undefined})),
 ...A8.map(k=>st({flug:1,dw:4+38*co(k),b:-46+6*si(k),schatten:1,k:6*si(k,1,.3),s:-8+4*si(k,2),sr:-6,n:3})),
 ...A8.map(k=>st({a:'froh',dw:8+20*co(k,2),b:1.5+1.5*co(k,2),n:6*si(k),k:6*si(k),s:7*si(k,2),h:1.15+.1*co(k,2),vor:[funke(30+k%4*4,84-k%4*14,6),funke(222-k%4*4,96-(k+2)%4*16,6)]})),
 st({liegt:1,a:'trau',p:PM,h:.6,s:0}),st({liegt:1,a:'zu',p:PM,h:.5,s:2,n:3}),
 st({a:'weit',dw:44,b:-5,h:1.25,s:-5,n:-4,k:8}),st({a:'weit',dw:36,b:0,h:1.3,s:6,n:3,k:-6}),
];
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
malen([['Phoenix',PH]]);
