/* Kinetic Pro · lo que solo existe en la web: la portada, instalarla sin tienda, los ajustes de iPhone y iPad,
   el descanso en la pantalla de bloqueo y los días de entreno en tu calendario. En el APK este archivo no va.
   K es el puente con js/app.js. */
(function(raiz){
'use strict';
var K=null,esc,$,N=navigator,UA=N.userAgent,DIA=864e5,URLW='https://guillermoaf1997.github.io/kinetic-pro/',APK='https://github.com/Guillermoaf1997/kinetic-pro/releases/latest/download/kinetic-pro.apk';
var iOS=/iPhone|iPad|iPod/.test(UA)||N.platform==='MacIntel'&&N.maxTouchPoints>1,iPad=iOS&&!/iPhone|iPod/.test(UA),android=/Android/.test(UA),mac=!iOS&&/Macintosh/.test(UA),
  dentro=(UA.match(/Instagram|FBAN|FBAV|TikTok|musical_ly|BytedanceWebview|Snapchat|Pinterest|LinkedInApp/)||[''])[0],
  safari=/Safari\//.test(UA)&&!/Chrome|Chromium|CriOS|FxiOS|EdgiOS|OPR|OPT\/|GSA|DuckDuckGo|Android/.test(UA),vSafari=+(UA.match(/Version\/(\d+)/)||[0,0])[1],firefox=/Firefox|FxiOS/.test(UA);
function S(){return K.S;}
function M(){return raiz.KPMotor;}
function instalada(){return N.standalone===true||['standalone','minimal-ui','window-controls-overlay'].some(function(m){return raiz.matchMedia('(display-mode: '+m+')').matches;});}
var EN=iPad?'este iPad':iOS?'este iPhone':android?'este móvil':'este ordenador';

/* ===== iPhone y iPad ===== */
/* El único toque que una web puede dar en un iPhone es el del interruptor del sistema, y solo con un toque de verdad:
   encima de cada botón que cuenta va, invisible, la etiqueta de un interruptor escondido */
var conTac=false;
function preparaTac(){
  var i=document.createElement('input');i.type='checkbox';if(!iOS||!('switch' in i))return;i.setAttribute('switch','');i.id='tac';i.setAttribute('aria-hidden','true');i.style.cssText='position:fixed;left:0;top:0;opacity:0;pointer-events:none;z-index:-1';document.body.appendChild(i);conTac=true;
}
function tac(c){
  if(!conTac||!c)return;
  c.querySelectorAll('.btn.primary,.btn.no3,.fo-num>button,.fo-kg>button,.st3 button,.stepper button,.seg3 button,.chk3,.esf3 button,.en-dias button,.en-min button,[data-fo=corr]').forEach(function(b){
    if(b.tagName!=='BUTTON'||b.form||b.querySelector('.tac'))return;var l=document.createElement('label');l.className='tac';l.htmlFor='tac';l.setAttribute('aria-hidden','true');b.classList.add('con-tac');b.appendChild(l);});
}
/* Sonido. En iPhone la voz del sistema para la música de otras apps y la campana no: se pregunta una vez, al empezar el primer entreno */
function modo(){return K&&K.guardado('sonido')||'';}
function sesionAudio(){try{var a=N.audioSession,t=modo()==='solo'?'playback':'ambient';if(iOS&&a&&a.type!==t)a.type=t;}catch(e){}}
function calla(){return iOS&&modo()!=='solo';}
function antes(){
  if(!iOS||modo()||$('modal').innerHTML)return;
  K.modal('<div class="sb"><h3>¿Entrenas con música?</h3><p class="muted">En '+(iPad?'el iPad':'el iPhone')+', la voz del entrenador para la música de otras apps. La campana no.</p><div class="dos-b"><button class="btn primary big" data-wb="son" data-v="musica">Sí: solo campana</button><button class="btn big" data-wb="son" data-v="solo">No: voz y campana</button></div><p class="small muted">Con música, la campana necesita el sonido puesto. Sin música suena aunque esté en silencio y el descanso sale también en la pantalla de bloqueo. Lo cambias en Perfil › Ajustes.</p></div>',{center:true,label:'¿Entrenas con música?'});
}
/* Tras cerrar el teclado, Safari a veces deja la página desplazada. Y en el iPad en ventana, los tres botones del sistema tapan la esquina */
var ARR=' 750x1334 1242x2208 1125x2436 828x1792 1242x2688 1170x2532 1284x2778 1179x2556 1290x2796 1206x2622 1320x2868 1260x2736 1536x2048 1620x2160 1640x2360 1668x2224 1668x2388 1668x2420 1488x2266 2048x2732 2064x2752 ';
function arranque(){ /* al abrir la app instalada, iOS enseña una pantalla en blanco si no le das una imagen con el tamaño exacto de la suya */
  var r=raiz.devicePixelRatio||1,a=Math.round(Math.min(screen.width,screen.height)*r),b=Math.round(Math.max(screen.width,screen.height)*r),pon=function(n,o){var l=document.createElement('link');l.rel='apple-touch-startup-image';l.href='icons/arranque/'+n+'.png';l.media='(orientation: '+o+')';document.head.appendChild(l);};
  if(ARR.indexOf(' '+a+'x'+b+' ')<0)return;pon(a+'x'+b,'portrait');if(iPad)pon(b+'x'+a,'landscape');
}
function arreglosIOS(){
  if(!iOS)return;document.documentElement.classList.add('ios');if(instalada())document.documentElement.classList.add('enapp');arranque();
  /* La página entera no se desplaza nunca: cada pantalla lo hace por dentro. Si iOS la deja corrida (al cerrar el teclado o, en iOS 27,
     al volver de apaisado a vertical, con el menú de abajo flotando), vuelve a su sitio */
  var ts=0;function sitio(){clearTimeout(ts);ts=setTimeout(function(){var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;if(raiz.scrollY&&document.documentElement.classList.contains('ya'))raiz.scrollTo(0,0);},120);}
  document.addEventListener('focusout',sitio);raiz.addEventListener('scroll',sitio,{passive:true});
  raiz.addEventListener('resize',function(){[60,500,1500].forEach(function(ms){setTimeout(sitio,ms);});});
  function ventana(){var w=raiz.innerWidth,a=Math.min(screen.width,screen.height),b=Math.max(screen.width,screen.height);document.documentElement.classList.toggle('ven',iPad&&instalada()&&!!(raiz.CSS&&CSS.supports&&CSS.supports('anchor-name: --a'))&&Math.abs(w-a)>2&&Math.abs(w-b)>2);}
  ventana();raiz.addEventListener('resize',ventana);
}

/* ===== El descanso en la pantalla de bloqueo =====
   Una pista de audio con el silencio que dura el descanso y la campana al final. El sistema la trata como música: sigue sonando con la
   pantalla apagada, enseña la cuenta atrás y deja saltarla o alargarla sin desbloquear */
var pista=null,dir='',largo_=0,ult=null;
/* Con la pantalla bloqueada, al sonar la campana se lee qué toca; al volver a la app se quita */
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&K&&!suena())media(null);});
function conBloqueo(){return iOS?modo()==='solo':android&&!!K.guardado('bloqueo');}
function wav(s){
  var R=8000,n=Math.round(s*R),t=n+Math.round(1.9*R),b=new Uint8Array(44+t),v=new DataView(b.buffer),w=function(o,x){for(var i=0;i<x.length;i++)b[o+i]=x.charCodeAt(i);},i,k,z;
  w(0,'RIFF');v.setUint32(4,36+t,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,R,true);v.setUint32(28,R,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,t,true);b.fill(128,44);
  for(k=3;k>0;k--){z=n-k*R;if(z>0)for(i=0;i<R*.09;i++)b[44+z+i]=128+Math.round(46*Math.sin(2*Math.PI*660*i/R)*(1-i/(R*.09)));}
  for(i=0;i<t-n;i++){z=i/R;b[44+n+i]=128+Math.max(-126,Math.min(126,Math.round(62*(Math.sin(2*Math.PI*740*z)*Math.exp(-3.2*z)+.62*Math.sin(2*Math.PI*1184*z)*Math.exp(-4.4*z)+.42*Math.sin(2*Math.PI*1776*z)*Math.exp(-6*z)))));}
  return new Blob([b],{type:'audio/wav'});
}
function descanso(d){
  if(!d&&suena()&&pista.currentTime>largo_-.7)return; /* acaba de terminar: que suene la campana entera */
  if(pista){try{pista.pause();}catch(e){}}if(dir){URL.revokeObjectURL(dir);dir='';}
  if(!d||!conBloqueo()){media(null);return;}
  ult=d;var s=largo_=Math.max(1,(d.fin-Date.now())/1000);if(!pista){pista=new Audio();pista.addEventListener('ended',function(){if(document.visibilityState==='hidden'&&ult)media(ult);else media(null);});}dir=URL.createObjectURL(wav(s));pista.src=dir;sesionAudio();
  try{var p=pista.play();if(p&&p.then)p.then(function(){media(d,s);},function(){});}catch(e){}
}
function suena(){return !!pista&&!pista.paused&&!pista.ended&&!!dir;}
function media(d,s){
  var m=N.mediaSession,h=function(k,f){try{m.setActionHandler(k,f);}catch(e){}};if(!m)return;
  try{if(!d){if(m.metadata){m.metadata=null;m.playbackState='none';}['nexttrack','seekforward','seekbackward'].forEach(function(k){h(k,null);});return;}
    m.metadata=new raiz.MediaMetadata({title:s?'Descanso':'¡Vamos!',artist:s?d.texto:d.texto.replace(/^Después: /,''),album:'Kinetic Pro',artwork:[{src:new URL('icons/icon-512.png',location.href).href,sizes:'512x512',type:'image/png'}]});m.playbackState=s?'playing':'none';if(!s)return;
    h('nexttrack',function(){K.salta();});h('seekforward',function(){K.alarga(15);});h('seekbackward',function(){K.alarga(-15);});
    if(m.setPositionState)m.setPositionState({duration:s+1.9,position:Math.min(s,pista.currentTime||0),playbackRate:1});}catch(e){}
}

/* ===== Instalarla sin tienda ===== */
var I={comp:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>',menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14M5 12h14M5 16h9"/></svg>',tres:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.1M12 12h.1M19 12h.1" stroke-width="3"/></svg>',mas:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',pts:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v.1M12 12v.1M12 19v.1" stroke-width="3"/></svg>'};
function pasos(l){return '<ol class="inst">'+l.map(function(x){return '<li><span>'+x.replace(/(<svg[^]*?<\/svg>)([.,])/g,'<span class="nb-i">$1$2</span>')+'</span></li>';}).join('')+'</ol>';}
function guia(q){
  if(iOS&&!safari&&!dentro&&/^ip/.test(q))return pasos(['Toca <b>Compartir</b> '+I.comp+', junto a la dirección o en el menú del navegador.','Baja en la lista y toca <b>Añadir a pantalla de inicio</b> '+I.mas+'.','Deja puesto <b>Abrir como app web</b>, si aparece, y toca <b>Añadir</b>.']);
  /* Los nombres salen de verlo en iOS 18, 26 y 27: en el 26 el menú es ⋯ a la derecha; en el 27, ≡ a la izquierda */
  if(q==='iphone'||q==='ipad'){
    var v=iOS?vSafari:26,hoja=v>=26?'Desliza la hoja hacia arriba, o toca <b>Ver más</b>, y elige <b>Añadir a pantalla de inicio</b> '+I.mas+'.':'Baja en la lista y toca <b>Añadir a pantalla de inicio</b> '+I.mas+'.';
    return pasos([q==='ipad'?'En Safari, toca <b>Compartir</b> '+I.comp+', arriba a la derecha.':v<26?'En Safari, toca <b>Compartir</b> '+I.comp+' en la barra.':'En Safari, toca '+(v>=27?I.menu+', a la izquierda':I.tres+', a la derecha')+' de la dirección, y luego <b>Compartir</b> '+I.comp+'. Si ya ves Compartir en la barra, tócalo.',hoja,v>=26?'Deja puesto <b>Abrir como app web</b> y toca <b>Añadir</b>.':'Toca <b>Añadir</b>, arriba a la derecha.']);
  }
  if(q==='android')return pasos(['Abre el menú '+I.pts+' del navegador.','Toca <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.','Confirma y búscala entre tus apps.']);
  if(mac&&safari)return pasos(['En Safari, abre el menú <b>Archivo</b>.','Elige <b>Añadir al Dock</b> y confirma.']);
  if(firefox)return pasos(['Ábrela en Chrome, Edge o Brave: Firefox no instala webs en todos los ordenadores.','Pulsa el icono de instalar que sale en la barra de direcciones.']);
  return pasos(['Pulsa el icono de instalar que sale a la derecha en la barra de direcciones, o el menú del navegador.','Elige <b>Instalar Kinetic Pro</b>. Se abre en su ventana, con su icono.']);
}
function cual(){return iPad?'ipad':iOS?'iphone':android?'android':'pc';}
function sePuede(){var b=document.querySelectorAll('[data-wb=instala]');b.forEach(function(x){x.hidden=false;});if(K&&S().state)raiz.KPPantalla.extras();if(!document.documentElement.classList.contains('ya'))apartados();}
function instala(){
  var p=raiz.KPInst;if(!p){ventanaInst();return;}raiz.KPInst=null;p.prompt();
  p.userChoice.then(function(r){if(r&&r.outcome==='accepted'&&K){K.toast('Instalada: ya la tienes con tus apps');if(S().state)K.render();}else raiz.KPInst=p;}).catch(function(){});
}
raiz.addEventListener('appinstalled',function(){raiz.KPInst=null;if(K&&S().state&&document.documentElement.classList.contains('ya'))K.render();});
/* La app instalada en el iPhone no comparte nada con Safari: o cuenta, o copiar y pegar */
function traspaso(){
  if(!iOS||!K||!S().state||K.conCuenta()||!S().workouts.length&&!M().planActivo())return '';
  return '<div class="card flat"><b>Llévate lo que ya has hecho</b><p class="small muted">En '+(iPad?'iPad':'iPhone')+', la app instalada empieza vacía: no ve lo de Safari. Con una cuenta aparece todo solo. Si no quieres cuenta, copia tus datos ahora y pégalos al abrirla.</p><div class="row wrap"><button class="btn sm primary" data-act="login-open" data-close-m="1">Crear cuenta</button><button class="btn sm" data-wb="copia">Copiar mis datos</button></div></div>';
}
function ventanaInst(){
  var q=cual(),h='<div class="sh"><h3 class="grow">Ponla en '+(q==='pc'?'tu ordenador':'tu pantalla de inicio')+'</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb">';
  if(dentro)h+=avisoDentro();
  h+='<p class="muted">Se abre a pantalla completa, al instante y sin cobertura.</p>'+(raiz.KPInst?'<button class="btn primary big" data-wb="instala">Instalar</button>':traspaso()+guia(q));
  if(android)h+='<div class="card flat"><b>Hay una app completa para Android</b><p class="small muted">Además avisa del descanso con el móvil bloqueado, te recuerda los días de entreno y tiene widget. Se descarga de aquí, no de Google Play, así que el móvil te pedirá permiso.</p><a class="btn sm" href="'+APK+'" style="align-self:flex-start">Descargar la app</a></div>';
  K.modal(h+'</div>',{label:'Instalar Kinetic Pro'});
}
function avisoDentro(){
  return '<div class="banner warn"><b>Estás en el navegador de otra app.</b> Aquí no se puede instalar y lo que hagas puede perderse. Ábrela en '+(iOS?'Safari':'Chrome')+'.<div class="row wrap" style="margin-top:10px">'+(android?'<a class="btn sm primary" href="intent://'+URLW.replace('https://','')+'#Intent;scheme=https;package=com.android.chrome;end">Abrir en Chrome</a>':'')+'<button class="btn sm" data-wb="enlace">Copiar el enlace</button></div></div>';
}
function copiaTexto(t,ok){
  var mal=function(){K.toast('No se ha podido copiar');};try{N.clipboard.writeText(t).then(function(){K.toast(ok);},mal);}catch(e){mal();}
}

/* ===== Días de entreno en tu calendario ===== */
var DI=['SU','MO','TU','WE','TH','FR','SA'],cal={h:'19:00'};
function dos(n){return n<10?'0'+n:''+n;}
function datosCal(){
  var pf=M().perfil(),d=(pf.dias||[]).slice(),p=M().planActivo(),q=p&&M().prog(p.id),i=new Date(),h=cal.h.split(':'),k=0;i.setHours(+h[0],+h[1],0,0);while(k++<8&&(d.indexOf(i.getDay())<0||i<Date.now()))i.setDate(i.getDate()+1);
  var f=new Date(i.getTime()+(pf.min||45)*6e4),z=function(x){return x.getFullYear()+dos(x.getMonth()+1)+dos(x.getDate())+'T'+dos(x.getHours())+dos(x.getMinutes())+'00';};
  return {ini:z(i),fin:z(f),regla:'FREQ=WEEKLY;BYDAY='+d.sort().map(function(x){return DI[x];}).join(',')+(q?';COUNT='+Math.max(1,(q.sem-p.sem+1)*d.length):''),tit:'Entreno'+(q?': '+q.n:''),d:d};
}
function calendario(){
  var pf=M().perfil();if(!(pf.dias||[]).length)return;cal.h=pf.aviso||cal.h;
  K.modal('<div class="sh"><h3 class="grow">Tus días, en el calendario</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p class="muted">Entrenas '+M().lista(pf.dias.slice().sort(function(a,b){return (a||7)-(b||7);}).map(function(d){return M().DS[d];}))+'. Tu calendario te avisa, aunque la app esté cerrada.</p><label class="field"><span class="label">A qué hora</span><input class="input" type="time" id="cal-h" value="'+cal.h+'"></label><button class="btn primary big" data-wb="cal-google">Añadir a Google Calendar</button><button class="btn" data-wb="cal-ics">'+(iOS||mac?'Añadir al calendario de Apple':'Otro calendario (archivo .ics)')+'</button><p class="small muted">Se repite cada semana hasta que acabe el programa. Si cambias tus días, bórralo y vuelve a añadirlo.</p></div>',{label:'Días en el calendario'});
}
function horaCal(){var h=$('cal-h');if(h&&h.value){cal.h=h.value;var pf=Object.assign({},M().perfil());pf.aviso=h.value;M().ent().perfil=pf;K.saveState();}}
function aGoogle(){horaCal();var d=datosCal(),tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}raiz.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(d.tit)+'&dates='+d.ini+'/'+d.fin+(tz?'&ctz='+encodeURIComponent(tz):'')+'&recur='+encodeURIComponent('RRULE:'+d.regla)+'&details='+encodeURIComponent('Lo que toca hoy, con sus números: '+URLW),'_blank','noopener');K.closeModal();}
function ics(){
  horaCal();var d=datosCal(),u=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kinetic Pro//ES','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:kinetic-'+Date.now()+'@kinetic-pro','DTSTAMP:'+u,'DTSTART:'+d.ini,'DTEND:'+d.fin,'RRULE:'+d.regla,'SUMMARY:'+d.tit.replace(/([,;\\])/g,'\\$1'),'DESCRIPTION:Lo que toca hoy\\, con sus números: '+URLW,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+d.tit.replace(/([,;\\])/g,'\\$1'),'TRIGGER:-PT15M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
function aIcs(){
  var t=ics(),b=new Blob([t],{type:'text/calendar;charset=utf-8'}),n='kinetic-entrenos.ics',f;try{f=new File([b],n,{type:'text/calendar'});}catch(e){}
  if(iOS&&instalada()&&f&&N.canShare&&N.canShare({files:[f]})){N.share({files:[f]}).catch(function(){});}
  else if(iOS){location.href=URL.createObjectURL(b);}
  else raiz.KPVistas.descarga(b,n);K.closeModal();
}

/* ===== Tarjetas de Ajustes, aviso de Hoy y pie de la barra ===== */
function tarjetas(){
  var h='',p=M().planActivo();
  if(!instalada())h+='<section class="card"><h3>Instalarla en '+EN+'</h3><p class="small muted">Con su icono, a pantalla completa y sin cobertura. Sin pasar por ninguna tienda.</p><button class="btn sm primary" data-wb="instala" style="align-self:flex-start">'+(raiz.KPInst?'Instalar':'Ver cómo')+'</button></section>';
  if(iOS)h+='<section class="card"><h3>Sonido en '+EN+'</h3><p class="small muted">La voz del sistema para la música de otras apps; la campana no.</p><div class="seg3 ancho" role="group" aria-label="Sonido"><button data-wb="son" data-v="musica" aria-pressed="'+(modo()!=='solo')+'">Con música</button><button data-wb="son" data-v="solo" aria-pressed="'+(modo()==='solo')+'">Sin música</button></div><p class="small muted">'+(modo()==='solo'?'Voz y campana, también en silencio, y el descanso en la pantalla de bloqueo.':'Solo campana, por encima de tu música. Con el sonido puesto.')+'</p></section>';
  if(android)h+='<section class="card"><h3>Descanso con la pantalla apagada</h3><p class="small muted">La cuenta atrás sale en la pantalla de bloqueo y suena al acabar. Para la música que tengas puesta en otra app.</p><label class="row small" style="gap:10px"><input type="checkbox" data-wbc="bloqueo"'+(K.guardado('bloqueo')?' checked':'')+' style="width:22px;height:22px"> Activarlo</label></section>';
  if(p&&(M().perfil().dias||[]).length)h+='<section class="card"><h3>Que no se te pase</h3><p class="small muted">Pon tus días de entreno en el calendario del móvil y te avisa él.</p><button class="btn sm" data-wb="cal" style="align-self:flex-start">Añadir a mi calendario</button></section>';
  return h;
}
function aviso(){
  if(dentro&&!instalada())return avisoDentro();
  if(instalada()||K.guardado('instno')||raiz.KPPantalla.es('exp')||!S().workouts.length&&!M().planActivo())return '';
  return '<div class="banner row" role="status" style="gap:8px"><span class="grow small"><b>Ponla en tu pantalla de inicio.</b> '+(iOS&&!K.conCuenta()?'Si pasas una semana sin entrar, Safari puede borrar lo que has hecho aquí.':'Abre al instante, a pantalla completa y sin cobertura.')+'</span><button class="btn sm soft" data-wb="instala">'+(raiz.KPInst?'Instalar':'Cómo')+'</button><button class="btn sm ghost" data-wb="instno" aria-label="Ahora no" style="min-height:32px">✕</button></div>';
}
function pie(){
  return (instalada()?'':'<button data-wb="instala">Instalar en '+EN+'</button>')+'<button data-wb="movil">Abrirla en el móvil</button>'+(K.conCuenta()?'<span title="'+esc(K.conCuenta())+'">Guardado en tu cuenta</span>':'<button data-act="login-open">Guardar en la nube</button>');
}
/* Código QR de la web: fijo, dibujado una vez */
var QR='<svg viewBox="-3 -3 39 39" role="img" aria-label="Código QR de Kinetic Pro"><path fill="#fff" d="M-3-3h39v39H-3z"/><path d="M0 0h7v1h-7zM8 0h3v1h-3zM12 0h1v1h-1zM14 0h4v1h-4zM19 0h1v1h-1zM23 0h1v1h-1zM26 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM15 1h3v1h-3zM20 1h1v1h-1zM22 1h1v1h-1zM24 1h1v1h-1zM26 1h1v1h-1zM32 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM10 2h4v1h-4zM15 2h1v1h-1zM21 2h1v1h-1zM26 2h1v1h-1zM28 2h3v1h-3zM32 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h2v1h-2zM13 3h7v1h-7zM22 3h3v1h-3zM26 3h1v1h-1zM28 3h3v1h-3zM32 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h2v1h-2zM11 4h3v1h-3zM17 4h5v1h-5zM23 4h1v1h-1zM26 4h1v1h-1zM28 4h3v1h-3zM32 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM10 5h2v1h-2zM13 5h2v1h-2zM16 5h1v1h-1zM18 5h1v1h-1zM21 5h2v1h-2zM26 5h1v1h-1zM32 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h7v1h-7zM9 7h1v1h-1zM14 7h2v1h-2zM19 7h1v1h-1zM21 7h2v1h-2zM24 7h1v1h-1zM1 8h7v1h-7zM12 8h1v1h-1zM14 8h1v1h-1zM17 8h2v1h-2zM20 8h1v1h-1zM22 8h3v1h-3zM27 8h2v1h-2zM32 8h1v1h-1zM0 9h6v1h-6zM8 9h3v1h-3zM12 9h2v1h-2zM16 9h2v1h-2zM19 9h1v1h-1zM21 9h3v1h-3zM26 9h2v1h-2zM29 9h2v1h-2zM32 9h1v1h-1zM1 10h1v1h-1zM3 10h2v1h-2zM6 10h1v1h-1zM8 10h1v1h-1zM12 10h1v1h-1zM14 10h4v1h-4zM20 10h3v1h-3zM24 10h3v1h-3zM28 10h1v1h-1zM30 10h2v1h-2zM2 11h2v1h-2zM5 11h1v1h-1zM7 11h3v1h-3zM12 11h2v1h-2zM15 11h2v1h-2zM21 11h2v1h-2zM26 11h1v1h-1zM28 11h5v1h-5zM0 12h1v1h-1zM3 12h1v1h-1zM6 12h5v1h-5zM14 12h1v1h-1zM16 12h1v1h-1zM18 12h1v1h-1zM20 12h1v1h-1zM22 12h4v1h-4zM27 12h3v1h-3zM31 12h1v1h-1zM1 13h2v1h-2zM5 13h1v1h-1zM10 13h1v1h-1zM13 13h2v1h-2zM16 13h8v1h-8zM26 13h2v1h-2zM31 13h2v1h-2zM0 14h3v1h-3zM4 14h4v1h-4zM9 14h2v1h-2zM12 14h4v1h-4zM25 14h7v1h-7zM0 15h4v1h-4zM7 15h4v1h-4zM12 15h1v1h-1zM21 15h1v1h-1zM23 15h5v1h-5zM29 15h2v1h-2zM3 16h2v1h-2zM6 16h1v1h-1zM9 16h1v1h-1zM11 16h1v1h-1zM18 16h1v1h-1zM20 16h1v1h-1zM22 16h4v1h-4zM27 16h3v1h-3zM32 16h1v1h-1zM0 17h3v1h-3zM4 17h2v1h-2zM10 17h1v1h-1zM12 17h3v1h-3zM16 17h2v1h-2zM19 17h1v1h-1zM21 17h1v1h-1zM23 17h1v1h-1zM26 17h2v1h-2zM29 17h2v1h-2zM32 17h1v1h-1zM2 18h2v1h-2zM6 18h1v1h-1zM9 18h1v1h-1zM11 18h2v1h-2zM14 18h2v1h-2zM17 18h1v1h-1zM21 18h2v1h-2zM26 18h3v1h-3zM30 18h2v1h-2zM0 19h1v1h-1zM3 19h1v1h-1zM5 19h1v1h-1zM7 19h1v1h-1zM11 19h1v1h-1zM15 19h7v1h-7zM24 19h2v1h-2zM27 19h4v1h-4zM32 19h1v1h-1zM1 20h2v1h-2zM5 20h6v1h-6zM12 20h4v1h-4zM18 20h1v1h-1zM20 20h1v1h-1zM22 20h4v1h-4zM27 20h3v1h-3zM31 20h2v1h-2zM0 21h1v1h-1zM2 21h2v1h-2zM5 21h1v1h-1zM7 21h3v1h-3zM13 21h5v1h-5zM19 21h2v1h-2zM23 21h1v1h-1zM26 21h1v1h-1zM29 21h2v1h-2zM32 21h1v1h-1zM0 22h1v1h-1zM3 22h2v1h-2zM6 22h1v1h-1zM11 22h2v1h-2zM16 22h1v1h-1zM18 22h1v1h-1zM20 22h3v1h-3zM25 22h1v1h-1zM30 22h2v1h-2zM0 23h1v1h-1zM2 23h1v1h-1zM4 23h1v1h-1zM9 23h2v1h-2zM12 23h2v1h-2zM15 23h1v1h-1zM20 23h4v1h-4zM25 23h2v1h-2zM29 23h2v1h-2zM32 23h1v1h-1zM0 24h1v1h-1zM5 24h2v1h-2zM9 24h2v1h-2zM14 24h3v1h-3zM19 24h1v1h-1zM22 24h7v1h-7zM31 24h2v1h-2zM8 25h2v1h-2zM12 25h2v1h-2zM16 25h1v1h-1zM18 25h3v1h-3zM24 25h1v1h-1zM28 25h1v1h-1zM30 25h1v1h-1zM32 25h1v1h-1zM0 26h7v1h-7zM8 26h4v1h-4zM14 26h3v1h-3zM18 26h1v1h-1zM20 26h2v1h-2zM23 26h2v1h-2zM26 26h1v1h-1zM28 26h1v1h-1zM30 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM8 27h5v1h-5zM16 27h3v1h-3zM21 27h4v1h-4zM28 27h5v1h-5zM0 28h1v1h-1zM2 28h3v1h-3zM6 28h1v1h-1zM8 28h2v1h-2zM12 28h1v1h-1zM14 28h2v1h-2zM17 28h1v1h-1zM22 28h1v1h-1zM24 28h6v1h-6zM31 28h1v1h-1zM0 29h1v1h-1zM2 29h3v1h-3zM6 29h1v1h-1zM8 29h1v1h-1zM11 29h3v1h-3zM15 29h1v1h-1zM17 29h1v1h-1zM19 29h1v1h-1zM23 29h3v1h-3zM28 29h1v1h-1zM32 29h1v1h-1zM0 30h1v1h-1zM2 30h3v1h-3zM6 30h1v1h-1zM8 30h1v1h-1zM13 30h2v1h-2zM20 30h1v1h-1zM22 30h6v1h-6zM30 30h1v1h-1zM0 31h1v1h-1zM6 31h1v1h-1zM8 31h2v1h-2zM11 31h1v1h-1zM14 31h2v1h-2zM17 31h3v1h-3zM21 31h2v1h-2zM25 31h2v1h-2zM28 31h3v1h-3zM0 32h7v1h-7zM9 32h1v1h-1zM14 32h2v1h-2zM18 32h1v1h-1zM22 32h1v1h-1zM24 32h4v1h-4zM29 32h1v1h-1zM31 32h1v1h-1z"/></svg>';
function ventanaMovil(){
  K.modal('<div class="sh"><h3 class="grow">Abrirla en el móvil</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><div class="qr">'+QR+'</div><p class="muted">Apunta con la cámara del móvil. '+(K.conCuenta()?'Entra con <b>'+esc(K.conCuenta())+'</b> y tendrás lo mismo que aquí.':'Con una cuenta tendrás allí lo mismo que aquí; sin ella, empieza de cero.')+'</p>'+(K.conCuenta()?'':'<button class="btn sm primary" data-act="login-open" data-close-m="1" style="align-self:flex-start">Crear cuenta o entrar</button>')+'<button class="btn sm" data-wb="enlace" style="align-self:flex-start">Copiar el enlace</button></div>',{label:'Abrirla en el móvil'});
}

/* ===== Portada: eliges la meta y lo que haces hoy, y el camino se calcula delante de ti ===== */
var META=[['res-primera','Primera dominada','dm'],['est-mu','Muscle-up','mu'],['est-fl','Front lever','fl:sub'],['equ-pino','Pino libre','hs:iso,lib'],['res-15-30','30 dominadas','dmf'],['est-pl','Full planche','pl:par'],['str-dom-fon','Dominada con +50\u00a0%','dmf:las'],['base-musculo','Ganar músculo','fd']],
  /* dominadas de hoy y lo que suele acompañarlas: fondos, flexiones, remo, sentadillas, piernas colgado y hollow */
  NIVEL={0:[0,1,8,6,20,0,15],3:[3,6,15,10,30,5,25],8:[8,12,25,15,40,8,35],15:[15,22,40,20,60,14,50]},po={m:1,d:3};
function puesto(){return !!$('portada')&&!document.documentElement.classList.contains('ya');}
function simulado(){var X=M().X,v=NIVEL[po.d],s=[X.DOM,X.FON,X.FLE,X.REM,X.SEN,X.EPC,X.HOL],t=Date.now(),l=[],i=[];s.forEach(function(k,j){if(!v[j])return;i.push({slug:k,sets:1,rest:0});l.push(Object.assign({ix:i.length-1,slug:k,n:1,load:0,at:t,feel:'x'},K.exMeasure(k)==='seconds'?{seconds:v[j]}:{reps:v[j]}));});return {id:'po'+po.d,name:'',startedAt:t+po.d,endedAt:t+po.d,u:t+po.d,items:i,sets:l,level:true,test:true};}
function lineas(cod){ /* el suelo o la barra de la figura, de lado a lado de la página */
  var F=raiz.KPFigura,c=F.parte(cod),d=F.MOV[c[0]],l=(typeof d.m==='function'?d.m(c[1]):d.m||[]),h='';l.forEach(function(e){if(e[0]==='suelo')h+='<path d="M-3000 1.2H3000" stroke-width="2.4"/>';if(e[0]==='barraf')h+='<path d="M-3000 '+(-e[3]*100).toFixed(1)+'H3000" stroke-width="5"/>';});return h;
}
/* Hasta un año, en semanas; más allá, como lo diría cualquiera */
function largo(t){var m=Math.round(t/4.35),a=Math.floor(m/12),r=m-a*12;if(t<=56)return 'Unas '+t+' semanas';if(r<2)return a===1?'Un año':'Unos '+a+' años';if(r>10)return 'Casi '+(a+1)+' años';if(r>4&&r<8)return a===1?'Año y medio':'Unos '+a+' años y medio';return a===1?'Unos '+m+' meses':r<5?'Algo más de '+a+' años':'Casi '+(a+1)+' años';}
function pintaPortada(){
  var g=META[po.m],p=M().prog(g[0]),c=M().modo(p.mo).c,s=S(),r,t=0,mes,f=$('po-fig'),cod=g[2];
  $('portada').style.setProperty('--mo',c);$('po-sue').innerHTML=META.map(function(x,i){return '<button data-po="meta" data-v="'+i+'" aria-pressed="'+(i===po.m)+'">'+x[1]+'</button>';}).join('');
  $('po-dom').innerHTML=[0,3,8,15].map(function(x){return '<button data-po="dom" data-v="'+x+'" aria-pressed="'+(x===po.d)+'">'+x+'</button>';}).join('');
  var V3=raiz.KPVisor;if(V3.hay()&&cod){f.classList.add('d3');var an=innerWidth>=980||innerWidth>=560&&innerHeight<=560;f._c=cod;V3.heroe(f,cod,an?{zoom:.98,oy:.02}:{ox:innerWidth<720?.45:.40,oy:innerWidth<720?-.17:-.04,zoom:innerWidth<720?.86:1});}
  else if(f._c!==cod&&cod){f._c=cod;var A=f.clientWidth/Math.max(1,f.clientHeight),vb=raiz.KPFigura.vb(cod,A);f.innerHTML='<svg viewBox="'+vb+'" class="po-lin"><g class="fx-mat">'+lineas(cod)+'</g></svg>'+raiz.KPFigura.html(cod,A);raiz.KPFigura.anima(f);}
  s.workouts=[simulado()];
  if(M().estado(g[0]).e==='hecho'){$('po-fec').textContent='Esa ya la tienes';$('po-ruta').innerHTML='<strong>Esa ya la tienes</strong><p>Elige algo que todavía no te salga.</p>';return;}
  r=M().ruta(g[0]).filter(function(x){return x===g[0]||M().estado(x).e!=='hecho';}).map(function(x){var n=M().semanas(x);t+=n;return {n:M().prog(x).n,s:n,c:M().modo(M().prog(x).mo).c};});
  mes=new Date(Date.now()+t*7*DIA).toLocaleDateString('es-ES',{month:'long',year:'numeric'});
  $('po-fec').textContent=largo(t)+': hacia '+mes;
  $('po-ruta').innerHTML='<strong class="num">'+largo(t)+': hacia '+mes+'</strong><div class="po-tr" aria-hidden="true">'+r.map(function(x,i){return '<i style="--s:'+x.s+';--c:'+x.c+';--i:'+i+'"></i>';}).join('')+'</div><ol>'+r.map(function(x){return '<li style="--c:'+x.c+'">'+esc(x.n)+' <span class="num">'+x.s+'</span></li>';}).join('')+'</ol>';
}
function apartados(){
  var q=cual(),l=[['iphone','iPhone y iPad',guia(q==='ipad'?'ipad':'iphone')],['android','Android',(android&&raiz.KPInst?'<button class="btn primary" data-wb="instala">Instalar</button>':guia('android'))+'<p class="small muted">También hay una app completa, con avisos y widget. <a href="'+APK+'">Descargarla</a></p>'],['pc','Ordenador',(q==='pc'&&raiz.KPInst?'<button class="btn primary" data-wb="instala">Instalar</button>':guia('pc'))]],mio=q==='ipad'?'iphone':q;
  l.sort(function(a,b){return (b[0]===mio)-(a[0]===mio);});
  $('po-inst').innerHTML='<div class="po-cab"><h2>Ponla con tus apps, sin tienda</h2><p>Se abre a pantalla completa y funciona sin cobertura. Se instala desde el propio navegador.</p></div>'+(dentro?avisoDentro():'')+'<div class="po-apa">'+l.map(function(x){return '<article class="'+(x[0]===mio?'tuyo':'')+'"><h3>'+x[1]+'</h3>'+x[2]+'</article>';}).join('')+'</div>';
}
function escaleraPortada(){
  var g=po.d;po.d=8;S().workouts=[simulado()];try{var q=M().nuevo('res-8-15',3);$('po-esc').innerHTML=raiz.KPEntrenador.escalera(M().curva(q,M().simula(q)),6,{h:132});}catch(e){$('po-esc').hidden=true;}po.d=g;
}
function portada(){
  if(!puesto())return false;document.body.classList.add('en-portada');
  S().state=K.estadoNuevo();escaleraPortada();pintaPortada();apartados();portada3d();var w=innerWidth,tm=0;
  raiz.addEventListener('resize',function(){if(!puesto()||innerWidth===w)return;w=innerWidth;clearTimeout(tm);tm=setTimeout(function(){$('po-fig')._c='';pintaPortada();},120);});
  raiz.KPWeb.lista=true;var t=raiz.KPToca,b=t&&document.querySelector('[data-po="'+t[0]+'"]'+(t[1]!=null?'[data-v="'+t[1]+'"]':''));document.querySelectorAll('#portada [data-po]').forEach(function(x){x.style.opacity='';});if(b)setTimeout(function(){b.click();},0);return true;
}
/* En cuanto el 3D está listo: la figura grande, el escenario para probar y la serie de ejemplo */
var DEMO=[['dmf:','Dominada'],['fl:','Front lever'],['pl:str','Plancha'],['hs:lib','Pino'],['mu:','Muscle-up'],['hf:','Bandera'],['pt:','Pistol squat']];
function portada3d(){
  raiz.KPVisor.carga().then(function(ok){if(!ok||!puesto())return;$('po-fig').innerHTML='';$('po-fig')._h=null;$('po-fig')._c='';pintaPortada();$('po-3d').hidden=$('po-serie').hidden=false;
    $('po-v3c').innerHTML=DEMO.map(function(d,i){return '<button class="chip" data-po="demo" data-v="'+i+'" aria-pressed="'+(i===1)+'">'+d[1]+'</button>';}).join('');demo(1);
    var ob='IntersectionObserver' in raiz?new IntersectionObserver(function(l){if(l.some(function(x){return x.isIntersecting;})){ob.disconnect();raiz.KPSerie.ejemplo($('po-se'));$('po-cmb').hidden=false;combo(2);}},{rootMargin:'500px'}):null;if(ob)ob.observe($('po-serie'));else{raiz.KPSerie.ejemplo($('po-se'));$('po-cmb').hidden=false;combo(2);}});
}
/* Combos de ejemplo: el mismo atleta los hace seguidos */
var COMBOS=[1,2,4,7,8];
function combo(i){
  var H=raiz.KPCombo3D.HECHOS,l=COMBOS.map(function(k){return H[k];});raiz.KPCombos.escaparate($('po-cb'),H[i][1]);
  $('po-cbc').innerHTML=l.map(function(d,k){return '<button class="chip" data-po="combo" data-v="'+COMBOS[k]+'" aria-pressed="'+(COMBOS[k]===i)+'">'+d[0]+'</button>';}).join('');
}
function demo(i){var h=$('po-v3'),x=h.querySelector('.v3');if(x&&x._v3)x._v3.pon(DEMO[i][0]);else{h.innerHTML=raiz.KPVisor.escenario(DEMO[i][0],{fue:true});raiz.KPVisor.anima(h);}document.querySelectorAll('#po-v3c .chip').forEach(function(b,k){b.setAttribute('aria-pressed',k===i?'true':'false');});$('po-pal').innerHTML=raiz.KPVisor.palancasHTML(DEMO[i][0]);}
function fuera(){document.documentElement.classList.add('ya');document.body.classList.remove('en-portada');S().workouts=[];S().state=null;raiz.scrollTo(0,0);}
function vuelve(){document.documentElement.classList.remove('ya');document.body.classList.add('en-portada');S().state=K.estadoNuevo();$('po-fig')._c='';pintaPortada();raiz.scrollTo(0,0);}

/* ===== Botones ===== */
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-po]'),a,v;if(!K)return;
  if(b&&puesto()){a=b.getAttribute('data-po');v=b.getAttribute('data-v');if(a==='demo')demo(+v);else if(a==='combo')combo(+v);else if(a==='meta'){po.m=+v;pintaPortada();}else if(a==='dom'){po.d=+v;pintaPortada();}else if(a==='empieza'){var m=META[po.m][0],d=po.d;fuera();K.empiezaDeCero(m,d);}else if(a==='entra'){fuera();K.entrar();}return;}
  b=e.target.closest&&e.target.closest('[data-wb]');if(!b)return;a=b.getAttribute('data-wb');v=b.getAttribute('data-v');
  if(a==='instala'){if(puesto()&&!raiz.KPInst){$('po-inst').scrollIntoView();return;}instala();}
  else if(a==='instno'){K.guarda('instno',Date.now());K.render();}
  else if(a==='son'){K.guarda('sonido',v);sesionAudio();var vent=b.closest('#modal');if(vent)K.closeModal();if(v==='solo')K.say('Voz y campana. Vamos.',true);K.unlockAudio();setTimeout(function(){K.campana();},v==='solo'?1700:60);if(!S().ui.session)K.render();}
  else if(a==='copia')copiaTexto(K.copiaTodo(),'Copiado. Pégalo al abrir la app instalada');
  else if(a==='enlace')copiaTexto(URLW,'Enlace copiado');
  else if(a==='pega')K.pegaDatos();
  else if(a==='movil')ventanaMovil();
  else if(a==='cal')calendario();
  else if(a==='cal-google')aGoogle();
  else if(a==='cal-ics')aIcs();
});
document.addEventListener('change',function(e){var t=e.target;if(t.getAttribute&&t.getAttribute('data-wbc')==='bloqueo'&&K){K.guarda('bloqueo',t.checked);if(t.checked)K.toast('Lo verás en el próximo descanso');}});
/* Soltar en el ordenador el archivo de una copia: se importa sin buscar el botón */
document.addEventListener('dragover',function(e){if(K&&S().state&&!puesto()&&e.dataTransfer&&[].indexOf.call(e.dataTransfer.types||[],'Files')>=0)e.preventDefault();});
document.addEventListener('drop',function(e){var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(!f||!K||!S().state||puesto())return;e.preventDefault();if(!/\.json$/i.test(f.name)){K.toast('Suelta aquí el archivo .json de tu copia');return;}f.text().then(K.importaPreguntando);});
if(raiz.launchQueue&&raiz.launchQueue.setConsumer)raiz.launchQueue.setConsumer(function(p){if(K&&p&&p.targetURL)K.irA(new URL(p.targetURL).searchParams.get('ir'));});

raiz.KPWeb={inicia:function(k){K=k;esc=k.esc;$=k.$;preparaTac();arreglosIOS();},tac:tac,sesionAudio:sesionAudio,calla:calla,antes:antes,descanso:descanso,suena:suena,sePuede:sePuede,tarjetas:tarjetas,aviso:aviso,pie:pie,calendario:calendario,portada:portada,puesto:puesto,quita:function(){if(puesto())fuera();},vuelve:vuelve,instalada:instalada,ics:ics,datosCal:datosCal,wav:wav,iOS:iOS,aqui:EN,ui:po};
})(window);
