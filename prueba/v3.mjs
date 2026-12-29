// Kinetic Pro 3 en un móvil (emulador): instalación limpia, entrevista, plan, avisos, modo entreno, mapa con el dedo, actualización y reinicio.
import {spawnSync} from 'node:child_process';import fs from 'node:fs';
const P='com.guillermo.kineticpro',S='salida/';let ok=0,n=0;const LOG=[],T0=Date.now();
const log=(...a)=>{const t=a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ');LOG.push(t);console.log(t);fs.writeFileSync(S+'v3.txt',LOG.join('\n'));};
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
const paso=async(d,f)=>{if(Date.now()-T0>1100000){log('sin tiempo para',d);return;}log('\n## '+d+' · '+Math.round((Date.now()-T0)/1000)+' s');try{await f();}catch(e){n++;log('FALLA',d,String(e.message||e).slice(0,400));foto('v3_error_'+n);if(/sin respuesta|sin WebView/.test(String(e.message)))await traza();}};
/* Si la app se queda colgada: qué estaba haciendo cada hilo */
let trazas=0;async function traza(){if(trazas++>1)return;const pid=sh('pidof',P).trim();fs.writeFileSync(S+'v3_log_'+trazas+'.txt',adb('logcat','-d').slice(-400000));adb('root');await espera(2500);sh('kill','-3',pid);await espera(3500);const l=sh('ls','-t','/data/anr').trim().split(/\s+/)[0];const t=sh('cat','/data/anr/'+l);fs.writeFileSync(S+'v3_anr_'+trazas+'.txt',t.slice(0,900000));log('  volcado',l,t.length,(t.match(/"main" prio[\s\S]{0,2500}/)||[''])[0]);sh('input','tap','540','1000');}
const lanza=()=>sh('am','start','-n',P+'/.MainActivity');
const avisos=()=>{const t=sh('dumpsys','notification','--noredact');return [...t.matchAll(/NotificationRecord\([^\n]*pkg=com\.guillermo\.kineticpro[^\n]*? id=(\d+) [^\n]*\n([\s\S]*?)(?=\n    NotificationRecord|\n  \S)/g)].map(m=>({id:m[1],tit:(m[2].match(/android\.title=\w+ \(([^)]*)\)/)||[])[1],txt:(m[2].match(/android\.text=\w+ \(([^)]*)\)/)||[])[1],canal:(m[2].match(/channel=(\w+)/)||m[0].match(/channel=(\w+)/)||[])[1]}));};
/* Alarmas pendientes de los avisos de entreno, con su hora */
const alarmas=()=>{const t=sh('dumpsys','alarm').split(/Top Alarms|Alarm Stats|Alarm Stats:/)[0];return [...t.matchAll(/Alarm\{[^\n]*com\.guillermo\.kineticpro[^\n]*\n[^\n]*tag=\*walarm\*:com\.guillermo\.kineticpro\.AVISO[^\n]*\n([^\n]*)/g)].map(m=>m[1].trim().slice(0,120));};
const op="(()=>{const o=KPMotor._k().S.open;return o&&{n:o.sets.length,ix:KPMotor._k().S.ui.activeIx,f:KPFoco.fase(),fin:o.restEndAt||0}})()";
const nativo="Capacitor.registerPlugin('Nativo')";

await paso('instalación limpia',async()=>{adb('uninstall',P);log(adb('install','-g','kinetic.apk').trim());sh('pm','revoke',P,'android.permission.POST_NOTIFICATIONS');log(sh('dumpsys','package',P).match(/version(Name|Code)=\S+/g));lanza();await conecta();await espera(3500);foto('v3_01_entrada');log(await js("navigator.userAgent"),await js("innerWidth+'x'+innerHeight+' dpr '+devicePixelRatio"));
  for(let i=0;i<30&&!(await js("!!document.querySelector('[data-act=login-skip]')"));i++)await espera(700);log((await js("document.body.innerText")).slice(0,500).replace(/\n/g,' | '));await dedo('[data-act=login-skip]');await espera(400);foto('v3_02_a');await espera(1200);foto('v3_02_hoy_vacio');T('invita a la entrevista',await js("!!document.querySelector('[data-e3=entrevista]')"));});
await paso('entrevista con el dedo',async()=>{
  await dedo('[data-e3=entrevista]');foto('v3_03_e1');await dedo('[data-e3=en-mo][data-v=resis]');foto('v3_04_e1b');await dedo('[data-e3=en-sigue]');foto('v3_05_e2');await dedo('[data-e3=en-sigue]');foto('v3_06_e3');await dedo('[data-e3=en-sigue]');foto('v3_07_e4');
  await dedo('[data-e3=en-sexo][data-v=h]');sh('input','keyevent','KEYCODE_BACK');await espera(500);T('atrás vuelve un paso',await js("!!document.querySelector('.en-top')&&!document.querySelector('[data-e3=en-sexo]')"));await dedo('[data-e3=en-sigue]');await dedo('[data-e3=en-sigue]');foto('v3_08_e5');
  /* Escribir de verdad, con el teclado de Android */
  await dedo('[data-stv="m:dominadas-pronas-clasicas-pull-ups"]');await espera(2500);foto('v3_08b_teclado');sh('input','text','9');await espera(500);foto('v3_08c_escrito');
  await dedo('[data-stv="m:flexiones-estandar-neutras-en-suelo"]');await espera(900);sh('input','text','25');await espera(400);sh('input','keyevent','KEYCODE_BACK');await espera(900);T('atrás solo cierra el teclado',await js("!!document.querySelector('[data-stv=\"m:flexiones-estandar-neutras-en-suelo\"]')"));
  for(let i=0;i<3;i++)await dedo('[data-st="m:sentadillas-libres-de-peso-corporal"][data-d="1"]');
  const mk=await js("Object.fromEntries([...document.querySelectorAll('[data-stv]')].map(e=>[e.getAttribute('data-stv').slice(2,12),e.value]))");log(mk);T('el teclado sustituye el cero',mk['dominadas-']==='9'&&mk['flexiones-']==='25',mk);
  await espera(400);foto('v3_09_marcas');
  await dedo('[data-e3=en-sigue]');foto('v3_10_e6');await dedo('[data-e3=en-sigue]');await espera(900);foto('v3_11_propuesta');log((await js("document.getElementById('modal').innerText")).slice(0,300).replace(/\n/g,' | '));await dedo('[data-e3=en-sigue]');await espera(900);foto('v3_12_hoy');
  const pl=await js("KPMotor.planActivo()&&{id:KPMotor.planActivo().id,d:KPMotor.planActivo().dias}");T('plan en marcha',!!pl,pl);log(pl);
});
await paso('aviso de los días de entreno',async()=>{
  await js("KPEntrenador.ajustesPlan()");await espera(400);await js("document.querySelector('[data-e3s=aviso]').scrollIntoView({block:'center'})");foto('v3_13_ajustes');await js("(()=>{const e=document.querySelector('[data-e3s=aviso]');e.value='18:30';e.dispatchEvent(new Event('change',{bubbles:true}))})()");await espera(1500);foto('v3_14_permiso');log('toca',await toca(/^(Permitir|Allow)$/i));await espera(800);
  T('permiso concedido',(await js(nativo+".estadoAvisos()")).ok);const l=alarmas();log(l);T('hay alarmas para los próximos días',l.length>=3&&l.length<=8,l.length);T('a las 18:30',l.length&&l.every(x=>/18:30:00/.test(x)),l[0]);fs.writeFileSync(S+'v3_alarmas.txt',sh('dumpsys','alarm').split('\n').filter((x,i,a)=>/kineticpro/.test(x)||/kineticpro/.test(a[i-1]||'')||/kineticpro/.test(a[i-2]||'')).join('\n').slice(0,20000));
  await js("KPMotor._k().closeModal()");
  await js(nativo+".recordatorios({lista:[{t:Date.now()+9000,titulo:'Hoy toca: Fuerza de tirón',texto:'Dominadas, 5 × 7. Unos 45 minutos.'}]})");sh('input','keyevent','KEYCODE_HOME');await espera(11500);let a=avisos();log(a);T('llega a su hora',a.some(x=>x.id==='21'&&/Hoy toca/.test(x.tit)&&x.canal==='plan'),a);
  sh('cmd','statusbar','expand-notifications');await espera(1500);foto('v3_15_aviso');log('toca',await toca(/Hoy toca/));await espera(2500);await conecta();T('abre en Hoy y quita el aviso',!avisos().some(x=>x.id==='21')&&await js("!document.hidden&&(!location.hash||location.hash==='#hoy')"),await js("location.hash+' '+document.hidden"));
  await js(nativo+".recordatorios({lista:[{t:Date.now()+12000,titulo:'Hoy toca: Volumen',texto:'Con la app cerrada'}]})");sh('input','keyevent','KEYCODE_HOME');await espera(2500);sh('am','kill',P);await espera(500);T('app cerrada',!sh('pidof',P).trim(),sh('pidof',P));await espera(11500);a=avisos();T('avisa con la app cerrada',a.some(x=>x.id==='21'&&/Volumen/.test(x.tit)),a);sh('cmd','statusbar','collapse');
  lanza();ws=null;await conecta();await espera(2500);T('al abrir se quita',!avisos().some(x=>x.id==='21'),avisos());for(let i=0;i<20&&alarmas().length<3;i++)await espera(700);T('la app vuelve a poner los suyos',alarmas().length>=3,alarmas().length);
});
await paso('modo entreno',async()=>{
  await espera(2500);for(let i=0;i<4&&await js("!!document.querySelector('[data-e3=adelanta]')");i++){await dedo('[data-e3=adelanta]');await espera(900);}T('la sesión de hoy está lista',await js("!!document.querySelector('[data-e3=empieza]')"));foto('v3_16_hoy_listo');await dedo('[data-e3=empieza]');await espera(700);foto('v3_17_calienta');await dedo('[data-fo=ca-go]');await espera(2500);foto('v3_18_calentando');sh('input','keyevent','KEYCODE_BACK');await espera(700);foto('v3_19_atras');log('tras atrás:',await js(op),(await js("document.getElementById('modal').innerText")).slice(0,120).replace(/\n/g,' | '));
  if(await js("!!document.getElementById('modal').innerText.trim()"))await js("KPMotor._k().closeModal()");if(!(await js("KPMotor._k().S.ui.session"))){await cl('[data-act=resume]');await espera(500);}if(await js("!!document.querySelector('[data-fo=ca-no]')"))await dedo('[data-fo=ca-no]');await espera(600);foto('v3_20_ejercicio');log(await js(op));
  for(let i=0;i<14&&!(await js("!!document.querySelector('[data-ss=log]')"));i++){await js("(()=>{const K=KPMotor._k();K.S.ui.activeIx=(K.S.ui.activeIx+1)%K.S.open.items.length;K.S.ui.draft=null;K.renderSession()})()");await espera(200);}
  const a0=await js(op);await dedo('[data-ss=log]');await espera(700);foto('v3_21_descanso');const a1=await js(op);T('una serie con un toque',a1.n===a0.n+1&&a1.f==='desc',[a0,a1]);await dedo('[data-fo=sens][data-v=j]');
  sh('input','keyevent','KEYCODE_HOME');let v=[];for(let i=0;i<12&&!v.some(x=>x.id==='11');i++){await espera(700);v=avisos();}log(v);T('descanso en la notificación',v.some(x=>x.id==='11'),v);sh('cmd','statusbar','expand-notifications');await espera(1300);foto('v3_22_cuenta');sh('cmd','statusbar','collapse');lanza();await espera(1500);T('vuelve al mismo sitio',(await js(op)).f==='desc',await js(op));
  await dedo('[data-ss=rest-skip]');await espera(500);foto('v3_23_siguiente');await dedo('[data-fo=menu]');await espera(500);foto('v3_24_menu');await dedo('[data-fo=acaba]');await espera(500);foto('v3_25_final');await dedo('[data-fo=esf][data-v="7"]');await dedo('[data-fo=guarda]');await espera(1800);foto('v3_26_resumen');T('resumen del entreno',(await js("document.getElementById('modal').innerText")).length>60,await js("document.getElementById('modal').innerText"));log((await js("document.getElementById('modal').innerText")).slice(0,300).replace(/\n/g,' | '));
  await js("KPMotor._k().closeModal()");
});
await paso('plan, mapa con el dedo y ficha',async()=>{
  await js("location.hash='#planes'");await espera(900);foto('v3_27_plan');await dedo('[data-ptab=mapa]');await espera(1200);foto('v3_28_mapa');const w="getComputedStyle(document.getElementById('mp-w')).transform",a=await js(w);sh('input','swipe','800','1300','300','1000','250');await espera(900);const b=await js(w);{const z=s=>s.slice(7,-1).split(',').map(Number).slice(4),u=z(a),v=z(b);T('el mapa se arrastra lo que se mueve el dedo',Math.abs(v[0]-u[0]+500/2.75)<150&&v[0]-u[0]<-150,[a,b]);}foto('v3_29_mapa2');T('arrastrar el mapa no mueve la página',await js("document.getElementById('main').scrollTop")<5,await js("document.getElementById('main').scrollTop"));
  await js("document.querySelector('.nd3[data-v=\"est-fl\"]').click()");await espera(900);foto('v3_30_ruta');await dedo('[data-mp=ver]');await espera(700);foto('v3_31_ficha');sh('input','keyevent','KEYCODE_BACK');await espera(500);T('atrás cierra la ficha',!(await js("document.getElementById('modal').innerText")).trim());await dedo('[data-ptab=progs]');await espera(700);foto('v3_32_programas');await js("location.hash='#hoy'");await espera(500);
  await dedo('[data-e3=charla]');await espera(700);foto('v3_33_charla');await js("KPEntrenador.responde('Me molesta el codo y tengo 25 minutos')");await espera(800);foto('v3_34_respuesta');await js("KPMotor._k().closeModal()");log('ms',await js("(()=>{const K=KPMotor._k(),t=(f)=>{const a=performance.now();f();return Math.round(performance.now()-a)};const r={hoy:t(()=>K.render())};location.hash='#planes';return new Promise(s=>setTimeout(()=>{r.planes=t(()=>K.render());document.querySelector('[data-ptab=plan]').click();setTimeout(()=>{r.plan=t(()=>K.render());location.hash='#hoy';s(r)},400)},400))})()"));
});
await paso('con cuenta: una sesión entera con el dedo',async()=>{
  await cdp('Page.enable');const sc=(await cdp('Page.addScriptToEvaluateOnNewDocument',{source:fs.readFileSync('prueba/nube_falsa.js','utf8')})).result.identifier;
  await js("localStorage.setItem('FAKE_user','u1');localStorage.removeItem('cal1.localOnly');1");await cdp('Page.reload');await espera(5000);
  T('entra con cuenta',await js("JSON.parse(localStorage.getItem('cal1.owner')||'null')==='u1'"));const n0=await js("KPMotor._k().S.workouts.length");
  await js("(()=>{const M=KPMotor,K=M._k();M.ent().hoy={f:K.dateKey(Date.now()),ya:1};M.ent().perfil=Object.assign({},M.perfil(),{min:20});K.saveState();K.closeModal();location.hash='#hoy';K.render()})()");await espera(700);
  await dedo('[data-e3=empieza]');await espera(600);foto('v3_c1');T('el calentamiento sale',(await js(op)).f==='cal',await js(op));await dedo('[data-fo=ca-go]');await espera(500);foto('v3_c2');T('EMPEZAR arranca el calentamiento',await js("KPMotor._k().S.open.calT!=null"));
  await js("KPMotor._k().closeSession?1:1");sh('input','keyevent','KEYCODE_BACK');await espera(900);await js("KPMotor._k().S.ui.session")||await dedo('[data-act=resume],[data-e3=empieza]');await espera(700);
  await js("(()=>{const o=KPMotor._k().S.open;if(!o.calOk){const e=document.querySelector('[data-fo=ca-fin],[data-fo=ca-no],[data-fo=ca-salta]');if(e)e.click()}})()");await espera(500);
  let ult=0;for(let i=0;i<60;i++){const o=await js(op);if(!o||!(await js("KPMotor._k().S.ui.session")))break;if(o.f==='fin'){await dedo('[data-fo=esf][data-v="7"]');await dedo('[data-fo=guarda]');await espera(1500);break;}
    if(o.f==='desc'){await dedo('[data-ss=rest-skip]');continue;}
    if(await js("!!document.querySelector('[data-ss=hold-start]')")){await dedo('[data-ss=hold-start]');await js("KPMotor._k().S.ui.hold&&(KPMotor._k().S.ui.hold.go-=20000)");await espera(400);await dedo('[data-ss=hold-stop]');}
    else if(await js("!!document.querySelector('[data-ss=log]')")){await dedo('[data-ss=log]');const d=await js(op);if(d&&d.n<=o.n&&++ult>2){T('HECHO apunta la serie',false,[o,d]);break;}}
    else{await dedo('[data-fo=menu]');await dedo('[data-fo=acaba]');}}
  foto('v3_c3');T('sesión entera guardada',await js("KPMotor._k().S.workouts.length")===n0+1,await js(op));await espera(2500);T('y subida a la nube',await js("(()=>{const d=JSON.parse(localStorage.getItem('SRV')).d,w=KPMotor._k().S.workouts[0];return !!d['w-'+w.id]&&d['w-'+w.id].sets.length===w.sets.length&&!!d.state})()"));
  await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:sc});await js("(()=>{KPMotor._k().closeModal();localStorage.removeItem('FAKE_user');localStorage.removeItem('cal1.owner');localStorage.removeItem('cal1.sesion');localStorage.setItem('cal1.localOnly','true')})()");await cdp('Page.reload');await espera(4000);
});
await paso('widget con el plan',async()=>{
  await js(nativo+".ponWidget()");await espera(2500);log('toca',await toca(/(Añadir|Agregar|Add).*(autom|inicio|home|pantalla)|^(Añadir|Agregar|Add)$/i));await espera(1500);sh('input','keyevent','KEYCODE_HOME');await espera(2500);foto('v3_35_widget');T('widget puesto',/SemanaWidget/.test((sh('dumpsys','appwidget').match(/Widgets:[\s\S]*/)||[''])[0]));lanza();await espera(1200);
});
await paso('actualización encima',async()=>{
  const antes=alarmas().length;log('antes',antes);sh('input','keyevent','KEYCODE_HOME');await espera(1500);log(adb('install','-r','kinetic.apk').trim());await espera(6000);const l=alarmas();T('los avisos sobreviven a una actualización sin abrir la app',l.length===antes&&antes>=3,[antes,l.length]);
});
await paso('reinicio del móvil',async()=>{
  const antes=alarmas().length;ws=null;adb('reboot');await espera(15000);adb('wait-for-device');for(let i=0;i<150;i++){if(sh('getprop','sys.boot_completed').trim()==='1')break;await espera(2000);}log('arrancado');let l=[];for(let i=0;i<30;i++){await espera(4000);l=alarmas();if(l.length)break;}T('los avisos sobreviven a un reinicio',l.length===antes&&antes>=3,[antes,l.length]);
  sh('input','keyevent','KEYCODE_WAKEUP');sh('wm','dismiss-keyguard');await espera(1500);lanza();await conecta();await espera(4000);T('el plan sigue ahí',await js("!!KPMotor.planActivo()&&KPMotor._k().S.workouts.filter(w=>w.ent).length>=1"),await js("KPMotor._k().S.workouts.length"));foto('v3_36_tras_reinicio');
});
await paso('final',async()=>{T('sin errores de JavaScript',!ERR.length,ERR.slice(0,5));const cr=adb('logcat','-d','-b','crash');T('sin cierres inesperados',!cr.includes(P),cr.slice(0,1500));});
log('\n'+ok+'/'+n);ws&&ws.close();process.exit(0);
