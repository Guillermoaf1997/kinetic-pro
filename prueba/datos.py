import time,random,json
D='dominadas-pronas-clasicas-pull-ups';FL='flexiones-estandar-neutras-en-suelo';FO='fondos-en-barras-paralelas-libres';SB='sentadilla-bulgara';LS='l-sit-en-suelo-paralelas';RU='rueda-abdominal-desde-rodillas-completa';PI='sentadilla-pistola-pistol-squat';TF='tuck-front-lever';EP='elevacion-de-piernas-estiradas-colgado-en-barra';RM='remo-australiano-neutro'
SEC={LS,TF}
def ent(now,d,n,L,h=18,**k):
    t0=int(now-d*864e5);t0=t0-(t0%int(864e5))+int((h-1)*36e5);sets=[];items=[]
    for ix,(s,vs,ld) in enumerate(L):
        items.append({'slug':s,'sets':len(vs),'rest':90,'target':[max(1,v-(1 if ix%2 else 0)) for v in vs],**({'seconds':20} if s in SEC else {'repsMin':5,'repsMax':12})})
        for j,v in enumerate(vs):
            o={'ix':ix,'slug':s,'n':j+1,'load':ld,'at':t0+ix*6e5+j*12e4,'feel':'j'};o['seconds' if s in SEC else 'reps']=v;sets.append(o)
    w={'id':'w%d'%int(d*100),'templateId':None,'name':n,'startedAt':t0,'endedAt':t0+int(48*6e4),'effort':7,'notes':'','items':items,'sets':sets};w.update(k);return w
def atleta(now=None):
    now=now or time.time()*1000;W=[];p=lambda d,a,b:round(a+(b-a)*(63-d)/63)
    for d in range(63,2,-7):
        W.append(ent(now,d,'Tirón A',[(D,[p(d,5,10),p(d,5,8),p(d,4,7),p(d,4,7)],0),(RM,[12,12,10],0),(TF,[p(d,8,16),p(d,7,13)],0),(EP,[p(d,6,11),p(d,6,10)],0)]))
        W.append(ent(now,d-2.4,'Empuje A',[(FL,[p(d,18,30),p(d,16,25),p(d,14,22)],0),(FO,[p(d,7,14),p(d,7,12),p(d,6,11)],0),(LS,[p(d,8,19),p(d,8,16)],0)]))
        W.append(ent(now,d-4.3,'Pierna y core',[(SB,[p(d,8,12),p(d,8,12),p(d,8,11)],0),(PI,[p(d,1,4),p(d,1,3)],0),(RU,[p(d,5,11),p(d,5,10)],0)]))
        W.append({'id':'b%d'%d,'name':'Boxeo','act':'boxeo','int':2,'startedAt':int(now-(d-1)*864e5),'endedAt':int(now-(d-1)*864e5+36e5),'items':[],'sets':[],'effort':None})
    W.append(ent(now,.9,'Empuje A',[(FL,[31,26,23],0),(FO,[14,13,11],0)]));W.append({'id':'fut','name':'Fútbol','act':'futbol','int':3,'startedAt':int(now-1.3*864e5),'endedAt':int(now-1.3*864e5+54e5),'items':[],'sets':[],'effort':None})
    prog={s:{'phase':1,'target':t,'sessions':9,'last':int(now-2*864e5),'load':0,'best':max(t)} for s,t in ((D,[10,9,8,8]),(FL,[28,26,24]),(FO,[14,13,12]),(LS,[20,20,15]),(PI,[4,4,3]))}
    st={'v':2,'updatedAt':1000,'templates':[{'id':'t1','name':'Tirón A','notes':'','items':[{'slug':D,'sets':4,'repsMin':6,'repsMax':12,'rest':120},{'slug':RM,'sets':3,'repsMin':8,'repsMax':12,'rest':90},{'slug':TF,'sets':3,'seconds':15,'rest':90}]}],'prog':prog,'plan':None,'evo':{},'des':{},'challenges':['diez-dominadas','front-lever','pistol'],'onboarded':True,'equip':['Suelo','Barra','Paralelas','Anillas','Banco'],'aj':{'sem':{'1':'boxeo','5':'boxeo','0':'futbol'},'avisos':1},'body':[{'t':int(now-i*7*864e5),'kg':76-i*.2} for i in range(6,0,-1)]}
    return st,W
