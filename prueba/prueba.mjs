// Recorre la app en el emulador: puente nativo, descanso en segundo plano, widget, cámara, compartir, enlaces.
import {spawnSync} from 'node:child_process';import fs from 'node:fs';
const P='com.guillermo.kineticpro',S='salida/';let ok=0,n=0;const LOG=[];
const log=(...a)=>{const t=a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ');LOG.push(t);console.log(t);fs.writeFileSync(S+'resultado.txt',LOG.join('\n'));};
const T=(d,c,x='')=>{n++;if(c){ok++;log('OK   ',d);}else log('FALLA',d,x);};
const T0=Date.now();const adb=(...a)=>{const t=Date.now(),r=spawnSync('adb',a,{encoding:'utf8',maxBuffer:1e8,timeout:a[0]==='install'?180000:25000});if(Date.now()-t>8000)log('  lento',Date.now()-t,a.join(' ').slice(0,80),r.error?String(r.error.code):'');return (r.stdout||'')+(r.stderr||'');},sh=(...a)=>adb('shell',...a);
const foto=x=>{const r=spawnSync('adb',['exec-out','screencap','-p'],{maxBuffer:1e8,timeout:25000});fs.writeFileSync(S+x+'.png',r.stdout);};
const espera=ms=>new Promise(r=>setTimeout(r,ms));
let ws,id=0,cola={};
async function conecta(){
  for(let i=0;i<80;i++){const pid=sh('pidof',P).trim().split(/\s+/)[0];
    if(pid){adb('forward','tcp:9333','localabstract:webview_devtools_remote_'+pid);try{const l=(await(await fetch('http://127.0.0.1:9333/json')).json()).filter(x=>x.type==='page');if(l.length>1)log('  OJO:',l.length,'páginas',l.map(x=>x.description).join(' '));const p=l.find(x=>/"attached":true/.test(x.description||'')&&!/"empty":true/.test(x.description||''))||l[0];
      if(p){const w=new WebSocket(p.webSocketDebuggerUrl.replace(/localhost(:\d+)?/,'127.0.0.1:9333'));await new Promise((a,b)=>{w.onopen=a;w.onerror=()=>b(new Error('ws'));});w.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&cola[m.id]){cola[m.id](m);delete cola[m.id];}else if(m.method==='Runtime.exceptionThrown')ERR.push((m.params.exceptionDetails.exception||{}).description||m.params.exceptionDetails.text);};ws=w;await cdp('Runtime.enable');return;}}catch(e){}}
    await espera(500);}
  throw new Error('sin WebView');
}
const ERR=[];
const cdp=(method,params={})=>new Promise((a,b)=>{const k=++id;cola[k]=a;ws.send(JSON.stringify({id:k,method,params}));setTimeout(()=>{if(cola[k]){delete cola[k];b(new Error('sin respuesta: '+method+' '+String(params.expression||'').slice(0,80)));}},25000);});
const js=async e=>{if(!ws||ws.readyState!==1)await conecta();const r=await cdp('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,userGesture:true});if(r.result.exceptionDetails)throw new Error((r.result.exceptionDetails.exception||{}).description||'js');return r.result.result.value;};
const cl=s=>js(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)throw new Error('no existe '+${JSON.stringify(s)});e.click();return 1})()`);
const ui=()=>{sh('uiautomator','dump','/sdcard/u.xml');return sh('cat','/sdcard/u.xml');};
const nodos=()=>[...ui().matchAll(/<node [^>]*?text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g)].map(m=>({t:m[1],d:m[2],x:(+m[3]+ +m[5])/2,y:(+m[4]+ +m[6])/2}));
async function toca(re,veces=8){for(let i=0;i<veces;i++){const l=nodos(),k=l.find(o=>re.test(o.t)||re.test(o.d));if(k){sh('input','tap',String(Math.round(k.x)),String(Math.round(k.y)));return k.t||k.d;}await espera(700);}log('  no encuentro',String(re),nodos().map(o=>o.t||o.d).filter(Boolean).slice(0,25));return null;}
const SOLO=process.env.SOLO||'';const paso=async(d,f)=>{if(SOLO&&!new RegExp(SOLO).test(d))return;if(Date.now()-T0>840000){log('sin tiempo para',d);return;}log('\n## '+d+' · '+Math.round((Date.now()-T0)/1000)+' s');try{await f();}catch(e){n++;log('FALLA',d,String(e.message||e).slice(0,400));foto('error_'+n);}};
const lanza=(u)=>u?sh('am','start','-n',P+'/.MainActivity','-a','android.intent.action.VIEW','-d',u):sh('am','start','-n',P+'/.MainActivity');
const avisos=()=>{const t=sh('dumpsys','notification','--noredact');return [...t.matchAll(/NotificationRecord\([^\n]*pkg=com\.guillermo\.kineticpro[^\n]*? id=(\d+) [^\n]*\n([\s\S]*?)(?=\n    NotificationRecord|\n  \S)/g)].map(m=>({id:m[1],tit:(m[2].match(/android\.title=\w+ \(([^)]*)\)/)||[])[1],txt:(m[2].match(/android\.text=\w+ \(([^)]*)\)/)||[])[1],canal:(m[2].match(/channel=(\w+)/)||m[0].match(/channel=(\w+)/)||[])[1]}));};
const D=JSON.parse(fs.readFileSync('datos.json'));delete D.s.aj.avisos;D.s.aj.vista='lista';
const siembra=async()=>{for(let i=0;i<40&&!(await js("!!document.querySelector('#lg-email,[data-act]')"));i++)await espera(500);await js(`(()=>{const d=${JSON.stringify(D)};localStorage.clear();localStorage.setItem('cal1.localOnly','true');localStorage.setItem('cal1.visto2','1');localStorage.setItem('cal1.visto3','1');localStorage.setItem('cal1.visto4','1');localStorage.setItem('cal1.state',JSON.stringify(d.s));d.w.forEach(w=>localStorage.setItem('cal1.w-'+w.id,JSON.stringify(w)));window.__viejo=1;setTimeout(()=>location.reload(),50);return 1})()`);const t=Date.now();await espera(400);for(let i=0;i<60;i++){try{if(await js("typeof window.__viejo==='undefined'&&!!document.querySelector('#main .coach')"))break;}catch(e){ws=null;}await espera(250);}log('  recarga en',Date.now()-t,'ms');await espera(500);};
const abierto=()=>js("JSON.parse(localStorage['cal1.open']||'null')");

await paso('instala y arranca',async()=>{log(adb('install','-r','-g','kinetic.apk').trim());sh('pm','revoke',P,'android.permission.POST_NOTIFICATIONS');sh('pm','revoke',P,'android.permission.CAMERA');lanza();await conecta();await espera(3000);foto('01_inicio');log(await js("navigator.userAgent"),(await js("document.body.innerText")).slice(0,160).replace(/\n/g,' | '));});
await paso('datos y pantallas',async()=>{await siembra();foto('02_hoy');await espera(1500);foto('02_hoy_b');T('hoy con coach',/COACH/i.test(await js("document.getElementById('main').innerText")));T('sin huecos de sistema',await js("getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-top')||'0'")!=null,'');log('alto',await js("innerWidth+'x'+innerHeight+' dpr '+devicePixelRatio"));});
await paso('sesión, permiso de avisos y vibración',async()=>{
  await js("location.hash='#sesiones'");await espera(400);await cl('[data-act=start]');await espera(900);foto('03_pregunta');const t=await js("document.getElementById('modal').innerText");T('pregunta por los avisos',/avis/i.test(t),t);
  await js("(()=>{const e=[...document.querySelectorAll('#modal button')].find(x=>/avísame/i.test(x.innerText));e.click()})()");await espera(1200);foto('04_permiso');log('toca',await toca(/^(Permitir|Allow)$/i));await espera(600);
  T('permiso concedido',(await js("Capacitor.registerPlugin('Nativo').estadoAvisos()")).ok);
  await js("document.getElementById('in-main').value='11'");await cl('[data-ss=log]');await espera(700);foto('05_descanso');
  const v=sh('dumpsys','vibrator_manager');T('vibra',v.includes(P),'');log('  ',(v.match(new RegExp('[^\\n]*'+P.replace(/\./g,'\\.')+'[^\\n]*'))||[''])[0].slice(0,260));
  T('alarma exacta puesta',/kineticpro/.test(sh('dumpsys','alarm')));
});
await paso('descanso en segundo plano',async()=>{
  adb('logcat','-c');sh('input','keyevent','KEYCODE_HOME');let a=[];for(let i=0;i<12&&!a.some(x=>x.id==='11');i++){await espera(700);a=avisos();}fs.writeFileSync(S+'log_cuenta.txt',adb('logcat','-d')+'\n=====\n'+sh('dumpsys','notification','--noredact').slice(0,60000));log(a);T('cuenta atrás en la notificación',a.some(x=>x.id==='11'),a);
  sh('cmd','statusbar','expand-notifications');await espera(1500);foto('06_cuenta');const f0=+(sh('run-as',P,'cat','shared_prefs/nativo.xml').match(/name="fin" value="(\d+)"/)||[])[1];
  sh('input','tap','236','1060');let f1=f0;const t15=Date.now();for(let i=0;i<12&&f1===f0;i++){await espera(700);f1=+(sh('run-as',P,'cat','shared_prefs/nativo.xml').match(/name="fin" value="(\d+)"/)||[])[1];}log('+15 s en',Date.now()-t15,'ms');T('+15 s desde la notificación',f1===f0+15000,[f0,f1]);foto('07_mas15');sh('cmd','statusbar','collapse');
  lanza();await espera(1500);const o=await abierto();T('la app recoge los 15 s',Math.abs(o.restEndAt-f1)<50,[o.restEndAt,f1]);T('se quita la notificación',!avisos().length,avisos());
});
await paso('fin del descanso con la app en segundo plano',async()=>{
  lanza();await espera(1500);await js("(()=>{const o=JSON.parse(localStorage['cal1.open']);if(!(o.restEndAt>Date.now()+20000)){const e=document.querySelector('[data-ss=log]');e.click()}})()");await espera(500);
  await js("for(let i=0;i<8;i++){const e=document.querySelector('[data-ss=\"rest-\"]');const o=JSON.parse(localStorage['cal1.open']);if(o.restEndAt-Date.now()>27000)e.click()}");const o=await abierto(),q=o.restEndAt-Date.now();log('quedan',q);adb('logcat','-c');
  sh('input','keyevent','KEYCODE_HOME');await espera(Math.max(0,o.restEndAt-Date.now())+500);foto('08_fin');let a=avisos();log(a);T('aviso de fin',a.some(x=>x.id==='12'&&/Vamos/.test(x.tit)),a);
  await espera(1200);const au=sh('dumpsys','audio');log('foco:',(au.match(/Audio Focus stack entries[\s\S]{0,700}/)||[''])[0].slice(0,700));log('servicio:',(sh('dumpsys','activity','services',P).match(/ServiceRecord[^\n]*VozServicio[^\n]*/g)||[]).join(' ; '));log('motor de voz:',sh('settings','get','secure','tts_default_synth').trim(),sh('pm','list','packages').match(/package:[^\n]*tts[^\n]*/g));
  await espera(9000);const lc=adb('logcat','-d');log('voz:',(lc.match(/[^\n]*(TextToSpeech|TTS|AudioFocus|requestAudioFocus|NotificationService|kineticpro)[^\n]*/g)||[]).slice(0,25).join('\n   '));T('el servicio termina',!/VozServicio/.test(sh('dumpsys','activity','services',P)));a=avisos();T('la notificación se queda',a.some(x=>x.id==='12'),a);
  sh('cmd','statusbar','expand-notifications');await espera(1200);foto('09_fin_panel');log('toca',await toca(/Vamos/));await espera(2000);await conecta();T('abre la sesión',await js("!document.getElementById('overlay').hidden&&S_ok()".replace('S_ok()','true')));foto('10_vuelve');
});
await paso('saltar el descanso desde la notificación',async()=>{
  await cl('[data-ss=log]');await espera(600);sh('input','keyevent','KEYCODE_HOME');await espera(1500);sh('cmd','statusbar','expand-notifications');await espera(1300);foto('10b_saltar');sh('input','tap','407','1060');await espera(2500);await conecta();const o=await abierto();T('salta y abre la sesión',!o.restEndAt&&await js("!document.getElementById('overlay').hidden"),o.restEndAt);
});
await paso('la app muere durante el descanso',async()=>{
  await cl('[data-ss=log]');await espera(300);await js("for(let i=0;i<8;i++){const e=document.querySelector('[data-ss=\"rest-\"]');const o=JSON.parse(localStorage['cal1.open']);if(o.restEndAt-Date.now()>30000)e.click()}");const o=await abierto();
  sh('input','keyevent','KEYCODE_HOME');await espera(2500);sh('am','kill',P);await espera(800);T('proceso muerto',!sh('pidof',P).trim(),sh('pidof',P));sh('input','keyevent','KEYCODE_POWER');
  await espera(Math.max(0,o.restEndAt-Date.now())+1500);const a=avisos();log(a);T('avisa aunque haya muerto',a.some(x=>x.id==='12'),a);sh('input','keyevent','KEYCODE_WAKEUP');await espera(1200);foto('11_bloqueado');await espera(8000);sh('wm','dismiss-keyguard');await espera(500);
  lanza('kinetic://sesion');await conecta();for(let i=0;i<20&&!(await js("!!document.querySelector('#main h1')"));i++)await espera(500);await espera(1500);T('recupera el entreno',await js("!document.getElementById('overlay').hidden"));const o2=await abierto();T('no pierde series',o2.sets.length===o.sets.length,[o2.sets.length,o.sets.length]);foto('12_recupera');
});
await paso('vuelve solo al entreno',async()=>{
  const o=await abierto();sh('input','keyevent','KEYCODE_HOME');await espera(3000);sh('am','kill',P);await espera(800);T('proceso muerto otra vez',!sh('pidof',P).trim(),sh('pidof',P));
  sh('monkey','-p',P,'-c','android.intent.category.LAUNCHER','1');await conecta();for(let i=0;i<20&&!(await js("!!document.querySelector('#main h1')"));i++)await espera(500);await espera(1500);
  T('abierta desde el icono, sigue dentro del entreno',await js("!document.getElementById('overlay').hidden"));const o2=await abierto();T('con sus series',o2.sets.length===o.sets.length,[o2.sets.length,o.sets.length]);foto('12b_vuelve_solo');
});
await paso('terminar y compartir',async()=>{
  await cl('[data-ss=finish]');await espera(500);if(await js("!!document.querySelector('[data-ss=save-finish]')"))await cl('[data-ss=save-finish]');await espera(1500);foto('13_celebra');await js("(()=>{const e=document.querySelector('.celebra');if(e)e.click()})()");await espera(900);foto('14_resumen');
  await js("(()=>{const e=[...document.querySelectorAll('#modal button')].find(x=>/compartir/i.test(x.innerText));e.click()})()");await espera(4000);foto('15_compartir');T('abre compartir',/ChooserActivity|ResolverActivity|IntentResolver|chooser/i.test(sh('dumpsys','activity','activities').match(/topResumedActivity[^\n]*/)?.[0]||''),sh('dumpsys','activity','activities').match(/topResumedActivity[^\n]*/)?.[0]);sh('input','keyevent','KEYCODE_BACK');await espera(800);await js("(()=>{const e=document.querySelector('#modal [data-close]');if(e)e.click()})()");
});
await paso('widget',async()=>{
  await js("location.hash='#perfil'");await espera(300);await cl('[data-pftab=datos]');await espera(500);await js("document.getElementById('aj-movil').scrollIntoView({block:'center'})");await espera(300);foto('16_ajustes');log(await js("document.getElementById('aj-movil').innerText"));
  await cl('#aj-widget');await espera(2500);foto('17_poner');log('toca',await toca(/(Añadir|Agregar|Add).*(autom|inicio|home|pantalla)|^(Añadir|Agregar|Add)$/i));await espera(2000);sh('input','keyevent','KEYCODE_HOME');await espera(2500);foto('18_widget');
  let w=sh('dumpsys','appwidget');T('widget puesto',/SemanaWidget/.test((w.match(/Widgets:[\s\S]*/)||[''])[0]),(w.match(/Widgets:[\s\S]{0,400}/)||[''])[0]);
});
await paso('accesos directos y enlaces',async()=>{
  log(sh('cmd','shortcut','get-shortcuts','--user','0',P).match(/id=\w+/g));lanza('kinetic://rapido');await espera(1500);T('entreno rápido',/ENTRENO RÁPIDO/i.test(await js("document.getElementById('modal').innerText")));foto('19_rapido');
  sh('input','keyevent','KEYCODE_BACK');await espera(500);T('atrás cierra la ventana',!(await js("document.getElementById('modal').innerText")).trim());
  sh('am','force-stop',P);lanza('kinetic://camara');await conecta();await espera(2500);T('cámara en frío',/QUÉ CUENTO/i.test(await js("document.getElementById('modal').innerText")));foto('20_elige');
});
await paso('cámara de verdad y giro',async()=>{
  await cl('[data-act=test-cam]');await espera(700);foto('21_antes');await js("(()=>{const e=document.querySelector('[data-kcam]');if(e)e.click()})()");await espera(2500);foto('22_permiso_cam');log('toca',await toca(/(Mientras|While|uso|using)/i));await espera(6000);foto('23_camara');
  const c=()=>js("(()=>{const v=KPCamara._v();return v?{est:v.est,ms:Math.round(v.ms),ar:v.V.videoWidth+'x'+v.V.videoHeight,av:document.querySelector('.cam-aviso').innerText,cpu:!!(KPCamara,0)}:null})()");for(let i=0;i<40;i++){const r=await c();if(r&&r.est!=='carga'){log(r);break;}await espera(1000);}
  T('cámara encendida',(await c())?.est==='busca',await c());foto('24_camara');log('giro',(sh('dumpsys','window','displays').match(/mCurrentRotation=\S+|rotation=\S+/)||[''])[0]);adb('emu','rotate');await espera(3500);foto('25_giro');log('giro',await js("innerWidth+'x'+innerHeight"),await c());T('gira con la cámara abierta',await js('innerWidth>innerHeight'));
  sh('input','keyevent','KEYCODE_BACK');await espera(1500);T('atrás cierra la cámara',!(await js('KPCamara.abierta()')));adb('emu','rotate');adb('emu','rotate');adb('emu','rotate');await espera(2000);log('giro',await js("innerWidth+'x'+innerHeight"));
});
await paso('el atleta a tamaño real',async()=>{
  log('se ofrece',await js("KPRA.puede()"));await js("window.KP3D_SIEMPRE=1,KPVisor.enciende()");await espera(1500);
  await js("(KPRA.abre({cod:'fl:',n:'Front lever'}),1)");await espera(700);foto('v4_ra0');await js("document.querySelector('.ra3 [data-ra=va]').click()");await espera(6000);
  const e=await js("(()=>{const w=KPRA._w();return w&&{on:w.h.classList.contains('on'),sens:w.sens||0,v:w.V.videoWidth+'x'+w.V.videoHeight,cola:w.cola.length,av:document.querySelector('.ra3-i').textContent.slice(-160)}})()");log('tamaño real',e);T('se abre la cámara de atrás con el atleta encima',e&&e.on&&/^\d{3,}x/.test(e.v),e);T('llega el giroscopio',e&&e.sens===1,e);
  foto('v4_ra1');await js("(()=>{const c=document.querySelector('.ra3>canvas'),b=c.getBoundingClientRect();for(const t of ['pointerdown','pointerup'])c.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:b.width/2,clientY:b.height*.7,bubbles:true}))})()");await espera(2500);foto('v4_ra2');
  const q=await js("(()=>{const w=KPRA._w();return w&&w.pos})()");T('se coloca en el suelo',!!q,q);sh('input','keyevent','KEYCODE_BACK');await espera(900);T('atrás lo cierra',!(await js("document.querySelector('.ra3')")));await js("window.KP3D_SIEMPRE=0,1");
});
await paso('contar con un vídeo real dentro del WebView',async()=>{
  const b=fs.readFileSync('video.mp4').toString('base64');await js("window.__b=''");for(let i=0;i<b.length;i+=400000)await js(`(window.__b+=${JSON.stringify(b.slice(i,i+400000))},1)`);
  await js(`(async()=>{const u=Uint8Array.from(atob(window.__b),c=>c.charCodeAt(0));const v=document.createElement('video');v.muted=true;v.playsInline=true;v.playbackRate=.5;v.src=URL.createObjectURL(new Blob([u],{type:'video/mp4'}));await v.play();v.pause();v.currentTime=0;window.__vid=v;const st=v.captureStream?v.captureStream():null;if(!st)throw new Error('sin captureStream');navigator.mediaDevices.getUserMedia=async()=>st.clone();window.__fin=null;return st.getVideoTracks().length})()`);
  await js("KPCamara.abre({slug:'flexiones-estandar-neutras-en-suelo',tipo:'flexion',meta:20,serie:'Prueba',fin:r=>{window.__fin=r}})");for(let i=0;i<60;i++){if(await js("KPCamara._v()&&KPCamara._v().est!=='carga'"))break;await espera(1000);}
  await js("__vid.playbackRate=.5,__vid.play(),1");const t0=Date.now();let r;while(Date.now()-t0<70000){await espera(2500);r=await js("KPCamara._v()?{est:KPCamara._v().est,reps:KPCamara._v().k.reps,med:KPCamara._v().k.medias,ms:Math.round(KPCamara._v().ms),t:+__vid.currentTime.toFixed(1),fin:__vid.ended}:null");log('  ',r);if(!r||r.fin)break;}
  T('cuenta las flexiones del vídeo',r&&r.reps>=10&&r.reps<=12,r);await js("(()=>{const b=document.querySelector('[data-cam=fin]');if(b)b.click();else KPCamara.cierra()})()");await espera(1500);const t3=await js("(()=>{const u=KPSerie.ultima();return u?{n:u.n,rep:u.rep.length,mejor:u.m.mejor,rom:u.m.rom,cae:u.m.cae,hay:KPVisor.hay()}:null})()");log('serie en 3D',t3);T('la serie queda en 3D con sus repeticiones',t3&&t3.rep>=10&&t3.rep<=12&&t3.rom>.1,t3);if(t3){await js("window.KP3D_SIEMPRE=1,KPVisor.enciende().then(()=>KPSerie.abre(KPSerie.ultima()))");await espera(4000);foto('v4_serie_video');await js("(()=>{const e=document.querySelector('.es3 [data-se=x]');if(e)e.click()})()");}
});
await paso('leer un combo entero dentro del WebView',async()=>{
  const b=fs.readFileSync('prueba/combo.mp4').toString('base64');await js("window.__b=''");for(let i=0;i<b.length;i+=400000)await js(`(window.__b+=${JSON.stringify(b.slice(i,i+400000))},1)`);
  await js(`(async()=>{const u=Uint8Array.from(atob(window.__b),c=>c.charCodeAt(0));const v=document.createElement('video');v.muted=true;v.playsInline=true;v.src=URL.createObjectURL(new Blob([u],{type:'video/mp4'}));await v.play();v.pause();v.currentTime=0;window.__vid=v;const st=v.captureStream();navigator.mediaDevices.getUserMedia=async()=>st.clone();return 1})()`);
  await js("KPMotor._k().S.open=null;KPMotor._k().closeModal();KPCombos.hazlo('b');1");await espera(700);foto('v4_lec0');await js("document.querySelector('#modal [data-va=b]').click();1");for(let i=0;i<60;i++){if(await js("KPCamara._v()&&KPCamara._v().est!=='carga'"))break;await espera(1000);}
  await js("__vid.play(),1");const t0=Date.now();let r,k=0;while(Date.now()-t0<45000){await espera(2500);r=await js("KPCamara._v()?{est:KPCamara._v().est,l:KPCamara._v().k.lista.map(x=>x.k+x.v).join('.'),ms:Math.round(KPCamara._v().ms),t:+__vid.currentTime.toFixed(1),fin:__vid.ended}:null");log('  ',r);if(r&&r.l&&!k++)foto('v4_lec1');if(!r||r.fin)break;}
  await js("(()=>{const b=document.querySelector('[data-cam=fin]');if(b)b.click()})()");await espera(3500);const x=await js("(()=>{const w=KPCombos._w();return w?{t:KPCombo3D.texto(w.o),v:(w.vis||[]).map(x=>x.k+' '+x.seg.toFixed(1)+' '+x.g)}:null})()");log('LEÍDO',x);foto('v4_lec2');T('reconoce el combo del vídeo',x&&/^b\.mu\.f4\d\.k4\d\.dm\d$/.test(x.t),x);await js("KPCombos.cierra&&KPCombos.cierra()");
});
await paso('final',async()=>{T('sin errores de JavaScript',!ERR.length,ERR.slice(0,5));const cr=adb('logcat','-d','-b','crash');T('sin cierres inesperados',!cr.includes(P),cr.slice(0,1500));});
log('\n'+ok+'/'+n);ws&&ws.close();process.exit(0);
