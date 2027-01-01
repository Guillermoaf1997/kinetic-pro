/* Kinetic Pro · entrenador con cámara.
   La imagen se analiza en el propio móvil con MediaPipe (carpeta ia/) y no se graba ni se envía a ningún sitio.
   js/contador.js decide qué es una repetición; aquí están la cámara, el dibujo, los avisos y los botones. */
(function(raiz){
'use strict';
var K=null,C=raiz.KPContador,v=null,motor=null,prep=null;
var LIN=[[11,12],[11,23],[12,24],[23,24],[11,13],[13,15],[12,14],[14,16],[23,25],[25,27],[24,26],[26,28],[27,31],[28,32]];
var MIRA={codo:[11,13,15,12,14,16],rodilla:[23,25,27,24,26,28],cadera:[11,23,25,12,24,26],caderaT:[11,23,27,12,24,28],sobre:[11,15,12,16],brazos:[11,15,12,16],altura:[11,12]};
function url(p){return new URL(p,document.baseURI).href;}
function cfg(){var a=K.S.state.aj;return a.cam=a.cam||{};}
function $1(s){return v.h.querySelector(s);}

/* ---------- Motor de postura: se carga una vez y se queda en memoria ---------- */
var PESO=[11153617,5777746],leido=[0,0];
function baja(u,i,av){
  return fetch(u).then(function(r){
    if(!r.ok)throw new Error('No se pudo cargar '+u.split('/').pop());
    if(!r.body||!r.body.getReader)return r.arrayBuffer();
    var rd=r.body.getReader(),ch=[],n=0;
    return (function sig(){return rd.read().then(function(x){if(x.done){var o=new Uint8Array(n),k=0;ch.forEach(function(c){o.set(c,k);k+=c.length;});return o.buffer;}ch.push(x.value);n+=x.value.length;leido[i]=n;av((leido[0]+leido[1])/(PESO[0]+PESO[1]));return sig();});})();
  });
}
/* ¿Hay una gráfica de verdad? Emularla con el procesador es mucho más lento que usar el procesador directamente */
function grafica(){
  try{var g=document.createElement('canvas').getContext('webgl2');if(!g)return false;var x=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)),e=g.getExtension('WEBGL_lose_context');if(e)e.loseContext();return !/swiftshader|llvmpipe|software|basic render/i.test(n);}catch(er){return false;}
}
/* Milisegundos por imagen. De paso deja el motor caliente, sin parón al empezar */
function mide(m){var c=document.createElement('canvas'),g,b=1e9,i,t;c.width=192;c.height=256;g=c.getContext('2d');g.fillStyle='#776f66';g.fillRect(0,0,192,256);for(i=0;i<3;i++){t=performance.now();m.detectForVideo(c,t);if(i)b=Math.min(b,performance.now()-t);}return b;}
function carga(av){
  if(motor)return Promise.resolve(motor);
  if(prep){prep.av=av;return prep.p;}
  prep={av:av};var f=function(x){if(prep&&prep.av)prep.av(Math.min(1,x));};
  prep.p=Promise.all([(new Function('u','return import(u)'))(url('ia/vision_bundle.mjs')),baja(url('ia/vision_wasm_internal.wasm'),0,f),baja(url('ia/pose_landmarker_lite.task'),1,f)]).then(function(r){
    var M=r[0],w=URL.createObjectURL(new Blob([r[1]],{type:'application/wasm'})),fs={wasmLoaderPath:url('ia/vision_wasm_internal.js'),wasmBinaryPath:w};
    function crea(d){return M.PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetBuffer:new Uint8Array(r[2].slice(0)),delegate:d},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.5,minPosePresenceConfidence:.5,minTrackingConfidence:.5});}
    return (cfg().cpu||!grafica()?crea('CPU'):crea('GPU').then(function(m){
      m._gpu=true;var a=mide(m);if(a<130)return m;
      return crea('CPU').then(function(k){if(mide(k)<a){cfg().cpu=1;K.saveState();m.close();return k;}k.close();return m;});
    }).catch(function(){return crea('CPU');})).then(function(m){motor=m;motor._crea=crea;return m;});
  });
  prep.p.catch(function(){prep=null;leido=[0,0];});
  return prep.p;
}

/* ---------- Cámara ---------- */
function enciende(){
  apaga();var cf=cfg();
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return Promise.reject({name:'NoCam'});
  var pide=function(x){return navigator.mediaDevices.getUserMedia({audio:false,video:x});};
  return pide({facingMode:cf.tras?'environment':'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}).catch(function(e){if(e&&e.name==='OverconstrainedError')return pide(true);throw e;}).then(function(s){
    if(!v){s.getTracks().forEach(function(t){t.stop();});return;}
    v.s=s;var V=v.V;V.srcObject=s;V.onloadedmetadata=V.onresize=encuadra;V.classList.toggle('esp',!cf.tras);s.getVideoTracks()[0].onended=function(){if(v&&!document.hidden)enciende().catch(falla);};
    return V.play();
  });
}
/* La imagen se ve entera, sin recortes: es la única forma de saber si estás dentro del encuadre. El marcador ocupa lo que sobra */
function encuadra(){if(!v||!v.V.videoWidth)return;v.h.style.setProperty('--ar',(v.V.videoWidth/v.V.videoHeight).toFixed(4));}
function gira(libre){var n=K.nplug('Nativo');if(n)K.nsafe(n.gira({libre:libre}));}
function apaga(){if(v&&v.s){v.s.getTracks().forEach(function(t){t.onended=null;t.stop();});v.s=null;}}
function falla(e){
  if(!v)return;var n=e&&e.name,m=n==='NotAllowedError'||n==='SecurityError'?'Falta el permiso de la cámara. '+(K.NATIVE?'Actívalo en Ajustes › Aplicaciones › Kinetic Pro › Permisos.':'Actívalo en el candado de la barra de direcciones.'):n==='NotFoundError'||n==='OverconstrainedError'||n==='NoCam'?'No encuentro ninguna cámara en este dispositivo.':n==='NotReadableError'?'Otra aplicación está usando la cámara. Ciérrala y prueba otra vez.':'No se pudo iniciar el entrenador ('+((e&&e.message)||n||'error')+').';
  estado('error');$1('.cam-aviso').innerHTML='<b>'+K.esc(m)+'</b><div class="row" style="justify-content:center"><button class="btn sm" data-cam="otra">Reintentar</button><button class="btn sm primary" data-cam="cierra">Apuntar a mano</button></div>';
}

/* ---------- Pantalla ---------- */
function abre(o){
  if(v)cierra();var cf=cfg(),h=document.createElement('div');h.id='camara';h.className='cam';
  v={h:h,o:o,on:true,aj:0,ms:0,est:'carga',err:0,tl:0,rep:0};
  /* o.ap: no se cuenta un ejercicio, se lee un combo entero en ese aparato (js/lector.js) */
  v.com=o.ap||'';v.seg=!v.com&&o.tipo.charAt(0)==='=';v.P=v.seg||v.com?null:C.PERF[o.tipo];nuevo();if(v.com)h.classList.add('cam-com');
  h.innerHTML='<div class="cam-img"><video playsinline muted autoplay></video><canvas></canvas><div class="cam-prof" aria-hidden="true"><u></u><i></i></div><div class="cam-aviso" role="status"></div><div class="cam-fig"></div></div><div class="cam-mar"><div class="cam-num num" aria-live="off">0</div><div class="cam-sub"></div><div class="cam-vel" aria-hidden="true" hidden></div></div><div class="cam-top"><button data-cam="cierra" aria-label="Cerrar la cámara">✕</button><div class="grow"><b>'+(v.com?'Tu combo':K.esc(K.spoken(o.slug)))+'</b><span class="num">'+(v.com?'En '+raiz.KPCombo3D.AP[v.com].n.toLowerCase():K.esc(o.serie||'')+(o.meta?' · objetivo '+o.meta+(v.seg?' s':''):''))+'</span></div>'+(raiz.KPSerie&&(v.com?raiz.KPVisor.hay():raiz.KPSerie.puede(o.slug))?'<button data-cam="rx" class="cam-rx" aria-pressed="'+(cf.rx===0?'false':'true')+'" aria-label="Rayos X: ver tus músculos en directo">Rayos X</button>':'')+'<button data-cam="gira" aria-label="Cambiar de cámara"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4M4 4v4h4M4 13a8 8 0 0 0 14.3 4M20 20v-4h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>'+
    '<div class="cam-pie">'+(v.seg||v.com?'':'<button data-cam="menos" aria-label="Quitar una repetición">−1</button>')+'<button class="ppal" data-cam="fin">'+(v.com?'Ya está':'Terminar serie')+'</button>'+(v.seg||v.com?'':'<button data-cam="mas" aria-label="Añadir una repetición">+1</button>')+'</div>';
  if(v.com){if(raiz.KPCaptura)raiz.KPCaptura.olvida();}else if(raiz.KPSerie)raiz.KPSerie.empieza(o);
  document.body.appendChild(h);v.V=$1('video');v.c=$1('canvas');v.g=v.c.getContext('2d');
  h.addEventListener('click',function(ev){var b=ev.target.closest('[data-cam]');if(b)boton(b.getAttribute('data-cam'));});
  K.takeWake();K.unlockAudio();gira(true);estado('carga');if((v.seg||v.com)&&raiz.DeviceMotionEvent&&typeof raiz.DeviceMotionEvent.requestPermission!=='function')raiz.addEventListener('devicemotion',nivel);
  var cam=enciende().catch(function(er){falla(er);throw er;}),eng=carga(function(x){if(v&&v.est==='carga')$1('.cam-aviso').innerHTML='<b>Preparando el entrenador…</b><span class="pbar"><i style="width:'+Math.round(x*100)+'%"></i></span>'+(K.NATIVE?'':'<span class="small">Solo la primera vez: unos 10 MB. Después funciona sin conexión.</span>');});
  Promise.all([cam,eng]).then(function(){if(!v)return;estado('busca');v.raf=requestAnimationFrame(bucle);},function(er){if(v&&v.est!=='error')falla(er);});
}
/* Juez: en los estáticos compara tu línea con la postura ideal del ejercicio (js/contador.js) */
var JUZGA=/^(pl|fl|bl|hs|ls|hf|lean|pla|pll|fd)$/;
function juez(){if(v.com||!v.seg||!raiz.KPCaptura)return null;var c=raiz.KPVistas.cod(v.o.slug),i;if(!c||!JUZGA.test(c.split(':')[0]))return null;try{i=raiz.KPCaptura.ideal(c);}catch(e){}return i?new C.Juez(i):null;}
function nuevo(){v.vel=[];v.alFallo=0;v.jz=juez();v.j=null;v.jm=0;if(v.com){v.k=new raiz.KPLector.Lector(v.com);return;}velocidad();v.k=v.seg?new C.Aguante(v.o.tipo.slice(1)):new C.Contador(v.o.tipo,{estricto:cfg().est});}
function estado(e){
  if(!v)return;v.est=e;v.h.setAttribute('data-est',e);var a=$1('.cam-aviso'),f=$1('.cam-fig');
  if(e==='carga')a.innerHTML='<b>Preparando el entrenador…</b>';
  if(e==='busca'){a.innerHTML='<b>Colócate</b><span>'+K.esc(v.com?'De perfil, y que quepas entero también colgado o en el pino. Haz tu combo: voy diciendo lo que veo.':v.seg?'Que se te vea el cuerpo entero, de lado. En cuanto te quedes quieto en la postura, empiezo a contar.':v.P.ver)+'</span>';if(!v.com){f.innerHTML=raiz.KPVistas.figura(v.o.slug,1.5);raiz.KPFigura.anima(f);}}else f.innerHTML='';
  if(e==='listo')a.innerHTML='<b class="ok">Listo. Cuando quieras.</b>';
  if(e==='cuenta')a.innerHTML='';
}
function dice(t,cl,ms){if(!v)return;var a=$1('.cam-aviso');a.innerHTML='<b class="'+(cl||'')+'">'+K.esc(t)+'</b>';clearTimeout(v.ta);v.ta=setTimeout(function(){if(v&&v.est==='cuenta')a.innerHTML='';},ms||2200);}
function habla(t){if(!cfg().muda)K.say(t);}
function num(n,golpe){var x=$1('.cam-num');x.textContent=n;if(golpe){x.classList.remove('golpe');void x.offsetWidth;x.classList.add('golpe');}}
/* Velocidad en directo: una barra por repetición, del claro (rápida) al rojo (frenada), y cuánto has perdido ya */
function velocidad(r){
  var h=$1('.cam-vel');if(!h)return 0;if(r&&raiz.KPCaptura)v.vel.push(raiz.KPCaptura.viva(r,v.P.cuenta==='pico'));var l=v.vel.slice(-10),mx=Math.max.apply(null,v.vel.concat([.001])),u=v.vel[v.vel.length-1],cae=v.vel.length>2&&u?Math.max(0,1-u/mx):0;
  h.hidden=v.seg||v.vel.filter(Boolean).length<2;if(h.hidden){h.innerHTML='';return 0;}
  h.innerHTML='<b class="num">'+(cae>=.05?'−'+Math.round(cae*100)+' %':'A tope')+'</b><span>'+l.map(function(x){var c=Math.max(0,Math.min(1,(1-x/mx)/.5));return '<i style="height:'+Math.round(Math.max(.06,x/mx)*100)+'%;background:rgb('+[237-2*c,230-163*c,216-166*c].map(Math.round).join(',')+')"></i>';}).join('')+'</span><small>velocidad</small>';return cae;
}
/* Los grados que se aparta lo que peor está, su nombre y los últimos segundos en color: verde, leve, media y grave */
var TINTE=['#7FC26B','#E3B341','#FF8A65','#EB4332'];
function juicio(f){
  var h=$1('.cam-vel'),j=v.jz,cuenta=v.est==='cuenta'&&v.k.est==='serie'&&!v.k.tMal;if(!h||!j)return;f.ro=v.rol||0;var r=j.pon(f,cuenta,v.k.t0),t=f.t;v.j=r;
  if(t-(v.tj||0)<160)return;v.tj=t;h.hidden=v.est!=='cuenta';if(h.hidden)return;h.classList.add('jz');
  var l=j.his.slice(-16);h.innerHTML=r.n<0?'<small>'+(r.fuera==='lado'?'Ponte de lado y te juzgo la línea':'')+'</small>':'<b class="num" style="color:'+TINTE[r.n]+'">'+Math.round(r.g)+'°</b><span>'+l.map(function(x){return '<i style="background:'+TINTE[C.nivel(x?x.g:0)]+'"></i>';}).join('')+'</span><small>'+(r.n<1?'línea limpia':C.TJ[r.q])+'</small>';
  if(!cuenta||r.n<2){v.jm=0;return;}if(!v.jm)v.jm=t;if(t-v.jm>650&&t-(v.tc||0)>5200){v.tc=t;var or=j.orden();dice(or,'mal');habla(or+'.');}
}
/* Dónde tendría que ir el cuerpo: discontinua desde tu hombro, con tus medidas */
function lineaIdeal(f,X,Y,g,al){
  var j=v.jz,r=v.j;if(!j||!r||r.n<0||!f.l||!(v.est==='cuenta'||v.est==='busca'&&v.k.est==='listo'))return;var l=f.l,ar=f.ar,i=j.i,co=Math.cos(f.ro||0),si=Math.sin(f.ro||0),z=j.z,me=function(a,b){return {x:(l[a].x+l[b].x)/2,y:(l[a].y+l[b].y)/2};};
  var h=i.fre?me(11,12):l[11+z],c=i.fre?me(23,24):l[23+z],T=Math.hypot((h.x-c.x)*ar,h.y-c.y),B=T*.86,E=T*.84,fx=i.tum?((c.x-h.x)*ar*co+(c.y-h.y)*si>=0?1:-1):1,p={x:h.x,y:h.y},q=i.ca[0]>=i.ca[1]?0:1;
  function da(d,n){var dx=d[0]*n*fx,dy=d[1]*n;p={x:p.x+(dx*co-dy*si)/ar,y:p.y+dx*si+dy*co};g.lineTo(X(p),Y(p));}
  g.save();g.setLineDash([al*2.6,al*2]);g.lineCap='butt';g.lineWidth=al*.9;g.strokeStyle=TINTE[Math.max(0,r.n)];g.globalAlpha=.95;g.beginPath();g.moveTo(X(p),Y(p));da(i.t,T);if(i.tum||Math.abs(i.tr)>70&&!j.ele){da(i.m[q],B);if(i.ro[q]>150)da(i.e[q],E);}g.stroke();g.restore();
}
/* Si el móvil está torcido, su acelerómetro dice dónde queda la vertical (en iPhone pediría permiso: ahí se da por recto) */
function nivel(e){
  if(!v)return;var a=e.accelerationIncludingGravity;if(!a||a.x==null||a.y==null)return;var o=((raiz.screen&&raiz.screen.orientation&&raiz.screen.orientation.angle)||0)*Math.PI/180,x=a.x*Math.cos(o)-a.y*Math.sin(o),y=a.x*Math.sin(o)+a.y*Math.cos(o);
  if(Math.hypot(x,y)<4)return;if(y<0){x=-x;y=-y;}var r=Math.atan2(x,y)*(cfg().tras?1:-1);if(Math.abs(r)>.35)r=0;v.rol=v.rol==null?r:v.rol+.08*(r-v.rol);
}
function limpios(){var x=v.jz&&v.jz.resumen();return x?(x.todo||x.limpio>=total()?'Línea limpia de principio a fin. ':x.limpio+' s con la línea limpia. '):'';}
function total(){return Math.max(0,(v.com?v.k.lista.length:v.seg?v.k.seg:v.k.reps)+v.aj);}

/* ---------- Cada fotograma ---------- */
function bucle(){
  if(!v||!v.on)return;v.raf=requestAnimationFrame(bucle);var V=v.V;if(V.readyState<2||V.currentTime===v.tv||document.hidden)return;
  v.tv=V.currentTime;var t=performance.now();if(t<=v.tl)t=v.tl+1;v.tl=t;var r;
  try{r=motor.detectForVideo(V,t);v.err=0;}catch(e){if(++v.err===12&&motor._gpu){cfg().cpu=1;sinGpu();}else if(v.err>40)falla(e);return;}
  v.ms+=.1*(performance.now()-t-v.ms);v.t0=v.t0||t;
  /* Hay gráficas de móvil que no dan error pero tampoco ven a nadie: a los 10 s se prueba con el procesador, y si así funciona se queda */
  if(r.landmarks&&r.landmarks.length){if(!v.ve&&v.cambio&&t-v.cambio<9000){cfg().cpu=1;K.saveState();}v.ve=1;}else if(!v.ve&&motor._gpu&&t-v.t0>10000){v.cambio=t;sinGpu();return;}
  var l=r.landmarks&&r.landmarks[0],w=r.worldLandmarks&&r.worldLandmarks[0],f={t:t,ar:V.videoWidth/V.videoHeight,l:l?l.map(function(p){return {x:p.x,y:p.y,z:p.z,v:p.visibility==null?1:p.visibility};}):null,w:w||null};
  if(v.com)f.ro=v.rol||0;var s=v.k.pon(f);if(v.com){var hj=v.k.h;v.jz=hj&&hj.x?hj.j:null;v.j=v.jz?v.jz.sal():null;}else if(v.jz)juicio(f);if(raiz.KPCaptura&&!v.com)raiz.KPCaptura.graba(f,v.seg?1:s.p);s.ev.forEach(evento);v.u=s;pantalla(s);if(v)dibuja(f,s);
  /* Si el móvil no llega a ver y dibujar a la vez, lo que se quita es el dibujo de los rayos X: contar bien va primero */
  if(v){if(v.tb)v.dt=(v.dt||40)*.94+.06*Math.min(400,t-v.tb);v.tb=t;v.nf=(v.nf||0)+1;if(v.nf>60&&v.dt>95&&!v.rxNo&&!v.rxSi&&cfg().rx!==0){v.rxNo=1;v.nf=0;var bx=$1('.cam-rx');if(bx)bx.setAttribute('aria-pressed','false');}}
}
function sinGpu(){var m=motor;motor=null;v.on=false;m._crea('CPU').then(function(x){motor=x;motor._crea=m._crea;if(v){v.on=true;v.err=0;bucle();}},falla);}
/* Un combo: qué estás haciendo, cuánto llevas y lo que ya tienes hecho */
function valorDe(x){var d=raiz.KPCombo3D.EL[v.com][x.k];return d[2]==='u'?'':d[2]==='s'?' '+x.v+' s':' ×'+x.v;}
function tira(s){
  var a=s.act,t=v.tl,h=$1('.cam-vel'),l=v.k.lista;if(v.est==='busca'&&s.est==='listo'&&!l.length){estado('listo');K.tone(880,.12);habla('Te veo. Cuando quieras.');}
  /* de frente no se distinguen las figuras */
  if(s.frente&&!v.cierre&&t-(v.tfr||0)>9000&&(v.est==='listo'||v.est==='cuenta')&&!a){v.tfr=t;dice('Ponte más de perfil','mal',3500);habla('Ponte más de perfil.');}
  if(l.length&&t-(v.tj||0)>150||v.ln!==l.length){v.tj=t;v.ln=l.length;num(a?(a.seg!=null?Math.floor(a.seg+.05):a.rep||'✓'):l.length);$1('.cam-num').style.color=a&&a.g!=null?TINTE[C.nivel(a.g)]:'';$1('.cam-sub').textContent=a?a.n:l.length===1?'elemento':'elementos';
    h.hidden=!l.length;h.innerHTML=l.slice(-7).map(function(x){return '<i>'+K.esc(x.n)+'<b class="num">'+valorDe(x)+'</b></i>';}).join('');}
  /* si llevas un rato sin hacer nada, se guarda solo */
  if(!v.cierre&&s.ocio>7500)v.cierre=t+6000;
  if(v.cierre){var q=Math.ceil((v.cierre-t)/1000);if(q<=0){termina();return;}$1('.cam-aviso').innerHTML='<b>Guardo tu combo en '+q+'</b><span>Si sigues, sigo mirando.</span><button class="btn sm" data-cam="repite">Repetir</button>';}
}
function eventoCombo(e){
  if(v.cierre){v.cierre=0;$1('.cam-aviso').innerHTML='';}if(v.est!=='cuenta')estado('cuenta');
  if(e.e==='el'){K.tone(1046,.2,.16);K.vib(60);habla(e.n);dice(e.n,'oro',1800);}
  else if(e.e==='cambia')dice(e.n,'oro',1500);
  else if(e.e==='rep'){num(e.una?'✓':e.v,true);K.vib(25);if(e.una){K.tone(1174,.25,.16);habla(e.n);dice(e.n,'oro',1800);}else{K.tone(700,.06,.1);habla(e.v===1?e.n:String(e.v));}}
  else if(e.e==='fin'){K.tone(520,.14,.12);if(!raiz.speechSynthesis||!raiz.speechSynthesis.pending)habla(K.plural(e.v,'segundo','segundos')+(e.g!=null&&e.g<5?', limpio':'')+'.');}
}
function pantalla(s){
  if(!v)return;if(v.com){tira(s);return;}
  if(v.seg){if(v.est==='cuenta'){var x=(s.ms/1000);num(Math.floor(x+.001));$1('.cam-sub').textContent=v.o.meta?(x>=v.o.meta?'objetivo superado':'de '+v.o.meta+' s'):'segundos';}
    $1('.cam-prof i').style.height=Math.min(100,(1-Math.min(1,s.dif||0))*100)+'%';}
  else{var p=Math.min(1,s.p/1);$1('.cam-prof i').style.height=Math.round(p*100)+'%';$1('.cam-prof').classList.toggle('ok',s.p>=v.k.pleno);$1('.cam-prof u').style.bottom=Math.round(Math.min(1,v.k.pleno)*100)+'%';}
  if(v.cierre){var q=Math.ceil((v.cierre-performance.now())/1000);if(q<=0){termina();return;}var n=total();$1('.cam-aviso').innerHTML='<b>Guardo '+(v.seg?n+' s':K.plural(n,'repetición','repeticiones'))+' en '+q+'</b><span>'+(v.seg?limpios()+'Toca «Repetir» si no ha valido.':'Si sigues, sigo contando.')+'</span>'+(v.seg?'<button class="btn sm" data-cam="repite">Repetir</button>':'');}
}
function evento(e){
  if(!v)return;if(v.com){eventoCombo(e);return;}var o=v.o;
  if(e.e==='listo'){if(v.est==='busca'){estado('listo');K.tone(880,.12);K.vib(40);habla('Listo.');}}
  else if(e.e==='empieza'){estado('cuenta');v.cierre=0;if(v.seg){K.tone(1046,.25,.18);K.vib(80);habla('¡Aguanta!');}}
  else if(e.e==='rep'){
    if(v.est!=='cuenta')estado('cuenta');v.cierre=0;var n=total(),r=e.r,ex='',fr=String(n),cae=velocidad(r);num(n,true);K.vib(25);
    var mal=r.linea>.2?'Aprieta el abdomen: se te cae la cadera.':r.linea<-.34?'Baja un poco la cadera.':'';
    if(o.marca&&n===o.marca+1){ex='¡Récord!';fr+='. ¡Récord!';K.tone(1318,.3,.18);}
    else if(o.meta&&n===o.meta){ex='¡Objetivo!';fr+='. ¡Objetivo!';K.tone(1174,.25,.16);}
    else if(o.meta&&n===o.meta-1&&!mal)fr+='. ¡Una más!';
    else K.tone(700,.06,.1);
    if(!ex&&!mal&&cae>=.5&&v.vel.length>3&&!v.alFallo){v.alFallo=1;fr+='. Casi al fallo.';dice('Casi al fallo','oro',2200);}
    else if(ex)dice(ex,'oro',2600);else if(mal){dice(mal,'mal');if(!v.tc||e.r.t-v.tc>7000){v.tc=e.r.t;fr+='. '+mal;}}else if(r.p>=1&&n%3===0)dice('Recorrido completo','ok',900);
    $1('.cam-sub').textContent=v.k.medias?K.plural(v.k.medias,'media sin contar','medias sin contar'):(o.meta?'de '+o.meta:'');
    habla(fr);
  }
  else if(e.e==='media'){v.cierre=0;K.tone(240,.16,.16);dice('No cuenta. '+v.P.prof,'mal',2600);$1('.cam-sub').textContent=K.plural(v.k.medias,'media sin contar','medias sin contar');if(!v.tm||performance.now()-v.tm>4500){v.tm=performance.now();habla(v.P.prof);}}
  else if(e.e==='bajo'){dice(v.P.prof,'mal');if(!v.tc||performance.now()-v.tc>9000){v.tc=performance.now();habla(v.P.prof);}}
  else if(e.e==='ext'){dice(v.P.ext,'mal');if(!v.te||performance.now()-v.te>7000){v.te=performance.now();habla(v.P.ext);}}
  else if(e.e==='pausa'){if(total()>0)v.cierre=performance.now()+(e.por==='quieto'?6000:4500);}
  else if(e.e==='sigue'){v.cierre=0;$1('.cam-aviso').innerHTML='';}
  else if(e.e==='seg'){var m=o.meta;if(m&&e.n===m){dice('¡Objetivo! Aguanta si mantienes la forma','oro',3000);K.tone(1174,.3,.16);K.vib([80,60,80]);habla('¡Objetivo!');}else if(o.marca&&e.n===o.marca+1&&o.marca>=5){dice('¡Récord!','oro',2600);habla('¡Récord!');}else if(e.n%10===0)habla(e.n+' segundos');else if(m&&m-e.n<=3&&m-e.n>0)K.tone(660,.07,.1);}
  else if(e.e==='fin'&&o.intento){num(e.seg,true);if(raiz.KPSerie&&e.seg>=2)raiz.KPSerie.acaba(v.k,true,v.jz&&v.jz.resumen());if(raiz.KPSerie)raiz.KPSerie.empieza(o);K.tone(e.seg>=(o.meta||1)?1174:300,.25,.15);K.vib(60);if(e.seg>=1){habla(e.seg+(e.seg===1?' segundo.':' segundos.'));var tx=o.intento(e.seg);if(!v)return;$1('.cam-top span').textContent=tx+' · vale con '+o.meta+' s';}nuevo();estado('busca');}
  else if(e.e==='fin'){num(e.seg,true);K.tone(520,.2,.14);K.vib([60,50,60]);if(e.seg>=2){v.cierre=performance.now()+4500;habla(e.seg+' segundos.');}else{nuevo();estado('busca');}}
}
function dibuja(f,s){
  var c=v.c,g=v.g,r=Math.min(2,raiz.devicePixelRatio||1),W=Math.round(c.clientWidth*r),H=Math.round(c.clientHeight*r);if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
  g.clearRect(0,0,W,H);if(!f.l)return;
  var hecho=false;if(cfg().rx!==0&&!v.rxNo&&raiz.KPSerie&&(v.est==='listo'||v.est==='cuenta'||v.est==='busca')){try{hecho=raiz.KPSerie.vivo(f,v.com?(s.act?s.act.cod:'dm:'):v.o.slug,v.com?(s.act?1:.15):v.seg?(v.est==='cuenta'?1:.3):s.p,c,g,!cfg().tras);}catch(e){cfg().rx=0;}}
  var V=v.V,vw=V.videoWidth,vh=V.videoHeight,e=Math.max(W/vw,H/vh),ox=(W-vw*e)/2,oy=(H-vh*e)/2,esp=!cfg().tras;
  var X=function(p){var x=ox+p.x*vw*e;return esp?W-x:x;},Y=function(p){return oy+p.y*vh*e;},act={};if(hecho){lineaIdeal(f,X,Y,g,Math.max(3,Math.min(W,H)*.011));return;}(v.seg||v.com?[]:MIRA[v.P.art]||[]).forEach(function(i){act[i]=1;});
  var bien=v.com?!!s.act:v.seg?(v.est==='cuenta'&&s.dif<.75):s.p>=v.k.pleno,vivo=v.est==='cuenta'||v.est==='listo',al=Math.max(3,Math.min(W,H)*.011);
  g.lineCap='round';
  LIN.forEach(function(x){var a=f.l[x[0]],b=f.l[x[1]],q=Math.min(a.v,b.v);if(q<.25)return;var on=act[x[0]]&&act[x[1]]||v.seg||v.com;g.globalAlpha=q<.55?.3:.95;
    g.strokeStyle='rgba(12,12,12,.55)';g.lineWidth=al*(on?2.1:1.6);g.beginPath();g.moveTo(X(a),Y(a));g.lineTo(X(b),Y(b));g.stroke();
    g.strokeStyle=on&&vivo?(bien?'#E3B341':'#EB4332'):'#EDE6D8';g.lineWidth=al*(on?1.3:.9);g.beginPath();g.moveTo(X(a),Y(a));g.lineTo(X(b),Y(b));g.stroke();});
  for(var i=11;i<33;i++){if((i>16&&i<23)||i===29||i===30)continue;var p=f.l[i];if(p.v<.4)continue;g.globalAlpha=1;g.fillStyle='#0C0C0C';g.beginPath();g.arc(X(p),Y(p),al*(act[i]?1.25:.95),0,7);g.fill();g.fillStyle=act[i]&&vivo?(bien?'#E3B341':'#EB4332'):'#EDE6D8';g.beginPath();g.arc(X(p),Y(p),al*(act[i]?.85:.6),0,7);g.fill();}
  g.globalAlpha=1;lineaIdeal(f,X,Y,g,al);
}

/* ---------- Botones y final ---------- */
function boton(b){
  if(b==='cierra')cierra();
  else if(b==='gira'){var cf=cfg();cf.tras=cf.tras?0:1;K.saveState();enciende().catch(falla);}
  else if(b==='fin')termina();
  else if(b==='rx'){var cr=cfg();if(v.rxNo){v.rxNo=0;v.rxSi=1;cr.rx=1;}else{cr.rx=cr.rx===0?1:0;v.rxSi=cr.rx;}K.saveState();$1('.cam-rx').setAttribute('aria-pressed',cr.rx?'true':'false');}
  else if(b==='mas'||b==='menos'){v.aj+=b==='mas'?1:-1;if(total()<0)v.aj++;num(total(),true);if(v.est!=='cuenta')estado('cuenta');}
  else if(b==='repite'){v.cierre=0;v.aj=0;nuevo();if(raiz.KPSerie&&!v.com)raiz.KPSerie.empieza(v.o);num(0);if(v.com){v.ln=0;$1('.cam-vel').hidden=true;$1('.cam-sub').textContent='';$1('.cam-num').style.color='';}estado('busca');}
  else if(b==='otra'){var o=v.o;cierra();abre(o);}
}
function termina(){
  if(!v)return;if(v.com){var l=v.k.fin(),ap=v.com,of=v.o.fin;cierra();if(l.length)of({ap:ap,l:l,t:raiz.KPLector.texto(ap,l)});else K.toast('No he reconocido ningún elemento');return;}var n=total(),o=v.o,r={valor:n,seg:v.seg};if(!v.seg){var x=v.k.resumen();r.medias=x.medias;r.prof=x.prof;r.ritmo=x.ritmo;r.baja=x.baja;r.sinExt=x.sinExt;r.linea=x.linea;}
  if(v.jz){r.jz=v.jz.resumen();if(r.jz&&r.jz.todo)r.jz.limpio=Math.max(r.jz.limpio,v.k.seg||0);}if(raiz.KPSerie&&n>0&&!o.intento)raiz.KPSerie.acaba(v.k,v.seg,r.jz);
  cierra();if(n>0)o.fin(r);else K.toast('No se ha guardado nada');
}
function cierra(){if(!v)return;var x=v;x.on=false;raiz.removeEventListener('devicemotion',nivel);cancelAnimationFrame(x.raf);clearTimeout(x.ta);apaga();v=null;x.h.remove();gira(false);if(!K.S.ui.session)K.dropWake();if(x.o.cierra)x.o.cierra();}
document.addEventListener('visibilitychange',function(){if(v&&!document.hidden&&v.est!=='error'&&(!v.s||v.s.getVideoTracks()[0].readyState==='ended'))enciende().catch(falla);});

/* Antes de la primera vez: cómo colocar el móvil */
function presenta(o){
  var cf=cfg(),hor=o.tipo.charAt(0)==='='?/plancha|palanca|libre/.test(o.tipo):!!C.PERF[o.tipo].h;if(cf.visto){abre(o);return;}
  K.modal('<div class="sh"><h3 class="grow">Entrenador con cámara</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><div class="fig">'+raiz.KPVistas.figura(o.slug,1.6)+'</div><ul class="pasos"><li><b>Apoya el móvil</b> '+(hor?'de lado, en horizontal,':'en vertical')+' contra algo firme, a la altura de la rodilla y a unos 2 metros.</li><li><b>Que se te vea entero.</b> '+K.esc(o.tipo.charAt(0)==='='?'Mejor de lado y con buena luz.':C.PERF[o.tipo].ver)+'</li><li><b>Empieza sin tocar nada.</b> Cuento en voz alta, aviso si te quedas corto y guardo la serie sola al terminar.</li></ul><p class="small muted">La imagen se analiza dentro del móvil. No se graba ni se envía a ningún sitio.</p><label class="row small" style="gap:10px"><input type="checkbox" id="cam-est"'+(cf.est?' checked':'')+' style="width:22px;height:22px"> Modo estricto: solo cuentan las repeticiones con recorrido completo</label><button class="btn primary big" data-kcam="1">Abrir la cámara</button></div>',{label:'Entrenador con cámara'});
  raiz.KPFigura.anima(K.$('modal'));
  K.$('modal').querySelector('[data-kcam]').onclick=function(){cf.visto=1;cf.est=K.$('cam-est').checked?1:0;K.saveState();K.closeModal();abre(o);};
}
raiz.KPCamara={inicia:function(k){K=k;},abre:presenta,directa:abre,abierta:function(){return !!v;},cierra:cierra,precarga:carga,_v:function(){return v;}};
})(window);
