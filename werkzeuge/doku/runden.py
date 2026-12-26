import sys,io,contextlib,base64,struct,re
P=sys.argv[4]; src=open(P+'/gen.py',encoding='utf-8').read().split("raw=b''.join")[0]
exec(src)   # opts, by, use, val, rollen, f32 (eigenes Skript)
basis=dict(val)
def runde(imps,crew,neu,extra,erlaubt=(),anz=3,crewmax=12):
    v=dict(basis)
    for i in use:
        if opts[i]['typ']=='Modifier': v[i]=opts[i]['d']
    for i in rollen: v[i]=0
    def s(k,x): v[by[k]]=opts[by[k]]['sel'].index(x if isinstance(x,str) else f32(x))
    s('isDraftMode','Off'); s('deputySpawnRate','0%')
    s('neutralRolesCountMin',15); s('neutralRolesCountMax',15)
    for r in imps+crew+neu: s(r+'SpawnRate','100%')
    for k,x in extra.items(): s(k,x)
    n=len(crew)+len(neu)+(v[by['deputySpawnRate']]==10); im=len(imps)+(extra.get('guesserSpawnBothRate')=='100%')
    assert im==anz and n<=crewmax,(im,n)
    raw=b''.join(bytes([v[i]])+struct.pack('<H',i) for i in sorted(use))
    t=raw;back={}
    for p in range(0,len(t),3):
        assert t[p]<len(opts[struct.unpack('<H',t[p+1:p+3])[0]]['sel']); back[struct.unpack('<H',t[p+1:p+3])[0]]=t[p]
    assert back==v
    print(im,'Impostor,',n,'Rollen,',crewmax-n,'ohne Rolle')
    return '4.8.1!'+base64.b64encode(raw).decode()+'!'
C={}
C[1]=runde(['trickster','yoyo','ninja'],['engineer','securityGuard','spy','medic','trapper','hacker','portalmaker','tracker','timeMaster'],['jackal','vulture','thief'],
 dict(modifierAntiTeleport='100%',modifierAntiTeleportQuantity='11',modifierChameleon='100%',modifierChameleonQuantity='3',modifierShifter='100%',yoyoMarkStaysOverMeeting='Off',hackerNoMove='On',medicShowShielded='Everyone',lawyerIsProsecutorChance='0%'))
C[2]=runde(['vampire','witch'],['medic','swapper','guesser','detective','lighter','medium','seer'],['thief'],
 dict(guesserIsImpGuesserRate='0%',guesserSpawnBothRate='100%',vampireKillDelay=15,modifierBloody='100%',modifierBloodyQuantity='15',swapperSwapsNumber=1))
C[3]=runde(['bomber','bountyHunter','morphling'],['medic','sheriff','portalmaker'],['arsonist','lawyer','thief'],
 dict(deputySpawnRate='100%',lawyerIsProsecutorChance='0%',modifierLover='100%',modifierLoverImpLoverRate='0%',bomberBombCooldown=20,bomberBombDestructionTime=20,morphlingDuration=20))
C[4]=runde(['cleaner','camouflager','eraser'],['engineer','medium','seer','snitch','mayor'],['jester','jackal'],
 dict(modifierAntiTeleport='100%',modifierAntiTeleportQuantity='8'))
C[6]=runde(['warlock'],['sheriff','medium'],['thief'],
 dict(modifierLover='100%',modifierLoverImpLoverRate='0%',modifierLoverBothDie='On',mediumOneTimeUse='Off'),anz=1,crewmax=6)
C[7]=runde(['cleaner'],['sheriff'],['opportunist','jester'],{},anz=1,crewmax=6)
# Bahn-Optik auf Mira: möglichst viele Rollen, die in den Schacht können, dazu der Security Guard zum Versiegeln
C[8]=runde(['trickster','yoyo','ninja'],['engineer','spy','securityGuard'],['jackal','vulture','thief'],dict(vultureNumberToWin=10))
