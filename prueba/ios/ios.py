# Prueba en un iPhone o iPad simulado, con dedos de verdad. python3 ios.py UDID NOMBRE CARPETA [partes]
import base64,functools,http.server,json,os,re,signal,subprocess,sys,threading,time,traceback
UD,NOM,WEB=sys.argv[1:4];PARTES=(sys.argv[4] if len(sys.argv)>4 else 'web,instala,app').split(',');IPAD='iPad' in NOM or 'Duo' in NOM
SAL='salida/'+re.sub(r'\W+','_',NOM);os.makedirs(SAL,exist_ok=True);LOG=open(SAL+'/log.txt','a',encoding='utf-8');T0=time.time()
def di(*a):
    s='%6.1f '%(time.time()-T0)+' '.join(x if isinstance(x,str) else json.dumps(x,ensure_ascii=False) for x in a);print(s,flush=True);LOG.write(s+'\n');LOG.flush()
def sh(*a,t=90):
    try:return subprocess.run(a,capture_output=True,text=True,timeout=t).stdout.strip()
    except Exception as e:return 'ERR '+str(e)[:200]
sim=lambda *a,**k:sh('xcrun','simctl',*a,**k)
# ---------- servidor: la web, el robot y la página ----------
PASOS=[];cv=threading.Condition();ORD={'r':None};RES={};PAG={};JS={};SEQ=[0];VISTO=[0]
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1';extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.webp':'image/webp','.wasm':'application/wasm','.mjs':'text/javascript','.json':'application/json'}
    def log_message(s,*a):pass
    def rj(s,o):
        b=json.dumps(o).encode();s.send_response(200);s.send_header('Content-Type','application/json');s.send_header('Content-Length',str(len(b)));s.send_header('Cache-Control','no-store');s.end_headers();s.wfile.write(b)
    def do_GET(s):
        if s.path.startswith('/__robot'):
            with cv:
                VISTO[0]=time.time();fin=time.time()+4
                while not ORD['r'] and time.time()<fin:cv.wait(.3)
                o=ORD['r'];ORD['r']=None
            return s.rj(o or {})
        return super().do_GET()
    def do_POST(s):
        d=json.loads(s.rfile.read(int(s.headers.get('Content-Length',0))) or b'{}')
        with cv:
            if s.path.startswith('/__paso'):PASOS.append((time.time(),d['p']));o={}
            elif s.path.startswith('/__robot'):RES[d.get('id')]=d;cv.notify_all();o={}
            else:
                d['t']=time.time();PAG[d['id']]=d
                if d.get('r'):RES[d['r']['id']]=d['r']
                j=JS.get(d['modo']);o={}
                if j and quien(d['modo'])==d['id']:o=j;JS[d['modo']]=None
                cv.notify_all()
        s.rj(o)
class SV(http.server.ThreadingHTTPServer):
    daemon_threads=True
    def handle_error(s,*a):pass
SV.allow_reuse_address=True;srv=SV(('127.0.0.1',8123),functools.partial(H,directory=WEB));threading.Thread(target=srv.serve_forever,daemon=True).start()
def quien(modo):
    v=[p for p in PAG.values() if p['modo']==modo and p['t']>time.time()-2.5];v.sort(key=lambda p:(p['vis']=='visible',p['nac']));return v[-1]['id'] if v else None
def espera(id,t):
    fin=time.time()+t
    with cv:
        while id not in RES and time.time()<fin:cv.wait(.3)
        return RES.pop(id,None)
def robot(c,**k): # t es lo que busca el robot; aquí se espera bastante más, que las máquinas van lentas
    SEQ[0]+=1;i=SEQ[0];t=float(k.get('t',6))+45
    with cv:ORD['r']=dict(k,c=c,id=i);cv.notify_all()
    r=espera(i,t);
    if r is None:di('  robot sin respuesta',c,k)
    return r or {'ok':False}
def pag(js,modo='safari',t=15,calla=False):
    SEQ[0]+=1;i=SEQ[0]
    with cv:JS[modo]={'id':i,'js':js}
    r=espera(i,t)
    if r is None or 'e' in (r or {}):
        if not calla:di('  página:',(r or {}).get('e','sin respuesta'),js[:90])
        return None
    return r['v']
def hay_pagina(modo,t=40):
    fin=time.time()+t
    while time.time()<fin:
        if quien(modo):return True
        time.sleep(.3)
    return False
N=[0]
def foto(n,q=.5):
    time.sleep(q);N[0]+=1;f='%s/%02d_%s'%(SAL,N[0],n);sim('io',UD,'screenshot','--type=png',f+'.png');sh('sips','-Z','1500','-s','format','jpeg','-s','formatOptions','72',f+'.png','--out',f+'.jpg')
    if os.path.exists(f+'.jpg'):os.remove(f+'.png')
OK=[0,0]
def T(d,c,x=''):
    OK[1]+=1;OK[0]+=1 if c else 0;di(('  ok    ' if c else '  FALLA ')+d,'' if c else x)
# ---------- dedos sobre la página ----------
CAL={}
def calibra(modo):
    pag("""const o=document.createElement('div');o.id='__cal';o.style.cssText='position:fixed;inset:0;z-index:2147483647';window.__cal=null;['touchstart','touchend','pointerdown','click'].forEach(k=>o.addEventListener(k,e=>{if(k==='pointerdown')window.__cal=[e.clientX,e.clientY];e.preventDefault();e.stopPropagation();if(k==='click')o.remove();},{passive:false}));document.body.appendChild(o);setTimeout(()=>o.remove(),4000);return 1""",modo)
    m=robot('marco').get('v') or [0,0,390,844];x,y=m[2]/2,m[3]*.45;robot('xy',x=x,y=y);time.sleep(.5);c=pag('const c=window.__cal;const o=document.getElementById("__cal");if(o)o.remove();return c',modo)
    CAL[modo]=(x-c[0],y-c[1]) if c else CAL.get(modo,(0,0));di('  calibrado',modo,m,CAL[modo],bool(c));return bool(c)
def dedo(sel,modo='safari',q=.6,n=0):
    r=pag("const e=[...document.querySelectorAll(%s)].filter(x=>x.offsetParent||getComputedStyle(x).position==='fixed')[%d];if(!e)return null;e.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,300));const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,e.textContent.trim().slice(0,30)]"%(json.dumps(sel),n),modo)
    if not r:di('  no está',sel);return False
    dx,dy=CAL.get(modo,(0,0));robot('xy',x=r[0]+dx,y=r[1]+dy);time.sleep(q);return True
MED="""const d=document.createElement('div');d.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(d);const c=getComputedStyle(d),o={w:innerWidth,h:innerHeight,vv:Math.round(visualViewport.height),sx:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth),y:scrollY,sa:[c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft].join(' '),scr:[screen.width,screen.height],cl:document.documentElement.className};d.remove();return o"""
DES="""const L=innerWidth+1,r=[];document.querySelectorAll('body *').forEach(e=>{const b=e.getBoundingClientRect();if(!b.width||!b.height||b.right<=L||b.left>=L)return;let q=e.parentElement,ok=false;while(q){const s=getComputedStyle(q);if(/auto|scroll|hidden|clip/.test(s.overflowX)&&q!==document.body&&q!==document.documentElement){ok=true;break}q=q.parentElement}if(!ok&&!e.closest('svg'))r.push((e.className||e.tagName)+' '+Math.round(b.right))});return r.slice(0,5)"""
SEM="""const d=await (await fetch('/datos.json')).json();localStorage.clear();const p=(k,v)=>localStorage.setItem('cal1.'+k,JSON.stringify(v));p('localOnly',true);p('visto2',1);p('visto3',1);p('visto4',1);p('state',d.s);d.w.forEach(w=>p('w-'+w.id,w));setTimeout(()=>location.reload(),60);return d.w.length"""
PLAN="""const M=KPMotor,K=M._k();M.ent().perfil={sexo:'h',kg:75,dias:[0,1,2,3,4,5,6],min:60};KPEntrenador.activa('res-8-15',{dias:3});K.render();return K.S.workouts.length"""
IRH="location.hash='#%s';return 1"
def comprueba(n,modo):
    m=pag(MED,modo) or {};d=pag(DES,modo);T(n+': nada se sale de lado',m.get('sx',0)<=m.get('w',0)+1 and not d,(m,d));return m
FIG="return Math.max(0,...[...document.querySelectorAll('svg,canvas')].filter(e=>e.getClientRects().length).map(e=>Math.round(e.getBoundingClientRect().height)))"
def figura(n,modo):
    h=pag(FIG,modo) or 0;T(n+': la figura sale grande',h>=100,h)
def siembra(modo):
    a=quien(modo);di('siembra',pag(SEM,modo));fin=time.time()+15
    while time.time()<fin and (not quien(modo) or quien(modo)==a):time.sleep(.3)
    time.sleep(1.2);di('plan',pag(PLAN,modo));time.sleep(.6)
def vuelta(modo,pre=''):
    for n,js in (('hoy',IRH%'hoy'),('ejercicios',IRH%'ejercicios'),('ficha',"location.hash='#ejercicios';await new Promise(r=>setTimeout(r,250));document.querySelectorAll('[data-ex]')[3].click();return 1"),('plan',"const e=document.querySelector('#modal [data-close]');if(e)e.click();KPMotor._k().S.ui.ptab='plan';location.hash='#planes';KPMotor._k().render();return 1"),('mapa',"document.querySelector('[data-ptab=mapa]').click();return 1"),('perfil',IRH%'perfil')):
        pag(js,modo);time.sleep(.8);comprueba(pre+n,modo);foto(pre+n,.2)
    pag("KPMotor._k().S.ui.ptab='plan';location.hash='#hoy';return 1",modo);time.sleep(.5)
SAF='com.apple.mobilesafari';APP='com.apple.webapp'
def pasos(n):
    if PASOS:di('pasos '+n,' · '.join('%.1f %s'%(p[0]-T0,p[1]) for p in PASOS)[:9000]);PASOS.clear()
def errores(modo):
    pasos(modo)
    e=pag('return window.__errs',modo);T('sin errores en la página ('+modo+')',not e,e)
# ---------- el atleta en 3D ----------
MIDE="const K=window.KP3D,f=K.dibuja;let n=0,ms=0,mx=0;K.dibuja=function(e){const a=performance.now(),r=f(e),d=performance.now()-a;ms+=d;mx=Math.max(mx,d);n++;return r};const t0=performance.now();await new Promise(r=>setTimeout(r,2500));K.dibuja=f;const s=(performance.now()-t0)/1000;return {cuadros_s:+(n/s).toFixed(1),ms:+(ms/Math.max(1,n)).toFixed(1),max:+mx.toFixed(1)}"
LLENO="const c=[...document.querySelectorAll('canvas')].filter(c=>c.getClientRects().length&&c.width>200).sort((a,b)=>b.width*b.height-a.width*a.height)[0];if(!c)return null;const o=document.createElement('canvas');o.width=o.height=40;const x=o.getContext('2d');x.drawImage(c,0,0,40,40);const d=x.getImageData(0,0,40,40).data;let n=0;const q={};for(let i=0;i<d.length;i+=4){if(d[i+3]>20)n++;q[(d[i]>>4)+'-'+(d[i+1]>>4)+'-'+(d[i+2]>>4)]=1}return [c.width,c.height,n,Object.keys(q).length]"
def tres(modo,pre=''):
    di('3D',pag("return [window.KP3D&&KP3D.soporta(),KPVisor.hay(),localStorage.getItem('cal1.d3')]",modo))
    pag("const b=document.createElement('button');b.setAttribute('data-ex','dominadas-pronas-clasicas-pull-ups');document.getElementById('main').appendChild(b);b.click();b.remove();return 1",modo)
    fin=time.time()+20
    while time.time()<fin and not pag("return !!document.querySelector('#modal canvas')",modo,calla=True):time.sleep(.5)
    time.sleep(1.5);foto(pre+'3d_ficha');l=pag(LLENO,modo);T(modo+': el atleta en 3D se ve',bool(l) and l[3]>12,l);di('3D ficha',pag(MIDE,modo,t=30));di('3D sigue',pag("return [KPVisor.hay(),localStorage.getItem('cal1.d3')]",modo))
    pag("KPMotor._k().closeModal();const to=KPCaptura.muestra('dmf:','dominada',[.62,.7,.85,1.2]);to.slug='dominadas-pronas-clasicas-pull-ups';to.t=Date.now();window.__to=to;KPSerie.abre(to);return to.rep.length",modo);time.sleep(3);foto(pre+'3d_serie');l=pag(LLENO,modo);T(modo+': la serie en 3D se ve',bool(l) and l[3]>12,l);di('3D serie',pag(MIDE,modo,t=30));di('vídeo en',pag("return KPSerie.tipoVideo()",modo))
    pag("const b=document.createElement('button');b.id='__bv';document.body.appendChild(b);window.__video=null;window.__tv=performance.now();KPSerie.video(__to,b,{});return 1",modo)
    fin=time.time()+60
    while time.time()<fin and not pag("return !!window.__video",modo,calla=True):time.sleep(1)
    pag("const v=window.__video;window.__dv=null;if(v){const q=document.createElement('video');q.muted=true;q.playsInline=true;q.onloadedmetadata=()=>{window.__dv=[v.type,v.size,q.videoWidth,q.videoHeight,+q.duration.toFixed(1)]};q.onerror=()=>{window.__dv=[v.type,v.size,'no se reproduce']};q.src=URL.createObjectURL(v);window.__qv=q}return !!v",modo);time.sleep(4)
    r=pag("const b=document.getElementById('__bv'),t=b&&b.textContent;if(b)b.remove();return [window.__dv,t]",modo);di('vídeo hecho',r);T(modo+': el vídeo sale y se puede ver',bool(r) and bool(r[0]) and r[0][2]==720,r)
    l=pag("return [...document.querySelectorAll('.se3 .ba3 i')].map(e=>Math.round(e.getBoundingClientRect().width))",modo);T(modo+': las barras de velocidad tienen ancho',bool(l) and min(l)>20,l)
    pag("const e=document.querySelector('.es3 [data-se=x]');if(e)e.click();return !!e",modo)
    pag("KPCombos.abre({c:'b.mu.f43.k43.dm2',n:'Las dos palancas'});return 1",modo);time.sleep(4);foto(pre+'3d_combo');l=pag(LLENO,modo);T(modo+': el combo en 3D se ve',bool(l) and l[3]>12,l);di('3D combo',pag(MIDE,modo,t=30))
    r=pag("const w=KPCombos._w(),f=document.querySelector('.cb3-f'),q=[...document.querySelectorAll('.cb3-i')].map(e=>Math.round(e.getBoundingClientRect().height));return [w.tx,+w.v.cb.T.toFixed(1),+w.v.i.toFixed(1),f?f.textContent.slice(0,90):'',q,document.documentElement.scrollWidth<=innerWidth+1]",modo);di('combo',r);T(modo+': el combo corre, mide la fuerza y cabe',bool(r) and r[2]>1 and 'N·m' in r[3] and min(r[4])>40 and r[5],r)
    pag("document.querySelector('.cb3 .es3-p').scrollTop=330;document.querySelector('[data-cb=anade]').click();return 1",modo);time.sleep(2.5);foto(pre+'3d_combo2');pag("document.querySelector('.cb3 [data-cb=x]').click();return 1",modo);time.sleep(.5)
    pag("KPMotor._k().closeModal();location.hash='#perfil';return 1",modo);time.sleep(2);foto(pre+'3d_cuerpo');pag("location.hash='#hoy';return 1",modo);time.sleep(.5)
    if modo=='safari':lector(modo,pre)
# ---------- la cámara lee un combo: vídeo de nuestro atleta, pintado en un lienzo que hace de cámara ----------
def lector(modo,pre):
    pag("""window.__r='';(async()=>{try{const b=await (await fetch('/combo.mp4')).blob(),v=document.createElement('video');v.muted=true;v.playsInline=true;v.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));await v.play();v.pause();v.currentTime=0;const c=document.createElement('canvas');c.width=640;c.height=480;const g=c.getContext('2d');g.fillStyle='#888';g.fillRect(0,0,640,480);const st=c.captureStream(20);window.__vid=v;const f=()=>{if(window.__para)return;g.drawImage(v,0,0,640,480);requestAnimationFrame(f)};f();navigator.mediaDevices.getUserMedia=async()=>st.clone();KPCombos.hazlo('b');__r='ok'}catch(e){__r='ERR '+e}})();return 1""",modo);time.sleep(3);di('lector',pag("return window.__r",modo));foto(pre+'lector0')
    pag("document.querySelector('#modal [data-va=b]').click();return 1",modo);fin=time.time()+100
    while time.time()<fin and pag("return !KPCamara._v()||KPCamara._v().est==='carga'",modo,calla=True)!=False:time.sleep(1)
    di('motor listo',pag("const v=KPCamara._v();return v&&[v.est,Math.round(v.ms),document.querySelector('.cam-aviso').innerText.slice(0,120)]",modo));pag("__vid.play();return 1",modo);t0=time.time();k=0
    while time.time()-t0<32:
        time.sleep(3);r=pag("const v=KPCamara._v();return v?[v.est,v.k.lista.map(x=>x.k+x.v).join('.'),Math.round(v.ms),+__vid.currentTime.toFixed(1),__vid.ended]:null",modo,calla=True);di('   ',r)
        if r and r[1] and not k:k=1;foto(pre+'lector1')
        if not r or r[4]:break
    pag("const b=document.querySelector('[data-cam=fin]');if(b)b.click();window.__para=1;return 1",modo);time.sleep(4);r=pag("const w=KPCombos._w();return w?[KPCombo3D.texto(w.o),(w.vis||[]).map(x=>x.k+' '+x.seg.toFixed(1)+' '+x.g)]:null",modo);di('LEÍDO',r);foto(pre+'lector2')
    T(modo+': la cámara lee el combo',bool(r) and bool(re.match(r'b\.mu\.f4\d\.k4\d\.dm\d$',r[0])),r);pag("KPCombos.cierra();return 1",modo)
# ---------- partes ----------
def web():
    sim('openurl',UD,'http://localhost:8123/index.html')
    if not hay_pagina('safari',120):
        foto('sin_pagina_aun');sim('openurl',UD,'http://localhost:8123/index.html')
    if not hay_pagina('safari',150):foto('sin_pagina');di(robot('arbol',app=SAF).get('v','')[:6000]);return
    time.sleep(3);robot('activa',app=SAF);q=robot('toca',app=SAF,l=['Cerrar','Close','Descartar'],t=3,exacto=True);di('globo de Safari',q.get('v') if q.get('ok') else 'no sale');time.sleep(1);foto('safari_portada')
    if not q.get('ok'):q=robot('toca',app=SAF,l=['Cerrar','Close','Descartar'],t=8,exacto=True);di('globo de Safari, otra vez',q.get('v') if q.get('ok') else 'no sale');time.sleep(1)
    di('medidas',pag(MED));di('navegador',pag("return [navigator.userAgent,'switch' in document.createElement('input'),!!navigator.audioSession,CSS.supports('anchor-name: --a'),CSS.supports('overflow:clip'),!!window.CloseWatcher,navigator.maxTouchPoints,navigator.platform]"));comprueba('portada','safari')
    robot('activa',app=SAF);calibra('safari');dedo('[data-po=meta][data-v="3"]');dedo('[data-po=dom][data-v="8"]');T('un dedo elige meta y dominadas',pag("return [KPWeb.ui.m,KPWeb.ui.d]")==[3,8]);foto('safari_meta')
    pag("document.querySelector('.po-num').scrollIntoView();return 1");foto('safari_portada2');pag("document.querySelector('.po-pant').scrollIntoView();return 1");foto('safari_portada3',1);pag("document.querySelector('#po-inst').scrollIntoView();return 1");foto('safari_portada4');pag('scrollTo(0,0);return 1');time.sleep(.8)
    calibra('safari');dedo('.po-cta [data-po=empieza]',q=1.2);T('entra en la entrevista',pag("return !!document.querySelector('.pleno')"));foto('safari_entrevista');errores('safari')
    siembra('safari');vuelta('safari','safari_');tres('safari','safari_')
    calibra('safari');pag("KPWeb.iOS;document.querySelector('[data-wb=instala]').click();return 1");foto('safari_instalar',.8);pag("document.querySelector('#modal [data-close]').click();return 1")
    # charla con teclado
    pag("const e=document.querySelector('[data-e3=charla]');if(e)e.click();return !!e");time.sleep(.7);dedo('#ch-t',q=1.6);foto('safari_teclado');di('con teclado',pag(MED));robot('escribe',app=SAF,texto='Tengo 25 minutos');time.sleep(.5);robot('toca',app=SAF,l=['intro','enviar','return','ir'],t=3,exacto=True);time.sleep(1);foto('safari_charla');pag("document.activeElement.blur();const e=document.querySelector('#modal [data-close]');if(e)e.click();return 1");time.sleep(.8);m=pag(MED) or {};T('al cerrar el teclado la página vuelve a su sitio',m.get('y')==0 and abs(m.get('vv',0)-m.get('h',0))<3,m);foto('safari_tras_teclado')
    # entreno con dedos
    calibra('safari');dedo('[data-e3=empieza]',q=1.3);foto('safari_musica');dedo('[data-wb=son][data-v=solo]',q=2);dedo('[data-fo=ca-no]',q=.8);foto('safari_serie');figura('serie','safari');comprueba('serie','safari');di('interruptores de toque',pag("return [document.querySelectorAll('.tac').length,!!document.getElementById('tac'),(document.getElementById('tac')||{}).checked]"))
    dedo('[data-ss=log]',q=1.5);T('Hecho apunta la serie',pag("return KPMotor._k().S.open.sets.length")==1);di('interruptor tras tocar',pag("return (document.getElementById('tac')||{}).checked"));di('descanso sonando',pag("return [KPWeb.suena(),navigator.audioSession&&navigator.audioSession.type,(navigator.mediaSession.metadata||{}).title]"));foto('safari_descanso')
    robot('bloquea');time.sleep(4);robot('bloquea');foto('safari_bloqueado',1.5);robot('casa');time.sleep(1);robot('activa',app=SAF);time.sleep(1.5);di('tras bloquear',pag("return [KPWeb.suena(),KPMotor._k().S.open.restEndAt-Date.now(),document.visibilityState]"))
    pag("document.querySelector('[data-ss=rest-skip]')?.click();return 1");time.sleep(.5);robot('gira',x=3);time.sleep(1.5);foto('safari_ap_serie');comprueba('serie apaisada','safari');pag("KPMotor._k().S.ui.session&&history.back();return 1");time.sleep(.8);foto('safari_ap_hoy');comprueba('hoy apaisado','safari');di('medidas apaisado',pag(MED));robot('gira',x=1);time.sleep(1.2);errores('safari')
def audio2():audio('?cancel')
def audio(q=''):
    PASOS.clear();sim('openurl',UD,'http://localhost:8123/audio.html'+q)
    if not hay_pagina('safari',90):foto('audio_sin_pagina');return
    time.sleep(2);robot('activa',app=SAF);m=robot('marco').get('v') or [0,0,390,844];robot('xy',x=m[2]/2,y=m[3]*.5)
    fin=time.time()+150
    while time.time()<fin and not any(p[1]=='fin' for p in list(PASOS)):time.sleep(1)
    pasos('sonido');foto('audio');di('página viva',pag('return 1'))
def muestrea(n):
    v=[]
    for x in sh('ps','-axo','pid=,command=').split('\n'):
        m=re.match(r'\s*(\d+)\s+(.*)',x)
        if m and 'RuntimeRoot' in m[2] and re.search(r'WebKit\.(WebContent|GPU|Networking)|MobileSafari|mediaserverd|audiomxd|speechsynthesisd|SpeechSynth|voiced|TTS',m[2]):v.append((m[1],re.sub(r'\W+','_',m[2].split('/')[-1].split(' ')[0])[:40]))
    di('  procesos',v);P=[]
    for pid,q in v:P.append(subprocess.Popen(['sudo','sample',pid,'2','-mayDie','-file','%s/muestra_%s_%s_%s.txt'%(SAL,n,q,pid)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL))
    for x in P:
        try:x.wait(120)
        except Exception:x.kill()
    di('  muestras',len(P),'carga',os.getloadavg())
def vigila(n,tope=260):
    t=time.time();q=0
    while time.time()-t<tope:
        if pag('return 1',t=8,calla=True)==1:
            d=time.time()-t;di('  %s: la página contesta a los %.0f s'%(n,d));return d
        q+=1
        if q in (1,6):muestrea('%s_%d'%(n,q))
    di('  %s: sigue parada a los %d s'%(n,tope));return tope
def cuelga():
    for v in ('','sinses','mudo','sinctx','sinespia','sinluz'):
        sim('terminate',UD,SAF);time.sleep(2);PASOS.clear();sim('openurl',UD,'http://localhost:8123/index.html?v='+v)
        if not hay_pagina('safari',150):di(v,'sin página');foto('cu_sin_'+v);continue
        time.sleep(3);robot('activa',app=SAF);robot('toca',app=SAF,l=['Cerrar','Close','Descartar'],t=2,exacto=True);siembra('safari');di('== variante',v or 'normal',pag('return location.search'));calibra('safari')
        dedo('[data-e3=empieza]',q=1.3);ok=dedo('[data-wb=son][data-v=solo]',q=.1);d=vigila('v_'+(v or 'normal'));pasos(v or 'normal');foto('cu_'+(v or 'normal'),.2)
        if d<20:
            dedo('[data-fo=ca-no]',q=.8);dedo('[data-ss=log]',q=.1);vigila('w_'+(v or 'normal'));T(v+': apunta la serie',pag("return KPMotor._k().S.open.sets.length")==1);pasos(v or 'normal')
def instala():
    if not hay_pagina('safari',3) or 'index' not in (pag('return location.pathname') or ''):
        sim('openurl',UD,'http://localhost:8123/index.html');time.sleep(4);di('  página',hay_pagina('safari',150),pag('return location.pathname'));time.sleep(3)
    robot('activa',app=SAF);time.sleep(1);robot('toca',app=SAF,l=['Cerrar','Close','Descartar'],t=3,exacto=True);time.sleep(.6);open(SAL+'/arbol_safari.txt','w').write(robot('arbol',app=SAF).get('v') or '')
    def prueba(l,t=6,exacto=False,app=SAF):
        r=robot('toca',app=app,l=l,t=t,exacto=exacto);di('  toca',l,r.get('v') if r.get('ok') else 'NO');time.sleep(1.2);return r.get('ok')
    if not prueba(['ShareButton','Compartir'],4,True):
        prueba(['MoreMenuButton','PageFormatMenuButton','Más','Menú de la página','Page Menu','menú'],5);foto('inst_menu');open(SAL+'/arbol_menu.txt','w').write(robot('arbol',app=SAF).get('v') or '');prueba(['Compartir','Share'],5)
    foto('inst_compartir');open(SAL+'/arbol_compartir.txt','w').write(robot('arbol',app=SAF).get('v') or '')
    if not robot('hay',app=SAF,l=['Añadir a pantalla de inicio','Add to Home Screen','Añadir a inicio'],t=3).get('ok'):
        if not prueba(['Ver más','Más opciones','View More'],3):robot('sube',app=SAF);time.sleep(1)
        foto('inst_compartir2')
    if not prueba(['Añadir a pantalla de inicio','Add to Home Screen','Añadir a inicio'],5):
        robot('sube',app=SAF);time.sleep(1);prueba(['Añadir a pantalla de inicio','Add to Home Screen','Añadir a inicio'],5)
    foto('inst_anadir',1.2);open(SAL+'/arbol_anadir.txt','w').write(robot('arbol',app=SAF).get('v') or '')
    prueba(['Añadir','Add'],5,True);foto('inst_hecho',1.5);robot('casa');time.sleep(1.5);foto('inst_inicio')
def abre(vid):
    v=subprocess.Popen(['xcrun','simctl','io',UD,'recordVideo','--codec=h264','--force',SAL+'/'+vid+'.mp4'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.5)
    m=robot('marco').get('v') or [0,0,390,844]
    for i in range(5):
        r=robot('toca',app='com.apple.springboard',l=['Kinetic Pro'],t=2.5)
        if r.get('ok'):break
        robot('arrastra',x=m[2]*.9,y=m[3]*.42,x2=m[2]*.08,y2=m[3]*.42);time.sleep(1)
    di('icono',r.get('v') if r.get('ok') else 'NO');ok=hay_pagina('app',150);time.sleep(3);v.send_signal(signal.SIGINT)
    try:v.wait(20)
    except Exception:v.kill()
    di('procesos',[l.strip()[:140] for l in sim('spawn',UD,'launchctl','list').split('\n') if re.search('webapp|Web\\.app|WebKit',l)][:8]);return ok and r.get('ok')
def app():
    robot('casa');time.sleep(1)
    if not abre('arranque1'):foto('app_no');return
    foto('app_bienvenida');figura('bienvenida','app');m=comprueba('bienvenida','app');di('medidas app',m);di('estado',pag("return [navigator.standalone,matchMedia('(display-mode: standalone)').matches,document.querySelector('.bien3')?1:0,Object.keys(localStorage).length]",'app'));T('empieza vacía: bienvenida',pag("return !!document.querySelector('.bien3')",'app'))
    st=[robot('estado',app=b).get('v') for b in (APP,)];di('com.apple.webapp',st);calibra('app');dedo('[data-act=login-ver]','app',1.5);foto('app_login');dedo('#lg-email','app',1.5);foto('app_login_teclado');pag("document.activeElement.blur();return 1",'app');time.sleep(.8);di('tras teclado',pag(MED,'app'))
    siembra('app');vuelta('app','app_');tres('app','app_');calibra('app');dedo('[data-e3=empieza]','app',1.3);foto('app_musica');dedo('[data-wb=son][data-v=solo]','app',2);foto('app_calienta');dedo('[data-fo=ca-no]','app',.9);foto('app_serie');figura('app serie','app');comprueba('app serie','app')
    dedo('[data-ss=log]','app',1.6);T('app: Hecho apunta la serie',pag("return KPMotor._k().S.open.sets.length",'app')==1);di('app descanso',pag("return [KPWeb.suena(),navigator.audioSession&&navigator.audioSession.type,(navigator.mediaSession.metadata||{}).title,(navigator.wakeLock?1:0)]",'app'));foto('app_descanso')
    robot('bloquea');time.sleep(5);robot('bloquea');foto('app_bloqueado',1.5);time.sleep(3);foto('app_bloqueado2');robot('casa');time.sleep(1.5);foto('app_fuera');abre('arranque2');di('al volver',pag("return [KPWeb.suena(),KPMotor._k().S.open&&KPMotor._k().S.open.restEndAt-Date.now(),KPMotor._k().S.workouts.length]",'app'));foto('app_vuelve')
    pag("document.querySelector('[data-ss=rest-skip]')?.click();return 1",'app');time.sleep(.5);calibra('app');m=robot('marco').get('v') or [0,0,390,844]
    # gesto de volver atrás desde el borde
    dedo('[data-fo=menu]','app',.8);T('menú abierto',pag("return !!document.getElementById('modal').innerHTML",'app'));foto('app_menu');robot('arrastra',x=2,y=m[3]*.5,x2=m[2]*.8,y2=m[3]*.5);time.sleep(1.2);di('gesto atrás',pag("return [!!document.getElementById('modal').innerHTML,!document.getElementById('overlay').hidden,(history.state||{}).kp||0,history.length]",'app'));foto('app_gesto')
    for o,n in ((3,'ap'),(1,'v')):
        robot('gira',x=o);time.sleep(1.6);foto('app_%s_serie'%n);comprueba('app serie '+n,'app');di('medidas',n,pag(MED,'app'))
        if o==3:
            pag("const e=document.querySelector('#modal [data-close]');if(e)e.click();return 1",'app');time.sleep(.4);pag("if(!document.getElementById('overlay').hidden)KPMotor._k().S.ui.session&&document.querySelector('[data-ss=exit],[data-fo=sal],[data-act=cerrar-sesion]')?.click();const K=KPMotor._k();K.S.ui.session=false;document.getElementById('overlay').hidden=true;K.render();location.hash='#hoy';return 1",'app');vuelta('app','app_ap_')
    robot('gira',x=1);time.sleep(1);errores('app')
MG="const v=visualViewport,t=document.querySelector('.tabbar'),r=t&&t.getBoundingClientRect(),b=document.querySelector('.brand');return {y:Math.round(scrollY),vt:Math.round(v.offsetTop),vp:Math.round(v.pageTop),vh:Math.round(v.height),ih:innerHeight,tb:r&&[Math.round(r.top),Math.round(r.bottom)],br:b&&Math.round(b.getBoundingClientRect().top),doc:document.documentElement.scrollHeight,cl:document.documentElement.className}"
def gira():
    if not hay_pagina('app',3):
        robot('casa');time.sleep(1)
        if not abre('arranque3'):foto('gi_no');return
    if not pag("return !!localStorage.getItem('cal1.state')",'app'):siembra('app')
    pag("location.hash='#hoy';return 1",'app');time.sleep(1.5);di('antes',pag(MG,'app'));foto('gi_antes')
    pag("window.__y=[];let u=0;setInterval(()=>{const v=visualViewport.offsetTop||scrollY;if(v!==u){__y.push([Math.round(performance.now()),Math.round(v),innerWidth]);u=v}},30);return 1",'app')
    mal=0
    for k in range(14):
        robot('gira',x=3);time.sleep(1.6);robot('gira',x=1);time.sleep(2.6);m=pag(MG,'app') or {};c=m.get('y') or m.get('vt');mal+=1 if c else 0
        if c or k==13:foto('gi_%02d'%k,.1);di('vuelta',k,m)
    di('movimientos',pag('return __y','app'));T('tras 14 giros nunca se queda corrida',mal==0,mal)
def main():
    fin=time.time()+600
    while time.time()-VISTO[0]>8 and time.time()<fin:time.sleep(1)
    di('robot listo',NOM,sim('getenv',UD,'SIMULATOR_RUNTIME_VERSION'))
    for p in PARTES:
        di('==',p)
        try:globals()[p]()
        except Exception:di('EXC',traceback.format_exc()[-1500:]);foto('exc_'+p)
    di('RESULTADO %d/%d'%tuple(OK));robot('fin')
main()
