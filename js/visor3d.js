/* Kinetic Pro 4 · visor 3D: cambia las figuras planas por el atleta en tres dimensiones y monta el escenario que se gira con el dedo.
   Si el aparato no puede con ello (sin WebGL 2, o va a tirones), la app sigue con las figuras planas de siempre. */
(function(raiz){
'use strict';
var M=Math,F=raiz.KPFigura,K3=raiz.KP3D,E=raiz.KPEscena,X=raiz.KPFisica,K=null,esc,$;
var html0=F.html,anima0=F.anima,mini0=F.mini,listo=false,pide=null,vivas=[],raf=0,quieto=false,Q={dpr:2,sombra:true,ms:33,n:2},lentos=0,ultRaf=0,hoyNo=false;
try{quieto=raiz.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
function guarda(k,v){try{raiz.localStorage.setItem('cal1.'+k,v);}catch(e){}}
function lee(k){try{return raiz.localStorage.getItem('cal1.'+k);}catch(e){return null;}}
/* ¿Toca 3D? Lo apaga quien quiera en Ajustes, y se apaga solo si el aparato no llega */
function quiere(){var a=K&&K.S&&K.S.state&&K.S.state.aj;return !hoyNo&&!(a&&a.fig==='2d')&&lee('d3')!=='no';}
function hay(){return listo&&quiere();}
function sexo(){var a=K&&K.S&&K.S.state&&K.S.state.aj;return a&&a.cuerpo==='f'?1:0;}
function carga(){
  if(pide)return pide;if(!quiere()||!K3.soporta())return pide=Promise.resolve(false);
  var ht=document.documentElement;ht.classList.add('d3e'); /* mientras llega el atleta, la figura plana de Hoy espera un momento: así no parpadea */
  return pide=K3.carga(raiz.KP_ATLETA||'atleta/cuerpo.bin').then(function(ok){listo=!!ok;ht.classList.remove('d3e');if(listo){document.documentElement.classList.add('d3');var m=document.getElementById('main');if(K&&K.S&&K.S.state&&m&&m.querySelector('svg.cuerpo')&&!document.querySelector('#modal>*')&&!K.S.ui.session&&!K.S.ui.editor&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||''))K.render();anima(document);}return listo;}).catch(function(){ht.classList.remove('d3e');pide=null;return false;});
}
/* ---------- Figuras normales ---------- */
function lienzo(c,asp){return '<canvas class="fx fx3" data-fx3="'+c+'" width="'+M.round(640*asp)+'" height="640" role="img" aria-label="Movimiento en 3D"></canvas>';}
function html(c,asp){return hay()&&F.existe(c)?lienzo(c,asp||1.5):html0(c,asp);}
function anima(cont){
  cont=cont||document;
  if(hay()){
    cont.querySelectorAll('svg[data-fx]').forEach(function(s){var vb=(s.getAttribute('viewBox')||'0 0 3 2').split(' '),d=document.createElement('div');d.innerHTML=lienzo(s.getAttribute('data-fx'),vb[2]/vb[3]);var c=d.firstChild;c.className=s.getAttribute('class')+' fx3';if(s.getAttribute('style'))c.setAttribute('style',s.getAttribute('style'));s.parentNode.replaceChild(c,s);});
    cont.querySelectorAll('canvas[data-fx3]').forEach(function(c){if(c._v)return;var x=F.parte(c.getAttribute('data-fx3'));var hoy=!!c.closest('.ses3-v');alta({c:c,cod:c.getAttribute('data-fx3'),id:x[0],mece:1,tope:hoy?22:0,solo:hoy,zoom:hoy?.95:1});}); /* en la tarjeta de hoy: solo su sombra, y a los 22 s se queda quieto para no gastar batería */
  }
  cont.querySelectorAll('[data-v3]').forEach(monta);if(hay())cont.querySelectorAll('[data-c3]').forEach(montaCuerpo);
  anima0(cont);if(!listo&&quiere())carga();
}
function alta(v){tregua=performance.now()+900;v.c._v=v;v.g=v.c.getContext('2d');v.t0=performance.now();v.vel=v.vel||1;vivas.push(v);if(!raf)raf=requestAnimationFrame(paso);return v;}
/* Ritmo de cada variante: negativas lentas, pausas, tempo, una y media… */
var TIRA=/^(dm|dmf|rm|cur|mu|fp|cg|cu|hef|dmi|com|bay|cad|gir)$/,RIT={};
function ritmo(cod){
  if(RIT[cod])return RIT[cod];var x=F.parte(cod),d=F.MOV[x[0]],l=x[1].split(','),h=function(k){return l.indexOf(k)>=0;},ti=TIRA.test(x[0]),T=d.T||2600,r=d.r,o=d;
  if(h('exc')){T=5600;r=ti?[.13,.04,.71,.12]:[.66,.04,.18,.12];}else if(h('pau')){T=T+1500;r=[.28,.34,.23,.15];}else if(h('paa')){T=T+1700;r=[.28,.06,.28,.38];}else if(h('tem')){T=6000;r=ti?[.17,.17,.52,.14]:[.52,.17,.17,.14];}else if(h('rap')){T=1250;r=[.44,.03,.42,.11];}else if(h('uym')){T=5200;o=null;}else if(h('exp')&&!d.lin){T=1900;r=ti?[.20,.05,.55,.20]:[.38,.04,.16,.42];}else return RIT[cod]=d;
  return RIT[cod]=o?{T:T,r:r,v:d.v}:{uym:1,T:T,v:d.v};
}
/* Botón de velocidad: lo que se lee y lo que se oye, iguales */
function ponVel(b,x){if(!b)return;var t=x===1?'1×':x===.5?'½×':'¼×';b.textContent=t;b.setAttribute('aria-label','Velocidad '+t);}
function suav(u){return u*u*(3-2*u);}
function cicla(cod,ms){var d=ritmo(cod);if(!d.uym)return F.ciclo(d,ms);var u=(ms%d.T)/d.T;return u<.27?suav(u/.27):u<.30?1:u<.44?1-.5*suav((u-.30)/.14):u<.58?.5+.5*suav((u-.44)/.14):u<.61?1:u<.88?1-suav((u-.61)/.27):0;}
function t_(v,ts){var d=F.MOV[v.id];if(v.pau)return v.t||0;if(quieto&&!v.toca)return d.v==null?.85:d.v;return cicla(v.cod,(ts-v.t0)*v.vel);}
/* Un fotograma de una vista */
function pinta(v,ts,ya){
  var c=v.c,b=c.getBoundingClientRect();if(!ya&&(b.bottom<-40||b.top>innerHeight+40||b.width<4))return false;
  var r=M.min(Q.dpr,raiz.devicePixelRatio||1),w=M.round(b.width*r),h=M.round(b.height*r),k=M.min(1,1500/M.max(w,h));w=M.max(8,M.round(w*k));h=M.max(8,M.round(h*k));
  if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
  v.t=t_(v,ts);var q=E.cuadro(v.id,F.parte(v.cod)[1]),me=v.mece&&!quieto?8*M.sin((ts-v.t0)/4200):0,e=E.escena(v.cod,v.t,{asp:w/h,sexo:v.sexo==null?sexo():v.sexo,az:(v.az==null?q.az:v.az)+me,el:v.el==null?q.el:v.el,zoom:v.zoom||1,sin:v.sin});
  e.w=w;e.h=h;e.tpo=ts/1000;e.sombra=Q.sombra;e.borde=!v.toca;if(v.solo&&Q.sombra)e.solo=1;if(v.ox||v.oy){e.cam.ox=-(v.ox||0);e.cam.oy=v.oy||0;}if(v.antes)v.antes(e,ts);var g=K3.dibuja(e);if(!g)return false;
  v.g.clearRect(0,0,w,h);v.g.drawImage(g.c,g.x,g.y,w,h,0,0,w,h);v.r=r*k;if(v.luego)v.luego(e,v.g,w,h);return true;
}
/* Con tope de segundos: cuando se cumple, acaba el gesto y se queda en su mejor momento. Al salir de la pantalla y volver, empieza otra vez */
function descansa(v,ts){
  var b=v.c.getBoundingClientRect(),d=F.MOV[v.id];if(b.bottom<0||b.top>innerHeight){v.ido=1;return false;}if(v.ido){v.ido=0;v.t0=ts;return false;}
  return ts-v.t0>v.tope*1000&&(!!d.iso||M.abs(v.t-(d.v==null?.85:d.v))<.05||ts-v.t0>v.tope*1000+7000);
}
function paso(ts){
  raf=0;if(document.hidden){raf=requestAnimationFrame(paso);ultRaf=0;return;}
  vivas=vivas.filter(function(v){if(!v.c.isConnected&&!v.fija){if(v.fin)v.fin();return false;}return true;});
  var n=0;vivas.forEach(function(v){if(ts-(v.u||0)<(v.rap?15:Q.ms)-2)return;if(quieto&&!v.toca&&v.hecho&&!v.sucia)return;if(v.una&&v.hecho&&!v.sucia)return;if(v.tope&&v.hecho&&!v.sucia&&descansa(v,ts))return;if(v.cuerpo&&v.toca&&!v.gira&&!v.rap&&!v.vaz&&!v.sel&&v.hecho&&!v.sucia&&ts-(v.u||0)<90)return;if(v.propia?v.propia(v,ts):v.cuerpo?pintaCuerpo(v,ts):pinta(v,ts)){v.u=ts;v.hecho=1;v.sucia=0;n++;}});
  if(n)vigila(ts);else ultRaf=0;
  if(vivas.length)raf=requestAnimationFrame(paso);
}
/* Si va a tirones baja la calidad. Solo si con la más baja sigue a tirones un buen rato vuelve a las figuras planas, y solo por esta vez: se queda
   así para siempre cuando ya ha pasado en tres días de uso. Lo que frena por otra cosa (la cámara, grabar un vídeo, abrir una ventana) no cuenta */
var bien=0,tregua=0;
function vigila(ts){
  var o=raiz.KPCamara&&raiz.KPCamara.abierta()||raiz.KPSerie&&raiz.KPSerie.ocupado&&raiz.KPSerie.ocupado();if(o)tregua=ts+1500;
  if(ultRaf&&ts>tregua){var d=ts-ultRaf;if(d>75&&d<900){lentos++;bien=0;}else if(d<(Q.n===2?45:70)){lentos=M.max(0,lentos-1);if(++bien===900&&lee('d3f'))guarda('d3f','');}
    if(lentos>(Q.n?16:60)){lentos=0;tregua=ts+1500;if(Q.n===2)Q={dpr:1.25,sombra:true,ms:40,n:1};else if(Q.n===1)Q={dpr:1,sombra:false,ms:50,n:0};else if(!raiz.KP3D_SIEMPRE){var h=new Date().toDateString(),l=(lee('d3f')||'').split('|').filter(Boolean);if(l.indexOf(h)<0)l.push(h);guarda('d3f',l.join('|'));if(l.length>2)guarda('d3','no');hoyNo=true;apaga();if(K&&K.toast)K.toast(porque());}}}
  ultRaf=ts;
}
/* Por qué no hay 3D, dicho para quien lo lee */
function porque(){var a=K&&K.S&&K.S.state&&K.S.state.aj;return !K3.soporta()?'Este aparato no puede mostrar el 3D':a&&a.fig==='2d'?'Tienes puestas las figuras planas. El 3D se enciende en Perfil › Ajustes':!quiere()?'El 3D iba a tirones: sigo con las figuras planas. Se enciende en Perfil › Ajustes':'No se ha podido cargar el 3D. Prueba otra vez con conexión';}
/* Vuelve a las figuras planas sin recargar */
function apaga(){
  listo=false;pide=null;document.documentElement.classList.remove('d3');
  document.querySelectorAll('canvas[data-fx3]').forEach(function(c){var d=document.createElement('div'),a=c.clientWidth/M.max(1,c.clientHeight);d.innerHTML=html0(c.getAttribute('data-fx3'),a||1.5);var s=d.firstChild;if(s&&c.parentNode){s.setAttribute('class',c.className.replace(' fx3',''));c.parentNode.replaceChild(s,c);}});
  vivas=[];anima0(document);
}
function enciende(){guarda('d3','si');guarda('d3f','');hoyNo=false;lentos=0;Q={dpr:2,sombra:true,ms:33,n:2};return carga();}

/* ---------- Miniaturas ---------- */
var MIN={};
function mini3(cod,lado){
  var k=cod+'|'+lado+'|'+sexo(),c=MIN[k];if(!c){var d=F.MOV[F.parte(cod)[0]],e=E.escena(cod,d.v==null?.85:d.v,{asp:1,sexo:sexo()});e.w=e.h=lado;e.tpo=0;var g=K3.dibuja(e);if(!g)return null;c=document.createElement('canvas');c.width=c.height=lado;c.getContext('2d').drawImage(g.c,g.x,g.y,lado,lado,0,0,lado,lado);if(Object.keys(MIN).length>90)MIN={};MIN[k]=c;}
  var o=document.createElement('canvas');o.width=o.height=lado;o.className='m3';o.getContext('2d').drawImage(c,0,0);return o;
}

/* ---------- El cuerpo entero con lo trabajado ---------- */
var M23={pec:['pec'],hom:['hoa','hol'],hop:['hop'],tri:['tri'],bic:['bic'],ant:['ant'],dor:['dor','rom'],tra:['tra'],ser:['ser'],lum:['lum'],abd:['abd'],obl:['obl'],glu:['glu'],cua:['cua'],isq:['isq'],adu:['adu'],gem:['gem'],tib:['tib']},M32={};Object.keys(M23).forEach(function(k){M23[k].forEach(function(x){M32[x]=k;});});
function rgbLin(c){var m,a;if(!c)return null;if(c.charAt(0)==='#'){if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];a=[1,3,5].map(function(i){return parseInt(c.slice(i,i+2),16);});}else{m=c.match(/[\d.]+/g);if(!m)return null;a=m.slice(0,3).map(Number);}return a.map(function(x){return M.pow(x/255,2.2)*.92;});}
/* color(músculo) → {act, col} para el motor */
function tinte(color){var act={},col={};Object.keys(M23).forEach(function(k){var c=rgbLin(color(k));if(c)M23[k].forEach(function(x){act[x]=1;col[x]=c;});});return {act:act,col:col};}
var TIN={},nT=0,angs={};
function siluetas(color,toca,sel,o){
  var id='t'+(nT++);TIN[id]=tinte(color);if(nT>60)delete TIN['t'+(nT-61)];
  if(toca)return '<div class="c3 c3-t" data-c3="'+id+'" data-k="'+(o&&o.k||'mapa')+'"'+(sel?' data-sel="'+sel+'"':'')+'><canvas tabindex="0" role="img" aria-label="Tu cuerpo en 3D. Arrastra para girarlo y toca un músculo."></canvas><span class="v3-h" aria-hidden="true">'+IC.giro+'Gira y toca un músculo</span></div>';
  return '<div class="cuerpos c3-2"><canvas class="cuerpo" width="120" height="240" data-c3="'+id+'" data-az="-18" role="img" aria-label="Músculos de frente"></canvas><canvas class="cuerpo" width="120" height="240" data-c3="'+id+'" data-az="162" role="img" aria-label="Músculos de espaldas"></canvas></div>';
}
function giratorio(color,cl){var id='t'+(nT++);TIN[id]=tinte(color);return '<div class="c3 '+(cl||'')+'" data-c3="'+id+'" data-gira="1"><canvas role="img" aria-label="Lo que has trabajado hoy, en 3D"></canvas></div>';}
function montaCuerpo(el){
  if(el._c3)return;el._c3=1;var t=TIN[el.getAttribute('data-c3')]||{act:{},col:{}},fijo=el.tagName==='CANVAS',cv=fijo?el:el.querySelector('canvas'),k=el.getAttribute('data-k')||'x',sel=el.getAttribute('data-sel'),P={},mov=0,x0=0,y0=0;
  if(fijo){var v0=alta({c:cv,cuerpo:1,t:t,az:+el.getAttribute('data-az'),una:1,toca:0});return;}
  var v=alta({c:cv,cuerpo:1,t:t,az:angs[k]?angs[k].az:-24,el:angs[k]?angs[k].el:5,zoom:1,vaz:0,gira:(angs[k]?0:1),toca:1});el._v=v;if(quieto)v.gira=0;if(angs[k])el.classList.add('ya');
  if(sel)v.sel=sel;if(el.hasAttribute('data-gira')){v.gira=quieto?0:1;v.pasivo=1;return;}
  cv.addEventListener('pointerdown',function(e){P[e.pointerId]=[e.clientX,e.clientY];mov=0;x0=e.clientX;y0=e.clientY;v.rap=1;v.vaz=0;v.gira=0;try{cv.setPointerCapture(e.pointerId);}catch(z){}});
  cv.addEventListener('pointermove',function(e){var a=P[e.pointerId];if(!a)return;var dx=e.clientX-a[0],dy=e.clientY-a[1];mov=M.max(mov,M.hypot(e.clientX-x0,e.clientY-y0));if(Object.keys(P).length===1){v.az-=dx*.5;v.vaz=v.vaz*.5-dx*.25;v.el=M.max(-20,M.min(60,v.el+dy*.25));}P[e.pointerId]=[e.clientX,e.clientY];v.sucia=1;angs[k]={az:v.az,el:v.el};el.classList.add('ya');});
  function fin(e){delete P[e.pointerId];if(!Object.keys(P).length)v.rap=0;}
  cv.addEventListener('pointercancel',fin);cv.addEventListener('pointerup',function(e){fin(e);if(mov>7||!v.esc)return;var b=cv.getBoundingClientRect(),m=K3.toca(v.esc,(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);angs[k]={az:v.az,el:v.el};if(m&&M32[m]&&el._al)el._al(M32[m]);else if(m&&M32[m]&&raiz.KPVistas)raiz.KPVistas.musculo(M32[m]);});
  cv.addEventListener('keydown',function(e){var d={ArrowLeft:-10,ArrowRight:10}[e.key];if(d){e.preventDefault();v.gira=0;v.az+=d;v.sucia=1;angs[k]={az:v.az,el:v.el};}});
}
function pintaCuerpo(v,ts){
  var c=v.c,b=c.getBoundingClientRect();if(b.width<4||b.bottom<-60||b.top>innerHeight+60)return false;var r=M.min(Q.dpr,raiz.devicePixelRatio||1),w=M.round(b.width*r),h=M.round(b.height*r),k=M.min(1,1400/M.max(w,h));w=M.max(8,M.round(w*k));h=M.max(8,M.round(h*k));if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
  if(v.gira)v.az+=.42;else if(!v.rap&&M.abs(v.vaz||0)>.02){v.az+=v.vaz;v.vaz*=.93;if(M.abs(v.vaz)<=.02)v.vaz=0;}
  var act=v.t.act,col=v.t.col;if(v.sel){act={};for(var m in v.t.act)act[m]=v.t.act[m];M23[v.sel].forEach(function(x){var p=.72+.28*M.sin(ts/260);act[x]=p;if(!v.t.col[x]){col=Object.assign({},col);col[x]=[.80,.72,.60];}});}
  var e=E.cuerpo({act:act,col:col,az:v.az,el:v.el,asp:w/h,sexo:sexo(),res:v.una?0:M.sin(ts/1100),zoom:v.zoom,oscuro:1,suelo:v.una?false:undefined});e.w=w;e.h=h;e.tpo=0;e.sombra=Q.sombra;e.borde=1;var g=K3.dibuja(e);if(!g)return false;v.esc=e;v.g.clearRect(0,0,w,h);v.g.drawImage(g.c,g.x,g.y,w,h,0,0,w,h);return true;
}
/* ---------- Fuerzas dibujadas encima ---------- */
var NOMJ={hombro:'Hombro',codo:'Codo',cadera:'Cadera',rodilla:'Rodilla',core:'Core',tobillo:'Tobillo'};
function cuerpoDe(cod){var S=K&&K.S&&K.S.state,MO=raiz.KPMotor,kg=70,aj=S&&S.aj||{};try{kg=MO&&MO.peso()||70;}catch(e){}return {kg:kg,cm:aj.alt||(sexo()?166:178),sx:sexo(),las:/\blas\b/.test(cod)?M.max(5,ultLastre(cod)):0};}
function ultLastre(){return 10;}
function kgBrazo(nm){return nm/9.81/.62;} /* «como sujetar X kg con el brazo estirado» */
function color(p){p=M.max(0,M.min(1,p));return 'rgb('+[235,M.round(205-138*p),M.round(150-100*p)].join(',')+')';}
function flecha(g,x0,y0,x1,y1,gr){var a=M.atan2(y1-y0,x1-x0),l=gr*3.4;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1-M.cos(a)*l*.7,y1-M.sin(a)*l*.7);g.lineWidth=gr;g.stroke();g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-l*M.cos(a-.45),y1-l*M.sin(a-.45));g.lineTo(x1-l*M.cos(a+.45),y1-l*M.sin(a+.45));g.closePath();g.fill();}
function etiqueta(g,x,y,t,s,r,w,h,cl){
  g.font='500 '+M.round(12*r)+'px Barlow,system-ui,sans-serif';var a=g.measureText(t).width,b=g.measureText(s).width,an=M.max(a,b)+14*r,al=32*r;x=M.max(4*r,M.min(w-an-4*r,x));y=M.max(4*r,M.min(h-al-4*r,y));
  g.fillStyle='rgba(12,11,10,.84)';g.beginPath();if(g.roundRect)g.roundRect(x,y,an,al,4*r);else g.rect(x,y,an,al);g.fill();g.fillStyle=cl||'#EB4332';g.fillRect(x,y,3*r,al);
  g.fillStyle='#b9b1a3';g.textBaseline='alphabetic';g.textAlign='left';g.fillText(t,x+8*r,y+13*r);g.fillStyle='#F4EEE2';g.font='600 '+M.round(14.5*r)+'px Oswald,"Arial Narrow",sans-serif';g.fillText(s,x+8*r,y+27.5*r);return [x,y,an,al];
}
function pisa(a,l){return l.some(function(b){return a[0]<b[0]+b[2]+4&&a[0]+a[2]+4>b[0]&&a[1]<b[1]+b[3]+4&&a[1]+a[3]+4>b[1];});}
/* El cuerpo de quien mira, con los kilos que haya añadido en el estudio */
function conLastre(v){var o=cuerpoDe(v.cod);if(v.las)o.las=(o.las||0)+v.las;return o;}
function dibujaFuerzas(v,e,g,w,h){
  var r=v.r||1,o=conLastre(v),f=X.calcula(e.P,o),VP=e.VP,px=function(p){return K3.pantalla(VP,p,w,h);},V=K3.V,cam=e.cam.o;v.fz=f;
  /* línea de la gravedad */
  var c=px(f.c),s=px([f.c[0],e.ysuelo,f.c[2]]);g.save();g.lineCap='round';
  g.strokeStyle='rgba(244,238,226,.55)';g.setLineDash([5*r,5*r]);g.lineWidth=1.6*r;g.beginPath();g.moveTo(c[0],c[1]);g.lineTo(s[0],s[1]);g.stroke();g.setLineDash([]);
  g.beginPath();g.arc(c[0],c[1],6.5*r,0,7);g.fillStyle='#0c0b0a';g.fill();g.lineWidth=2*r;g.strokeStyle='#F4EEE2';g.stroke();g.beginPath();g.moveTo(c[0],c[1]);g.arc(c[0],c[1],6*r,0,M.PI/2);g.moveTo(c[0],c[1]);g.arc(c[0],c[1],6*r,M.PI,M.PI*1.5);g.fillStyle='#F4EEE2';g.fill();
  /* apoyos: cuánto sujeta cada uno */
  f.ap.forEach(function(a){if(a.kg<1)return;var L=.10+.34*a.kg/f.tot,n=V.lar(a.F),d=V.por(a.F,1/M.max(.001,n)),q=px(a.p),z=px(V.mas(a.p,d,-L)),cu=e.P.mat.some(function(m){return /^(barra|barraf|anilla|cuerda)$/.test(m[0]);})&&a.q==='mano'&&a.p[1]>f.c[1];var i=cu?q:z,j=cu?px(V.mas(a.p,d,L)):q;g.strokeStyle=g.fillStyle='#E3B341';flecha(g,i[0],i[1],j[0],j[1],3*r);});
  /* articulaciones */
  var S=X.resumen(f),l=Object.keys(S).filter(function(k){return k!=='tobillo'&&S[k]>=12;}).sort(function(a,b){return S[b]-S[a];}).slice(0,3),mx=M.max(90,o.kg*2.1),puestas=[],P=e.P;
  var arcos=[];
  l.forEach(function(k){
    var j,sd='';if(k==='core')j=E.mezc(P.pel,P.nb,.2);else{var n={hombro:'sh',codo:'el',cadera:'hip',rodilla:'kn'}[k],a=f.n[k+'L'],b=f.n[k+'R'];sd=M.abs(a-b)>6?(a>b?'L':'R'):V.lar(V.res(P[n+'L'],cam))<V.lar(V.res(P[n+'R'],cam))?'L':'R';j=P[n+sd];}
    var q=px(j),p=M.min(1,S[k]/mx),ra=(13+13*p)*r,cl=color(p);g.strokeStyle=g.fillStyle=cl;g.lineWidth=(2.4+2.6*p)*r;g.beginPath();g.arc(q[0],q[1],ra,-2.5,1.5);g.stroke();var en=1.5;g.save();g.translate(q[0]+ra*M.cos(en),q[1]+ra*M.sin(en));g.rotate(en+M.PI/2);g.beginPath();g.moveTo(8*r,0);g.lineTo(-3*r,-6*r);g.lineTo(-3*r,6*r);g.closePath();g.fill();g.restore();
    arcos.push({k:k,q:q,ra:ra,cl:cl});
  });
  /* etiquetas: después de todos los arcos, sin pisar ninguno, y quietas mientras el sitio siga libre */
  var cajas=arcos.map(function(a){return [a.q[0]-a.ra-3*r,a.q[1]-a.ra-3*r,2*a.ra+6*r,2*a.ra+8*r];});v.et=v.et||{};
  arcos.forEach(function(a){
    g.font='500 '+M.round(12*r)+'px Barlow,system-ui,sans-serif';var t=NOMJ[a.k],an=M.max(g.measureText(t).width+14*r,64*r),al=32*r,q=a.q,ra=a.ra+7*r,si=[];
    [0,26,54,86,120].forEach(function(d){d*=r;[[ra+d,-al/2],[-ra-d-an,-al/2],[-an/2,-ra-d-al],[-an/2,ra+d],[ra*.7+d,-ra*.7-d*.7-al],[-ra*.7-d-an,-ra*.7-d*.7-al],[ra*.7+d,ra*.7+d*.7],[-ra*.7-d-an,ra*.7+d*.7]].forEach(function(z){si.push(z);});});
    function caja(z){return [M.max(4*r,M.min(w-an-4*r,q[0]+z[0])),M.max(4*r,M.min(h-al-4*r,q[1]+z[1])),an,al];}function vale(z){return z&&!pisa(caja(z),puestas.concat(cajas));}
    var u=v.et[a.k],z=u!=null&&vale(si[u])?u:-1;for(var i=0;i<si.length&&z<0;i++)if(vale(si[i]))z=i;if(z<0)return;v.et[a.k]=z;var c=caja(si[z]),cx=M.max(c[0],M.min(c[0]+c[2],q[0])),cy=M.max(c[1],M.min(c[1]+c[3],q[1])),di=M.hypot(cx-q[0],cy-q[1]);
    if(di>a.ra+16*r){g.strokeStyle=a.cl;g.globalAlpha=.6;g.lineWidth=1.2*r;g.beginPath();g.moveTo(q[0]+(cx-q[0])*a.ra/di,q[1]+(cy-q[1])*a.ra/di);g.lineTo(cx,cy);g.stroke();g.globalAlpha=1;}
    puestas.push(etiqueta(g,c[0],c[1],t,M.round(S[a.k])+' N·m',r,w,h,a.cl));
  });
  g.restore();
}

/* ---------- Escenario interactivo ---------- */
var IC={pausa:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>',play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>',full:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5v2H6v3zM15 4h5v5h-2V6h-3zM6 15v3h3v2H4v-5zM18 15h2v5h-5v-2h3z"/></svg>',giro:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5c5.5 0 10 2.2 10 5.4 0 2.5-2.8 4.4-6.6 5.1l-.4-2c2.9-.5 5-1.8 5-3.1C20 8.700 16.600 7 12 7S4 8.700 4 10.400c0 1.400 2.300 2.800 5.500 3.200V11l4.500 3.800-4.500 3.800v-2.900C5.200 15.200 2 13.200 2 10.400 2 7.200 6.500 5 12 5z"/></svg>'};
function escenario(cod,o){
  o=o||{};if(!F.existe(cod))return '';
  return '<div class="v3'+(o.cl?' '+o.cl:'')+'" data-v3="'+cod+'"'+(o.fue?' data-fue="1"':'')+'><div class="v3-e">'+(hay()?'<canvas class="v3-c" tabindex="0" role="img" aria-label="Movimiento en 3D. Arrastra para girarlo; con el teclado, flechas."></canvas>':html0(cod,o.asp||1.5))+(o.tag||'')+'<span class="v3-h" aria-hidden="true">'+IC.giro+'Arrastra para girar</span></div>'+
    '<div class="v3-m"><button class="v3-i" data-v="play" aria-label="Pausar">'+IC.pausa+'</button><input class="v3-r" type="range" min="0" max="1000" value="0" aria-label="Punto del movimiento"><button class="v3-i num" data-v="vel" aria-label="Velocidad 1×">1×</button>'+(o.full===false?'':'<button class="v3-i" data-v="full" aria-label="Ver a pantalla completa">'+IC.full+'</button>')+'</div>'+
    '<div class="v3-o" role="group" aria-label="Qué se ve"><button data-v="mus" aria-pressed="true">Músculos</button><button data-v="fue" aria-pressed="'+(o.fue?'true':'false')+'">Fuerzas</button><button data-v="rx" aria-pressed="false">Rayos X</button></div><div class="v3-n" hidden></div></div>';
}
function monta(el){
  if(el._v3||!hay())return;var cv=el.querySelector('.v3-c');if(!cv){var sv=el.querySelector('.v3-e svg.fx');if(!sv)return;cv=document.createElement('canvas');cv.className='v3-c';cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Movimiento en 3D. Arrastra para girarlo.');sv.parentNode.replaceChild(cv,sv);}
  el.classList.add('on');var cod=el.getAttribute('data-v3'),x=F.parte(cod),q=E.cuadro(x[0],x[1]),v=alta({c:cv,cod:cod,id:x[0],toca:1,mece:1,az:q.az,el:q.el,zoom:1,vaz:0}),ra=el.querySelector('.v3-r'),nu=el.querySelector('.v3-n'),P={},dist=0,fue=el.hasAttribute('data-fue'),rx=false,ult=0,tap=0;
  el._v3=v;if(quieto){v.pau=1;v.t=F.MOV[x[0]].v==null?.85:F.MOV[x[0]].v;}
  function boton(){var b=el.querySelector('[data-v=play]');b.innerHTML=v.pau?IC.play:IC.pausa;b.setAttribute('aria-label',v.pau?'Reproducir':'Pausar');}boton();
  v.antes=function(e){if(!v.rap&&M.abs(v.vaz)>.02){v.az+=v.vaz;v.vaz*=.93;}if(rx){e.cuerpos[0].modo=1;e.cuerpos[0].act=E.activos(v.id,x[1]);}};
  v.luego=function(e,g,w,h){if(!v.ra)ra.value=M.round(v.t*1000);if(fue){dibujaFuerzas(v,e,g,w,h);if(performance.now()-ult>180){ult=performance.now();nu.innerHTML=numeros(v);}}};
  v.pon=function(c2){cod=c2;x=F.parte(c2);v.cod=c2;v.id=x[0];el.setAttribute('data-v3',c2);var q2=E.cuadro(x[0],x[1]);v.az=q2.az;v.el=q2.el;v.t0=performance.now();};
  function toco(){v.mece=0;el.classList.add('ya');}
  cv.addEventListener('pointerdown',function(e){P[e.pointerId]=[e.clientX,e.clientY];v.rap=1;v.vaz=0;dist=0;try{cv.setPointerCapture(e.pointerId);}catch(z){}var n=Date.now();if(n-tap<300&&Object.keys(P).length===1){var q3=E.cuadro(x[0],x[1]);v.az=q3.az;v.el=q3.el;v.zoom=1;}tap=n;});
  cv.addEventListener('pointermove',function(e){var a=P[e.pointerId];if(!a)return;var l=Object.keys(P),dx=e.clientX-a[0],dy=e.clientY-a[1];
    if(l.length===1){v.az-=dx*.45;v.vaz=v.vaz*.5-dx*.225;v.el=M.max(-28,M.min(84,v.el+dy*.32));if(M.abs(dx)+M.abs(dy)>1)toco();P[e.pointerId]=[e.clientX,e.clientY];}
    else{P[e.pointerId]=[e.clientX,e.clientY];var p=l.map(function(k){return P[k];}),d=M.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);if(dist)v.zoom=M.max(.7,M.min(3.4,v.zoom*d/dist));dist=d;toco();}v.sucia=1;});
  function sube(e){delete P[e.pointerId];dist=0;if(!Object.keys(P).length)v.rap=0;}cv.addEventListener('pointerup',sube);cv.addEventListener('pointercancel',sube);
  cv.addEventListener('wheel',function(e){if(!e.ctrlKey&&!el.classList.contains('v3-gr'))return;e.preventDefault();v.zoom=M.max(.7,M.min(3.4,v.zoom*M.exp(-e.deltaY*.0016)));toco();},{passive:false});
  cv.addEventListener('keydown',function(e){var k=e.key,d={ArrowLeft:[-9,0],ArrowRight:[9,0],ArrowUp:[0,7],ArrowDown:[0,-7]}[k];if(d){e.preventDefault();v.az+=d[0];v.el=M.max(-28,M.min(84,v.el+d[1]));toco();}else if(k===' '){e.preventDefault();pulsa('play');}});
  ra.addEventListener('input',function(){v.ra=1;v.pau=1;v.t=ra.value/1000;v.sucia=1;boton();});ra.addEventListener('change',function(){v.ra=0;});
  function pulsa(a,b){
    if(a==='play'){if(v.pau){v.pau=0;v.ra=0;v.t0=performance.now();}else v.pau=1;boton();}
    else if(a==='vel'){var t=v.t;v.vel=v.vel===1?.5:v.vel===.5?.25:1;v.t0=performance.now();ponVel(el.querySelector('[data-v=vel]'),v.vel);if(v.pau)pulsa('play');}
    else if(a==='mus'){v.sin=!v.sin;b.setAttribute('aria-pressed',v.sin?'false':'true');}
    else if(a==='rx'){rx=!rx;b.setAttribute('aria-pressed',rx?'true':'false');}
    else if(a==='fue'){fue=!fue;b.setAttribute('aria-pressed',fue?'true':'false');nu.hidden=!fue;if(fue&&v.vel===1&&!v.pau){v.vel=.5;v.t0=performance.now();ponVel(el.querySelector('[data-v=vel]'),.5);}}
    else if(a==='full')estudio(cod,{fue:fue});
    v.sucia=1;
  }
  nu.hidden=!fue;v.pulsa=pulsa;
  el.addEventListener('click',function(e){var b=e.target.closest('[data-v]');if(!b||!el.contains(b))return;e.stopPropagation();e.preventDefault();pulsa(b.getAttribute('data-v'),b);});
}
/* Números en palabras: cuánto hace cada articulación ahora mismo */
function numeros(v){
  var f=v.fz;if(!f)return '';var S=X.resumen(f),l=Object.keys(S).filter(function(k){return k!=='tobillo'&&S[k]>=8;}).sort(function(a,b){return S[b]-S[a];}).slice(0,3),ma=f.ap.filter(function(a){return a.q==='mano';}),km=0;ma.forEach(function(a){km+=a.kg;});
  var h='<dl>'+l.map(function(k){return '<div><dt>'+NOMJ[k]+'</dt><dd class="num">'+M.round(S[k])+'<small> N·m</small></dd></div>';}).join('')+(ma.length&&km>1?'<div><dt>'+(ma.length>1?'Cada mano':'La mano')+'</dt><dd class="num">'+M.round(km/ma.length)+'<small> kg</small></dd></div>':'')+'</dl>';
  if(l.length)h+='<p class="small muted">'+(l[0]==='core'?'El core hace':({hombro:'Cada hombro hace',codo:'Cada codo hace',cadera:'Cada cadera hace',rodilla:'Cada rodilla hace'})[l[0]])+' la fuerza de sujetar <b class="num">'+M.round(kgBrazo(S[l[0]]))+' kg</b> con el brazo estirado. Calculado para '+K.fmtN(f.kg)+' kg y '+cuerpoDe(v.cod).cm+' cm, quieto en ese punto.</p>';
  return h;
}
/* Curva de esfuerzo de todo el recorrido */
function curva(cod,las){
  var x=F.parte(cod),o=conLastre({cod:cod,las:las}),l=[],i,sx=sexo();for(i=0;i<=24;i++)l.push(X.resumen(X.calcula(raiz.KPPose.pose(x[0],x[1],i/24,sx),o)));
  var mx={},d=F.MOV[x[0]];l.forEach(function(r){for(var k in r)mx[k]=M.max(mx[k]||0,r[k]);});return {l:l,mx:mx,o:o,iso:!!d.iso};
}
/* Familias de palancas: del paso más fácil a la posición completa */
var FAM={pl:{n:'plancha',j:'hombro',p:[['tuck','Recogida'],['adv','Recogida avanzada'],['str','Piernas abiertas'],['','Completa']]},fl:{n:'front lever',j:'hombro',p:[['tuck','Recogido'],['adv','Recogido avanzado'],['uni','Una pierna'],['str','Piernas abiertas'],['','Completo']]},bl:{n:'back lever',j:'hombro',p:[['tuck','Recogido'],['adv','Recogido avanzado'],['str','Piernas abiertas'],['','Completo']]},hf:{n:'bandera',j:'core',p:[['tuck','Recogida'],['str','Piernas abiertas'],['','Completa']]}};
function pasoDe(par){var l=(par||'').split(',');return ['tuck','adv','uni','str'].filter(function(x){return l.indexOf(x)>=0;})[0]||'';}
function palancas(cod,kg){
  var x=F.parte(cod),f=FAM[x[0]];if(!f)return null;var o=cuerpoDe(cod);if(kg)o.kg=kg;var resto=x[1].split(',').filter(function(z){return z&&!/^(tuck|adv|uni|str|sub|rem|ice|fle)$/.test(z);}),d=F.MOV[x[0]],t=d.iso?.5:1;
  var l=f.p.map(function(p){var par=[p[0]].concat(resto).filter(Boolean).join(','),r=X.resumen(X.calcula(raiz.KPPose.pose(x[0],par,x[0]==='pl'?.5:t,o.sx),o));return {k:p[0],n:p[1],v:r[f.j],cod:x[0]+':'+par};}),m=l[l.length-1].v;
  l.forEach(function(p){p.p=p.v/m;});return {n:f.n,j:f.j,l:l,yo:pasoDe(x[1]),o:o};
}
/* Tu fuerza en una familia, sacada de lo que has aguantado en cualquiera de sus pasos: lo que pide ese paso entre la parte de tu máximo que
   dice el tiempo (KPFisica.parteDe). Mandan los últimos cuatro meses; si no hay nada, tu mejor marca de siempre */
function fuerzaDe(p,id){
  if(!K||!K.S||!K.EX)return null;var q={},me=[null,null],lim=Date.now()-1204e7;K.EX.forEach(function(e){if(e.measure!=='seconds')return;var x=F.parte(raiz.KPVistas.cod(e.slug)||'');if(x[0]===id&&!/(^|,)una(,|$)/.test(x[1]))q[e.slug]=pasoDe(x[1]);});
  function mira(s,t){var k=q[s.slug];if(k==null||!(s.seconds>=3)||s.load||s.parc)return;var z=p.l.filter(function(y){return y.k===k;})[0];if(!z)return;var fu=z.v/X.parteDe(s.seconds),i=t>=lim?0:1;if(!me[i]||fu>me[i].fu)me[i]={fu:fu,s:Math.round(s.seconds),k:k,n:z.n,t:t};}
  K.S.workouts.forEach(function(w){(w.sets||[]).forEach(function(s){mira(s,w.startedAt);});});if(K.S.open)K.S.open.sets.forEach(function(s){mira(s,Date.now());});return me[0]||me[1];
}
function seg3(t){return t>=60?'más de 60 s':t>=1?'≈ '+M.round(t)+' s':'aún no';}
function palancasHTML(cod,mudo){
  var p=palancas(cod);if(!p)return '';var i=-1;p.l.forEach(function(q,k){if(q.k===p.yo)i=k;});var s=p.l[i+1],u=mudo?null:fuerzaDe(p,F.parte(cod)[0]),m=p.l[p.l.length-1].v,tx='',de=function(q){return q.n.charAt(0).toLowerCase()+q.n.slice(1);};
  if(u){p.l.forEach(function(q){q.t=X.aguanta(q.v/u.fu);if(q.k===u.k)q.t=M.max(q.t,u.s);});var no=p.l.filter(function(q){return q.t<2.5;})[0],si=no?p.l[p.l.indexOf(no)-1]:null,ult=p.l[p.l.length-1];
    tx='<p>Tu mejor marca es de <b class="num">'+u.s+' s</b> en '+de(u)+'. '+(no?'Para '+de(no)+' te falta un <b class="num">'+M.max(1,M.round((no.v/1.03/u.fu-1)*100))+' %</b> de fuerza'+(si?': la tendrás cuando aguantes unos <b class="num">'+M.round(X.aguanta(si.v*1.03/no.v))+' s</b> en '+de(si):'')+'.':'Tienes fuerza para aguantar '+de(ult)+' unos <b class="num">'+M.round(ult.t)+' s</b>.')+'</p>';}
  return '<section class="pal3'+(u?' tu':'')+'"'+(u?' style="--f:'+M.min(100,u.fu/m*100).toFixed(1)+'%"':'')+'><div class="label">Cuánto pide cada paso</div>'+p.l.map(function(q,k){return '<div class="pal3-f'+(k===i?' yo':'')+(u&&q.t<2.5?' no':'')+'"><span>'+q.n+'</span><i style="--p:'+(q.p*100).toFixed(1)+'%"></i><b class="num">'+M.round(q.p*100)+' %</b><small class="num">'+(u?(q.k===u.k?u.s+' s':seg3(q.t)):M.round(q.v)+' N·m')+'</small></div>';}).join('')+(u?'<div class="pal3-t num"><span>Tu fuerza</span></div>':'')+tx+
    '<p class="small muted">'+(u?'La fuerza sale de tu marca y de cuánto se aguanta cerca del máximo. Es una estimación: no cuenta la técnica.':(p.j==='hombro'?'Fuerza que hace cada hombro':'Fuerza que hace el costado')+' con tus '+K.fmtN(p.o.kg)+' kg'+(s?'. De aquí al siguiente paso hay un '+M.round((s.v/p.l[i].v-1)*100)+' % más':'')+'.'+(mudo?'':' Cuando registres segundos en cualquiera de ellos, te digo cuánta fuerza te falta para el siguiente.'))+'</p></section>';
}
/* Figura grande de la portada: se gira con el dedo sin estorbar al pasar la página */
function heroe(host,cod,o){
  if(!hay())return null;var v=host._h,q=E.cuadro.apply(null,F.parte(cod));if(!v){host.innerHTML='<canvas class="v3-c" role="img" aria-label="Movimiento en 3D. Arrastra para girarlo."></canvas>';var c=host.firstChild,P=null;v=host._h=alta({c:c,cod:cod,id:F.parte(cod)[0],mece:1,az:q.az,el:q.el,zoom:1,vaz:0});
    c.addEventListener('pointerdown',function(e){P=[e.clientX,e.clientY];v.rap=1;v.vaz=0;try{c.setPointerCapture(e.pointerId);}catch(z){}});c.addEventListener('pointermove',function(e){if(!P)return;var dx=e.clientX-P[0],dy=e.clientY-P[1];v.az-=dx*.45;v.vaz=v.vaz*.5-dx*.225;v.el=M.max(-20,M.min(70,v.el+dy*.25));v.mece=0;P=[e.clientX,e.clientY];});
    var fin=function(){P=null;v.rap=0;};c.addEventListener('pointerup',fin);c.addEventListener('pointercancel',fin);v.antes=function(){if(!v.rap&&M.abs(v.vaz)>.02){v.az+=v.vaz;v.vaz*=.93;}};}
  else if(v.cod!==cod){v.cod=cod;v.id=F.parte(cod)[0];v.az=q.az;v.el=q.el;v.mece=1;v.t0=performance.now();v.hecho=0;}
  v.ox=o.ox||0;v.oy=o.oy||0;v.zoom=o.zoom||1;v.sexo=o.sexo;return v;
}
/* ---------- Fotos fijas para las tarjetas de compartir ---------- */
function copia(e,w,h){e.w=w;e.h=h;e.tpo=0;e.sombra=true;e.borde=1;var g=K3.dibuja(e);if(!g)return null;var c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(g.c,g.x,g.y,w,h,0,0,w,h);return c;}
function fotoCuerpo(color,az,w,h){if(!hay())return null;var t=tinte(color);return copia(E.cuerpo({act:t.act,col:t.col,az:az,el:5,asp:w/h,sexo:sexo(),res:0,zoom:1,oscuro:1,suelo:false}),w,h);}
function fotoEj(cod,w,h,zoom){if(!hay()||!F.existe(cod))return null;var d=F.MOV[F.parte(cod)[0]];return copia(E.escena(cod,d.v==null?.85:d.v,{asp:w/h,sexo:sexo(),zoom:zoom||1}),w,h);}
/* Guarda peso y altura si tienen sentido */
function medidas(kg,cm){var k=parseFloat(String(kg).replace(',','.')),c=parseInt(cm,10),st=K.S.state;if(k>20&&k<300&&M.abs(k-cuerpoDe('fx:').kg)>.05){st.body=st.body||[];st.body.push({t:Date.now(),kg:M.round(k*10)/10});}if(c>=120&&c<=230)st.aj.alt=c;K.saveState();}
/* ---------- Estudio a pantalla completa ---------- */
function estudio(cod,o){
  o=o||{};if(!hay()){K.toast(porque());return;}var h=document.createElement('div');h.className='es3';h.setAttribute('role','dialog');h.setAttribute('aria-modal','true');h.setAttribute('aria-label','Estudio 3D');
  var n=o.n||nombre(cod);h.innerHTML='<div class="es3-c"><div class="grow"><b>'+esc(n)+'</b></div><button class="btn sm ghost" data-es="x">Cerrar</button></div>'+escenario(cod,{cl:'v3-gr',full:false,fue:o.fue!==false})+'<div class="es3-p">'+panel(cod)+'</div>';
  document.body.appendChild(h);document.documentElement.classList.add('es3-on');anima(h);var v=h.querySelector('.v3')._v3;
  function cierra(){h.remove();document.documentElement.classList.remove('es3-on');document.removeEventListener('keydown',tecla,true);}
  function tecla(e){if(e.key==='Escape'){e.stopPropagation();cierra();}}document.addEventListener('keydown',tecla,true);h._cierra=cierra;
  h.addEventListener('click',function(e){var b=e.target.closest('[data-es]');if(!b)return;var a=b.getAttribute('data-es');if(a==='x')cierra();else if(a==='med'){var o2=cuerpoDe(cod);b.outerHTML='<section class="med3 two"><div class="field"><label for="m3-kg">Peso (kg)</label><input class="input num" id="m3-kg" inputmode="decimal" value="'+K.fmtN(o2.kg)+'"></div><div class="field"><label for="m3-cm">Altura (cm)</label><input class="input num" id="m3-cm" inputmode="numeric" value="'+o2.cm+'"></div></section>';h.querySelector('#m3-kg').focus();}else if(a==='paso'){cod=b.getAttribute('data-c');v.pon(cod);h.querySelector('.es3-c b').textContent=nombre(cod);h.querySelector('.es3-p').innerHTML=panel(cod,v.las);}});
  /* añadir peso: los números y las flechas cambian mientras se arrastra; la curva, al soltar */
  h.addEventListener('input',function(e){if(e.target.id!=='las3')return;v.las=+e.target.value;v.sucia=1;h.querySelector('.las3 output').textContent='+'+v.las+' kg';var f=h.querySelector('.v3 [data-v=fue]');if(f&&f.getAttribute('aria-pressed')!=='true')f.click();});
  h.addEventListener('change',function(e){if(e.target.id==='m3-kg'||e.target.id==='m3-cm'){medidas(h.querySelector('#m3-kg').value,h.querySelector('#m3-cm').value);v.sucia=1;return;}if(e.target.id!=='las3')return;var p=h.querySelector('.es3-p'),t=p.scrollTop;p.innerHTML=panel(cod,v.las);p.scrollTop=t;var n=h.querySelector('#las3');if(n)n.focus({preventScroll:true});});
  return h;
}
function cerrarEstudio(){var h=document.querySelector('.es3');if(h){h._cierra();return true;}return false;}
function nombre(cod){var x=F.parte(cod),f=FAM[x[0]];if(f){var p=f.p.filter(function(q){return q[0]===pasoDe(x[1]);})[0];return ({pl:'Plancha',fl:'Front lever',bl:'Back lever',hf:'Bandera'})[x[0]]+(p&&p[0]?': '+p[1].toLowerCase():' '+(p?p[1].toLowerCase():''));}var s=raiz.PATRON&&Object.keys(raiz.PATRON).filter(function(k){return raiz.PATRON[k].split('|')[0]===cod;})[0];return s&&K.spoken?K.spoken(s):'Estudio 3D';}
function panel(cod,las){
  var c=curva(cod,las),l=Object.keys(c.mx).filter(function(k){return k!=='tobillo'&&c.mx[k]>=10;}).sort(function(a,b){return c.mx[b]-c.mx[a];}).slice(0,3),h='',W=300,H=92,m=M.max.apply(null,l.map(function(k){return c.mx[k];}).concat([40])),col=['#EB4332','#E3B341','#8fb0c9'];
  if(!c.iso&&l.length){var tope=0;c.l.forEach(function(r,i){if(r[l[0]]>c.l[tope][l[0]])tope=i;});var pc=M.round(tope/24*100);
    h+='<section><div class="label">Dónde cuesta más</div><svg class="cur3" viewBox="0 0 '+W+' '+(H+4)+'" role="img" aria-label="Esfuerzo a lo largo del recorrido">'+l.map(function(k,i){return '<path d="M'+c.l.map(function(r,j){return (j*W/24).toFixed(1)+' '+(H-r[k]/m*(H-12)).toFixed(1);}).join('L')+'" stroke="'+col[i]+'"/>';}).join('')+'<circle cx="'+(tope*W/24).toFixed(1)+'" cy="'+(H-c.l[tope][l[0]]/m*(H-12)).toFixed(1)+'" r="4.500" fill="'+col[0]+'"/></svg><div class="ley3">'+l.map(function(k,i){return '<span><i style="background:'+col[i]+'"></i>'+NOMJ[k]+' <b class="num">'+M.round(c.mx[k])+' N·m</b></span>';}).join('')+'</div><p class="small muted">De izquierda a derecha, el recorrido entero. El '+NOMJ[l[0]].toLowerCase().replace('abdomen y lumbar','tronco')+' llega a su máximo '+(pc<12?'justo al empezar':pc>88?'al final del recorrido':'al '+pc+' % del recorrido')+'.</p></section>';}
  var p=palancas(cod);if(p)h+='<section><div class="label">Cambia de paso</div><div class="pas3">'+p.l.map(function(q){return '<button data-es="paso" data-c="'+q.cod+'" aria-pressed="'+(q.k===p.yo)+'"><b class="num">'+M.round(q.p*100)+' %</b><span>'+q.n+'</span></button>';}).join('')+'</div></section>';
  h+='<section class="las3"><label for="las3" class="label">Y si le añades peso</label><output class="num" for="las3">+'+(las||0)+' kg</output><input id="las3" class="v3-r" type="range" min="0" max="60" step="1" value="'+(las||0)+'"></section>';
  if(raiz.KPRA&&raiz.KPRA.puede())h+='<button class="btn" data-rav="'+cod+'" data-n="'+esc(nombre(cod))+'">Ponerlo delante de ti, a tamaño real</button>';
  return h+'<button class="btn sm ghost" data-es="med" style="align-self:flex-start">Cambiar mi peso y altura</button>';
}
F.html=html;F.anima=anima;
raiz.KPVisor={porque:porque,fuerzaDe:fuerzaDe,ponVel:ponVel,cicla:cicla,medidas:medidas,fotoCuerpo:fotoCuerpo,fotoEj:fotoEj,heroe:heroe,IC:IC,flecha:flecha,dibujaFuerzas:dibujaFuerzas,numeros:numeros,nombre:nombre,siluetas:siluetas,giratorio:giratorio,tinte:tinte,M32:M32,inicia:function(k){K=k;esc=k.esc;$=k.$;},hay:hay,carga:carga,anima:anima,escenario:escenario,estudio:estudio,cerrarEstudio:cerrarEstudio,mini3:mini3,palancas:palancas,palancasHTML:palancasHTML,curva:curva,apaga:apaga,enciende:enciende,alta:alta,pinta:pinta,cuerpoDe:cuerpoDe,kgBrazo:kgBrazo,sexo:sexo,quiere:quiere,etiqueta:etiqueta,_q:function(){return Q;},_vig:function(ts){vigila(ts);},_v:function(){return vivas;}};
})(window);
