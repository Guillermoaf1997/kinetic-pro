# La web publicada de verdad: carga, modo sin conexión y cámara.
import asyncio,os,time,urllib.request
from playwright.async_api import async_playwright
B='https://guillermoaf1997.github.io/kinetic-pro/';L=[];R=[0,0]
def log(*a):t=' '.join(map(str,a));L.append(t);print(t,flush=True);open('salida/web.txt','w').write('\n'.join(L))
def T(d,c,x=''):R[1]+=1;R[0]+=bool(c);log(('OK    ' if c else 'FALLA ')+d,'' if c else str(x)[:400])
for f in ('sw.js','ia/vision_bundle.mjs','ia/vision_wasm_internal.wasm','ia/pose_landmarker_lite.task'):
    r=urllib.request.urlopen(B+f+'?x=%d'%time.time());d=r.read();log(f,r.status,r.headers['content-type'],len(d),d[:0] if f!='sw.js' else d.decode().split("V='")[1][:8])
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(channel='chrome',args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+os.path.abspath('push.mjpeg')])
        c=await b.new_context(viewport={'width':412,'height':860},locale='es-ES',permissions=['camera']);p=await c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)))
        await p.goto(B);await p.wait_for_selector('[data-act=login-skip]',timeout=20000);T('pide entrar',True);await p.evaluate("navigator.serviceWorker.ready.then(()=>1)");await p.click('[data-act=login-skip]');await p.wait_for_selector('#main h1');await p.wait_for_timeout(1500);log((await p.inner_text('#main'))[:150].replace('\n',' | '))
        await p.evaluate("KPCamara.abre({slug:'flexiones-estandar-neutras-en-suelo',tipo:'flexion',meta:8,serie:'x',fin:r=>{}})");await p.wait_for_timeout(500);await p.evaluate("(()=>{const e=document.querySelector('[data-kcam]');if(e)e.click()})()");e=None
        for i in range(160):
            await p.wait_for_timeout(500);e=await p.evaluate("KPCamara._v()?{est:KPCamara._v().est,reps:KPCamara._v().k.reps,ms:Math.round(KPCamara._v().ms)}:null")
            if e and e['reps']>=6:break
        T('la cámara cuenta en la web publicada',e and e['reps']>=6,e);log(e);await p.evaluate("KPCamara.cierra()");await c.set_offline(True);await p.reload();await p.wait_for_selector('#main h1',timeout=15000);T('abre sin conexión',True);T('sin errores',not er,er);log('%d/%d'%tuple(R));await b.close()
asyncio.run(main())
