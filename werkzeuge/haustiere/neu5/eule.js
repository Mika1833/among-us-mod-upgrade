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

const EF={nacht:{K:'#121a38',F:'#5b74b8',S:'#304180',L:'#93aae0',W:'#48609f',WS:'#2d3c74',B:'#f3e6cf',BS:'#cdb795',G:'#ffc72e',O:'#f5953a',OS:'#c4631f'},
 braun:{K:'#2a150c',F:'#a8693c',S:'#744324',L:'#d79c68',W:'#87502c',WS:'#5a321b',B:'#f7e3c0',BS:'#d4b184',G:'#ffc72e',O:'#f5953a',OS:'#c4631f'},
 schnee:{K:'#20283a',F:'#f1f4fa',S:'#b9c4dc',L:'#ffffff',W:'#d9e0ee',WS:'#a3b0cc',B:'#ffffff',BS:'#c3cde0',G:'#ffc72e',O:'#7c869c',OS:'#59637a'}};
let E=EF.nacht;
function eule(o){const b=o.b||0,t=o.a==='trau'||o.traurig,fr=o.a==='froh',l=o.liegt,d=o.dreh||0,fl=o.fl,flug=fl!==undefined,n0=o.n||0;
 // Flügel gespiegelt für die ferne Seite
 const FL={hoch:'M8 6 C-10 -4 -30 -30 -52 -62 C-62 -66 -68 -58 -64 -48 C-78 -46 -78 -34 -68 -28 C-78 -20 -72 -8 -60 -8 C-62 6 -48 12 -36 8 C-26 20 -4 26 10 26z',
  mitte:'M8 -4 C-14 -16 -44 -22 -70 -16 C-80 -10 -76 0 -66 2 C-74 12 -64 20 -54 18 C-56 30 -42 34 -34 26 C-28 38 -6 36 10 26z',
  tief:'M8 -6 C-12 -10 -32 4 -46 30 C-50 40 -42 46 -34 42 C-36 54 -24 58 -16 50 C-12 60 0 58 4 48 C10 44 14 34 12 22z',
  an:'M10 -10 C-8 -8 -20 14 -18 42 C-16 58 -8 68 2 74 C14 66 22 44 20 18z',
  matt:'M10 -4 C-14 0 -30 22 -34 48 C-34 56 -26 58 -20 54 C-16 62 -6 62 0 56 C12 48 20 34 18 14z'};
 const w=o.dw!==undefined?'mitte':l?'matt':flug?fl:fr?'mitte':o.a==='weit'?'hoch':'an';
 const fluegel=(x,y,sp,f,sch)=>({t:`translate(${x} ${y}) scale(${sp} 1) rotate(${o.dw||0} 6 6)`,f,d:FL[w],innen:(w==='hoch'?`<path d="M-90 -20 Q-40 0 20 14 V60 H-90z" fill="${sch}"/>`:w==='mitte'?`<path d="M-90 6 Q-30 4 20 14 V60 H-90z" fill="${sch}"/>`:`<path d="M-60 26 Q-20 40 30 24 V90 H-60z" fill="${sch}"/>`)});
 const y=l?20:b,fuss=x=>({f:E.O,d:flug?`M${x-9} ${184+y} h18 l3 14 l-7 5 l-5 -5 l-5 5 l-7 -5z`:`M${x-8} ${184} L${x-15} 197 Q${x-15} 201 ${x-9} 201 H${x+12} Q${x+18} 201 ${x+17} 196 L${x+8} 184z`,drauf:flug?'':''});
 const u=l?201:192+Math.min(y,3);
 const ko=t?10:0,ky=y+ko;
 const ohr=q=>`M${122+q*18} ${46+ky} L${122+q*(t?66:fr?60:57)} ${(t?48:o.a==='weit'?16:24)+ky} Q${122+q*62} ${66+ky} ${122+q*52} ${88+ky}z`;
 const th=o.th,gx=128+d,gy=94+ky,R=62,rad=Math.PI/180,sx=az=>R*Math.sin((az+(th||0))*rad),cz=az=>Math.cos((az+(th||0))*rad);
 const kuppe=x=>46+44*Math.pow(Math.min(1,Math.abs(x)/62),2.6);
 // Ohr auf einem gedachten Kreis: Ansatz bei 48 Grad, Spitze bei 75 Grad
 const ohr2=q=>{const m=sx(q*48)*.76,a=m-17,c=m+17,s=Math.max(-61,Math.min(61,sx(q*75))),A=Math.max(-55,a),D=Math.min(55,c);return `M${122+A} ${kuppe(A)+ky+3} L${122+s} ${24+ky} L${122+D} ${kuppe(D)+ky+3} L${122+m*.6} ${100+ky}z`};
 let g='';
 const sch=`<path d="${oval(gx-25,gy,28,29)}" fill="${E.B}"/><path d="${oval(gx+25,gy,28,29)}" fill="${E.B}"/>`;
 if(th!==undefined){let s1='',s2='',s3='';const fx=122+6*Math.cos(th*rad)-(th>0?9*Math.sin(th*rad):0);
  for(const q of [-24,24]){const c=cz(q);if(c>.3)s1+=`<path d="${oval(fx+sx(q),gy,28*Math.pow(c,.8),29)}" fill="${E.B}"/>`;
   const c2=cz(q*.92),x=fx+sx(q*.92);if(c2>.16)s2+=`<path d="${oval(x,gy,18*c2,18)}" fill="${E.G}" stroke="${E.K}" stroke-width="5"/><path d="${oval(x+th*.05*c2+2*c2,gy,9*c2,10)}" fill="${E.K}"/><path d="${oval(x+4*c2,gy-5,3.4*c2,4)}" fill="#fff"/>`}
  if(cz(0)>.1){const x=fx+sx(0),w=8*cz(0);s3=`<path d="M${x-w} ${gy+13} Q${x} ${gy+7} ${x+w} ${gy+13} L${x+1+th*.06} ${gy+30}z" fill="${E.O}" stroke="${E.K}" stroke-width="4.5" stroke-linejoin="round"/>`}
  for(const [a,c] of [[-17,84],[0,84],[17,84],[-9,99],[9,99],[0,114]]){const k=-cz(a);if(k>.2){const x=126+R*Math.sin((180-a+th)*rad)*1;const w=7*k;s1+=strich(`M${x-w} ${c+y} l${w} 7 l${w} -7`,E.S,5)}}
  g='';o.kopf=s1+s2+s3}
 else for(const e of [-23,23]){const x=gx+e;
  g+=o.a==='zu'?strich(`M${x-13} ${gy-1} q13 12 26 0`,E.K,6):fr?strich(`M${x-13} ${gy+5} q13 -19 26 0`,E.K,6):
   `<path d="${oval(x,gy,18,o.a==='weit'?21:18)}" fill="${E.G}" stroke="${E.K}" stroke-width="5"/><path d="${oval(x+(d<0?-3:3),gy+(t?4:0),o.a==='weit'?6:9,o.a==='weit'?7:10)}" fill="${E.K}"/><path d="${oval(x+(d<0?-1:6),gy-5,3.4,4)}" fill="#fff"/>`+(t?''+strich(`M${x-19} ${gy+(e<0?-13:-25)} L${x+19} ${gy+(e<0?-25:-13)}`,E.K,6):'')}
 if(th===undefined)g+=`<path d="M${gx-8} ${gy+13} Q${gx} ${gy+7} ${gx+8} ${gy+13} L${gx+1} ${gy+30}z" fill="${E.O}" stroke="${E.K}" stroke-width="4.5" stroke-linejoin="round"/>`;
 return `<g transform="translate(${128*.15} ${201*.15}) scale(.85)">`+bild(E.K,[{f:E.WS,d:l?'M80 180 L36 190 L40 201 H92z':`M84 ${158+y} L${44} ${188+y} L58 ${196+y} L62 ${200+y} L98 ${188+y}z`},
  ...(flug?[fuss(104),fuss(140)]:[]),fluegel(182,(l?142:w==='an'?126:116)+(l?0:b),-1,E.WS,E.WS),
  ...(l||flug?[]:[fuss(102),fuss(142)]),
  {t:n0?`rotate(${n0} 122 ${190+y})`:'',f:E.F,d:[`M122 ${46+ky} C168 ${44+ky} 184 ${76+ky} 184 ${116+ky} C${l?204:188} ${160+y} ${l?190:166} ${u} 122 ${u} C${l?54:78} ${u} ${l?40:56} ${160+y} 60 ${116+ky} C60 ${76+ky} 76 ${44+ky} 122 ${46+ky}z`,...(th!==undefined?[ohr2(-1),ohr2(1)]:[ohr(-1),ohr(1)])],
   innen:`<path d="M20 ${150+y} Q60 ${166+y} 90 ${158+y} T160 ${160+y} T240 ${150+y} V260 H20z" fill="${E.S}"/><path d="${oval(130+d*.15,164+y,41,40)}" fill="${E.B}"/>`+[[116,149],[144,149],[130,166]].map(([a,c])=>strich(`M${a-8+d*.15} ${c+y} l8 7 l8 -7`,E.BS,6)).join('')
    +strich(`M72 ${100+ky} Q72 ${78+ky} 84 ${66+ky}`,E.L,6)+(th!==undefined?o.kopf:o.hinten?[[104,84],[122,84],[140,84],[113,99],[131,99],[122,114]].map(([a,c])=>strich(`M${a-7} ${c+y} l7 7 l7 -7`,E.S,5)).join(''):sch),drauf:o.hinten?'':g},
  fluegel(w==='an'?64:66,(l?142:w==='an'?126:116)+(l?0:b),1,E.W,E.WS)])+'</g>'}
const B1=[{},{dreh:-17},{hinten:1},{a:'zu'},{fl:'hoch',b:-14,n:3},{fl:'mitte',b:-20,n:3},{fl:'tief',b:-26,n:3},{fl:'mitte',b:-20,n:3},
 {liegt:1,a:'trau'},{liegt:1,a:'zu',traurig:1},{b:-6,a:'weit',n:-3},{b:0,a:'weit',n:3},{b:2,a:'froh',n:-4},{b:0,a:'froh',n:4}];
const EB=B1.map(v=>()=>{E=EF.nacht;return eule(v)});
const EV=['nacht','braun','schnee'].flatMap(f=>[{},{fl:'hoch',b:-14,n:3}].map(v=>()=>{E=EF[f];return eule(v)}));

const A8=[0,1,2,3,4,5,6,7],si=(k,m=1,v=0)=>Math.sin((k/8*m+v)*2*Math.PI),co=(k,m=1,v=0)=>Math.cos((k/8*m+v)*2*Math.PI);
// Schritt: halbe Runde am Boden nach hinten, halbe Runde angehoben nach vorn
const schritt=(k,v,w=12,h=13)=>{const t=(k/8+v)%1;if(t<.5)return [w-4*w*t,0];const s=(t-.5)*2;return [-w+2*w*s,h*Math.sin(Math.PI*s)]};
const gang=(k,w,h)=>[schritt(k,0,w,h),schritt(k,.5,w,h),schritt(k,.5,w,h),schritt(k,0,w,h)],wipp=(k,h=2)=>-1-h*co(k,2,.12);
async function malen(L){const b=await chromium.launch();
 for(const [name,B] of L){const z=Math.ceil(B.length/7),p=await b.newPage({viewport:{width:2016,height:z*264},deviceScaleFactor:2});
  const f=i=>`<svg width="288" height="264" viewBox="-24 -40 288 264" style="display:block"><filter id="krumm${i}" filterUnits="userSpaceOnUse" x="-80" y="-80" width="440" height="420"><feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter><g transform="translate(${128*.06} ${211-216*.94}) scale(.94)">${B[i]().replaceAll('#krumm','#krumm'+i)}</g></svg>`;
  await p.setContent(`<body style="margin:0;background:transparent;display:grid;grid-template-columns:repeat(7,288px);grid-auto-rows:264px;align-content:start">`+B.map((_,i)=>f(i)).join(''));
  await p.screenshot({path:`${__dirname}/${name}.png`,omitBackground:true});await p.close()}
 await b.close()}

const E8=[{},{th:-18},{th:-38},{th:180},{th:38},{th:18},{a:'zu',b:1},{b:2},
 ...A8.map(k=>({fl:'mitte',dw:4+38*co(k),b:-52+6*si(k),n:3,schatten:1})),
 ...A8.map(k=>({a:'froh',dw:6+22*co(k,2),n:5*si(k),b:1+co(k,2)})),B1[8],B1[9],B1[10],B1[11],{th:-68},{th:-105},{th:-142},{th:142},{th:105},{th:68}];
const schatten=(h)=>`<ellipse cx="126" cy="203" rx="${46-h*.25}" ry="${8-h*.04}" fill="#000" opacity=".38"/>`;
malen([['Eule',E8.map(v=>()=>{E=EF.nacht;return (v.schatten?schatten(-v.b-46):'')+eule(v)})]]);
