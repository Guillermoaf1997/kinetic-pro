# La web publicada de verdad: portada, entrevista, cámara, sin conexión, y la misma versión que se ha probado
import asyncio,os,sys,time,urllib.request
from playwright.async_api import async_playwright
B='https://guillermoaf1997.github.io/kinetic-pro/';V='0d784e8f';L=[];R=[0,0]
def log(*a):t=' '.join(map(str,a));L.append(t);print(t,flush=True);open('salida/web.txt','w').write('\n'.join(L))
def T(d,c,x=''):R[1]+=1;R[0]+=bool(c);log(('OK    ' if c else 'FALLA ')+d,'' if c else str(x)[:400])
for f in ('sw.js','css/portada.css','css/v4.css','js/web.js','js/lector.js','js/combos.js','atleta/cuerpo.bin','img/portada.jpg','icons/arranque/1206x2622.png','manifest.json','ia/vision_bundle.mjs','ia/vision_wasm_internal.wasm','ia/pose_landmarker_lite.task'):
    r=urllib.request.urlopen(B+f+'?x=%d'%time.time());d=r.read();log(f,r.status,r.headers['content-type'],len(d))
    if f=='sw.js':T('versión publicada = versión probada',d.decode().split("V='")[1][:8]==V,d.decode().split("V='")[1][:8])
async def entra(p):
    await p.wait_for_selector('#portada h1',timeout=20000);await p.wait_for_function("window.KPWeb&&KPWeb.lista",timeout=20000)
    await p.click('[data-po=meta][data-v="4"]');await p.click('[data-po=dom][data-v="8"]');await p.wait_for_timeout(300);log('camino:',(await p.inner_text('#po-ruta')).replace('\n',' | ')[:200],'·',await p.inner_text('#po-fec'))
    await p.click('.po-cta [data-po=empieza]');await p.wait_for_selector('.pleno');n=0
    while n<14 and not await p.evaluate("!!KPMotor.planActivo()"):
        if await p.query_selector('[data-e3=en-sexo][data-v=h]'):await p.click('[data-e3=en-sexo][data-v=h]');await p.wait_for_timeout(120)
        await p.click('[data-e3=en-sigue]');await p.wait_for_timeout(500);n+=1
    return n
async def main():
    async with async_playwright() as pw:
        for nom in ('webkit','webkit','webkit','chrome'):
            if nom=='webkit':b=await pw.webkit.launch();c=await b.new_context(**{k:v for k,v in pw.devices['iPhone 15 Pro'].items() if k!='default_browser_type'},locale='es-ES')
            else:b=await pw.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+os.path.abspath('push.mjpeg')]);c=await b.new_context(viewport={'width':412,'height':860},locale='es-ES',permissions=['camera'])
            p=await c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)));p.on('requestfailed',lambda r:log('   petición fallida',r.url[:110],r.failure));await p.goto(B);n=await entra(p);await p.screenshot(path='salida/w_%s_hoy.png'%nom)
            pl=await p.evaluate("KPMotor.planActivo()&&KPMotor.planActivo().id");T(nom+': de la portada al plan',bool(pl),(n,pl));log(nom,'plan',pl,'pasos',n);h=await p.evaluate("()=>[...document.styleSheets].filter(s=>s.href).map(s=>{let n=-1;try{n=s.cssRules.length}catch(e){}return [s.href.split('/').pop(),n]})");T(nom+': las cinco hojas de estilo',len(h)==5 and all(x[1]>20 for x in h),h);log(h);T(nom+': 50 programas',await p.evaluate("KPMotor.E.PROGS.length")==50)
            d3=await p.evaluate("()=>{window.KP3D_SIEMPRE=1;return Promise.race([KPVisor.carga(),new Promise(r=>setTimeout(()=>r('tarda'),25000))])}");log(nom,'3D',d3);T(nom+': el atleta en 3D',d3 is True or nom=='webkit' and not await p.evaluate("KP3D.soporta()"),d3)
            if d3 is True:
                await p.evaluate("KPCombos.abre({c:'b.mu.f43.k43.dm2',n:'Las dos palancas'})");await p.wait_for_timeout(3000);T(nom+': el combo en 3D',await p.evaluate("!!document.querySelector('.cb3 canvas')&&KPCombos._w().v.i>.3"));await p.screenshot(path='salida/w_%s_combo.png'%nom);await p.evaluate("KPCombos.cierra()")
            await p.evaluate("navigator.serviceWorker?navigator.serviceWorker.ready.then(()=>1):0")
            if nom=='chrome':
                await p.evaluate("KPCamara.abre({slug:'flexiones-estandar-neutras-en-suelo',tipo:'flexion',meta:8,serie:'x',fin:r=>{}})");await p.wait_for_timeout(500);await p.evaluate("(()=>{const e=document.querySelector('[data-kcam]');if(e)e.click()})()");e=None
                for i in range(160):
                    await p.wait_for_timeout(500);e=await p.evaluate("KPCamara._v()?{est:KPCamara._v().est,reps:KPCamara._v().k.reps,ms:Math.round(KPCamara._v().ms)}:null")
                    if e and e['reps']>=6:break
                T('la cámara cuenta en la web publicada',e and e['reps']>=6,e);await p.evaluate("KPCamara.cierra()");await p.wait_for_timeout(1500)
                await c.set_offline(True);await p.reload();await p.wait_for_selector('#main h1',timeout=15000);T('abre sin conexión',True);T('el plan sigue sin conexión',await p.evaluate("KPMotor.planActivo()&&KPMotor.planActivo().id")==pl)
                await p.evaluate("()=>{const e=document.querySelector('[data-e3=adelanta]');if(e)e.click()}");await p.wait_for_timeout(400);await p.evaluate("()=>{const e=document.querySelector('[data-e3=empieza]');if(e)e.click()}");await p.wait_for_timeout(900);T('modo entreno sin conexión',await p.evaluate("!!KPMotor._k().S.open"));await p.screenshot(path='salida/w_entreno.png')
                await p.reload();await p.wait_for_timeout(1500);T('recargada a mitad de entreno, sigue dentro',await p.evaluate("!!KPMotor._k().S.ui.session"))
            T(nom+': sin errores',not er,er);await b.close()
        log('%d/%d'%tuple(R))
asyncio.run(main())
