// Zerberus und Katze im Stil der Haustiere aus dem Spiel: dicke farbige Kontur, zwei Farbtöne, wenig Details, leicht krumme Linien.
// 14 Bilder zu je 288x224, Mitte x=152 (viewBox beginnt bei -24), Boden bei y=211
const {chromium}=require('playwright');let n=0;
const oval=(x,y,a,b)=>`M${x-a} ${y} a${a} ${b} 0 1 0 ${2*a} 0 a${a} ${b} 0 1 0 ${-2*a} 0z`;
const AUSSEN=13.5,INNEN=4.6;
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


// Reihenfolge: 4 Stehen, 8 Laufen, 3 Übergang, 2 Trauern, 2 Erschrecken, 2 Streicheln
const MW={K:'#1c1420',F:'#6d5a78',S:'#3a2c44',L:'#9d89a8',H:'#f3a7a6',HS:'#cc7076',C:'#fff2d8',SN:'#c9a9a4',E:'#9a6236',ES:'#6b4022',EL:'#c58a55',G:'#ffcb30',GS:'#d9902a'};
let helm=false;
const brocken=l=>l.map(([x,y,r,f])=>[x,y,r*1.55,f]).map(([x,y,r,f])=>({duenn:1,f:f||MW.E,d:`M${x-r} ${y} L${x-r*.5} ${y-r} L${x+r*.7} ${y-r*.8} L${x+r} ${y+r*.3} L${x} ${y+r}z`}));
function huegel(x,w,h,o={}){const l=x-w/2,r=x+w/2;return {f:MW.E,d:`M${l} 201 C${l+w*.06} ${201-h*.5} ${l+w*.2} ${201-h*.95} ${x-w*.12+(o.v||0)} ${201-h} L${x+(o.v||0)} ${201-h*.9} L${x+w*.12+(o.v||0)} ${201-h*1.04} C${r-w*.16} ${201-h*.9} ${r-w*.05} ${201-h*.5} ${r} 201z`,
 innen:`<path d="M${l-9} ${201-h*.3} Q${x-w*.2} ${201-h*.5} ${x} ${201-h*.32} T${r+9} ${201-h*.36} V230 H${l-9}z" fill="${MW.ES}"/>`+strich(`M${l+w*.24} ${201-h*.62} l7 -7 M${x+w*.16+(o.v||0)} ${201-h*.68} l8 3`,MW.EL,6)+strich(`M${x-w*.18} ${201-h*.2} l10 4 M${x+w*.2} ${201-h*.16} l9 -4`,MW.E,5)}}
function maulkoerper(o){const y=o.y||0,t=o.a==='trau'||o.traurig,fr=o.a==='froh',n0=o.n||0,sn=o.sn||0;
 const hand=(x,yy,r,f)=>({t:`translate(${x} ${yy+y}) rotate(${r})`,f:MW.C,d:[-13,-4,5,14].map(k=>`M${k-5.5} 10 L${k-1+k*.2} 38 L${k+5.5} 10z`),drauf:''});
 const ballen=(x,yy,r,f)=>({t:`translate(${x} ${yy+y}) rotate(${r})`,f:f||MW.H,d:'M-20 6 C-22 -10 -10 -17 2 -16 C16 -16 24 -6 21 8 C18 19 -17 19 -20 6z',innen:`<path d="M-30 8 Q0 2 30 8 V30 H-30z" fill="${MW.HS}"/>`});
 const [hr,hh]=o.haende||[14,0];
 let auge='';for(const x of [116,147])auge+=o.a==='zu'?strich(`M${x-8} ${79+y} q8 7 16 0`,MW.K,5):fr?strich(`M${x-9} ${83+y} q9 -14 18 0`,MW.K,5.5)
  :o.a==='weit'?`<path d="${oval(x,78+y,10.5,13)}" fill="${MW.K}"/><path d="${oval(x+4,73+y,3.8,4.4)} ${oval(x-4,84+y,2,2.2)}" fill="#cfcbdc"/>`
  :`<path d="${oval(x,79+y,8,t?8:10)}" fill="${MW.K}"/><path d="${oval(x+3,75+y,2.8,3.4)}" fill="#cfcbdc"/>`+(t?strich(`M${x-9} ${(x<130?65:58)+y} L${x+9} ${(x<130?58:65)+y}`,MW.K,5):'');
 const teile=[{f:MW.SN,d:`M72 ${178+y} L46 ${184+y} L50 ${193+y} L80 ${192+y}z`},
  ...[98,148].flatMap(x=>[{f:MW.C,d:[[4,197,14,206],[10,192,24,203],[11,187,29,196]].map(([a,b,c,e])=>`M${x+a-4} ${b-4+y} L${x+c} ${e+y} L${x+a+4} ${b-6+y}z`)},{f:MW.H,d:oval(x-4,193+y,17,8.5)}]),
  hand(178,(134+hh),-hr-6),ballen(178,134+hh,-hr-6,MW.HS),
  {f:MW.F,d:`M124 ${50+y} C166 ${50+y} 184 ${88+y} 184 ${132+y} C186 ${178+y} 164 ${194+y} 122 ${194+y} C78 ${194+y} 58 ${176+y} 62 ${132+y} C64 ${84+y} 84 ${50+y} 124 ${50+y}z`,
   innen:`<path d="M30 ${150+y} Q70 ${166+y} 110 ${156+y} T220 ${148+y} V${260+y} H30z" fill="${MW.S}"/>`+strich(`M76 ${110+y} Q80 ${78+y} 100 ${67+y}`,MW.L,7)},
  {t:`rotate(${sn} 140 ${108+y})`,f:MW.SN,d:`M130 ${97+y} C146 ${88+y} 172 ${87+y} 188 ${93+y} C203 ${99+y} 205 ${121+y} 192 ${129+y} C172 ${137+y} 134 ${135+y} 126 ${117+y} C124 ${108+y} 126 ${101+y} 130 ${97+y}z`,innen:`<path d="M110 ${120+y} Q160 ${126+y} 220 ${114+y} V${150+y} H110z" fill="#a37f7c"/>`,
   drauf:(t?strich(`M160 ${124+y} q8 -7 16 -1`,MW.K,4.5):o.a==='weit'?`<path d="${oval(166,120+y,5,5)}" fill="#7c2038" stroke="${MW.K}" stroke-width="4"/>`:strich(`M150 ${117+y} Q166 ${127+y} 184 ${117+y}`,MW.K,4.5)+`<path d="M160 ${121+y} h10 v9 h-10z" fill="#fff" stroke="${MW.K}" stroke-width="3"/>`)
    +`<path d="${oval(193,102+y,14.5,12)}" fill="${MW.H}" stroke="${MW.K}" stroke-width="5"/>`+strich(`M188 ${97+y} q4 -3 8 -1`,'#ffe1df',4)}];
 teile[teile.length-1].drauf+='';teile[teile.length-2].drauf=auge;
 if(helm)teile.push({f:MW.G,d:`M76 ${62+y} C78 ${32+y} 104 ${20+y} 126 ${20+y} C150 ${20+y} 164 ${34+y} 168 ${50+y} L182 ${54+y} L180 ${62+y} L76 ${68+y}z`,innen:`<path d="M60 ${56+y} Q120 ${47+y} 200 ${48+y} V${90+y} H60z" fill="${MW.GS}"/>`+strich(`M93 ${46+y} Q97 ${34+y} 110 ${30+y}`,'#fff0a8',6)},{f:['#8d8a86','#ffe9a0','#fffdf0'][o.lampe||0],d:oval(152,38+y,10.5,10.5),innen:o.lampe?`<path d="${oval(152,38+y,6,6)}" fill="${o.lampe>1?'#ffffff':'#ffd34f'}"/>`:`<path d="${oval(154,41+y,9,8)}" fill="#66625f"/>`+strich(`M147 ${36+y} q2 -4 6 -4`,'#c9c6c0',3)});
 teile.push(hand(84,130+hh,hr),ballen(84,130+hh,hr));
 const licht=o.lampe>1?`<path d="M152 ${28+y} L262 ${4+y} Q274 ${42+y} 262 ${82+y} L152 ${49+y} A10.5 10.5 0 0 1 152 ${28+y}z" fill="#ffe88a" opacity=".38"/><path d="M152 ${31+y} L238 ${20+y} Q246 ${42+y} 238 ${66+y} L152 ${46+y} A7.5 7.5 0 0 1 152 ${31+y}z" fill="#fff6c4" opacity=".5"/><path d="${oval(152,38+y,7,7)}" fill="#fff"/>`:o.lampe?`<path d="${oval(152,38+y,21,21)}" fill="#ffe88a" opacity=".4"/>`:'';return `<g transform="rotate(${n0} 122 ${196+y})">`+bild(MW.K,teile)+licht+'</g>'}
const schneide=(x)=>{const id='s'+(n++);return `<clipPath id="${id}"><rect x="-60" y="-80" width="420" height="278"/></clipPath><g clip-path="url(#${id})">${x}</g>`};
// Kopfsprung: der Körper dreht sich um seine Mitte, die Erde verdeckt alles unter der Kante
const loch=(x,w)=>({f:MW.E,d:`M${x-w/2} 201 C${x-w*.5} ${188} ${x-w*.3} 184 ${x} 184 C${x+w*.3} 184 ${x+w*.5} 188 ${x+w/2} 201z`,innen:`<path d="${oval(x,193,w*.36,6)}" fill="#2c1810"/>`});
function sprung(o){const [r,x,yy,sy]=o.sprung,m=o.m||1;
 const k=`<g transform="translate(${x} ${yy}) rotate(${r}) scale(${m*(2-sy)} ${m*sy}) translate(-122 -112)">`+maulkoerper(o)+'</g>';
 return (o.loch?bild(MW.K,[loch(o.loch[0],o.loch[1])]):'')+(o.zu?schneide(k)+bild(MW.K,[...brocken(o.st||[]),huegel(o.hx||128,o.hw||140,o.hh||26)]):k+(o.st?bild(MW.K,brocken(o.st)):''))}
function maulwurf(o){if(o.sprung)return sprung(o);
 if(o.lauf!==undefined){const k=o.lauf,h=[40,45,50,46,40,45,52,47][k],nase=k===5||k===6||k===7;
  const st=[[[58,176,8],[42,190,6]],[[48,158,7],[30,186,6]],[[36,150,6],[52,180,8]],[[26,172,6],[56,168,7]],[[60,176,8],[40,186,6]],[[50,156,7],[30,180,6]],[[36,152,6],[54,182,8]],[[24,176,6],[56,164,7]]][k];
  return bild(MW.K,[...brocken(st),...(nase?[{f:MW.SN,d:`M150 201 L${150} ${k===6?152:164} C162 ${k===6?138:152} 184 ${k===6?140:154} 184 ${k===6?148:160} L178 201z`},{f:MW.H,d:oval(184,k===6?144:157,13,11)}]:[]),huegel(128,k%2?128:136,h,{v:k%4===2?4:0})])}
 if(o.tief!==undefined)return schneide(maulkoerper({...o,y:o.tief}))+bild(MW.K,[...brocken(o.st||[]),huegel(o.hx||122,o.hw||150,o.hh||30)]);
 return maulkoerper(o)}
const MWB=[{},{sn:-6},{sn:5},{a:'zu'},...[0,1,2,3,4,5,6,7].map(k=>({lauf:k})),
 {tief:24,sn:-12,haende:[-150,-14],st:[[44,140,8],[206,128,8],[216,166,7]],hh:24,hw:164},{tief:66,sn:-52,haende:[-162,-26],st:[[40,122,8],[212,120,8],[24,166,7],[224,166,7]],hh:34,hw:160},{tief:128,sn:-60,haende:[-165,0],st:[[60,128,8],[186,122,8],[96,104,7],[214,164,7]],hh:44,hw:150},
 {tief:56,a:'trau',sn:6,haende:[-14,-14],hh:26,hw:176},{tief:59,a:'zu',traurig:1,sn:9,haende:[-14,-14],hh:26,hw:176},
 {tief:58,sn:-34,a:'weit',haende:[-172,-4],hh:34,hw:164,st:[[34,140,8],[218,140,8]]},{tief:66,sn:-38,a:'weit',haende:[-172,-8],hh:34,hw:164},
 {a:'froh',n:-4,haende:[-30,-4]},{a:'froh',n:4,haende:[-44,-10]}];

const GT={K:'#33180d',F:'#e3a850',S:'#a86a2f',L:'#ffd994',B:'#b97a36',H:'#f2bda3',HS:'#c98570',HL:'#ffe0d0'};
const gtband=(x,y0,y1,b,f,w)=>strich(`M${x-b*.2} ${y0} Q${x+b} ${(y0+y1)/2} ${x-b*.2} ${y1}`,f,w);
function gtkopf(x,y,r,o){const t=o.a==='trau'||o.traurig;return [
 {t:`translate(${x+4} ${y-18}) rotate(${r+(t?-70:-14)})`,f:GT.HS,d:'M-8 6 C-14 -14 -8 -32 0 -34 C9 -30 13 -12 8 6z'},
 {t:`translate(${x} ${y}) rotate(${r})`,f:GT.H,d:'M-30 2 C-32 -20 -12 -30 8 -27 C28 -24 40 -10 58 2 C66 8 66 18 56 21 C38 26 12 28 -6 25 C-22 22 -30 14 -30 2z',innen:`<path d="M-50 10 Q-10 22 24 12 T80 8 V50 H-50z" fill="${GT.HS}"/>`+strich('M-16 -12 Q-10 -19 0 -20',GT.HL,5),
  drauf:`<path d="${oval(57,8,8,7)}" fill="#7a3b34" stroke="${GT.K}" stroke-width="4"/>`+augen(GT.K,o.a,10,31,-5,null,.8)+(t?strich('M28 20 q7 -6 14 -1',GT.K,4.5):strich('M22 14 Q34 22 47 15',GT.K,4.5))},
 {t:`translate(${x-14} ${y-19}) rotate(${r+(t?-86:o.a==='froh'?-34:-22)})`,f:GT.H,d:'M-10 8 C-17 -14 -9 -36 0 -38 C10 -34 16 -12 10 8z',innen:`<path d="M-4 5 C-8 -10 -4 -26 1 -28 C6 -24 9 -10 5 5z" fill="${GT.HS}"/>`}]}
function guertel(o){const b=o.b||0;
 if(o.kugel!==undefined){const k=o.kugel,R=o.R||54,cy=201-R-(o.h||0),cx=128,id='g'+(n++);
  const drehend=`<g transform="rotate(${k*45} ${cx} ${cy})"><path d="M${cx-70} ${cy-70} H${cx-24} Q${cx-8} ${cy} ${cx-24} ${cy+70} H${cx-70}z M${cx+20} ${cy-70} Q${cx+38} ${cy} ${cx+20} ${cy+70} H${cx+70} V${cy-70}z" fill="${GT.B}"/>`+[-2,20].map(d=>strich(`M${cx+d} ${cy-62} Q${cx+d+17} ${cy} ${cx+d} ${cy+62}`,'#7d4a1e',5)).join('')+strich(`M${cx-24} ${cy-62} Q${cx-8} ${cy} ${cx-24} ${cy+62}`,'#7d4a1e',5)
   +[[-9,-34],[-5,-12],[-5,12],[-9,34],[13,-36],[18,-12],[18,12],[13,36]].map(([a,c])=>`<path d="${oval(cx+a,cy+c,3.6,4.2)}" fill="${GT.B}"/>`).join('')+[[37,-24],[43,-4],[37,17]].map(([a,c])=>`<path d="${oval(cx+a,cy+c,5,5)}" fill="${GT.F}"/>`).join('')+`<path d="${oval(cx-38,cy-16,5,5)}" fill="${GT.F}"/><path d="${oval(cx-36,cy+4,5,5)}" fill="${GT.F}"/><path d="${oval(cx-39,cy+23,5,5)}" fill="${GT.F}"/></g>`;
  const teile=[];if(o.beine)teile.push({f:GT.HS,d:oval(104,194,14,8)},{f:GT.H,d:oval(150,194,14,8)});
  if(o.kopf)teile.push(...gtkopf(o.kopf[0],o.kopf[1],o.kopf[2],o));
  const staub=(o.staub||[]).map(([x,y,r])=>({duenn:1,f:'#efe6d6',d:oval(x,y-3,r*1.5,r*1.3)}));
  const st=o.st||1;
  teile.push({t:`translate(${cx} 201) scale(${st} ${2-st}) translate(${-cx} -201)`,f:GT.F,d:oval(cx,cy,R,R),innen:drehend+`<path d="M${cx-90} ${cy+16} Q${cx-20} ${cy+42} ${cx+20} ${cy+28} T${cx+90} ${cy+8} V${cy+90} H${cx-90}z" fill="${GT.K}" opacity=".42"/>`+strich(`M${cx-38} ${cy-10} Q${cx-34} ${cy-32} ${cx-14} ${cy-40}`,GT.L,7),
   drauf:o.blick?`<path d="M${cx-6} ${cy+4} Q${cx+22} ${cy-27} ${cx+R-3} ${cy+1} Q${cx+24} ${cy+24} ${cx-6} ${cy+4}z" fill="${GT.H}" stroke="${GT.K}" stroke-width="6" stroke-linejoin="round"/><path d="${oval(cx+14,cy,6.5,9)} ${oval(cx+34,cy,6,8.5)}" fill="${GT.K}"/><path d="${oval(cx+16.5,cy-3.5,2.4,2.8)} ${oval(cx+36.5,cy-3.5,2.2,2.6)}" fill="#cfcbdc"/>`:''});
  return bild(GT.K,[...staub,...teile])}
 const l=o.liegt,y=l?18:b,[p1,p2]=o.p||[[0,0],[0,0]],u=l?201:184+b;
 return bild(GT.K,[(()=>{const w=o.w||0,d=l?'M64 176 C42 178 14 182 -14 195 C12 200 40 201 64 200z':`M64 ${155+b} C42 ${158+b} 12 ${160+b+w*.6} -14 ${187+b+w} C12 ${180+b+w*.6} 38 ${181+b} 64 ${182+b}z`;
  return {f:GT.HS,d,innen:strich(l?'M42 170 q5 16 2 34 M24 174 q4 14 1 30 M8 180 q3 10 0 22':`M42 ${150+b} q6 18 1 36 M24 ${152+b+w*.4} q6 16 2 36 M8 ${156+b+w*.7} q5 14 2 34`,'#8a5446',3.5)}})(),
  ...(l?[]:[{f:GT.HS,d:`M100 ${170+b} L98 199 H124 L122 ${170+b}z`}]),
  ...(o.vorn?[]:gtkopf(188+(o.kx||0),(l?166:140)+b+(o.ky||0),(o.n||0)+(l?10:0),o)),
  ...(l?[]:[{f:GT.H,d:[`M64 ${168+b} L60 192 Q60 201 68 201 H90 Q96 200 92 191 L90 ${168+b}z`,`M138 ${168+b} L136 192 Q136 201 144 201 H166 Q172 200 168 191 L164 ${168+b}z`],drauf:''}]),
  {f:GT.F,d:`M46 ${u-8} C38 ${126+y} 66 ${84+y} 114 ${84+y} C158 ${84+y} 184 ${116+y} 182 ${u-10} Q180 ${u} 168 ${u} H58 Q48 ${u} 46 ${u-8}z`,
   innen:`<path d="M20 ${60+y} H88 Q100 ${130+y} 84 ${230} H20z M132 ${60+y} Q146 ${130+y} 130 230 H220 V${60+y}z" fill="${GT.B}"/><path d="M20 ${166+y} Q70 ${178+y} 120 ${168+y} T220 ${162+y} V240 H20z" fill="${GT.K}" opacity=".42"/>`+[88,110,132].map(x=>strich(`M${x} ${70+y} Q${x+14} ${130+y} ${x-2} ${210}`,'#7d4a1e',5)).join('')+[[78,113],[66,130],[82,133],[57,149],[73,151],[63,170],[82,171],[152,107],[150,126],[167,124],[154,146],[172,144],[150,166],[168,165]].map(([a,c])=>`<path d="${oval(a,c+y,4.5,4.5)}" fill="${GT.F}"/>`).join('')+[[102,102],[106,121],[106,140],[105,159],[102,176],[123,102],[128,121],[128,140],[127,159],[124,176]].map(([a,c])=>`<path d="${oval(a,c+y,3.6,4.2)}" fill="${GT.B}"/>`).join('')+strich(`M62 ${118+y} Q72 ${100+y} 92 ${94+y}`,GT.L,6)}])}
const GTB=[{},{b:2,w:-4},{b:3,w:-7,ky:1},{a:'zu',b:1,w:-3},
 ...[0,1,2,3,4,5,6,7].map(k=>({kugel:k,h:[0,5,8,5,0,5,8,5][k],st:k%4===0?1.04:1,staub:k%4===0?[[62,196,8],[44,190,6]]:k%4===1?[[48,190,7],[30,182,5]]:[]})),
 {b:5,n:26,ky:6,kx:-12,a:'zu'},{kugel:0,R:55,beine:1,kopf:[170,142,44],a:'zu'},{kugel:0,R:54,st:1.06},
 {liegt:1,a:'trau',n:4},{liegt:1,a:'zu',traurig:1,n:7},{kugel:0,R:54,blick:1,h:8},{kugel:0,R:54,blick:1,st:1.05},
 {a:'froh',n:-10,b:2,w:-8},{a:'froh',n:4,b:0,w:4}];
const W1=MWB.map(v=>()=>{helm=false;return maulwurf(v)}),W2=MWB.map(v=>()=>{helm=true;return maulwurf(v)}),W3=GTB.map(v=>()=>guertel(v));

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

const flug=(k,n)=>Array.from({length:n},(_,i)=>{const s=i%2?1:-1,f=(k/6+i*.31)%1;return [122+s*(66+34*f),176-90*Math.sin(Math.PI*Math.min(1,f*.9+.08)),6+i%2*1.5]});
const UE=[8,30,54,80,106,130].map((t,k)=>({tief:t,sn:-10-10*k,haende:[-146-4*k,k%2?-26:-8],hh:18+5*k,hw:138+Math.min(k,3)*9-(k>4?8:0),st:flug(k,4)}));
UE.forEach((u,k)=>u.lampe=[0,1,2,2,2,2][k]);
const M8=[...A8.map(k=>({sn:6*si(k,2),n:.8*si(k),haende:[14+4*si(k),2*co(k)],a:k===5?'zu':undefined})),...A8.map(k=>({lauf:k})),
 ...A8.map(k=>({a:'froh',n:6*si(k),sn:-3*si(k),haende:[-36+22*si(k,2),-7+4*co(k,2)]})),MWB[15],MWB[16],MWB[17],MWB[18],...UE,
 {sprung:[-6,118,124,.84],haende:[40,-4]},
 {lampe:1,sprung:[24,116,92,1.05],m:.9,haende:[-120,-20],loch:[140,110],a:'froh'},
 {lampe:2,sprung:[78,122,72,1],m:.86,haende:[-155,-20],loch:[140,120],a:'froh'},
 {lampe:2,sprung:[132,134,98,1.03],m:.86,haende:[-168,-26],zu:1,hh:20,hw:140,hx:138,a:'froh',st:[[56,170,6],[216,172,6]]},
 {lampe:2,sprung:[164,134,160,1.05],m:.88,haende:[-168,-26],zu:1,hh:28,hw:146,hx:134,st:[[52,138,7],[208,132,8],[226,166,6]]},
 {lampe:2,sprung:[176,130,216,1.02],m:.9,haende:[-168,-26],zu:1,hh:36,hw:144,hx:130,st:[[44,112,7],[206,104,8],[70,146,6],[220,150,7]]},
 {lampe:2,sprung:[180,128,262,1],m:.9,haende:[-168,-26],zu:1,hh:42,hw:140,hx:128,st:[[40,130,7],[214,126,7],[64,164,6]]}];
const D8=[...A8.map(k=>({b:1.5-1.5*co(k),w:5*si(k),ky:si(k),n:2*si(k,1,.2),a:k===5?'zu':undefined})),...A8.map(k=>GTB[4+k]),
 ...A8.map(k=>({a:'froh',n:-3+8*si(k),ky:-2*si(k),b:1.5-1.5*co(k,2),w:9*si(k)})),GTB[15],GTB[16],GTB[17],GTB[18],
 {b:2,n:12,ky:3,kx:-5},{b:4,n:24,ky:6,kx:-12,a:'zu'},{b:6,n:38,ky:10,kx:-20,a:'zu'},{kugel:0,R:55,beine:1,kopf:[168,142,46],a:'zu'},{kugel:0,R:55,beine:1,kopf:[156,150,62],a:'zu'},{kugel:0,R:54,st:1.06}];
malen([['Maulwurf',M8.map(v=>()=>{helm=true;return maulwurf(v)})],['Guerteltier',D8.map(v=>()=>guertel(v))]]);
