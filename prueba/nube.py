# La app de verdad contra los emuladores oficiales de Firebase (Auth y Firestore) con las reglas del repositorio.
import asyncio,json,sys,os,threading,http.server,functools,time,urllib.request,urllib.error
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from datos import atleta
P='demo-kinetic';FS='http://127.0.0.1:8080/v1/projects/%s/databases/(default)/documents'%P;AU='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.getcwd()));threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:%d/index.html'%srv.server_address[1];R=[0,0];LOG=[]
def log(*a):t=' '.join(str(x) for x in a);LOG.append(t);print(t,flush=True);os.makedirs('salida',exist_ok=True);open('salida/nube.txt','w').write('\n'.join(LOG))
def T(d,c,x=''):
    R[1]+=1;R[0]+=bool(c);log(('OK    ' if c else 'FALLA ')+d,'' if c else str(x)[:600])
def pide(u,tok='owner',data=None):
    r=urllib.request.Request(u,data=json.dumps(data).encode() if data else None,headers={'Content-Type':'application/json',**({'Authorization':'Bearer '+tok} if tok else {})})
    try:return 200,json.loads(urllib.request.urlopen(r,timeout=20).read())
    except urllib.error.HTTPError as e:return e.code,e.read().decode()[:200]
def docs(uid):
    s,j=pide(FS+'/users/%s/docs?pageSize=300'%uid);return {d['name'].split('/')[-1]:d.get('fields',{}) for d in j.get('documents',[])}
INI="""Object.defineProperty(window,'FIREBASE_CONFIG',{get:()=>({apiKey:'falsa',authDomain:'x',projectId:'demo-kinetic',appId:'1:1:web:1'}),set(){}});
(()=>{let k;Object.defineProperty(window,'KPFirebase',{configurable:true,get:()=>k,set:v=>{const o=v.initializeFirestore;k=Object.assign({},v,{initializeFirestore:(a,s)=>o(a,Object.assign({},s,{host:'127.0.0.1:8080',ssl:false}))})}})})();"""
async def disp(b,n):
    c=await b.new_context(viewport={'width':412,'height':860},locale='es-ES',timezone_id='Europe/Madrid',service_workers='block');await c.add_init_script(INI)
    async def red(route):
        q=route.request;u=q.url.replace('https://','http://127.0.0.1:9099/')
        try:r=await route.fetch(url=u);await route.fulfill(response=r)
        except Exception:await route.abort()
    for h in ('identitytoolkit','securetoken'):await c.route('https://%s.googleapis.com/**'%h,red)
    p=await c.new_page();p.errs=[];p.on('pageerror',lambda e:p.errs.append(str(e)));p.on('console',lambda m:p.errs.append(m.text[:200]) if m.type=='error' and 'ERR_INTERNET' not in m.text else None);p.n=n;await p.goto(U);await p.wait_for_timeout(1500);return c,p
async def cl(p,s): await p.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('no existe '+s);e.click()}",s)
async def ls(p,k): return await p.evaluate("k=>JSON.parse(localStorage.getItem('cal1.'+k))",k)
async def puerta(p): # la portada, o la bienvenida de la app instalada, antes de pedir la cuenta
    await p.evaluate("(()=>{const v=e=>e&&e.offsetParent;const a=[...document.querySelectorAll('[data-po=entra],[data-act=login-ver]')].find(v);if(a)a.click()})()");await p.wait_for_timeout(1200)
async def entra(p,modo,m='a@prueba.es',w='clave-123'):
    await puerta(p)
    await p.wait_for_selector('#lg-email',timeout=15000);await p.fill('#lg-email',m);await p.fill('#lg-pass',w);await cl(p,'[data-act=%s]'%modo);await p.wait_for_timeout(3500)
async def hasta(f,ms=15000):
    t=time.time()
    while time.time()-t<ms/1000:
        try:
            if await f():return True
        except Exception:pass
        await asyncio.sleep(.3)
    return False
nws=lambda p:p.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('cal1.w-')).length")
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(channel='chrome');s,W=atleta();s['aj']['vista']='lista'
        c1,p1=await disp(b,'1');T('quien llega ve la portada',await p1.locator('#portada').is_visible());await puerta(p1);T('«Ya tengo cuenta» pide entrar',await p1.locator('#lg-email').count()==1)
        await p1.evaluate("([s,w])=>{localStorage.setItem('cal1.visto2','1');localStorage.setItem('cal1.visto3','1');localStorage.setItem('cal1.localOnly','true');localStorage.setItem('cal1.state',JSON.stringify(s));w.forEach(x=>localStorage.setItem('cal1.w-'+x.id,JSON.stringify(x)))}",[s,W]);await p1.reload();await p1.wait_for_timeout(1200)
        await p1.evaluate("location.hash='#perfil'");await p1.wait_for_timeout(300);await cl(p1,'[data-pftab=datos]');await p1.wait_for_timeout(200);await cl(p1,'[data-act=login-open]');await p1.wait_for_timeout(1500);await entra(p1,'login-new')
        uid=await ls(p1,'owner');log('uid',uid)
        ok=await hasta(lambda:asyncio.sleep(0,len([k for k in docs(uid) if k.startswith('w-')])==len(W) and 'state' in docs(uid)));d=docs(uid);T('sube lo que había sin cuenta',ok,(len(d),len(W)))
        T('datos en pantalla',await nws(p1)==len(W) and await hasta(lambda:p1.evaluate("(location.hash='#hoy',/coach/i.test(document.getElementById('main').innerText))")),await nws(p1))
        # segundo móvil
        c2,p2=await disp(b,'2');await entra(p2,'login-email');T('el segundo móvil recibe todo',await hasta(lambda:p2.evaluate("n=>Object.keys(localStorage).filter(k=>k.startsWith('cal1.w-')).length===n",len(W))),await nws(p2));T('y las sesiones',(await ls(p2,'state'))['templates'][0]['name']=='Tirón A')
        # cambio en vivo: renombrar en el 2, se ve en el 1 sin tocar nada
        async def renombra(p,n):
            await p.evaluate("location.hash='#sesiones'");await p.wait_for_timeout(300);await cl(p,'[data-act=edit-template]');await p.wait_for_timeout(300);await p.fill('#ed-name',n);await cl(p,'[data-ed=save]')
        await renombra(p2,'Tirón nuevo');T('cambio en vivo',await hasta(lambda:p1.evaluate("JSON.parse(localStorage['cal1.state']).templates[0].name==='Tirón nuevo'")),(await ls(p1,'state'))['templates'][0]['name'])
        # el plan del entrenador viaja entre móviles, en los dos sentidos
        await p1.evaluate("()=>{const M=KPMotor,K=M._k();K.closeModal();M.ent().perfil={sexo:'h',kg:75,dias:[1,3,5],min:60};KPEntrenador.activa('res-8-15');K.closeModal()}")
        T('el plan llega al otro móvil',await hasta(lambda:p2.evaluate("!!KPMotor.planActivo()&&KPMotor.planActivo().id==='res-8-15'")),(await ls(p2,'state')).get('ent'))
        await p2.evaluate("()=>{const M=KPMotor,K=M._k();K.closeModal();M.ent().perfil=Object.assign({},M.perfil(),{min:30});K.saveState();K.render()}");T('y los ajustes vuelven',await hasta(lambda:p1.evaluate("KPMotor.perfil().min===30&&!!KPMotor.planActivo()")),(await ls(p1,'state')).get('ent'))
        # sin conexión en los dos, cambios distintos
        await c1.set_offline(True);await c2.set_offline(True);await p1.wait_for_timeout(500)
        await p1.evaluate("location.hash='#sesiones'");await p1.wait_for_timeout(300);await cl(p1,'[data-act=start]');await p1.wait_for_timeout(400);await cl(p1,'[data-ss=log]');await p1.wait_for_timeout(200);await cl(p1,'[data-ss=finish]');await p1.wait_for_timeout(300)
        if await p1.locator('[data-ss=save-finish]').count():await cl(p1,'[data-ss=save-finish]')
        await p1.wait_for_timeout(1500);T('entrena sin conexión',await nws(p1)==len(W)+1,await nws(p1));await renombra(p2,'Sin red')
        await p2.wait_for_timeout(500);await c1.set_offline(False);await c2.set_offline(False)
        T('converge: entreno y nombre en los dos',await hasta(lambda:p2.evaluate("n=>Object.keys(localStorage).filter(k=>k.startsWith('cal1.w-')).length===n&&JSON.parse(localStorage['cal1.state']).templates[0].name==='Sin red'",len(W)+1),40000) and await hasta(lambda:p1.evaluate("JSON.parse(localStorage['cal1.state']).templates[0].name==='Sin red'"),20000),((await nws(p1)),(await nws(p2)),(await ls(p1,'state'))['templates'][0]['name'],(await ls(p2,'state'))['templates'][0]['name']))
        pr=[(await ls(p,'state'))['prog'].get('dominadas-pronas-clasicas-pull-ups',{}).get('sessions') for p in (p1,p2)];T('la progresión llega al otro móvil',await hasta(lambda:p2.evaluate("n=>JSON.parse(localStorage['cal1.state']).prog['dominadas-pronas-clasicas-pull-ups'].sessions===n",pr[0])),pr)
        # el fallo grave de la 1.2: usar la app sin cuenta y entrar después
        c3,p3=await disp(b,'3');await cl(p3,'.po-cta [data-po=empieza]');await p3.wait_for_timeout(1500);T('Empezar lleva a la entrevista',await p3.locator('.pleno .en-top').count()==1);await p3.evaluate("document.querySelector('[data-e3=en-sal]')?.click()");await p3.wait_for_timeout(400);await p3.evaluate("document.querySelector('[data-act=lt-skip]')?.click()");await p3.wait_for_timeout(500)
        await p3.evaluate("location.hash='#perfil'");await p3.wait_for_timeout(300);await cl(p3,'[data-pftab=datos]');await p3.wait_for_timeout(200);await cl(p3,'[data-act=login-open]');await p3.wait_for_timeout(1500);await entra(p3,'login-email');await p3.wait_for_timeout(4000)
        st=docs(uid)['state'];nom=[t['mapValue']['fields']['name']['stringValue'] for t in st['templates']['arrayValue'].get('values',[])];T('entrar después de «sin cuenta» no borra la nube','Sin red' in nom and len([k for k in docs(uid) if k.startswith('w-')])==len(W)+1 and 'dominadas-pronas-clasicas-pull-ups' in st['prog']['mapValue']['fields'],nom);T('el tercer móvil lo ve todo',await hasta(lambda:p3.evaluate("n=>Object.keys(localStorage).filter(k=>k.startsWith('cal1.w-')).length===n",len(W)+1)),await nws(p3))
        # versión 3 con el Firebase oficial: cada programa se empieza, se apunta una serie y sube
        await p1.evaluate("()=>{const K=KPMotor._k();K.closeModal();K.S.state.aj.vista='';K.saveState()}");mal=[];p1.errs.clear()
        for i in await p1.evaluate("KPMotor.E.PROGS.map(p=>p.id)"):
            await p1.evaluate("id=>{const M=KPMotor,K=M._k();M.ent().perfil={sexo:'h',kg:75,dias:[1,3,5],min:45};M.ent().plan=M.nuevo(id,3);M.ent().hoy={f:K.dateKey(Date.now()),ya:1};K.saveState();location.hash='#hoy';K.render()}",i);await p1.wait_for_timeout(60)
            try:
                await p1.click('[data-e3=empieza]',timeout=3000);await p1.wait_for_timeout(60)
                if await p1.query_selector('[data-fo=ca-no]'):await p1.click('[data-fo=ca-no]',timeout=3000)
                await p1.wait_for_timeout(60)
                if await p1.query_selector('[data-ss=log]'):await p1.click('[data-ss=log]',timeout=3000)
            except Exception as e:mal.append((i,str(e)[:120]))
            u=await p1.evaluate("()=>String(KPMotor._k().S.open.updatedAt)")
            if not await hasta(lambda:asyncio.sleep(0,u in json.dumps(docs(uid).get('open',{}))),6000):mal.append((i,'no sube'))
            await p1.evaluate("()=>{const K=KPMotor._k();K.S.ui.session=false;K.S.open=null;K.saveOpen();const o=document.getElementById('overlay');o.hidden=true;o.innerHTML='';K.render()}")
        T('los 50 programas con el Firebase oficial',not mal and not p1.errs,(mal[:4],p1.errs[:3]));u=await p1.evaluate("()=>KPMotor.planActivo().id");T('el plan llega al otro móvil',await hasta(lambda:p2.evaluate("i=>(KPMotor.planActivo()||{}).id===i",u)))
        # reglas
        s0,_=pide(FS+'/users/%s/docs'%uid,None);T('sin cuenta no se puede leer',s0 in(401,403),s0);_,j=pide(AU+'signUp?key=falsa',None,{'email':'b@prueba.es','password':'clave-456','returnSecureToken':True});s1,_=pide(FS+'/users/%s/docs'%uid,j['idToken']);T('otra cuenta no puede leer lo tuyo',s1==403,s1);s2,_=pide(FS+'/users/%s/docs?documentId=x'%uid,j['idToken'],{'fields':{}});T('ni escribir',s2==403,s2);s3,_=pide(FS+'/users/%s/docs?documentId=x'%j['localId'],j['idToken'],{'fields':{}});T('lo suyo sí',s3==200,s3)
        # cerrar sesión y entrar con otra cuenta en el mismo móvil
        await p2.evaluate("location.hash='#perfil'");await p2.wait_for_timeout(300);await cl(p2,'[data-pftab=datos]');await p2.wait_for_timeout(200);await cl(p2,'[data-act=logout]');await p2.wait_for_timeout(700);await p2.evaluate("(()=>{const e=[...document.querySelectorAll('#modal button')].find(x=>/cerrar sesión|sí/i.test(x.innerText));if(e)e.click()})()");await p2.wait_for_timeout(5000);T('al salir no queda nada en el móvil',await nws(p2)==0,await nws(p2));await entra(p2,'login-email','b@prueba.es','clave-456');await p2.wait_for_timeout(2500);T('la otra cuenta no ve lo ajeno',await nws(p2)==0 and len([k for k in docs(uid) if k.startswith('w-')])==len(W)+1,await nws(p2))
        for p in (p1,p2,p3):log('errores',p.n,p.errs[:5])
        log('%d/%d'%tuple(R));await b.close()
asyncio.run(main())
