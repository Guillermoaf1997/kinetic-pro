# ¿Carga siempre entera la web publicada? Varias visitas nuevas en cada motor
import asyncio,time,sys
from playwright.async_api import async_playwright
B='https://guillermoaf1997.github.io/kinetic-pro/'
HOJAS="()=>[...document.styleSheets].map(s=>{let n=-1;try{n=s.cssRules.length}catch(e){}return [(s.href||'inline').split('/').pop(),n]})"
async def main():
    async with async_playwright() as pw:
        for nom in ('webkit','chromium','firefox'):
            b=await getattr(pw,nom).launch()
            for i in range(10):
                o={k:v for k,v in pw.devices['iPhone 15 Pro' if nom=='webkit' else 'Desktop Chrome'].items() if k!='default_browser_type'}
                c=await b.new_context(**o,locale='es-ES');p=await c.new_page();mal=[];st={}
                p.on('requestfailed',lambda r:mal.append((r.url.split('/')[-1][:40],r.failure)));p.on('response',lambda r:st.__setitem__(r.url.split('kinetic-pro/')[-1][:40],r.status) if r.status not in(200,304) else None)
                p.on('pageerror',lambda e:mal.append(('js',str(e)[:120])))
                t=time.time();await p.goto(B);await p.wait_for_timeout(2500);h=await p.evaluate(HOJAS);f=await p.evaluate("getComputedStyle(document.querySelector('#portada h1')).fontFamily.slice(0,30)+' '+getComputedStyle(document.body).backgroundColor")
                print(nom,i,'%.1f s'%(time.time()-t),h,f,'fallos',mal,'estados',st,flush=True)
                if i==0 or any(x[1]<1 for x in h) or len(h)<5:await p.screenshot(path='salida/c_%s_%d.png'%(nom,i))
                await c.close()
            await b.close()
asyncio.run(main())
