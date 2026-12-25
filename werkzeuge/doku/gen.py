import re,base64,struct,sys
src=open(sys.argv[1],encoding='utf-8-sig').read(); out=sys.argv[2]
f32=lambda x:struct.unpack('f',struct.pack('f',x))[0]
named={k:re.findall(r'"([^"]*)"',v) for k,v in re.findall(r'string\[\] (\w+) = new string\[\]\s*\{([^}]*)\}',src)}
opts={}
for line in src.splitlines():
    m=re.match(r'\s*(?:if \([^=]*\) )?(\w+)\s*=\s*CustomOption\.Create\((\d+), Types\.(\w+), (.*)$',line)
    if not m: continue
    var,i,typ,rest=m.groups(); i=int(i)
    q=re.search(r'"((?:[^"\\]|\\.)*)"\)?\s*,\s*(.*)$',rest); name=q[1].replace('\\n',' '); rest=q[2]
    name=re.sub(r'\s+',' ',name).strip()
    if rest.startswith('new string[]'):
        sel=re.findall(r'"([^"]*)"',rest[:rest.index('}')]); d=0
    elif re.match(r'(true|false)\b',rest): sel=['Off','On']; d=int(rest.startswith('true'))
    elif re.match(r'[\d.]+f?\s*,',rest):
        a=[float(x) for x in re.match(r'([\d.]+)f?\s*,\s*([\d.]+)f?\s*,\s*([\d.]+)f?\s*,\s*([\d.]+)f?',rest).groups()]
        sel=[];s=f32(a[1])
        while s<=f32(a[2]): sel.append(s); s=f32(s+f32(a[3]))
        d=sel.index(f32(a[0])) if f32(a[0]) in sel else 0
    else: sel=named[re.match(r'\w+',rest)[0]]; d=0
    assert i not in opts,i
    opts[i]=dict(var=var,typ=typ,name=name,sel=sel,d=d)
total=len(re.findall(r'^[^/\n]*CustomOption\.Create\(',src,re.M))
opts[345]=dict(var='opportunistSpawnRate',typ='Neutral',name='Opportunist',sel=opts[340]['sel'],d=0)   # kommt aus TorBugfix.dll
print('gelesen',len(opts),'von',total)
by={o['var']:i for i,o in opts.items()}
skip={0,10423,10424,10425,10426}
use=[i for i,o in opts.items() if i not in skip and o['typ'] in('General','Impostor','Neutral','Crewmate','Modifier')]
W=dict(isDraftMode='On',draftModeAmountOfChoices=15,draftModeTimeToChoose=20,draftModeShowRoles='On',
 neutralRolesCountMin=1,neutralRolesCountMax=3,maxNumberOfMeetings=15,finishTasksBeforeHauntingOrZoomingOut='Off',
 janitorCooldown=10,morphlingCooldown=10,camouflagerCooldown=10,vampireKillDelay=3,vampireCooldown=10,eraserCooldown=10,eraserCanEraseAnyone='On',
 tricksterPlaceBoxCooldown=2.5,tricksterLightsOutCooldown=10,tricksterLightsOutDuration=5,cleanerCooldown=10,warlockCooldown=10,warlockRootTime=1,
 bountyHunterBountyDuration=30,bountyHunterPunishmentTime=0,bountyHunterArrowUpdateIntervall=2.5,witchCooldown=10,witchAdditionalCooldown=0,witchTriggerBothCooldowns='Off',
 ninjaCooldown=10,bomberBombDestructionTime=10,bomberBombCooldown=2.5,yoyoBlinkDuration=10,yoyoMarkCooldown=2.5,yoyoAdminTableCooldown=2.5,yoyoSilhouetteVisibility='50%',
 guesserIsImpGuesserRate='50%',guesserNumberOfShots=15,guesserHasMultipleShotsPerMeeting='On',
 arsonistCooldown=2.5,arsonistDuration=1,jackalKillCooldown=10,jackalCreateSidekickCooldown=10,jackalCanCreateSidekick='On',sidekickPromotesToJackal='On',sidekickCanKill='On',
 vultureCooldown=10,vultureNumberToWin=3,lawyerIsProsecutorChance='50%',lawyerKnowsRole='On',pursuerCooldown=5,pursuerBlanksNumber=20,thiefCooldown=5,
 mayorCanSeeVoteColors='On',mayorTasksNeededToSeeVoteColors=0,mayorMaxRemoteMeetings=5,mayorChooseSingleVote='On (Until Meeting Ends)',engineerNumberOfFixes=3,
 sheriffCooldown=10,sheriffCanKillNeutrals='On',deputySpawnRate='50%',deputyNumberOfHandcuffs=10,deputyHandcuffCooldown=10,deputyHandcuffDuration=5,deputyGetsPromoted='On (Immediately)',
 detectiveReportNameDuration=30,detectiveReportColorDuration=60,timeMasterCooldown=10,timeMasterShieldDuration=10,medicShowAttemptToShielded='On',medicShowAttemptToMedic='On',
 swapperSwapsNumber=5,swapperRechargeTasksNumber=1,hackerCooldown=5,hackerToolsNumber=30,hackerRechargeTasksNumber=1,hackerNoMove='Off',
 trackerUpdateIntervall=1,trackerCorpsesTrackingCooldown=5,trackerCorpsesTrackingDuration=10,trackerTrackingMethod='Arrow + Proximity',snitchMode='Chat & Map',
 spyCanEnterVents='On',portalmakerCooldown=10,portalmakerUsePortalCooldown=10,portalmakerLogOnlyColorType='Off',
 securityGuardCooldown=10,securityGuardTotalScrews=15,securityGuardCamPrice=1,securityGuardCamMaxCharges=30,securityGuardCamRechargeTasksNumber=1,securityGuardNoMove='Off',
 mediumCooldown=5,mediumDuration=1,mediumChanceAdditionalInfo='100%',trapperCooldown=5,trapperMaxCharges=15,trapperRechargeTasksNumber=1,trapperTrapNeededTriggerToReveal=2,trapperTrapDuration=3)
val={i:opts[i]['d'] for i in use}
rollen=[i for i in use if opts[i]['typ'] in('Impostor','Neutral','Crewmate') and opts[i]['var'].endswith('SpawnRate') and opts[i]['var']!='deputySpawnRate']
for i in rollen: val[i]=5
for k,v in W.items(): val[by[k]]=opts[by[k]]['sel'].index(v if isinstance(v,str) else f32(v))
raw=b''.join(bytes([val[i]])+struct.pack('<H',i) for i in sorted(use))
code='4.8.1!'+base64.b64encode(raw).decode()+'!'
# Kontrolle: so lesen, wie der Mod es tut
back={};p=0;last=-1
t=base64.b64decode(code.split('!')[1])
while p<len(t):
    s=t[p];p+=1
    if s>=128: s-=128;i=last+1
    else: i=struct.unpack('<H',t[p:p+2])[0];p+=2
    last=i; assert s<len(opts[i]['sel']),i; back[i]=s
assert back==val; print('Optionen im Code',len(back),'Rollen',len(rollen),'Zeichen',len(code))
fmt=lambda i,s:(lambda v:v if isinstance(v,str) else ('%g'%round(v,3)).replace('.',','))(opts[i]['sel'][s])
L=[]
for typ,titel in(('General','ALLGEMEIN'),('Impostor','IMPOSTOR-ROLLEN'),('Neutral','NEUTRALE ROLLEN'),('Crewmate','CREW-ROLLEN')):
    L+=['',titel,'-'*len(titel)]
    if typ!='General': L+=['Alle Rollen in diesem Bereich: 50%']
    for i in use:
        if opts[i]['typ']==typ and back[i]!=opts[i]['d'] and i not in rollen: L.append(f"{opts[i]['name']:<50} {fmt(i,back[i]):<24} (Standard {fmt(i,opts[i]['d'])})")
kopf=open(sys.argv[3],encoding='utf-8').read()
open(out+'/TEST-EINSTELLUNGEN.txt','w',encoding='utf-8-sig',newline='\r\n').write(kopf.rstrip()+'\n'+'\n'.join(L)+'\n')
open(out+'/TEST-EINSTELLUNGEN-CODE.txt','w',newline='').write(code)
