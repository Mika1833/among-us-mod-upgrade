import subprocess
s=open('neu4/nager.js',encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
r("function maus(o){","function maus(o){if(o.art==='auf'&&!o.liegt)return mausauf(o);const art=o.art;")
# Käse nicht mehr in der Pfote
i=s.index("...(l?[kaese(221,184,3)]:[kaese(192");j=s.index("])])}\n",i)
s=s[:i]+"...(l?[kaese(221,184,3)]:[])])}\n"+s[j+len("])])}\n"):]
# im Maul: vor dem Kopf gezeichnet, Zähne darüber; auf dem Kopf: zwischen den Ohren
r("  {t:`translate(164 ${112+y}) rotate(${o.n||0})`,f:MA.F,","  ...(!l&&art==='maul'?[{...kaese(0,0,0),t:`translate(164 ${112+y}) rotate(${o.n||0}) translate(50 37) rotate(${10+(o.kr||0)*.5})`}]:[]),\n  {t:`translate(164 ${112+y}) rotate(${o.n||0})`,f:MA.F,")
r("  {t:`translate(130 ${82+y+(t?14:0)}) rotate(","  ...(!l&&art==='kopf'?[{...kaese(0,0,0),t:`translate(${164+(o.kk||0)} ${112+y}) rotate(${(o.n||0)+(o.kn||0)}) translate(-6 -50) rotate(4)`}]:[]),\n  {t:`translate(130 ${82+y+(t?14:0)}) rotate(")
r("const RA={K:","""// Aufrecht: läuft auf den Hinterbeinen und trägt den Käse mit beiden Vorderpfoten
function mausauf(o){const b=o.b||0,fr=o.a==='froh',[p1,p2]=o.p2||[[0,0],[0,0]],w=o.w||0,g=o.g||0,kx=o.kx||0,ky=(o.ky||0)+b,H=`rotate(${g} 110 190) translate(136 ${93+b}) rotate(${o.n||0})`,V=`rotate(${g} 110 190)`;
 const bein=(x,[dx,h],f,z)=>[...(f===MA.S?[{linie:24,f,d:`M${x} ${168+b} L${x+dx*.8+1} ${184-h}`}]:[]),{f:z,d:`M${x-9+dx} ${190-h} C${x+dx} ${184-h} ${x+18+dx} ${185-h} ${x+26+dx} ${190-h} Q${x+33+dx} ${196-h} ${x+27+dx} ${201-h} H${x-6+dx} Q${x-15+dx} ${199-h} ${x-9+dx} ${190-h}z`,drauf:strich(`M${x+18+dx} ${200-h} l-1 -5 M${x+25+dx} ${200-h} l-1 -5`,f===MA.S?MA.K:MA.PS,2.5)},
  ...(f===MA.S?[]:[{f,d:`M${x-31} ${166+b} C${x-32} ${146+b} ${x-12} ${137+b} ${x+6} ${142+b} C${x+25} ${147+b} ${x+31} ${162+b-h*.3} ${x+24+dx*.4} ${175+b*.5-h*.5} C${x+20+dx*.7} ${186-h*.8} ${x+12+dx} ${193-h} ${x+dx} ${193-h} C${x-16+dx*.8} ${193-h*.9} ${x-31} ${183+b*.5-h*.3} ${x-31} ${166+b}z`,innen:`<path d="M${x-50} ${178+b-h*.4} Q${x} ${190+b-h*.5} ${x+45} ${168+b-h*.4} V240 H${x-50}z" fill="${MA.S}"/>`}])];
 const ohr=(x,y,rot,m,f)=>({t:`${H} translate(${x} ${y}) rotate(${rot}) scale(${m})`,f,d:'M-17 20 C-32 -4 -24 -38 2 -38 C28 -38 34 -4 17 20 Q0 28 -17 20z',innen:`<path d="M-9 14 C-19 -5 -13 -26 3 -26 C19 -25 21 -4 10 14 Q0 19 -9 14z" fill="${f===MA.S?MA.PS:MA.P}"/>`+(f===MA.S?'':strich('M-20 -6 Q-19 -24 -8 -31',MA.L,5))});
 return bild(MA.K,[{linie:9,f:MA.PS,d:`M74 ${176+b} C48 ${190+b} 22 ${178+w/2} 24 ${154+w} C26 ${136+w} 46 ${142+w} 42 ${124+w} C40 ${114+w} 32 ${110+w} 26 ${114+w}`},
  ...bein(122,p2,MA.S,MA.PS),
  {t:V,linie:12,f:MA.S,d:`M140 ${136+b} Q152 ${138+b} ${166+kx} ${146+ky}`},
  {t:V,f:MA.F,d:`M98 ${106+b} C72 ${118+b} 58 ${146+b} 62 ${168+b} C66 ${188+b} 90 ${192+b} 114 ${191+b} C140 ${190+b} 152 ${174+b} 151 ${152+b} C150 ${130+b} 146 ${114+b} 136 ${104+b}z`,innen:`<path d="M40 ${168+b} Q80 ${186+b} 120 ${182+b} V240 H40z" fill="${MA.S}"/><path d="M128 ${100+b} C108 ${130+b} 102 ${168+b} 122 ${196+b} H180 V${100+b}z" fill="${MA.B}"/>`+strich(`M72 ${152+b} Q76 ${134+b} 88 ${124+b}`,MA.L,6)},
  ...bein(92,p1,MA.F,MA.P),
  ohr(12,-41,fr?6:16,.9,MA.S),
  {t:H,f:MA.F,d:'M-46 0 C-46 -26 -26 -40 -2 -39 C24 -38 40 -22 54 0 C64 9 66 20 56 26 C40 36 20 38 -2 37 C-28 37 -46 24 -46 0z',
   innen:`<path d="M-60 16 Q-34 30 -8 25 Q10 12 34 12 T80 6 V60 H-60z" fill="${MA.S}"/><path d="M-4 40 C0 18 24 10 70 12 V60 H-4z" fill="${MA.B}"/>`,
   drauf:strich('M2 8 L-14 4 M1 15 L-15 16',MA.K,3)+`<path d="${oval(57,10,8,7)}" fill="${MA.P}" stroke="${MA.K}" stroke-width="5"/>`+augen(MA.K,o.a,6,33,-6,null,.95)+`<path d="M36 27 h9 v10 h-9z" fill="#fff" stroke="${MA.K}" stroke-width="3"/>`+strich('M24 23 Q37 30 49 24',MA.K,4.5)},
  ohr(-34,-30,fr?-14:-28,1,MA.F),
  {...kaese(0,0,0),t:`${V} translate(${171+kx} ${158+ky}) rotate(${o.kr||-6}) scale(1.05)`},
  {t:V,f:MA.PS,d:oval(172+kx,143+ky,9.5,7)},
  {t:V,linie:13,f:MA.F,d:`M124 ${143+b} Q128 ${158+b} ${140+kx} ${163+ky}`},
  {t:V,f:MA.P,d:oval(149+kx,164+ky,11,8.5)}])}
const RA={K:""")
i=s.index("const N8=[")
s=s[:i]+r"""const A=(art)=>[...A8.map(k=>({p:p0,b:1.5-1.5*co(k),w:5*si(k),n:1.5*si(k,1,.2),ky:si(k),kn:1.5*si(k,1,.45),a:k===5?'zu':undefined})),
 ...A8.map(k=>({p:gang(k),p2:[schritt(k,0,17,17),schritt(k,.5,17,17)],b:art==='auf'?-2-4*co(k,2,.12):wipp(k),g:art==='auf'?7:0,w:6*si(k),n:art==='auf'?-5+2*si(k,2):2*si(k,2),kr:-6-4*si(k,2),kn:4*si(k,2,.2),kk:1.5*si(k,2,.2),ky:2*si(k,2)})),
 ...A8.map(k=>({p:p0,a:'froh',b:2-2*co(k,2),n:-2+5*si(k),w:9*si(k),ky:-2+3*co(k,2),kn:3*si(k,1,.3),g:art==='auf'?3*si(k):0})),reihe[8],reihe[9],reihe[10],reihe[11]].map(v=>()=>maus({...v,art}));
malen([['Brie-maul',A('maul')],['Brie-kopf',A('kopf')],['Brie-auf',A('auf')]]);
"""
open('neu4/brie.js','w',encoding='utf-8').write(s)
r=subprocess.run(['node','neu4/brie.js'],capture_output=True,text=True);print(r.returncode,r.stderr[-800:])
from PIL import Image
c=Image.new('RGB',(2016,224*6),(143,179,179))
for z,n in enumerate(('maul','kopf','auf')):
    q=Image.open(f'neu4/Brie-{n}.png').convert('RGBA');q=q.resize((2016,q.height//2),Image.LANCZOS)
    for i,k in enumerate((0,3,5,18,20,24,26,8,9,10,11,12,13,14)):
        e=q.crop((k%7*288,k//7*224,k%7*288+288,k//7*224+224));c.paste(e,(i%7*288,(z*2+i//7)*224),e)
c.save('neu4/blick.png')
