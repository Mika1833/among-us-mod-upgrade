// Zerberus und Katze im Stil der Haustiere aus dem Spiel: dicke farbige Kontur, zwei Farbtöne, wenig Details, leicht krumme Linien.
// 14 Bilder zu je 288x224, Mitte x=152 (viewBox beginnt bei -24), Boden bei y=211
const {chromium}=require('playwright');let n=0;
const oval=(x,y,a,b)=>`M${x-a} ${y} a${a} ${b} 0 1 0 ${2*a} 0 a${a} ${b} 0 1 0 ${-2*a} 0z`;
const AUSSEN=13.5,INNEN=4.6;
// Teile: {d, f, t:transform, innen: Zeichnung im Teil, drauf: Zeichnung darüber, frei: ohne Innenkontur}
function bild(K,teile){
 const ds=p=>Array.isArray(p.d)?p.d:p.d.split(/(?<=z) (?=M)/);
 const s=(p,b)=>ds(p).map(d=>p.linie?`<path d="${d}" fill="none" stroke="${K}" stroke-width="${p.linie+b*2}" stroke-linejoin="round" stroke-linecap="round"/>`:`<path d="${d}" fill="${K}" stroke="${K}" stroke-width="${b*2}" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
 const g=(p,x)=>`<g transform="${p.t||''}">${x}</g>`;
 let o=teile.map(p=>g(p,s(p,p.duenn?AUSSEN*.45:AUSSEN))).join('');
 for(const p of teile){if(p.linie){o+=g(p,(p.frei?'':s(p,INNEN))+ds(p).map(d=>strich(d,p.f,p.linie)).join('')+(p.drauf||''));continue}
  const id='k'+(n++);o+=g(p,(p.frei?'':s(p,p.fein?2.6:INNEN))+`<clipPath id="${id}">${ds(p).map(d=>`<path d="${d}"/>`).join('')}</clipPath><g clip-path="url(#${id})"><rect x="-300" y="-300" width="900" height="900" fill="${p.f}"/>${p.innen||''}</g>${p.drauf||''}`)}
 return `<g filter="url(#krumm)">${o}</g>`}
const bein=(x,y,dx,hub)=>{const a=x+dx,b=201-hub;return `M${x-13} ${y} L${a-11} ${b-8} Q${a-11} ${b} ${a-4} ${b} L${a+8} ${b} Q${a+16} ${b} ${a+14} ${b-8} L${a+10} ${b-14} L${x+12} ${y}z`};
const welle=(y,f)=>`<path d="M-20 ${y+2} Q0 ${y-7} 24 ${y} T64 ${y+2} T104 ${y-1} T144 ${y+3} T184 ${y-6} T224 ${y-10} V260 H-20z" fill="${f}"/>`;
const GLANZ=new Set(['#9280b3','#ffc98a','#f3c27c','#fffbe0','#fff1b8','#dbe5ea','#ffd9c2','#f3a98f','#ece8f4','#bda491','#93aae0','#9d89a8','#ffd994','#fff0a8','#808000','#00ff00','#c3c6cc','#ffd6ee','#d6f59a','#ffc08a']);
const strich=(d,f,w)=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" ${GLANZ.has(f)&&w>=5?'stroke-dasharray="15 11 2 60"':''} stroke-linecap="round" stroke-linejoin="round"/>`;
const s0=[[0,0],[0,0],[0,0],[0,0]];
const L1=[[12,0],[-11,8],[-11,9],[13,0]],L2=[[2,0],[0,13],[0,13],[2,0]],L3=[[-11,9],[13,0],[13,0],[-11,8]],L4=[[0,13],[2,0],[2,0],[0,13]];



// ------------------------------------------------ Vorschläge: Maus, Ratte, Marienkäfer, Geist (Stehen, Laufen, Trauern, Streicheln)
function augen(K,a,x1,x2,y,f,r=1){let o='';for(const e of [x1,x2])o+=a==='zu'?strich(`M${e-8*r} ${y+2} q${8*r} ${7*r} ${16*r} 0`,K,6):a==='weit'?`<path d="${oval(e,y-1,11*r,14.5*r)}" fill="${f||K}"/>`+(f?`<path d="${oval(e+2,y,4.2*r,5.2*r)}" fill="${K}"/>`:'')+`<path d="${oval(e+4*r,y-6*r,3.8*r,4.4*r)} ${oval(e-4*r,y+5*r,2*r,2.2*r)}" fill="${f?'#fff':'#cfcbdc'}"/>`:a==='froh'?strich(`M${e-9*r} ${y+4} q${9*r} ${-14*r} ${18*r} 0`,K,6)
 :a==='trau'?`<path d="${oval(e,y+1,7*r,7*r)}" fill="${f||K}"/><path d="${oval(e+2,y+2,f?4*r:0.1,f?5*r:0.1)}" fill="${K}"/><path d="${oval(e+3,y-2,2.2,2.6)}" fill="#fff"/>`+strich(`M${e-10*r} ${y+(e===x1?-8:-15)} L${e+10*r} ${y+(e===x1?-15:-8)}`,K,5)
 :`<path d="${oval(e,y,9*r,12*r)}" fill="${f||K}"/>`+(f?`<path d="${oval(e+3,y+2,5*r,7*r)}" fill="${K}"/>`:'')+`<path d="${oval(e+4*r,y-4*r,2.8*r,3.4*r)}" fill="#fff"/>`;return o}


const linie=(d,f,w)=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Glanz als mehrere kurze Pinselstriche
const pinsel=(x,y,f,g=-35,m=1)=>`<g transform="translate(${x} ${y}) rotate(${g}) scale(${m})">`+[[0,0,24,6],[5,8,13,4.5],[-15,3,7,5],[28,5,5,4]].map(([a,b,l,w])=>linie(`M${a} ${b} q${l/2} -3 ${l} 0`,f,w)).join('')+'</g>';
const auge=(x,y,a,K,gl,r=1)=>a==='zu'?linie(`M${x-8*r} ${y+2} q${8*r} ${7*r} ${16*r} 0`,K,6):a==='froh'?linie(`M${x-9*r} ${y+5} q${9*r} ${-15*r} ${18*r} 0`,K,6):a==='weit'?`<path d="${oval(x,y-1,11.5*r,15*r)}" fill="${K}"/><path d="${oval(x+3*r,y-6*r,4.4*r,4.2*r)} ${oval(x-4*r,y+6*r,2.2*r,2.2*r)}" fill="${gl}"/>`
 :`<path d="${oval(x,y+(a==='trau'?6:0),9.5*r,(a==='trau'?8:12)*r)}" fill="${K}"/><path d="${oval(x+2.5*r,y+(a==='trau'?3:-5)*r,3.6*r,3*r)}" fill="${gl}"/>`;
const braue=(x1,x2,y,K)=>linie(`M${x1-10} ${y+2} L${x1+8} ${y-6} M${x2-8} ${y-6} L${x2+10} ${y+2}`,K,5);
// ---------- Waddels
const WS={K:'#1d1c26',F:'#868c99',S:'#565b70',D:'#3a3d50',L:'#c5ccd6',B:'#80452e',BD:'#5b3029',P:'#ee8fae',PS:'#b2527c',H:'#22212b',Z:'#f6ecd2'};
const huf=(x,y,[dx,h],f)=>{const a=x+dx,b=201-h;return {frei:1,f,d:`M${x-18} ${y-16} C${x-15} ${y+4} ${a-12} ${b-14} ${a-11} ${b-3} Q${a-11} ${b} ${a-7} ${b} H${a+8} Q${a+13} ${b} ${a+12} ${b-4} C${a+11} ${b-14} ${x+15} ${y+4} ${x+18} ${y-16}z`,innen:`<path d="M${a-20} ${b-9} Q${a} ${b-12} ${a+20} ${b-8} V${b+9} H${a-20}z" fill="${WS.H}"/>`}};
// Freudensprung: ducken, abspringen, schweben, landen; einmal nach links, einmal nach rechts geneigt
function schweinfroh(k){const [h,sy,g,e,w]=[[0,.9,0,8,6],[12,1.05,-5,2,-4],[24,1.02,-7,-14,-10],[13,1.03,-3,-18,-4],[0,.9,0,8,6],[12,1.05,3,2,-4],[24,1.02,6,-14,-10],[13,1.03,3,-18,-4]][k];
 const q=h/24,p=[[-9*q,0],[-5*q,0],[9*q,0],[7*q,0]].map(([x])=>[x,-0]);
 return `<g transform="translate(128 ${201-h}) rotate(${g}) scale(${2-sy} ${sy}) translate(-128 -201)">`+schwein({a:'froh',p,ohr:e,w,sn:-g*.6,sy:-2*q,b:-3*q})+'</g>'}
function schwein(o){if(o.froh!==undefined)return schweinfroh(o.froh);const b=o.b||0,l=o.liegt,r=o.rolle,y=l?20:r?16:b,t=o.a==='trau'||o.traurig,p=o.p||[[0,0],[0,0],[0,0],[0,0]],e=o.ohr||0,sx=o.sx||0,sy=o.sy||0,u=l||r?201:186+b;
 const top=(l?92:r?92:72+b);
 const ohr=(x,yy,g,f)=>({frei:1,t:`translate(${x} ${yy}) rotate(${g})`,f,d:'M-14 16 C-19 -4 -14 -20 -3 -27 C10 -21 17 -4 13 16z',innen:`<path d="M-5 12 C-8 -3 -5 -12 -1 -16 C6 -11 8 -2 6 12z" fill="${WS.PS}"/>`});
 const sw={linie:7,frei:1,f:WS.S,d:r||l?`M52 ${u-36} C34 ${u-42} 24 ${u-30} 30 ${u-22}`:`M54 ${128+b} C36 ${128+b} 28 ${138+b+(o.w||0)} 34 ${150+b+(o.w||0)}`};
 const borsten={frei:1,f:WS.BD,d:`M76 ${top+20} L72 ${top-1} L88 ${top+6} L90 ${top-9} L105 ${top+1} L110 ${top-13} L122 ${top} L130 ${top-10} L138 ${top+8} L130 ${top+24}z`};
 const hoch=(x,g,f)=>({frei:1,t:`translate(${x} ${top+22}) rotate(${g})`,f,d:'M-17 10 C-13 -10 -12 -24 -11 -36 Q-10 -40 -6 -40 H6 Q11 -40 11 -36 C12 -24 13 -10 17 10z',innen:`<path d="M-20 -50 H20 V-29 Q0 -26 -20 -30z" fill="${WS.H}"/>`});
 return bild(WS.K,[sw,...(r?[hoch(104,2-r*10,WS.D),hoch(188,22+r*10,WS.D)]:l?[]:[huf(100,172+b,p[1],WS.D),huf(178,168+b,p[3],WS.D)]),...(r?[]:[borsten]),ohr(r?196:162,top+(r?24:8),(t?52:r?60:22)+e,WS.S),
  {frei:1,f:WS.F,d:`M46 ${(top+u)/2+6} C42 ${top+26} 76 ${top} 120 ${top} C168 ${top-2} 204 ${top+24} 206 ${(top+u)/2+4} C206 ${u-12} 172 ${u} 122 ${u} C78 ${u} 48 ${u-10} 46 ${(top+u)/2+6}z`,
   innen:`<path d="M20 ${top+44} C50 ${top+50} 62 ${u-44} 92 ${u-40} S150 ${u-22} 176 ${u-32} S214 ${u-40} 230 ${u-44} V240 H20z" fill="${WS.S}"/><path d="M70 ${top+34} C64 ${top+20} 84 ${top+8} 100 ${top+14} C116 ${top+12} 116 ${top+30} 102 ${top+34} C98 ${top+48} 76 ${top+48} 70 ${top+34}z" fill="${WS.B}"/><path d="M78 ${u-26} C88 ${u-36} 108 ${u-32} 116 ${u-20} C112 ${u-8} 84 ${u-8} 78 ${u-26}z" fill="${WS.BD}"/>`+pinsel(120,top+15,WS.L,4,.95)},
  ...(r?[hoch(78,-18+r*10,WS.S),hoch(146,6-r*10,WS.S)]:l?[]:[huf(76,176+b,p[0],WS.S),huf(154,176+b,p[2],WS.S)]),ohr(r?128:116,top+(r?22:6),(t?-48:-10)-e,WS.F),
  {fein:1,t:`translate(${188+sx} ${(l?162:r?152:134+b)+sy}) rotate(${o.sn||0})`,f:WS.P,d:'M-32 4 C-34 -14 -14 -21 8 -20 C27 -19 35 -9 33 4 C31 17 16 21 -4 20 C-20 20 -31 16 -32 4z',innen:`<path d="M-50 9 Q-8 14 50 4 V40 H-50z" fill="${WS.PS}"/>`+linie('M-14 -11 q8 -4 17 -2 M8 -12 l3 0','#fac4d4',4),
   drauf:`<path d="${oval(3,-1,3.6,6)} ${oval(19,-2,3.4,5.6)}" fill="#6d2347"/>`+`<path d="M-27 12 C-36 8 -38 -2 -35 -9 C-28 -6 -22 2 -19 11z" fill="${WS.Z}"/>`+`<g transform="rotate(${-(o.sn||0)}) translate(${-sx} ${-sy})">${auge(-46,-32,o.a,WS.K,'#8d95ad',1)+auge(-10,-34,o.a,WS.K,'#8d95ad',.95)+(o.a==='trau'?braue(-46,-10,-50,WS.K):'')}</g>`}])}
const G1=[[10,0],[-10,7],[-9,8],[11,0]],G2=[[2,0],[0,10],[0,10],[2,0]],G3=[[-9,8],[11,0],[10,0],[-10,7]],G4=[[0,10],[2,0],[2,0],[0,10]];
const SCHWEIN=[{},{sx:3,sy:3,sn:5,b:1},{ohr:10,sx:2,sy:-3,sn:-5},{a:'zu',b:2},{p:G1,b:0,w:4},{p:G2,b:-4,w:-3,ohr:6},{p:G3,b:0,w:4},{p:G4,b:-4,w:-3,ohr:6},{liegt:1,a:'trau',sy:7},{liegt:1,a:'zu',traurig:1,sy:9},{a:'weit',b:-22,p:[[-10,16],[-6,18],[10,16],[8,18]],ohr:-14,w:-8},{a:'weit',b:-3,ohr:-10},...[0,1,2,3,4,5,6,7].map(k=>({froh:k}))];
// ---------- Shelldon
const KR={K:'#33100c',F:'#dd4a2c',S:'#96261f',L:'#ff9d7c',M:'#f6a932',MS:'#cd6f1f',MD:'#fff0c4',ML:'#ffdf95',A:'#fbeccb'};
function krebs(o){const b=o.b||0,t=o.a==='trau'||o.traurig,z=o.zu,y=z?20:o.liegt?16:b,k=o.k||0,zl=o.zl||0,zr=o.zr||0,p=o.p||[0,0,0,0];
 const schere=(x,yy,g,m,auf)=>({frei:1,t:`translate(${x} ${yy+y}) rotate(${g}) scale(${m})`,f:KR.F,d:`M-10 28 C-36 20 -40 -10 ${-20-auf} -36 C${-14-auf*.5} -20 -8 -8 1 -6 C8 -10 ${14+auf*.4} -18 ${16+auf} -30 C34 -10 30 22 10 28z`,innen:`<path d="M-50 6 C-24 18 6 18 12 4 S30 -8 50 -12 V50 H-50z" fill="${KR.S}"/>`+pinsel(-27,0,KR.L,-78,.6)});
 const bn=(x,q,f)=>({linie:10,frei:1,f,d:`M${x} ${172+y} L${x+(x<128?-9:9)+q*.6} ${184+Math.min(y,4)-Math.abs(q)*.3} L${x+(x<128?-5:5)+q} ${197-(q<0?5:0)}`});
 const arm=d=>({linie:12,frei:1,f:KR.S,d});
 const muschel={frei:1,t:`rotate(${k} 128 190)`,f:KR.M,d:`M62 ${170+y} C52 ${158+y} 60 ${146+y} 73 ${141+y} C64 ${130+y} 70 ${116+y} 82 ${110+y} C75 ${98+y} 80 ${72+y} 92 ${54+y} C100 ${42+y} 108 ${54+y} 118 ${67+y} C134 ${72+y} 144 ${80+y} 148 ${92+y} C166 ${94+y} 180 ${104+y} 184 ${116+y} C204 ${122+y} 214 ${138+y} 204 ${152+y} C160 ${174+y} 110 ${184+y} 62 ${170+y}z`,
  innen:`<path d="M40 ${152+y} C80 ${168+y} 120 ${162+y} 150 ${148+y} S200 ${128+y} 230 ${120+y} V230 H40z" fill="${KR.MS}"/><g id="streif"><path d="M82 ${111+y} C110 ${112+y} 134 ${104+y} 150 ${89+y} L156 ${97+y} C140 ${116+y} 108 ${124+y} 76 ${120+y}z M72 ${142+y} C112 ${146+y} 160 ${136+y} 186 ${114+y} L194 ${122+y} C168 ${148+y} 116 ${158+y} 66 ${152+y}z" fill="${KR.MD}"/><path d="M84 ${84+y} C98 ${88+y} 112 ${84+y} 124 ${72+y} L130 ${78+y} C118 ${92+y} 98 ${97+y} 82 ${93+y}z" fill="${KR.MD}"/></g><path d="M130 ${127+y} C160 ${122+y} 180 ${112+y} 230 ${96+y} V${150+y} C190 ${146+y} 160 ${152+y} 120 ${158+y}z" fill="#8a3c12" opacity=".28"/>`+pinsel(90,72+y,KR.ML,-66,.6)+pinsel(96,106+y,KR.ML,-8,.0)+pinsel(94,132+y,KR.ML,-6,.85)};
 if(z)return `<g transform="translate(0 ${-(o.hoch||0)})">`+bild(KR.K,[muschel,{frei:1,t:`rotate(${k} 128 190)`,f:'#33100c',d:`M98 ${162} C104 ${148+y} 188 ${136+y} 194 ${152+y} C198 ${174+y} 176 199 146 199 C114 199 96 192 98 162z`,innen:`<path d="M90 190 Q146 206 200 176 V220 H90z" fill="#5a1c14"/>`,drauf:`<path d="${oval(131,174,16,17)} ${oval(166,170,14,15)}" fill="${KR.A}"/><path d="${oval(134,175,5,6)} ${oval(168,171,5,6)}" fill="${KR.K}"/>`},{...schere(100,166,-14,.62,o.k<0?4:-2)},{...schere(196,170,16,.46,0)}])+'</g>';
 const au=(x,yy,r)=>{const c=o.a,q=o.bl===undefined?3:o.bl;return {fein:1,f:KR.A,d:oval(x,yy+y,r,r*1.08),innen:`<path d="M${x-r-2} ${yy+y+r*.45} Q${x} ${yy+y+r*.95} ${x+r+2} ${yy+y+r*.3} V${yy+y+r*2} H${x-r-2}z" fill="#dfbf92"/>`,drauf:c==='zu'||c==='froh'?auge(x,yy+y,c,KR.K,''):`<path d="${oval(x+q,yy+y+(c==='trau'?5:1),r*.52,r*.66)}" fill="${KR.K}"/><path d="${oval(x+q+2,yy+y-6+(c==='trau'?7:0),3.6,3)}" fill="#b98f86"/>`+(c==='trau'?`<path d="M${x-r} ${yy+y+(x<150?3:-6)} L${x+r} ${yy+y+(x<150?-6:3)} C${x+r} ${yy+y-r*1.5} ${x-r} ${yy+y-r*1.5} ${x-r} ${yy+y+(x<150?3:-6)}z" fill="${KR.F}"/>`+linie(`M${x-r} ${yy+y+(x<150?3:-6)} L${x+r} ${yy+y+(x<150?-6:3)}`,KR.K,3.5):'')}};
// Schulter, Ellbogen, Handgelenk; die Schere sitzt mit ihrem Fuß auf dem Handgelenk
 const greifer=q=>{const li=q<0,z=li?zl:zr,g=li?(o.gl||0):(o.gr||0),au=li?(o.al||0):(o.ar||0),m=li?.98:.74,l=o.liegt;
  const [hx,hy]=l?(li?[52,186]:[214,187]):(li?[45,157+z+y]:[213,155+z+y]),w=l?(li?-58:62):(li?-14:18)+g;
  const s=l?(li?[96,186]:[184,186]):(li?[99,172+y]:[181,169+y]),e=l?(li?[74,192]:[198,192]):(li?[67,177+y+z*.35]:[202,175+y+z*.35]);
  return [{linie:li?13:11,frei:1,f:KR.S,d:`M${s[0]} ${s[1]} Q${e[0]} ${e[1]} ${hx} ${hy}`},
   {frei:1,fein:1,t:`translate(${hx} ${hy}) rotate(${w}) scale(${m}) translate(0 -27)`,f:KR.F,d:`M-10 28 C-36 20 -40 -10 ${-20-au} -36 C${-14-au*.5} -20 -8 -8 1 -6 C8 -10 ${14+au*.4} -18 ${16+au} -30 C34 -10 30 22 10 28z`,innen:`<path d="M-50 6 C-24 18 6 18 12 4 S30 -8 50 -12 V50 H-50z" fill="${KR.S}"/>`+pinsel(-27,0,KR.L,-78,.6)}]};
 return bild(KR.K,[...(o.liegt?[]:[bn(88,p[0],KR.S),bn(166,p[3],KR.S)]),  muschel,{frei:1,f:KR.F,d:`M90 ${168+y} C92 ${148+y} 188 ${142+y} 192 ${164+y} C194 ${184+y} 170 ${190+y} 142 ${190+y} C112 ${190+y} 88 ${186+y} 90 ${168+y}z`,innen:`<path d="M60 ${172+y} Q140 ${186+y} 220 ${168+y} V230 H60z" fill="${KR.S}"/>`},
  ...(o.liegt?[]:[bn(108,p[1],KR.F),bn(152,p[2],KR.F)]),...greifer(-1),...greifer(1),au(125,157,20),au(165,154,18)])}
const KREBS=[{},{bl:-4,al:6},{bl:6,ar:6,zr:-3},{a:'zu',b:2},{p:[-9,9,-9,9],k:-3,zl:-4},{p:[0,-4,0,-4],k:0,b:-3},{p:[9,-9,9,-9],k:3,zr:-5},{p:[-4,0,-4,0],k:0,b:-3},{liegt:1,a:'trau',k:-9},{liegt:1,a:'zu',traurig:1,k:-11},{zu:1,hoch:12,k:-4},{zu:1,k:2},{a:'froh',zl:-20,zr:-20,al:9,ar:10,gl:8,gr:-8},{a:'froh',zl:-13,zr:-13,al:-4,ar:-4,b:2}];
// ---------- Kermy
let FR;const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
const farbe=(f,s)=>({K:mix(s,'#000000',.76),F:f,S:s,D:mix(s,'#000000',.3),L:mix(f,'#ffffff',.55),B:mix(f,'#ffffff',.72),BS:mix(f,'#ffffff',.34),Z:'#f0718f'});
const GRUEN={...farbe('#62b23c','#2f7430'),B:'#e6eab0',BS:'#a9bd6a',L:'#bfe68a'};
function frosch(o){const sx=o.sx||1,sy=o.sy||1,t=o.a==='trau'||o.traurig,luft=o.luft||0,keh=o.keh||0,ba=o.backe||0;
 const fu=(x,y,w,f)=>({frei:1,f,d:`M${x-w*.6} ${y} Q${x-w*.8} ${y-10} ${x-w*.1} ${y-12} L${x+w*.7} ${y-10} Q${x+w} ${y-8} ${x+w*.86} ${y-4} Q${x+w} ${y-1} ${x+w*.8} ${y}z`});
 const hub=(x,y,r)=>({frei:1,f:FR.F,d:oval(x,y,r,r)});
 const T=[];
 if(luft){T.push({linie:15,frei:1,f:FR.D,d:luft>1?'M96 160 L62 178 L78 196':'M96 164 L60 182 L40 198'},{linie:11,frei:1,f:FR.D,d:luft>1?'M180 164 L200 180':'M176 158 L206 152'});
  T.push(luft>1?fu(84,204,24,FR.S):{frei:1,t:'translate(34 196) rotate(118)',f:FR.S,d:'M-8 6 Q-10 -6 0 -7 L24 -8 Q32 0 24 8 L0 8z'})}
 else T.push(fu(104,201,22,FR.D),{frei:1,f:FR.D,d:'M168 160 L174 194 H188 L194 160z'},fu(182,201,17,FR.D));
 const bx=o.bx||0,by=o.by||0,A=1.3;
 T.push(hub(174,98,22),{frei:1,f:FR.F,d:`M56 180 C46 146 78 108 130 104 C184 102 ${212+ba} 124 ${209+ba} 150 C${208+ba} 172 192 184 172 192 H76 Q60 192 56 180z`,
  innen:`<path d="M30 160 C70 172 100 158 128 164 S190 160 230 150 V230 H30z" fill="${FR.S}"/><path d="M116 200 C104 170 128 156 158 154 C186 152 206 152 220 142 V210 H116z" fill="${FR.B}"/><path d="M112 200 C118 184 158 188 200 166 V210 H112z" fill="${FR.BS}"/>`+pinsel(76,142,FR.L,-42,1)+`<path d="${oval(104,140,7,5)} ${oval(120,150,4.5,3.5)}" fill="${FR.S}"/>`},hub(126,97,25));
 if(keh)T.push({frei:1,f:FR.B,d:oval(174,163+keh*.2,22+keh,13+keh),innen:`<path d="M120 ${168+keh*.4} Q172 ${184+keh} 240 ${162+keh*.4} V230 H120z" fill="${FR.BS}"/>`+linie(`M${166-keh*.5} ${158-keh*.35} q5 -6 13 -7`,'#ffffff',4)});
 T.push(luft?{linie:12,frei:1,f:FR.F,d:luft>1?'M142 170 L160 188':'M146 168 L184 178'}:{frei:1,f:FR.F,d:'M122 158 C124 170 128 180 130 194 H149 C150 180 156 170 158 156z',innen:`<path d="M110 176 Q140 184 170 172 V210 H110z" fill="${FR.S}"/>`});if(!luft)T.push(fu(142,201,19,FR.S));
 const sch=luft>1?'M62 176 C62 150 88 140 104 152 C116 166 104 186 88 190 C74 194 62 188 62 176z':luft?'M56 190 C58 158 90 140 106 150 C118 164 100 184 78 194 C64 200 54 202 56 190z':'M50 180 C46 154 64 138 86 142 C108 146 112 168 102 186 Q98 198 84 198 H62 Q52 196 50 180z';
 T.push({frei:1,f:FR.F,d:sch,innen:`<path d="M30 ${luft?180:174} Q80 ${luft?190:186} 130 ${luft?172:168} V220 H30z" fill="${FR.S}"/>`,drauf:linie(luft?'M94 150 C112 152 112 170 96 184':'M78 143 C104 142 112 164 101 186',FR.D,5)});if(!luft)T.push(fu(74,201,27,FR.S));
 const mund=o.m==='auf'?`<path d="M134 139 Q174 148 207 136 Q201 164 172 164 Q142 162 134 139z" fill="#7a1f3f"/>`+linie('M134 139 Q174 148 207 136',FR.K,4):o.m==='o'?`<path d="${oval(184,144,7,6)}" fill="#7a1f3f"/>`:linie(t?'M132 154 Q150 142 166 144 T202 148':`M124 138 Q138 148 156 146 T${205+ba*.8} 136`,FR.D,5);
 T[T.length-1].drauf=(T[T.length-1].drauf||'')+auge(130+bx*.7,95+by*.6,o.a,FR.K,FR.L,A)+auge(178+bx*.7,97+by*.6,o.a,FR.K,FR.L,A*.92)+(o.a==='trau'?braue(129,177,85,FR.K):'')+mund;
 let z='';if(o.zunge){const [x,y]=o.zunge,q=`M186 150 Q${(186+x)/2+8} ${(150+y)/2+12} ${x} ${y}`;z=linie(q,FR.K,18)+linie(q,FR.Z,9)+`<path d="${oval(x,y,8,8)}" fill="${FR.Z}"/>`}
 if(o.fliege){const [x,y,f]=o.fliege;z+=`<path d="${oval(x-7,y-(f?10:5),7,f?8:5)} ${oval(x+7,y-(f?10:5),7,f?8:5)}" fill="#e9f3f6" stroke="#23232b" stroke-width="4"/><path d="${oval(x,y+1,9,7.5)}" fill="#23232b"/>`}
 return `<g transform="translate(128 ${201-(o.h||0)}) rotate(${o.g||0}) scale(${sx} ${sy}) translate(-128 -201)">`+bild(FR.K,T)+'</g>'+z}
const FROSCH=[{},{keh:5},{keh:12},{a:'zu',keh:2},{sx:1.08,sy:.8,a:''},{luft:1,h:36,g:-12,m:'auf'},{luft:2,h:44,g:2},{sx:1.1,sy:.78,a:'zu'},{a:'trau',sx:1.08,sy:.76},{a:'zu',traurig:1,sx:1.1,sy:.73},{a:'weit',sx:1.14,sy:.62,m:'o'},{a:'weit',sx:1.17,sy:.56,m:'o'},{a:'froh',keh:20,sy:1.02},{a:'froh',m:'auf',sy:.97},
 {fliege:[222,70,1],bx:3,by:-4},{fliege:[230,80,0],bx:4,by:-2,sy:.95},{fliege:[228,74,1],zunge:[226,78],bx:4,by:-3,m:'auf',sy:1.02},{zunge:[208,120],bx:3,m:'auf',fliege:[214,112,0]},{a:'zu',ba:6,backe:8,sy:.95},{a:'froh',sy:1.02},{}];
const mit=(c,B)=>B.map(v=>()=>{FR=c;return frosch(v)});
const ALLE=[['Wildschwein',SCHWEIN.map(v=>()=>schwein(v))],['Krebs',KREBS.map(v=>()=>krebs(v))],['Frosch',mit(GRUEN,FROSCH)],['FroschBlau',mit(farbe('#38bdf0','#1c74c4'),FROSCH)],['FroschRot',mit(farbe('#d42a2a','#7a1238'),FROSCH)],['FroschGelb',mit(farbe('#f5f557','#c38823'),FROSCH)],['FroschPink',mit(farbe('#ee54bb','#ac2bae'),FROSCH)]];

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

const W8=[...A8.map(k=>({sx:2*si(k),sy:2.5*si(k,2),sn:4*si(k,2,.1),b:1-co(k),w:4*si(k),ohr:k===2||k===3?9:0,a:k===6?'zu':undefined})),
 ...A8.map(k=>({p:gang(k,10,9),b:-2-2*co(k,2,.12),w:5*si(k),ohr:4*si(k,2)})),...A8.map(k=>({froh:k})),SCHWEIN[8],SCHWEIN[9],SCHWEIN[10],SCHWEIN[11]];
const S8=[...A8.map(k=>({bl:1+5*si(k),al:3-3*co(k,2),ar:3+3*co(k,2),zl:-1.5*si(k),zr:1.5*si(k),b:1-co(k),a:k===6?'zu':undefined})),
 ...A8.map(k=>({p:[-9*co(k),9*co(k),-9*co(k,1,.12),9*co(k,1,.12)],k:3*si(k),b:-1.5-1.5*co(k,2),zl:-3*si(k),zr:3*si(k)})),
 ...A8.map(k=>({a:'froh',zl:-15-8*si(k),zr:-15+8*si(k),al:3+7*co(k,2),ar:3-7*co(k,2),gl:6*si(k),gr:6*si(k),k:3*si(k),b:1-co(k,2)})),KREBS[8],KREBS[9],KREBS[10],KREBS[11]];
const K8=[{},{keh:3},{keh:7},{keh:11},{a:'zu',keh:2},{bx:4,by:-2},{bx:-4},{sy:.97},
 {sx:1.06,sy:.84},{sx:1.13,sy:.7,m:''},{luft:1,h:36,g:-12,m:'auf',sy:1.03},{luft:1,h:43,g:-5,m:'auf'},{luft:2,h:46},{luft:2,h:32,g:5},{luft:2,h:15,g:4},{sx:1.12,sy:.73,a:'zu'},
 ...A8.map(k=>({a:'froh',keh:Math.max(0,10-13*co(k)),m:k<2||k>6?'auf':'',sy:1+.03*si(k,2),sx:1-.02*si(k,2),g:2.5*si(k)})),FROSCH[8],FROSCH[9],FROSCH[10],FROSCH[11],...FROSCH.slice(14,20)];

const SIG={K:'#00003d',F:'#ff0000',S:'#0000ff',D:'#0000b2',L:'#738c00',B:'#47b800',BS:'#a85700',Z:'#f0718f'};
const EIGEN=new Set(['#7a1f3f','#f0718f']),SF=new Set(['#00003d','#ff0000','#0000ff','#0000b2','#738c00','#47b800','#a85700']),FREMD={};
const wandeln=(x,fest)=>{x=x.replace(/#([0-9a-f])([0-9a-f])([0-9a-f])(?![0-9a-f])/gi,'#$1$1$2$2$3$3').replace(/"#([0-9a-f]{6})"/gi,(m,h)=>{const c='#'+h.toLowerCase();
 if(fest)return EIGEN.has(c)?m:'"#000000"';if(EIGEN.has(c))return '"#000000"';if(SF.has(c))return m;
 const v=[1,3,5].map(k=>parseInt(c.substr(k,2),16));
 if(v[1]===0||(v[0]>0&&v[2]===0)||(v[0]===0&&v[1]===0))return m; // Mischungen aus Signalfarben
 if(Math.max(...v)-Math.min(...v)<40){const g=Math.round((v[0]+v[1]+v[2])/3).toString(16).padStart(2,'0');FREMD[c]='#00'+g+'00';return `"#00${g}00"`}
 FREMD[c]='?';return m});return x};
const R8=mit(SIG,K8);
malen([['FroschSignal',R8.map(f=>()=>wandeln(f(),false))],['FroschFest',R8.map(f=>()=>wandeln(f(),true))]]).then(()=>console.log(FREMD));
