# La web en los tres motores y en varios tamaños. python3 naveg.py MOTOR[,MOTOR] SALIDA
import asyncio,json,os,sys,threading,functools,http.server,io,time
from playwright.async_api import async_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from datos import atleta
MO=sys.argv[1].split(',');SAL=sys.argv[2];os.makedirs(SAL,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.webp':'image/webp','.wasm':'application/wasm','.mjs':'text/javascript'}
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start();U='http://127.0.0.1:%d/index.html'%srv.server_address[1]
TAM=[(390,844,1),(375,667,1),(844,390,1),(768,1024,1),(1180,820,1),(1366,768,0),(1920,1080,0)]
DES="""()=>{const L=innerWidth+1,r=[];document.querySelectorAll('body *').forEach(e=>{const b=e.getBoundingClientRect();if(!b.width||!b.height||b.right<=L||b.left>=L)return;let q=e.parentElement,ok=false;while(q){const s=getComputedStyle(q);if(/auto|scroll|hidden|clip/.test(s.overflowX)&&q!==document.body&&q!==document.documentElement){ok=true;break}q=q.parentElement}if(!ok&&!e.closest('svg'))r.push((e.className||e.tagName)+' '+Math.round(b.right))});return r.slice(0,5)}"""
S,W=atleta();RES=[]
async def uno(pw,mo):
    b=await getattr(pw,mo).launch(**({'firefox_user_prefs':{'webgl.force-enabled':True,'webgl.disabled':False,'webgl.enable-webgl2':True,'gfx.webrender.software':True}} if mo=='firefox' else {}));print(mo,b.version,flush=True);RES.append(mo+' '+b.version)
    for w,h,mov in TAM:
        k=dict(viewport={'width':w,'height':h},locale='es-ES',timezone_id='Europe/Madrid',device_scale_factor=1)
        if mov and mo!='firefox':k.update(has_touch=True,is_mobile=True)
        c=await b.new_context(**k);p=await c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));ims=[];mal=[]
        async def foto(n,q=350):
            await p.wait_for_timeout(q);f='/tmp/%s_%d_%s.png'%(mo,w*10000+h,n);await p.screenshot(path=f);ims.append(f);d=await p.evaluate(DES)
            if d or await p.evaluate("document.documentElement.scrollWidth>innerWidth+1"):mal.append((n,d))
        try:
            await p.goto(U);await foto('portada',1200);await p.evaluate("()=>{const e=document.getElementById('po-serie');if(e&&!e.hidden)e.scrollIntoView()}");await foto('portada3',1600);await p.evaluate('()=>scrollTo(0,0)');await p.wait_for_timeout(400);await p.click('[data-po=meta][data-v="2"]');await p.click('[data-po=dom][data-v="8"]');await foto('meta',900)
            await p.click('.po-cta [data-po=empieza]');await foto('entrevista',700)
            await p.evaluate("""t=>{const [s,w]=JSON.parse(t);localStorage.clear();const q=(k,v)=>localStorage.setItem('cal1.'+k,JSON.stringify(v));q('localOnly',true);q('visto2',1);q('visto3',1);q('visto4',1);q('state',s);w.forEach(x=>q('w-'+x.id,x))}""",json.dumps([S,W]))
            await p.goto(U);await p.wait_for_selector('#main h1');await p.evaluate("()=>{const M=KPMotor,K=M._k();M.ent().perfil={sexo:'h',kg:75,dias:[0,1,2,3,4,5,6],min:60};KPEntrenador.activa('res-8-15',{dias:3});K.render()}");await foto('hoy',500)
            for t in ('ejercicios','planes','perfil'):await p.evaluate("t=>{location.hash='#'+t}",t);await foto(t,450)
            await p.evaluate("()=>{const b=document.createElement('button');b.setAttribute('data-ex','dominadas-pronas-clasicas-pull-ups');document.getElementById('main').appendChild(b);b.click();b.remove()}");await foto('ficha',2600);tres=await p.evaluate("[window.KP3D&&KP3D.soporta(),KPVisor.hay(),localStorage.getItem('cal1.d3'),!!document.querySelector('#modal canvas')]");await p.evaluate("()=>{KPMotor._k().closeModal();if(KPVisor.hay()){const t=KPCaptura.muestra('dmf:','dominada',[.62,.7,.85,1.2]);t.slug='dominadas-pronas-clasicas-pull-ups';KPSerie.abre(t)}}");await foto('serie3d',2200);ba=await p.evaluate("()=>[...document.querySelectorAll('.se3 .ba3 i')].map(e=>Math.round(e.getBoundingClientRect().width))");tres=(tres or [])+[ba]
            if ba and min(ba)<20:mal.append(('barras sin ancho',ba))
            await p.evaluate("()=>{const e=document.querySelector('.es3 [data-se=x]');if(e)e.click()}")
            await p.evaluate("()=>{location.hash='#perfil'}");await foto('cuerpo',1500)
            await p.evaluate("()=>{location.hash='#planes'}");await p.wait_for_timeout(200);await p.evaluate("()=>document.querySelector('[data-ptab=mapa]').click()");await foto('mapa',800)
            await p.evaluate("()=>{location.hash='#hoy'}");await p.wait_for_timeout(250);await p.click('[data-e3=empieza]');await p.wait_for_timeout(500)
            if await p.query_selector('[data-wb=son]'):await p.click('[data-wb=son][data-v=solo]')
            await p.click('[data-fo=ca-no]');await foto('serie',500);await p.click('[data-ss=log]');await foto('descanso',700);n=await p.evaluate("KPMotor._k().S.open.sets.length")
            if n!=1:mal.append(('no apunta',n))
        except Exception as e:mal.append(('EXC',str(e)[:300]));await p.screenshot(path='/tmp/exc.png');ims.append('/tmp/exc.png')
        l='%s %dx%d 3D=%s errores=%s mal=%s'%(mo,w,h,locals().get('tres'),er[:3],mal);print(l,flush=True);RES.append(l);await c.close()
        from PIL import Image
        al=420;I=[Image.open(f).convert('RGB') for f in ims];I=[i.resize((round(i.width*al/i.height),al)) for i in I];co=5 if w>h else 10;fi=[I[i:i+co] for i in range(0,len(I),co)];M=Image.new('RGB',(max(sum(i.width+6 for i in f) for f in fi),len(fi)*(al+6)),(90,90,90))
        for y,f in enumerate(fi):
            x=0
            for i in f:M.paste(i,(x,y*(al+6)));x+=i.width+6
        M.save('%s/%s_%dx%d.jpg'%(SAL,mo,w,h),quality=80)
    if float(b.version.split('.')[0])>=20:await lector(b,mo)
    await b.close()
# La cámara lee un combo: un lienzo con los fotogramas de nuestro atleta hace de cámara
async def lector(b,mo):
    r='nada'
    try:
        c=await b.new_context(viewport={'width':844,'height':390},locale='es-ES');p=await c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));await p.goto(U)
        await p.evaluate("""t=>{const [s,w]=JSON.parse(t);localStorage.clear();const q=(k,v)=>localStorage.setItem('cal1.'+k,JSON.stringify(v));q('localOnly',true);q('visto2',1);q('visto3',1);q('visto4',1);q('state',s);w.forEach(x=>q('w-'+x.id,x))}""",json.dumps([S,W]))
        await p.goto(U);await p.wait_for_selector('#main h1');await p.wait_for_timeout(1500)
        r=await p.evaluate("""async()=>{const fs=await (await fetch('prueba/combo_f.json')).json(),c=document.createElement('canvas');if(!c.captureStream||!navigator.mediaDevices)return 'sin cámara en este motor';const I=await Promise.all(fs.map(async b=>{const i=new Image();i.src='data:image/jpeg;base64,'+b;await i.decode();return i}));c.width=640;c.height=480;const g=c.getContext('2d'),pinta=k=>g.drawImage(I[Math.min(I.length-1,k)],0,0,640,480);pinta(0);setInterval(()=>{if(!window.__t0)pinta(0)},100);const st=c.captureStream(15);MediaDevices.prototype.getUserMedia=async()=>st.clone();window.__va=()=>{window.__t0=performance.now();setInterval(()=>pinta(Math.floor((performance.now()-__t0)/1000*12)),60)};KPCombos.hazlo('b');document.querySelector('#modal [data-va=b]').click();return 'ok'}""")
        if r=='ok':
            for _ in range(60):
                await p.wait_for_timeout(1000)
                if await p.evaluate("()=>!KPCamara._v()||KPCamara._v().est!=='carga'"):break
            e=await p.evaluate("()=>{const v=KPCamara._v();return v&&[v.est,document.querySelector('.cam-aviso').innerText.slice(0,120)]}");print(mo,'motor',e,flush=True);RES.append(mo+' motor '+str(e));await p.evaluate('()=>__va()');await p.wait_for_timeout(27500)
            r=await p.evaluate("()=>{const v=KPCamara._v();if(!v)return 'cerrada';const l=v.k.fin();return [KPLector.texto('b',l),l.map(x=>x.k+' '+x.seg.toFixed(1)+' '+x.g).join(', '),Math.round(v.ms)+' ms']}")
            await p.screenshot(path=SAL+'/lector_%s.png'%mo)
        l='%s LECTOR %s errores=%s'%(mo,r,er[:3])
    except Exception as e:l='%s LECTOR EXC %s %s'%(mo,str(e)[:300],r)
    print(l,flush=True);RES.append(l)
async def main():
    async with async_playwright() as pw:
        for m in MO:
            try:await uno(pw,m)
            except Exception as e:print('EXC',m,e);RES.append('EXC %s %s'%(m,str(e)[:300]))
    open(SAL+'/res_%s.txt'%('_'.join(MO)),'w').write('\n'.join(RES))
asyncio.run(main())
