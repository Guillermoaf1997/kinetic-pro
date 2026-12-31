// Kinetic Pro 3 en un móvil (emulador): instalación limpia, entrevista, plan, avisos, modo entreno, mapa con el dedo, actualización y reinicio.
import {spawnSync} from 'node:child_process';import fs from 'node:fs';
const P='com.guillermo.kineticpro',S='salida/';let ok=0,n=0;const LOG=[],T0=Date.now();
const log=(...a)=>{const t=a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ');LOG.push(t);console.log(t);fs.writeFileSync(S+'mapa.txt',LOG.join('\n'));};
const T=(d,c,x='')=>{n++;if(c){ok++;log('OK   ',d);}else log('FALLA',d,x);};
const adb=(...a)=>{const r=spawnSync('adb',a,{encoding:'utf8',maxBuffer:1e8,timeout:a[0]==='install'||a[0]==='wait-for-device'?180000:25000});return (r.stdout||'')+(r.stderr||'');},sh=(...a)=>adb('shell',...a);
const foto=x=>{const r=spawnSync('adb',['exec-out','screencap','-p'],{maxBuffer:1e8,timeout:25000});fs.writeFileSync(S+x+'.png',r.stdout);};
const espera=ms=>new Promise(r=>setTimeout(r,ms));
let ws,id=0,cola={},CAJA=null;const ERR=[];
async function conecta(){
  for(let i=0;i<80;i++){const pid=sh('pidof',P).trim().split(/\s+/)[0];
    if(pid){adb('forward','tcp:9333','localabstract:webview_devtools_remote_'+pid);try{const l=(await(await fetch('http://127.0.0.1:9333/json')).json()).filter(x=>x.type==='page');const p=l.find(x=>/"attached":true/.test(x.description||'')&&!/"empty":true/.test(x.description||''))||l[0];
      if(p){const w=new WebSocket(p.webSocketDebuggerUrl.replace(/localhost(:\d+)?/,'127.0.0.1:9333'));await new Promise((a,b)=>{w.onopen=a;w.onerror=()=>b(new Error('ws'));});w.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&cola[m.id]){cola[m.id](m);delete cola[m.id];}else if(m.method==='Runtime.exceptionThrown')ERR.push((m.params.exceptionDetails.exception||{}).description||m.params.exceptionDetails.text);};ws=w;await cdp('Runtime.enable');return;}}catch(e){}}
    await espera(500);}
  throw new Error('sin WebView');
}
const cdp=(method,params={})=>new Promise((a,b)=>{const k=++id;cola[k]=a;ws.send(JSON.stringify({id:k,method,params}));setTimeout(()=>{if(cola[k]){delete cola[k];b(new Error('sin respuesta: '+method+' '+String(params.expression||'').slice(0,80)));}},25000);});
const js=async e=>{if(!ws||ws.readyState!==1)await conecta();const r=await cdp('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,userGesture:true});if(r.result.exceptionDetails)throw new Error((r.result.exceptionDetails.exception||{}).description||'js');return r.result.result.value;};
const Q=JSON.stringify;
const cl=s=>js(`(()=>{const e=document.querySelector(${Q(s)});if(!e)throw new Error('no existe '+${Q(s)});e.click();return 1})()`);
const nodos=()=>{sh('uiautomator','dump','/sdcard/u.xml');return [...sh('cat','/sdcard/u.xml').matchAll(/<node [^>]*?text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g)].map(m=>({t:m[1],d:m[2],x:(+m[3]+ +m[5])/2,y:(+m[4]+ +m[6])/2}));};
async function toca(re,veces=8){for(let i=0;i<veces;i++){const k=nodos().find(o=>re.test(o.t)||re.test(o.d));if(k){sh('input','tap',String(Math.round(k.x)),String(Math.round(k.y)));return k.t||k.d;}await espera(700);}log('  no encuentro',String(re),nodos().map(o=>o.t||o.d).filter(Boolean).slice(0,25));return null;}
/* Dedo de verdad: pasa por el sistema táctil de Android, no por un clic simulado */
async function caja(){if(CAJA)return CAJA;let m=null;for(let i=0;i<8&&!m;i++){if(i)await espera(900);sh('rm','-f','/sdcard/u.xml');sh('uiautomator','dump','/sdcard/u.xml');m=sh('cat','/sdcard/u.xml').match(/class="android\.webkit\.WebView"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);}if(!m)throw new Error('no encuentro la WebView en pantalla');CAJA={x:+m[1],y:+m[2],k:await js('devicePixelRatio')};log('  WebView en',CAJA);return CAJA;}
const punto=async s=>js(`(()=>{const e=document.querySelector(${Q(s)});if(!e)throw new Error('no existe '+${Q(s)});let b=e.getBoundingClientRect();if(b.top<60||b.bottom>innerHeight-20){e.scrollIntoView({block:'center'});b=e.getBoundingClientRect();}const x=b.left+b.width/2,y=b.top+b.height/2,q=document.elementFromPoint(x,y);return [x,y,!!q&&(q===e||e.contains(q)||q.contains(e)),q?q.className||q.tagName:'']})()`);
async function dedo(s){const c=await caja(),r=await punto(s);if(!r[2])log('  OJO tapado',s,r[3]);sh('input','tap',String(Math.round(c.x+r[0]*c.k)),String(Math.round(c.y+r[1]*c.k)));await espera(450);}
const paso=async(d,f)=>{if(Date.now()-T0>1450000){log('sin tiempo para',d);return;}log('\n## '+d+' · '+Math.round((Date.now()-T0)/1000)+' s');try{await f();}catch(e){n++;log('FALLA',d,String(e.message||e).slice(0,400));foto('v3_error_'+n);if(/sin respuesta|sin WebView/.test(String(e.message)))await traza();}};
/* Si la app se queda colgada: qué estaba haciendo cada hilo */
let trazas=0;async function traza(){if(trazas++>1)return;const pid=sh('pidof',P).trim();log('  salida',sh('dumpsys','activity','exit-info',P).slice(0,2500));fs.writeFileSync(S+'v3_log_'+trazas+'.txt',adb('logcat','-d','-b','main,system,crash').split('\n').filter(l=>!/NamespaceManager|AppsFilter/.test(l)).join('\n').slice(-3000000));if(!pid){log('  la app no estaba: se abre otra vez');lanza();await espera(5000);return;}adb('root');await espera(2500);sh('kill','-3',pid);await espera(3500);const l=sh('ls','-t','/data/anr').trim().split(/\s+/)[0];const t=sh('cat','/data/anr/'+l);fs.writeFileSync(S+'v3_anr_'+trazas+'.txt',t.slice(0,900000));log('  volcado',l,t.length,(t.match(/"main" prio[\s\S]{0,2500}/)||[''])[0]);sh('input','tap','540','1000');}
const lanza=()=>sh('am','start','-n',P+'/.MainActivity');
const avisos=()=>{const t=sh('dumpsys','notification','--noredact');return [...t.matchAll(/NotificationRecord\([^\n]*pkg=com\.guillermo\.kineticpro[^\n]*? id=(\d+) [^\n]*\n([\s\S]*?)(?=\n    NotificationRecord|\n  \S)/g)].map(m=>({id:m[1],tit:(m[2].match(/android\.title=\w+ \(([^)]*)\)/)||[])[1],txt:(m[2].match(/android\.text=\w+ \(([^)]*)\)/)||[])[1],canal:(m[2].match(/channel=(\w+)/)||m[0].match(/channel=(\w+)/)||[])[1]}));};
/* Alarmas pendientes de los avisos de entreno, con su hora */
const alarmas=()=>{const t=sh('dumpsys','alarm').split(/Top Alarms|Alarm Stats|Alarm Stats:/)[0];return [...t.matchAll(/Alarm\{[^\n]*com\.guillermo\.kineticpro[^\n]*\n[^\n]*tag=\*walarm\*:com\.guillermo\.kineticpro\.AVISO[^\n]*\n([^\n]*)/g)].map(m=>m[1].trim().slice(0,120));};
const op="(()=>{const o=KPMotor._k().S.open;return o&&{n:o.sets.length,ix:KPMotor._k().S.ui.activeIx,f:KPFoco.fase(),fin:o.restEndAt||0}})()";
const nativo="Capacitor.registerPlugin('Nativo')";


/* Solo el mapa: ¿un toque en «Ver el programa» abre siempre la ficha? */
adb('uninstall',P);log(adb('install','-g','kinetic.apk').trim());lanza();await conecta();await espera(3000);
await js("(()=>{localStorage.setItem('cal1.localOnly','true');localStorage.setItem('cal1.visto2','1');localStorage.setItem('cal1.visto3','1');location.reload()})()").catch(()=>{});await espera(4500);ws=null;await conecta();
await js("(()=>{const M=KPMotor,K=M._k();if(!K.S.state)throw new Error('sin estado');M.ent().perfil={sexo:'h',kg:75,dias:[1,3,5],min:45};KPEntrenador.activa('res-8-15',{dias:3});K.closeModal();K.render()})()");await espera(800);
await js("(()=>{window.EV=[];const t0=performance.now();['touchstart','touchend','touchcancel','pointerdown','pointerup','pointercancel','mousemove','mousedown','mouseup','click','contextmenu'].forEach(t=>window.addEventListener(t,e=>{const c=(e.target.className&&e.target.className.baseVal!=null?'svg':e.target.className||e.target.tagName||'')+'';EV.push(t+' '+c.slice(0,16)+' '+Math.round(performance.now()-t0));setTimeout(()=>{if(e.defaultPrevented)EV.push(t+' impedido')},0)},true));const h=document.getElementById('modal');new MutationObserver(()=>EV.push('modal '+h.innerText.length+' '+Math.round(performance.now()-t0))).observe(h,{childList:true});})()");
let bien=0;const N=14;
for(let k=0;k<N;k++){
  await js("location.hash='#hoy'");await espera(250);await js("location.hash='#planes'");await espera(500);await js("document.querySelector('[data-ptab=mapa]').click()");await espera(1000);
  if(k%2===0){sh('input','swipe','800','1300','300','1000','250');await espera(900);}
  await js("(()=>{const e=document.querySelector('[data-mp=nada]');if(e)e.click()})()");await espera(300);
  await js("EV.length=0;document.querySelector('.nd3[data-v=\"est-fl\"]').click()");await espera(k%4<2?900:3000);
  const a=await js("(()=>{const b=document.querySelector('[data-mp=ver]');return b?1:0})()");await js("EV.push('--- toque '+Math.round(performance.now()))");
  await dedo('[data-mp=ver]');let ab=0,t=Date.now();for(let i=0;i<14&&!ab;i++){ab=(await js("document.getElementById('modal').innerText")).trim().length;if(!ab)await espera(200);}
  bien+=!!ab;log(k,k%2===0?'arrastrando antes':'sin arrastrar',k%4<2?'0,9 s':'3 s',ab?'abre':'NO ABRE',Date.now()-t,'ms',ab?'':await js("EV.join(' | ')"));if(!ab){foto('mapa_mal_'+k);await dedo('[data-mp=ver]');await espera(1200);log('  segundo toque:',(await js("document.getElementById('modal').innerText")).trim().length?'abre':'tampoco',await js("EV.join(' | ')"));foto('mapa_mal2_'+k);}
  await js("KPMotor._k().closeModal()");await espera(200);
}
T('un toque abre la ficha siempre',bien===N,bien+'/'+N);log('errores',ERR.slice(0,5));log('\n'+ok+'/'+n);process.exit(0);
