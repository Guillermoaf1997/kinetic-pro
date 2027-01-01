/* Kinetic Pro 4 · el atleta delante de ti, a tamaño real.
   De fondo, la cámara de atrás; encima, el atleta con su sombra en tu suelo. El giroscopio dice hacia dónde apuntas, así que al mover el móvil él se
   queda en su sitio. Sin librerías ni servidor: la imagen no sale del aparato si no compartes tú la foto o el vídeo. */
(function(raiz){
'use strict';
var M=Math,R=M.PI/180,K=null,esc,w=null,E=raiz.KPEscena,K3=raiz.KP3D,V=K3.V,F=raiz.KPFigura;
/* Ángulo de visión del lado largo de la cámara principal de un móvil (26 mm), con el recorte del estabilizador */
var LARGO=63,RETRASO=70; /* ms que tarda la imagen de la cámara en llegar a la pantalla: el giro se aplica con la misma demora */
function V3(){return raiz.KPVisor;}
function puede(){return !!(V3()&&V3().hay()&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&(raiz.matchMedia&&raiz.matchMedia('(pointer:coarse)').matches||K&&K.NATIVE));}
/* ---------- Hacia dónde mira el móvil ----------
   De los tres ángulos del giroscopio a los ejes de la cámara en el mundo: x derecha, y arriba, z hacia ti */
function ejes(al,be,ga,pan){
  var a=al*R,b=be*R,g=ga*R,ca=M.cos(a),sa=M.sin(a),cb=M.cos(b),sb=M.sin(b),cg=M.cos(g),sg=M.sin(g),o=(pan||0)*R;
  function mu(e,n,u){return [e,u,-n];}
  var X=mu(ca*cg-sa*sb*sg,sa*cg+ca*sb*sg,-cb*sg),Y=mu(-cb*sa,ca*cb,sb),Z=mu(cg*sa*sb+ca*sg,sa*sg-ca*cg*sb,cb*cg);
  return {f:V.por(Z,-1),u:V.sum(V.por(X,M.sin(o)),V.por(Y,M.cos(o))),d:V.sum(V.por(X,M.cos(o)),V.por(Y,-M.sin(o)))};
}
function pantalla(){return raiz.screen&&raiz.screen.orientation&&raiz.screen.orientation.angle!=null?raiz.screen.orientation.angle:(raiz.orientation||0);}
function gira(e){if(!w||e.beta==null)return;w.sens=1;var q=ejes(e.alpha||0,e.beta,e.gamma||0,pantalla());q.t=performance.now();w.cola.push(q);if(w.cola.length>40)w.cola.shift();}
function mira(){
  var l=w.cola,t=performance.now()-RETRASO,i=l.length-1;if(!l.length)return w.fijo||(w.fijo=ejes(0,82,0,0));while(i>0&&l[i].t>t)i--;var a=l[i],b=l[M.min(l.length-1,i+1)],u=b.t>a.t?M.max(0,M.min(1,(t-a.t)/(b.t-a.t))):0,f=V.uni(V.mez(a.f,b.f,u)),y=V.mez(a.u,b.u,u);y=V.uni(V.mas(y,f,-V.esc(f,y)));return {f:f,u:y,d:V.cru(f,y)};
}
/* Ángulo vertical de lo que se ve, con la imagen recortada para llenar la pantalla */
function campo(W,H,vw,vh){var f=M.max(vw,vh)/2/M.tan(LARGO*R/2)*M.max(W/vw,H/vh);return 2*M.atan(H/2/f);}
/* Punto del suelo al que apunta ese píxel (x, y de -1 a 1), desde la altura de tus manos */
function suelo(q,x,y,fov,as){
  var t=M.tan(fov/2),d=V.uni(V.sum(q.f,V.sum(V.por(q.d,x*t*as),V.por(q.u,y*t)))),k;if(d[1]<-.06){k=alto()/-d[1];var l=M.hypot(d[0],d[2])*k;if(l>9)k*=9/l;if(l>9||l<3.1){var h=V.uni([d[0],0,d[2]]);return V.por(h,M.max(3.1,M.min(9,l)));}return [d[0]*k,0,d[2]*k];}
  var z=[d[0],0,d[2]];return V.lar(z)<.05?[0,0,-4]:V.por(V.uni(z),5);
}
function alto(){return V3().cuerpoDe('fx:').cm/100*.84;}

/* ---------- Dibujo ---------- */
function escena(W,H){
  var q=mira(),fov=campo(W,H,w.V.videoWidth||720,w.V.videoHeight||1280),s=(performance.now()-w.t0)/1000,P,su=0,act,sx=V3().sexo();
  if(w.cb){var C=raiz.KPCombo3D,t=s%w.cb.T;P=C.pose(w.cb,t,sx);var k=C.dato(w.cb.o,w.cb.o.el[C.donde(w.cb,t).i]).c,x=F.parte(k);act=E.pulso(E.activos(x[0],x[1]),1,1);}
  else{var y=F.parte(w.cod),tt=V3().cicla(w.cod,s*1000);P=raiz.KPPose.pose(y[0],y[1],tt,sx);su=E.cuadro(y[0],y[1]).su;act=E.pulso(E.activos(y[0],y[1]),tt,F.MOV[y[0]].iso);}
  /* en vez de mover al atleta se mueve la cámara alrededor: su luz y su sombra van con él */
  var an=-w.giro*R,g=function(v){return V.gira(v,[0,1,0],an);},o=V.res([0,alto(),0],w.pos||suelo(q,0,-.25,fov,W/H));o=V.sum(g(V.por(o,1/w.esc)),[0,su,0]);var f=g(q.f);
  return {cuerpos:[{P:P,sexo:sx,act:w.mus?act:{}}],piezas:(w.mat?E.piezas(P,su):[]).concat(E.pelo(P,sx)),cam:{o:o,c:V.sum(o,f),u:g(q.u),fov:fov},cen:[0,su+1.1,0],ysuelo:su,rsuelo:3.2,radio:2.1,solo:1,w:W,h:H,tpo:s,sombra:true,q:q};
}
function fondo(g,W,H){var V_=w.V,a=V_.videoWidth,b=V_.videoHeight;if(!a)return;var k=M.max(W/a,H/b),x=a*k,y=b*k;g.drawImage(V_,(W-x)/2,(H-y)/2,x,y);}
function capa(g,W,H,marca){
  var e=escena(W,H),z=K3.dibuja(e);if(!z)return;g.globalAlpha=w.pos?1:.55;g.drawImage(z.c,z.x,z.y,W,H,0,0,W,H);g.globalAlpha=1;
  if(!w.pos&&!marca){ /* dónde va a quedar */
    var n=0,i,p0=[];for(i=0;i<=40;i++){var p=K3.pantalla(e.VP,[.55*M.cos(i/40*6.2832),e.ysuelo,.55*M.sin(i/40*6.2832)],W,H);if(p[2]>.05)p0.push(p);}g.beginPath();p0.forEach(function(p){if(n++)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);});g.strokeStyle='#E3B341';g.lineWidth=M.max(2,W*.006);g.stroke();}
  if(marca){g.textAlign='left';g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=14;g.font='400 '+M.round(W*.052)+'px Anton';g.fillStyle='#EB4332';g.fillText('KINETIC·PRO',W*.06,H*.062);g.font='400 '+M.round(W*.085)+'px Anton';g.fillStyle='#fff';var t=w.n.toUpperCase(),m=g.measureText(t).width,mx=W*.88;g.save();g.translate(W*.06,H*.945);if(m>mx)g.scale(mx/m,mx/m);g.fillText(t,0,0);g.restore();g.shadowBlur=0;}
}
function paso(){
  if(!w||!w.on)return;w.raf=raiz.requestAnimationFrame(paso);if(document.hidden||w.V.readyState<2)return;var c=w.c,r=M.min(V3()._q().dpr,raiz.devicePixelRatio||1),W=M.round(c.clientWidth*r),H=M.round(c.clientHeight*r),k=M.min(1,1400/M.max(W,H));W=M.round(W*k);H=M.round(H*k);if(W<8)return;if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
  var g=w.g;g.clearRect(0,0,W,H);
  if(w.rec&&raiz.KPSerie.ocupado()){var z=w.rec,e=M.max(W/z.width,H/z.height);g.drawImage(z,(W-z.width*e)/2,(H-z.height*e)/2,z.width*e,z.height*e);return;} /* mientras graba, se ve justo lo que se graba */
  capa(g,W,H);
}

/* ---------- Ventana ---------- */
/* o = {cod, n} o {combo, n} */
function abre(o){
  cierra();var h=document.createElement('div'),antes=document.activeElement;h.className='es3 ra3';h.setAttribute('role','dialog');h.setAttribute('aria-modal','true');h.setAttribute('aria-label','El atleta a tamaño real');
  h.innerHTML='<video playsinline muted autoplay></video><canvas aria-hidden="true"></canvas><div class="ra3-t"><button class="ra3-b" data-ra="x" aria-label="Cerrar">✕</button><b>'+esc(o.n)+'</b><span class="ra3-e" aria-hidden="true"></span></div>'+
    '<div class="ra3-i"><h2>A tamaño real,<br>delante de ti</h2><p>Se abre la cámara de atrás. Apunta al suelo, a unos pasos, y toca donde lo quieras. Luego muévete: él se queda en su sitio.</p><button class="btn primary big" data-ra="va">Abrir la cámara</button><p class="small">La imagen no sale del móvil si no la compartes tú.</p></div>'+
    '<div class="ra3-a" role="status" hidden></div><div class="ra3-p" hidden><div class="ra3-o"><button class="ra3-b" data-ra="mus" aria-pressed="true">Músculos</button><button class="ra3-b" data-ra="mat" aria-pressed="true">Material</button></div><button class="btn" data-ra="foto">Foto</button><button class="btn primary" data-ra="video">Grabar 8 s</button><button class="btn" data-ra="otra">Mover</button></div>';
  document.body.appendChild(h);document.documentElement.classList.add('es3-on','ra-on');var q=function(s){return h.querySelector(s);};
  w={h:h,o:o,n:o.n,cod:o.cod,cb:o.combo?raiz.KPCombo3D.monta(raiz.KPCombo3D.lee(o.combo)):null,V:q('video'),c:q('canvas'),cola:[],giro:o.giro==null?-38:o.giro,esc:1,mus:1,mat:1,on:true,t0:performance.now()};w.g=w.c.getContext('2d');
  function tec(e){if(e.key==='Escape'){e.stopPropagation();cierra();}}document.addEventListener('keydown',tec,true);
  h._cierra=function(){if(!w||w.h!==h)return;w.on=false;raiz.cancelAnimationFrame(w.raf);raiz.removeEventListener('deviceorientation',gira);if(w.s)w.s.getTracks().forEach(function(t){t.stop();});w=null;document.removeEventListener('keydown',tec,true);h.remove();document.documentElement.classList.remove('ra-on');if(!document.querySelector('.es3'))document.documentElement.classList.remove('es3-on');if(!K.S.ui.session)K.dropWake();if(antes&&antes.isConnected&&antes.focus)antes.focus({preventScroll:true});};
  h.addEventListener('click',function(e){var b=e.target.closest('[data-ra]');if(!b||b.disabled)return;e.stopPropagation();pulsa(b.getAttribute('data-ra'),b);});gestos();
  return h;
}
function cierra(){if(w)w.h._cierra();}
function $1(s){return w.h.querySelector(s);}
function aviso(t){var a=$1('.ra3-a');a.hidden=!t;a.textContent=t||'';}
function empieza(){
  var D=raiz.DeviceOrientationEvent,pide=D&&typeof D.requestPermission==='function'?D.requestPermission().catch(function(){}):Promise.resolve();
  return pide.then(function(){if(!w)return;raiz.addEventListener('deviceorientation',gira);
    return navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}});}).then(function(s){
    if(!w){if(s)s.getTracks().forEach(function(t){t.stop();});return;}w.s=s;w.V.srcObject=s;return w.V.play().catch(function(){});
  }).then(function(){if(!w)return;$1('.ra3-i').hidden=true;w.h.classList.add('on');K.takeWake();aviso('Apunta al suelo y toca donde lo quieras');paso();});
}
function gestos(){
  var P={},dis=0,gi=0,mov=0,c=w.c;
  c.addEventListener('pointerdown',function(e){P[e.pointerId]=[e.clientX,e.clientY];mov=0;dis=0;try{c.setPointerCapture(e.pointerId);}catch(x){}});
  c.addEventListener('pointermove',function(e){var a=P[e.pointerId];if(!a||!w)return;var l=Object.keys(P),dx=e.clientX-a[0],dy=e.clientY-a[1];mov+=M.abs(dx)+M.abs(dy);P[e.pointerId]=[e.clientX,e.clientY];if(!w.pos)return;
    if(l.length===1){if(mov>10){w.giro+=dx*.5;}}
    else{var p=l.map(function(k){return P[k];}),d=M.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),an=M.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0]);if(dis){w.esc=M.max(.35,M.min(2.2,w.esc*d/dis));w.giro-=(an-gi)/R;}dis=d;gi=an;}});
  function fin(e){var a=P[e.pointerId];delete P[e.pointerId];dis=0;if(!a||!w||!w.on||mov>10||Object.keys(P).length)return;if(e.type==='pointerup'&&w.h.classList.contains('on')&&!w.pos)pon(e.clientX,e.clientY);}
  c.addEventListener('pointerup',fin);c.addEventListener('pointercancel',fin);
}
function pon(x,y){
  var b=w.c.getBoundingClientRect(),W=b.width,H=b.height,fov=campo(W,H,w.V.videoWidth||720,w.V.videoHeight||1280);w.pos=suelo(mira(),(x-b.left)/W*2-1,1-(y-b.top)/H*2,fov,W/H);
  /* que te mire un poco de lado, desde donde estás */
  w.giro=M.atan2(-w.pos[0],-w.pos[2])/R+(w.o.giro==null?-52:w.o.giro);w.t0=performance.now();K.vib(30);$1('.ra3-p').hidden=false;aviso(w.sens?'':'Este aparato no tiene giroscopio: el atleta se queda fijo en la pantalla');if(!w.sens)setTimeout(function(){if(w)aviso('');},4200);
}
function pulsa(a,b){
  if(a==='x')cierra();
  else if(a==='va'){b.disabled=true;b.textContent='Abriendo…';empieza().catch(function(e){if(!w)return;b.disabled=false;b.textContent='Reintentar';var n=e&&e.name;$1('.ra3-i p').textContent=n==='NotAllowedError'||n==='SecurityError'?'Falta el permiso de la cámara. '+(K.NATIVE?'Actívalo en Ajustes › Aplicaciones › Kinetic Pro › Permisos.':'Actívalo en los ajustes de la página.'):n==='NotFoundError'?'No encuentro ninguna cámara en este aparato.':'No se pudo abrir la cámara. Cierra otras apps que la usen y prueba otra vez.';});}
  else if(a==='mus'||a==='mat'){w[a]=w[a]?0:1;b.setAttribute('aria-pressed',w[a]?'true':'false');}
  else if(a==='otra'){w.pos=null;w.esc=1;$1('.ra3-p').hidden=true;aviso('Apunta al suelo y toca donde lo quieras');}
  else if(a==='foto')foto(b);
  else if(a==='video')raiz.KPSerie.graba(function(g,W,H){if(!w)return;w.rec=g.canvas;g.fillStyle='#0c0b0a';g.fillRect(0,0,W,H);fondo(g,W,H);capa(g,W,H,true);},8,b,'combo');
}
function foto(b){
  var W=1080,H=M.round(W*M.min(2,M.max(.5,w.c.clientHeight/w.c.clientWidth))),c=document.createElement('canvas'),g=c.getContext('2d'),N=K.nplug('Nativo');c.width=W;c.height=H;K.vib(20);
  (document.fonts&&document.fonts.load?document.fonts.load('400 60px Anton','KINETIC').catch(function(){}):Promise.resolve()).then(function(){
    if(!w)return;fondo(g,W,H);capa(g,W,H,true);if(N)return N.comparte({nombre:'kinetic-pro.jpg',mime:'image/jpeg',datos:c.toDataURL('image/jpeg',.9).split(',')[1],texto:'Hecho con Kinetic Pro'});
    return new Promise(function(ok){c.toBlob(ok,'image/jpeg',.9);}).then(function(x){var f=new File([x],'kinetic-pro.jpg',{type:'image/jpeg'});raiz.__foto=x;if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f]});var a=document.createElement('a');a.href=URL.createObjectURL(x);a.download='kinetic-pro.jpg';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},60000);K.toast('Foto guardada en tus descargas');});
  }).catch(function(e){if(!e||e.name!=='AbortError')K.toast('No se pudo hacer la foto');});
}
document.addEventListener('click',function(e){var b=e.target.closest('[data-rav]');if(!b)return;e.preventDefault();e.stopPropagation();abre({cod:b.getAttribute('data-rav'),n:b.getAttribute('data-n')||'Kinetic Pro'});});
raiz.KPRA={inicia:function(k){K=k;esc=k.esc;},puede:puede,abre:abre,cierra:cierra,ejes:ejes,suelo:suelo,campo:campo,_w:function(){return w;}};
})(window);
