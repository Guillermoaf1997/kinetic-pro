/* Kinetic Pro 4 · combos en 3D, la pantalla.
   Montas una secuencia, el atleta la hace seguida con sus enlaces, ves cuánta fuerza pide cada momento y hasta dónde llegarías hoy, y la mandas
   en vídeo o con un enlace que se abre en cualquier móvil. El motor está en js/combo3d.js. */
(function(raiz){
'use strict';
var M=Math,K=null,esc,C=raiz.KPCombo3D,E=raiz.KPEscena,K3=raiz.KP3D,F=raiz.KPFigura,BASE='https://guillermoaf1997.github.io/kinetic-pro/',w=null;
function V3(){return raiz.KPVisor;}
function $1(s){return w.h.querySelector(s);}
function limpia(n){return raiz.KPRetos.limpia(n);}
function nombreLibre(n){return String(n||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e<>"&{}\\]/g,'').replace(/\s+/g,' ').trim().slice(0,32);}
/* ---------- Guardados: viajan con los ajustes, así que están en todos tus aparatos ---------- */
function mios(){var a=K.S.state&&K.S.state.aj;return a&&Array.isArray(a.cmb)?a.cmb.map(function(x){var o=x&&C.lee(x.c);return o?Object.assign({},x,{c:C.texto(o),n:nombreLibre(x.n)||'Mi combo'}):null;}).filter(Boolean):[];}
function guarda(n,c,ok){var m=mios(),a=m.filter(function(x){return x.c===c;})[0],l=m.filter(function(x){return x.c!==c&&x.n!==n;}),y={n:n,c:c,t:Date.now()};if(ok||a&&a.ok)y.ok=ok||a.ok;l.unshift(y);K.S.state.aj.cmb=l.slice(0,24);K.saveState();}
function olvida(c){K.S.state.aj.cmb=mios().filter(function(x){return x.c!==c;});K.saveState();}
/* vio = lo ha hecho delante de la cámara */
function enlace(o,n,de,vio){return BASE+'?combo='+C.texto(o)+(n?'&n='+encodeURIComponent(n):'')+(de?'&de='+encodeURIComponent(de):'')+(vio?'&v=1':'');}

/* El ejercicio del catálogo con el que se prepara cada elemento */
var HSPU='flexiones-de-pino-libre-handstand-push-up-hspu',PINO='pino-libre-handstand-hold',LSIT='l-sit-en-suelo-paralelas',Q={q1:'tuck-planche-en-suelo-paralelas',q2:'advanced-tuck-planche',q3:'straddle-planche-en-suelo-paralelas',q4:'full-planche-en-paralelas-suelo'},FK={f1:'tuck-front-lever',f2:'advanced-tuck-front-lever',f3:'single-leg-straddle-front-lever',f4:'front-lever-completo-full-front-lever',k1:'tuck-back-lever',k2:'advanced-tuck-back-lever',k3:'single-leg-straddle-back-lever',k4:'back-lever-completo'};
var SLUG={b:Object.assign({dm:'dominadas-pronas-clasicas-pull-ups',dx:'dominadas-explosivas-al-abdomen-waist-to-bar',mu:'muscle-up-estricto-en-barra',po:'pull-overs-estrictos-en-barra-alta',fb:'fondos-en-barra-recta',tb:'toques-de-pies-a-la-barra-toes-to-bar',lc:LSIT,lm:'limpiaparabrisas-colgado-en-barra-windshield-wipers',sc:'skin-the-cat-dinamico-en-barra-alta',fs:'elevaciones-completas-desde-cuelgue-a-front-lever',ft:'remos-en-tuck-front-lever-en-barra',fr:'remos-en-full-front-lever',ba:'balanceo-controlado-en-barra-kipping-swing-basico',g3:'giro-de-180-360-en-barra-bar-spin-360-spin',g7:'720-spin-colgado-desprendido'},FK),
  a:Object.assign({},FK,{dm:'dominadas-en-anillas-neutras-giratorias',mu:'muscle-ups-en-anillas-estrictos',fd:'fondos-en-anillas',hp:'flexiones-en-pino-en-anillas-pies-en-correas',ls:'l-sit-en-anillas',lt:LSIT,sc:'skin-the-cat-dinamico-en-anillas',f4:'front-lever-en-anillas',k4:'back-lever-en-anillas',q1:Q.q1,q3:Q.q3,q4:'full-planche-en-anillas',ml:'full-maltese-en-paralelas-suelo-anillas',hs:PINO,cz:'iron-cross-cruz-de-hierro-en-anillas'}),
  p:Object.assign({fd:'fondos-en-barras-paralelas-libres',hp:HSPU,pf:'fondos-en-full-planche',lt:LSIT,ls:LSIT,vs:'v-sit-en-paralelas',hs:PINO},Q),s:Object.assign({fx:'flexiones-estandar-neutras-en-suelo',ln:'lean-planche-inclinacion-de-plancha',hp:HSPU,pf:'flexiones-en-full-planche',lt:LSIT,ls:LSIT,cr:'crow-pose-posicion-del-cuervo',hs:PINO,pr:'press-de-pino-desde-parado-en-straddle-straddle-press-to-handstand'},Q)};
/* Entrenarlo por partes: cada pieza una vez, con las series y los números que te tocan hoy. Si tu fuerza no llega a un estático, se entrena el paso
   más duro que sí puedes aguantar: es el que te lleva hasta él */
var PASO={fl:{tuck:FK.f1,adv:FK.f2,uni:FK.f2,str:FK.f3,'':FK.f4},bl:{tuck:FK.k1,adv:FK.k2,str:FK.k3,'':FK.k4},pl:{tuck:Q.q1,adv:Q.q2,str:Q.q3,'':Q.q4}};
function piezas(o){
  var ya={},l=[];o.el.forEach(function(e){
    var s=SLUG[o.ap][e.k],cod=C.EL[o.ap][e.k][1],est=C.EL[o.ap][e.k][2]==='s',id=cod.split(':')[0],seg=M.min(e.v,8);if(!s||!K.EXMAP[s])return;
    if(est&&PASO[id]){var p=V3().palancas(cod),u=p&&V3().fuerzaDe(p,id);if(u){var t=p.l.map(function(q){return raiz.KPFisica.aguanta(q.v/u.fu);}),i=-1;p.l.forEach(function(q,k){if(q.k===p.yo)i=k;});while(i>0&&t[i]<5)i--;if(i>=0){s=PASO[id][p.l[i].k]||s;seg=M.max(3,M.min(20,M.round(t[i]*.65)));}}}
    if(ya[s])return;ya[s]=1;var it=K.newItem(s);if(K.exMeasure(s)==='seconds'){it.sets=4;it.rest=120;it.seconds=seg;}l.push(it);});
  return l;
}

/* ---------- Dibujo ---------- */
function cuadro(c,t){var p=C.centro(c,t),b=c.o.ap==='s'?1.02:1.2,a=.62;return {su:c.su||0,l:[[p[0]-a,p[1]-b,p[2]-a,0],[p[0]+a,p[1]+b,p[2]+a,0],[p[0]-a,p[1]-b,p[2]+a,0],[p[0]+a,p[1]+b,p[2]-a,0]],az:-52,el:9};}
var ACT={};function activa(cod){if(!ACT[cod]){var x=F.parte(cod);ACT[cod]=E.activos(x[0],x[1]);}return ACT[cod];}
function escena(c,t,o){
  var sx=V3().sexo(),P=C.pose(c,t,sx),q=cuadro(c,t),d=C.donde(c,t),k=C.dato(c.o,c.o.el[d.i]).c,cam=E.camara(q,o.az,o.el==null?q.el:o.el,o.asp||1,o.zoom||1,o.fov),x=cam.c,act=E.pulso(activa(k),1,1);
  if(d.e)for(var m in act)act[m]*=.55;
  return {cuerpos:[{P:P,sexo:sx,act:act}],piezas:E.piezas(P,0).concat(E.pelo(P,sx)),cam:cam,cen:[x[0],M.max(.6,x[1]-.1),x[2]],ysuelo:0,rsuelo:M.max(2.2,cam.d*.8),radio:1.9,P:P,q:q,d:d};
}
function cuadroA(v,ts){
  var c=v.c,b=c.getBoundingClientRect(),r=M.min(V3()._q().dpr,raiz.devicePixelRatio||1),W=M.round(b.width*r),H=M.round(b.height*r);if(b.width<4||b.bottom<-40||b.top>innerHeight+40)return false;var k=M.min(1,1500/M.max(W,H));W=M.max(8,M.round(W*k));H=M.max(8,M.round(H*k));if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
  var dt=v.ua?M.min(.1,(ts-v.ua)/1000):0;v.ua=ts;if(!v.pau){v.i+=dt*v.vel;if(v.i>=v.cb.T)v.i=0;}
  if(!v.rap&&M.abs(v.vaz||0)>.02){v.az+=v.vaz;v.vaz*=.93;}if(v.mece&&!v.pau)v.az+=dt*3.2;
  var e=escena(v.cb,v.i,{az:v.az,el:v.el,zoom:v.zoom,asp:W/H});e.w=W;e.h=H;e.tpo=ts/1000;e.sombra=V3()._q().sombra;e.borde=0;var g=K3.dibuja(e);if(!g)return false;
  v.g.clearRect(0,0,W,H);v.g.drawImage(g.c,g.x,g.y,W,H,0,0,W,H);v.r=r*k;if(v.fue){v.cod='cad:';V3().dibujaFuerzas(v,e,v.g,W,H);}if(v.luego)v.luego(e.d);return true;
}

/* ---------- Ventana ---------- */
/* o = {c: texto del combo, n: nombre, de: quién lo manda} */
function abre(o){
  o=o||{};if(!V3().hay()){V3().carga().then(function(ok){if(ok)abre(o);else K.toast('Este aparato no puede mostrar el 3D');});return;}
  if(w)cierra();var m=mios(),ini=o.c?o:m[0]?{c:m[0].c,n:m[0].n}:{c:C.HECHOS[1][1],n:C.HECHOS[1][0]},h=document.createElement('div'),antes=document.activeElement;
  h.className='es3 cb3';h.setAttribute('role','dialog');h.setAttribute('aria-modal','true');h.setAttribute('aria-label','Combos en 3D');
  h.innerHTML='<div class="es3-c"><div class="grow"><b class="cb3-t"></b><span class="small muted num cb3-s"></span></div><button class="btn sm ghost" data-cb="x">Cerrar</button></div>'+
    '<div class="v3 v3-gr on"><div class="v3-e"><canvas class="v3-c" tabindex="0" role="img" aria-label="Tu combo en 3D. Arrastra para girarlo."></canvas><div class="cb3-a" aria-hidden="true"></div><span class="v3-h" aria-hidden="true">'+V3().IC.giro+'Arrastra para girar</span></div>'+
    '<div class="v3-m"><button class="v3-i" data-cb="play" aria-label="Pausar">'+V3().IC.pausa+'</button><div class="se3-t"><input class="v3-r" type="range" min="0" max="1000" value="0" aria-label="Momento del combo"><span class="cb3-ma" aria-hidden="true"></span></div><button class="v3-i num" data-cb="vel" aria-label="Velocidad 1×">1×</button><button class="v3-i" data-cb="fue" aria-pressed="false" aria-label="Ver las fuerzas">'+'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div><div class="es3-p"></div>';
  document.body.appendChild(h);document.documentElement.classList.add('es3-on');
  w={h:h,o:C.lee(ini.c)||C.lee(C.HECHOS[1][1]),n:nombreLibre(ini.n),de:limpia(o.de),sel:-1,modo:o.de?'ver':'',pa:'',vis:o.vis||null,vio:o.vio||0,reto:o.reto||null};w.tv=w.vis?C.texto(w.o):'';
  var cv=h.querySelector('.v3-c'),ra=h.querySelector('.v3-r'),v=w.v=V3().alta({c:cv,cb:C.monta(w.o),i:0,vel:1,az:-52,el:9,zoom:1,vaz:0,toca:1,mece:1,propia:cuadroA}),P={},dist=0;
  v.luego=function(d){if(!w)return;if(!v.ra)ra.value=M.round(v.i/v.cb.T*1000);rotulo(d);};
  cv.addEventListener('pointerdown',function(e){P[e.pointerId]=[e.clientX,e.clientY];v.rap=1;v.vaz=0;dist=0;try{cv.setPointerCapture(e.pointerId);}catch(z){}});
  cv.addEventListener('pointermove',function(e){var a=P[e.pointerId];if(!a)return;var l=Object.keys(P),dx=e.clientX-a[0],dy=e.clientY-a[1];P[e.pointerId]=[e.clientX,e.clientY];v.mece=0;h.querySelector('.v3').classList.add('ya');if(l.length===1){v.az-=dx*.45;v.vaz=v.vaz*.5-dx*.225;v.el=M.max(-20,M.min(84,v.el+dy*.32));}else{var p=l.map(function(k){return P[k];}),d=M.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);if(dist)v.zoom=M.max(.6,M.min(3,v.zoom*d/dist));dist=d;}});
  function suelta(e){delete P[e.pointerId];dist=0;if(!Object.keys(P).length)v.rap=0;}cv.addEventListener('pointerup',suelta);cv.addEventListener('pointercancel',suelta);
  cv.addEventListener('wheel',function(e){e.preventDefault();v.zoom=M.max(.6,M.min(3,v.zoom*M.exp(-e.deltaY*.0016)));},{passive:false});
  cv.addEventListener('keydown',function(e){var d={ArrowLeft:[-9,0],ArrowRight:[9,0],ArrowUp:[0,7],ArrowDown:[0,-7]}[e.key];if(d){e.preventDefault();v.mece=0;v.az+=d[0];v.el=M.max(-20,M.min(84,v.el+d[1]));}else if(e.key===' '){e.preventDefault();pausa(!v.pau);}});
  ra.addEventListener('input',function(){v.ra=1;v.i=ra.value/1000*v.cb.T*.9999;pausa(true);});ra.addEventListener('change',function(){v.ra=0;});
  function tecla(e){if(e.key==='Escape'&&!document.querySelector('#modal>*')){e.stopPropagation();cierra();}}document.addEventListener('keydown',tecla,true);
  h._cierra=function(){document.removeEventListener('keydown',tecla,true);h.remove();if(w&&w.h===h)w=null;if(!document.querySelector('.es3'))document.documentElement.classList.remove('es3-on');if(K.listo())K.render();if(antes&&antes.isConnected&&antes.focus)antes.focus({preventScroll:true});};
  h.addEventListener('click',function(e){var b=e.target.closest('[data-cb]');if(!b||b.disabled)return;e.stopPropagation();pulsa(b.getAttribute('data-cb'),b);});
  pinta();cambia(0,true);if(raiz.matchMedia&&raiz.matchMedia('(prefers-reduced-motion: reduce)').matches){v.mece=0;v.i=v.cb.el[0].t0+.3;pausa(true);}return h;
}
function cierra(){if(w)w.h._cierra();}
function pausa(x){w.v.pau=x;var b=$1('[data-cb=play]');b.innerHTML=x?V3().IC.play:V3().IC.pausa;b.setAttribute('aria-label',x?'Reproducir':'Pausar');}
function letrero(o,d){if(d.e===2)return '';if(d.e)return '<span>'+C.paso(o,d.i)+'</span>';var e=o.el[d.i],x=C.dato(o,e);return '<b>'+x.n+'</b><i class="num">'+(x.t==='s'?d.s+' s':x.t==='n'?d.rep+' de '+e.v:'')+'</i>';}
/* Qué está haciendo ahora, encima del 3D, y la fila que toca marcada */
function rotulo(d){
  var k=d.i+'|'+d.e+'|'+d.rep+'|'+d.s;if(w.ur===k)return;w.ur=k;
  $1('.cb3-a').innerHTML=letrero(w.o,d);
  w.h.querySelectorAll('.cb3-i').forEach(function(li,i){li.classList.toggle('ya',i===d.i&&d.e!==2);});
}
/* Algo ha cambiado: se vuelve a montar y se enseña desde el elemento tocado */
function cambia(i,primera){
  var v=w.v;w.tx=C.texto(w.o);v.cb=C.monta(w.o);w.ur=null;var x=v.cb.el[M.max(0,M.min(v.cb.el.length-1,i))];v.i=primera?0:M.max(0,x.t0-.9);if(!primera)pausa(false);
  $1('.cb3-ma').innerHTML=v.cb.el.map(function(q){return '<i style="left:'+(q.t0/v.cb.T*100).toFixed(1)+'%;width:'+((q.t1-q.t0)/v.cb.T*100).toFixed(1)+'%"></i>';}).join('');
  cabeza();clearTimeout(w.tf);w.tf=setTimeout(function(){if(w)curva();},primera?250:120);
}
function cabeza(){$1('.cb3-t').textContent=w.n||'Tu combo';$1('.cb3-s').textContent=C.AP[w.o.ap].n+' · '+M.round(w.v.cb.T)+' s · dificultad '+K.fmtN(C.dureza(w.o));}

/* ---------- Panel ---------- */
function pinta(){
  var p=$1('.es3-p'),h='';
  if(w.pa==='pon'){p.innerHTML=elige();p.scrollTop=0;minis();return;}
  if(w.pa==='nuevo'){p.innerHTML='<section><div class="row"><h3 class="grow">¿Dónde lo montas?</h3><button class="btn sm ghost" data-cb="vuelve">Volver</button></div><div class="cb3-ap">'+Object.keys(C.AP).map(function(a){return '<button class="btn" data-cb="ap" data-v="'+a+'">'+C.AP[a].n+'</button>';}).join('')+'</div></section>';return;}
  if(w.modo==='ver')h+='<section class="cb3-de"><h2>'+esc(w.de)+(w.vio?' ha hecho este combo':' te manda un combo')+'</h2><p>'+(w.vio?'Lo ha hecho delante de la cámara y la app lo ha reconocido. ':'')+'Gíralo, frénalo y mira cuánta fuerza pide. Si te ves, cámbialo y devuélveselo.</p>'+(camara()?'<button class="btn primary big" data-cb="hazlo">Hacerlo delante de la cámara</button><button class="btn big" data-cb="mio">Hacerlo mío y cambiarlo</button>':'<button class="btn primary big" data-cb="mio">Hacerlo mío</button>')+'</section>';
  if(w.vis&&C.texto(w.o)===w.tv)h+=visto();
  h+='<section><ol class="cb3-l">'+w.o.el.map(fila).join('')+'</ol>'+(w.o.el.length<C.MAX?'<button class="btn" data-cb="anade">Añadir elemento</button>':'')+'</section><section class="cb3-f"></section>';
  h+='<section class="cb3-g">'+(w.pa==='guarda'?'<div class="field"><label for="cb-n">Ponle nombre</label><input class="input" id="cb-n" maxlength="32" autocomplete="off" value="'+esc(w.n)+'" placeholder="Mi combo"></div><div class="two"><button class="btn primary" data-cb="guarda">Guardar</button><button class="btn" data-cb="vuelve">Cancelar</button></div>':
    w.pa==='manda'?'<button class="btn primary big" data-cb="video">Compartir en vídeo</button><button class="btn big" data-cb="enlace">Mandar un enlace</button>'+(raiz.KPRA.puede()?'<button class="btn big" data-cb="real">Ponerlo delante de ti</button>':'')+'<p class="small muted">Con el enlace, quien lo reciba lo ve en 3D en su móvil, lo gira y lo puede cambiar. Sin instalar nada.'+(raiz.KPRA.puede()?' O ponlo en tu parque con la cámara, a tamaño real, y grábalo.':'')+'</p>':
    '<div class="two"><button class="btn primary" data-cb="comparte">Compartir</button><button class="btn" data-cb="nombre">'+(guardado()?'Guardado':'Guardar')+'</button></div>'+(w.modo==='ver'?'':(camara()?'<button class="btn" data-cb="hazlo">Hazlo delante de la cámara</button>':'')+'<button class="btn" data-cb="partes">Entrenar las piezas</button>'+(hecho()?'<p class="cb3-ok">Sacado el '+K.fmtDate(hecho())+'</p>':'<button class="btn ghost" data-cb="sacado">Lo he sacado</button>')))+'</section>';
  var m=mios();h+='<section><div class="row"><div class="label grow">Otros combos</div><button class="btn sm ghost" data-cb="nuevo">Empezar de cero</button></div><div class="cb3-o">'+m.map(function(x){return otro(x.n,x.c,true);}).join('')+C.HECHOS.map(function(x){return otro(x[0],x[1]);}).join('')+'</div></section>';
  p.innerHTML=h;if(w.cur)$1('.cb3-f').innerHTML=w.cur;minis();
}
/* ¿Has hecho el combo que te mandaron? Mismos elementos en el mismo orden, aunque metas otros por medio, y al menos lo mismo de cada uno */
function compara(o,l){
  var i=0,f=[],n=0;o.el.forEach(function(e){var j=i,x=C.dato(o,e);while(j<l.length&&l[j].k!==e.k)j++;if(j<l.length){i=j+1;if(x.t!=='u'&&l[j].v<e.v){f.push(x.n.toLowerCase()+' hasta '+(x.t==='s'?e.v+' s':e.v));}else n++;}else f.push(x.n.toLowerCase()+(x.t==='u'?'':' '+(x.t==='s'?e.v+' s':'× '+e.v)));});
  return {n:n,de:o.el.length,f:f};
}
/* Lo que ha reconocido la cámara, con los segundos de verdad y lo limpia que ha ido cada figura */
var TIN=['#7FC26B','#E3B341','#FF8A65','#EB4332'];
function visto(){
  var l=w.vis,s=0,li=0;l.forEach(function(x){if(x.seg){s+=x.seg;li+=x.lim||0;}});
  var rt=w.reto&&compara(C.lee(w.reto.t),l);
  return '<section class="cb3-vi"><h2>Lo has hecho</h2>'+(rt?'<p class="cb3-rt">'+(rt.f.length?'Del combo de '+esc(w.reto.de)+' te salen <b class="num">'+rt.n+' de '+rt.de+'</b>. Te falta: '+rt.f.map(esc).join(', ')+'.':'Has hecho entero el combo de '+esc(w.reto.de)+'. Devuélveselo.')+'</p>':'')+'<p>'+(l.length===1?'He reconocido un elemento':'He reconocido '+l.length+' elementos seguidos')+(s>=1?', con <b class="num">'+K.fmtN(M.round(s*10)/10)+' s</b> aguantando'+(l.some(function(x){return x.lim!=null;})?li>=s-.1?', siempre con la línea limpia':', <b class="num">'+K.fmtN(M.round(li*10)/10)+'</b> con la línea limpia':''):'')+'. Si algo no cuadra, cámbialo abajo.</p><ul>'+l.filter(function(x){return x.seg;}).map(function(x){var n=x.g==null?-1:raiz.KPContador.nivel(x.g);return '<li><b>'+esc(x.n)+'</b><span class="num">'+K.fmtN(M.round(x.seg*10)/10)+' s</span><span class="num" style="color:'+(n<0?'var(--muted)':TIN[n])+'">'+(n<0?'':x.g+'° '+(n?'de desvío':'línea limpia'))+'</span></li>';}).join('')+'</ul></section>';
}
/* Hacerlo de verdad: la cámara lo lee y vuelve aquí con lo que ha visto */
function camara(){return !!(raiz.KPCamara&&raiz.KPLector&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);}
function hazlo(ap,reto){
  if(K.S.open){K.toast('Termina primero el entreno en curso');return;}
  function va(a){K.closeModal();cierra();raiz.KPCamara.directa({ap:a,fin:function(r){var d=new Date();V3().carga().then(function(ok){if(!ok){K.toast('Combo reconocido: '+r.l.map(function(x){return x.n;}).join(', '));return;}abre({c:r.t,n:'Combo del '+d.getDate()+' de '+d.toLocaleDateString('es-ES',{month:'long'}),vis:r.l,reto:reto&&reto.t.charAt(0)===a?reto:null});raiz.KPVistas.confeti(w.h);K.vib([60,60,60,60,240]);K.fanfarria();});}});}
  K.modal('<div class="sh"><h3 class="grow">Tu combo, delante de la cámara</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p>Hazlo seguido y la app va diciendo lo que reconoce: palancas, planchas, pino, L-sit, muscle-ups, dominadas, fondos, giros… con sus segundos.</p><ul class="pasos"><li><b>Apoya el móvil de lado</b>, en horizontal, a unos 3 metros.</li><li><b>Ponte de perfil</b>, un poco en diagonal para que el poste no te tape, y comprueba que cabes entero también colgado o en el pino.</li><li><b>No toques nada.</b> Cuando pares unos segundos, se guarda solo.</li></ul><div class="label">¿Dónde lo haces?</div><div class="cb3-ap">'+Object.keys(C.AP).map(function(a){return '<button class="btn'+(a===ap?' primary':'')+'" data-va="'+a+'">'+C.AP[a].n+'</button>';}).join('')+'</div><p class="small muted">La imagen se analiza dentro del móvil. No se graba ni se envía a ningún sitio.</p></div>',{label:'Hacer un combo delante de la cámara'});
  K.$('modal').querySelectorAll('[data-va]').forEach(function(b){b.onclick=function(){va(b.getAttribute('data-va'));};});
}
function hecho(){var t=C.texto(w.o),l=mios().filter(function(x){return x.c===t&&x.ok;});return l.length?l[0].ok:0;}
function guardado(){var t=C.texto(w.o);return mios().some(function(x){return x.c===t;});}
function otro(n,c,mio){var o=C.lee(c),yo=c===C.texto(w.o);return '<button data-cb="otro" data-c="'+c+'" data-n="'+esc(n)+'"'+(yo?' aria-current="true"':'')+'><b>'+esc(n)+'</b><span class="num">'+C.AP[o.ap].n+' · '+K.fmtN(C.dureza(o))+(mio?' · tuyo':'')+'</span></button>';}
function fila(e,i){
  var x=C.dato(w.o,e),p=C.paso(w.o,i),s=w.sel===i,n=w.o.el.length;
  return (p?'<li class="cb3-e">'+p+'</li>':'')+'<li class="cb3-i'+(s?' sel':'')+'"><div class="cb3-r"><button class="cb3-n" data-cb="sel" data-i="'+i+'" aria-expanded="'+s+'">'+th(x.c)+'<span>'+esc(x.n)+'</span></button>'+
    (x.t==='u'?'':'<span class="cb3-v"><button data-cb="menos" data-i="'+i+'" aria-label="Quitar '+(x.t==='s'?'un segundo':'una repetición')+' a '+esc(x.n)+'">−</button><b class="num">'+C.valor(w.o,e)+'</b><button data-cb="mas" data-i="'+i+'" aria-label="Añadir '+(x.t==='s'?'un segundo':'una repetición')+' a '+esc(x.n)+'">+</button></span>')+'</div>'+
    (s?'<div class="cb3-m"><button class="btn sm" data-cb="sube" data-i="'+i+'"'+(i?'':' disabled')+'>Antes</button><button class="btn sm" data-cb="baja" data-i="'+i+'"'+(i<n-1?'':' disabled')+'>Después</button><button class="btn sm ghost" data-cb="quita" data-i="'+i+'"'+(n>1?'':' disabled')+'>Quitar</button></div>':'')+'</li>';
}
/* Miniaturas: se dibujan de una en una para no parar el 3D */
function th(cod){return '<i class="cb3-h" data-h3="'+cod+'" aria-hidden="true"></i>';}
function minis(){
  if(!w)return;clearTimeout(w.tm);var l=[].slice.call(w.h.querySelectorAll('[data-h3]'));(function sig(){if(!w||!l.length)return;var e=l.shift(),c=null;if(e.isConnected){try{c=V3().mini3(e.getAttribute('data-h3'),96);}catch(x){}e.removeAttribute('data-h3');if(c)e.appendChild(c);}w.tm=setTimeout(sig,e&&c&&c._ya?0:16);})();
}
function elige(){
  var l=C.EL[w.o.ap],g={},or=[];Object.keys(l).forEach(function(k){var x=l[k];if(!g[x[7]]){g[x[7]]=[];or.push(x[7]);}g[x[7]].push([k,x]);});
  return '<section><div class="row cb3-ca"><h3 class="grow">Añadir en '+C.AP[w.o.ap].n.toLowerCase()+'</h3><button class="btn sm primary" data-cb="vuelve">Listo</button></div>'+or.map(function(n){return '<div class="label">'+n+'</div><div class="cb3-pi">'+g[n].map(function(z){return '<button data-cb="pon" data-k="'+z[0]+'">'+th(z[1][1])+'<b>'+z[1][0]+'</b><span class="num" aria-label="dificultad '+K.fmtN(z[1][6])+' de 10">'+K.fmtN(z[1][6])+'</span></button>';}).join('')+'</div>';}).join('')+'</section>';
}
/* Lo que hace cada hombro a lo largo del combo y, con tus marcas, hasta dónde llegarías hoy */
function miFuerza(){
  var V=V3(),o={};function de(l){for(var i=0;i<l.length;i++){var p=V.palancas(l[i]+':'),u=p&&V.fuerzaDe(p,l[i]);if(u)return {fu:u.fu,de:u.s+' s en '+(l[i]==='pl'?'plancha':l[i]==='fl'?'front lever':'back lever')+' '+u.n.toLowerCase()};}return null;}
  if(/[ba]/.test(w.o.ap))o.t=de(['fl','bl']);o.e=de(['pl']);return o;
}
function curva(){
  if(!w)return;var c=w.v.cb,cu=V3().cuerpoDe('fx:');cu.sx=V3().sexo();var f=C.fuerza(c,cu),W=300,H=84,me=miFuerza(),ft=f.tira&&me.t,fe=f.empuja&&me.e,hay=ft||fe,tope=M.max(f.mx.v,ft?ft.fu:0,fe?fe.fu:0,40)*1.06,X1=function(t){return (t/c.T*W).toFixed(1);},Y=function(v){return (H-v/tope*(H-8)).toFixed(1);},d=C.donde(c,f.mx.t),pico=C.dato(w.o,w.o.el[d.i]).n,l=f.l.map(function(p){return X1(p[0])+' '+Y(p[1]);}).join('L'),cae=hay?C.aguante(f,{t:ft?ft.fu:0,e:fe?fe.fu:0}):null,q=cae!=null?C.donde(c,cae):null;
  /* tu máximo, a la altura que toca según estés tirando o empujando */
  var lm='',an=null;f.l.forEach(function(p){var z=p[4]==='t'?ft:fe,y=z?Y(z.fu):null;if(y)lm+=(an===y?'L':'M')+X1(p[0])+' '+y;an=y;});
  var falta=hay&&(f.tira&&!ft?'front lever':f.empuja&&!fe?'plancha':''),de=[ft&&ft.de,fe&&fe.de].filter(Boolean).join(' y ');
  var h='<div class="label">Fuerza de cada hombro</div><svg class="cb3-c" viewBox="0 0 '+W+' '+(H+4)+'" role="img" aria-label="Fuerza a lo largo del combo. El pico es de '+M.round(f.mx.v)+' newton metro en '+esc(pico)+'"><path class="a" d="M0 '+H+'L'+l+'L'+W+' '+H+'Z"/>'+(cae!=null?'<path class="n" d="M'+X1(cae)+' 0H'+W+'V'+H+'H'+X1(cae)+'Z"/>':'')+'<path class="l" d="M'+l+'"/>'+(lm?'<path class="t" d="'+lm+'"/>':'')+(cae!=null?'<path class="c" d="M'+X1(cae)+' 0V'+H+'"/>':'')+'<circle cx="'+X1(f.mx.t)+'" cy="'+Y(f.mx.v)+'" r="4"/></svg>'+
    '<p>El pico son <b class="num">'+M.round(f.mx.v)+' N·m</b>, en '+esc(pico.toLowerCase())+'. '+(hay?(cae==null?'Con tu fuerza de hoy <b>lo acabarías</b>.':'Con tu fuerza de hoy llegarías al segundo <b class="num">'+M.floor(cae)+'</b>, '+(q.e?'justo antes de ':'en ')+esc(C.dato(w.o,w.o.el[q.i]).n.toLowerCase())+'.'):'Registra segundos en '+(f.tira?'un front lever':'una plancha')+', aunque sea recogid'+(f.tira?'o':'a')+', y te digo hasta dónde llegarías hoy.')+'</p>'+(hay?'<p class="small muted">Estimado con tus '+de+'. La línea dorada es tu máximo.'+(falta?' La parte de '+(falta==='plancha'?'empuje':'tirón')+' no cuenta: me falta tu marca en '+falta+'.':'')+'</p>':'');
  w.cur=h;var s=$1('.cb3-f');if(s)s.innerHTML=h;
}

/* ---------- Botones ---------- */
function pulsa(a,b){
  var i=+b.getAttribute('data-i'),l=w.o.el,v=w.v,p=$1('.es3-p'),y=p.scrollTop;
  function re(k){pinta();cambia(k);p.scrollTop=y;}
  if(a==='x')cierra();
  else if(a==='play')pausa(!v.pau);
  else if(a==='vel'){v.vel=v.vel===1?.5:v.vel===.5?.25:1;V3().ponVel(b,v.vel);}
  else if(a==='fue'){v.fue=!v.fue;b.setAttribute('aria-pressed',v.fue?'true':'false');}
  else if(a==='sel'){w.sel=w.sel===i?-1:i;pinta();p.scrollTop=y;if(w.sel>=0){v.i=M.max(0,v.cb.el[i].t0+.05);pausa(false);}var n=w.h.querySelector('[data-cb=sel][data-i="'+i+'"]');if(n)n.focus({preventScroll:true});}
  else if(a==='menos'||a==='mas'){var e=l[i],d=C.EL[w.o.ap][e.k];e.v=C.tope(d,e.v+(a==='mas'?1:-1));re(i);var z=w.h.querySelector('[data-cb='+a+'][data-i="'+i+'"]');if(z)z.focus({preventScroll:true});}
  else if(a==='sube'||a==='baja'){var j=i+(a==='sube'?-1:1),t=l[i];l[i]=l[j];l[j]=t;w.sel=j;re(j);}
  else if(a==='quita'){if(l.length<2)return;l.splice(i,1);w.sel=-1;re(M.min(i,l.length-1));}
  else if(a==='anade'){w.pa='pon';w.sel=-1;pinta();}
  else if(a==='pon'){if(l.length>=C.MAX){K.toast('Un combo tiene '+C.MAX+' elementos como mucho');return;}var k=b.getAttribute('data-k'),x=C.EL[w.o.ap][k];if(w.cero){l.length=0;w.cero=false;}l.push({k:k,v:x[5]});cambia(l.length-1);b.classList.add('puesto');setTimeout(function(){b.classList.remove('puesto');},700);K.toast(x[0]+' añadido');}
  else if(a==='vuelve'){w.pa='';pinta();p.scrollTop=0;}
  else if(a==='nuevo'){w.pa='nuevo';pinta();p.scrollTop=0;}
  else if(a==='ap'){var q=b.getAttribute('data-v');w.o=C.lee({b:'b.dm3',a:'a.dm3',p:'p.fd3',s:'s.fx3'}[q]);w.n='';w.cero=true;w.modo='';w.pa='pon';pinta();cambia(0,true);}
  else if(a==='otro'){w.o=C.lee(b.getAttribute('data-c'));w.n=b.getAttribute('data-n');w.sel=-1;w.pa='';w.modo='';w.cero=false;pinta();p.scrollTop=0;if(w.h.scrollTo)w.h.scrollTo(0,0);cambia(0,true);pausa(false);}
  else if(a==='mio'){w.modo='';pinta();p.scrollTop=0;}
  else if(a==='comparte'){w.pa='manda';pinta();p.scrollTop=y;}
  else if(a==='nombre'){if(guardado()){olvida(C.texto(w.o));K.toast('Quitado de tus combos');pinta();p.scrollTop=y;return;}w.pa='guarda';pinta();p.scrollTop=y;$1('#cb-n').focus();}
  else if(a==='guarda'){w.n=nombreLibre($1('#cb-n').value)||'Mi combo';if(K.estrena&&!K.estrena()){K.toast('Espera un momento: están llegando tus datos');return;}guarda(w.n,C.texto(w.o),w.vis&&C.texto(w.o)===w.tv?Date.now():0);w.pa='';pinta();cabeza();p.scrollTop=y;K.toast('Combo guardado');}
  else if(a==='partes'){if(K.S.open){K.toast('Termina primero el entreno en curso');return;}if(!K.estrena()){K.toast('Espera un momento: están llegando tus datos');return;}var pz=piezas(w.o),ti=w.n||'Mi combo';if(!pz.length)return;cierra();K.empiezaCoach({titulo:ti,items:pz});}
  else if(a==='hazlo')hazlo(w.o.ap,w.modo==='ver'?{t:C.texto(w.o),de:w.de}:null);
  else if(a==='sacado'){if(!K.estrena()){K.toast('Espera un momento: están llegando tus datos');return;}guarda(w.n||'Mi combo',C.texto(w.o),Date.now());pinta();p.scrollTop=y;raiz.KPVistas.confeti(w.h);K.vib([60,60,60,60,240]);K.fanfarria();K.say('¡Sacado! '+(w.n||''));}
  else if(a==='enlace')manda(b);
  else if(a==='real')raiz.KPRA.abre({combo:C.texto(w.o),n:w.n||'Mi combo'});
  else if(a==='video')video(b);
}
function manda(b){
  var vi=!!w.vis&&C.texto(w.o)===w.tv,url=enlace(w.o,w.n,limpia(K.S.state&&K.S.state.aj&&K.S.state.aj.nombre),vi),tx=(vi?'He hecho este combo':'Mira este combo')+(w.n&&!vi?': '+w.n:'')+'. ¿Te sale?',N=K.nplug('Nativo');
  if(N){K.toast('Preparando el combo…');foto(1080,1350).then(function(c){return N.comparte({nombre:'combo-kinetic.png',mime:'image/png',datos:c.toDataURL('image/png').split(',')[1],texto:tx+' '+url});}).catch(function(){K.toast('No se pudo compartir');});return;}
  function copia(){var ok=function(){K.toast('Enlace copiado. Pégalo en el chat');b.textContent='Enlace copiado';};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(tx+' '+url).then(ok,ensena);else ensena();}
  function ensena(){var t=$1('.cb3-g');if(!t)return;var i=t.querySelector('.rt3-u')||document.createElement('textarea');i.className='input rt3-u';i.readOnly=true;i.rows=4;i.value=tx+' '+url;i.setAttribute('aria-label','Mensaje con el enlace');t.appendChild(i);i.focus();i.select();}
  if(navigator.share)navigator.share({text:tx,url:url}).catch(function(e){if(!e||e.name!=='AbortError')copia();});else copia();
}
/* ---------- Vídeo ---------- */
function tx(g,t,x,y,f,c,al,mw){g.font=f;g.fillStyle=c;g.textAlign=al||'left';g.textBaseline='alphabetic';var a=g.measureText(t).width;g.save();g.translate(x,y);if(mw&&a>mw)g.scale(mw/a,mw/a);g.fillText(t,0,0);g.restore();}
function fondo(g,W,H,c){var f=g.createRadialGradient(W/2,H*.42,40,W/2,H*.42,H*.62);f.addColorStop(0,c||'#2b2723');f.addColorStop(.55,'#161412');f.addColorStop(1,'#0c0b0a');g.fillStyle=f;g.fillRect(0,0,W,H);}
/* p = {o, n, c (montado), vel, mx} */
function cartel(g,W,H,p,s,T){
  var c=p.c,FIN=2.6,t=M.max(0,M.min(c.T-.01,s*p.vel)),fin=s>T-FIN?M.min(1,(s-(T-FIN))/.45):0,ent=M.min(1,s/.5),u=M.min(1,s/(T-FIN)),e=escena(c,t,{az:-52-70+200*(u*u*(3-2*u)),el:9+5*M.sin(s*.45),asp:W/H,zoom:1.02,fov:.44});e.cam.oy=.135;e.w=W;e.h=H;e.tpo=s;
  var z=K3.dibuja(e);fondo(g,W,H);if(z)g.drawImage(z.c,z.x,z.y,W,H,0,0,W,H);
  var so=g.createLinearGradient(0,H*.68,0,H);so.addColorStop(0,'rgba(12,11,10,0)');so.addColorStop(1,'rgba(12,11,10,.94)');g.fillStyle=so;g.fillRect(0,H*.68,W,H*.32);so=g.createLinearGradient(0,0,0,H*.2);so.addColorStop(0,'rgba(12,11,10,.85)');so.addColorStop(1,'rgba(12,11,10,0)');g.fillStyle=so;g.fillRect(0,0,W,H*.2);
  g.globalAlpha=ent*(1-fin);tx(g,'KINETIC·PRO',44,74,'400 34px Anton','#EB4332');tx(g,(p.n||'Mi combo').toUpperCase(),44,142,'400 62px Anton','#EDE6D8','left',W-88);
  var d=e.d,x=C.dato(p.o,p.o.el[d.i]),el=p.o.el[d.i],n=p.o.el.length;if(d.e!==2){tx(g,x.n.toUpperCase(),44,H-118,'400 92px Anton',d.e?'#A8A196':'#EDE6D8','left',W-88-(x.t==='u'||d.e?0:190));if(!d.e&&x.t!=='u')tx(g,x.t==='s'?d.s+' S':d.rep+'/'+el.v,W-44,H-118,'400 92px Anton','#EB4332','right');}
  /* una barra por elemento, que se va llenando */
  var bw=(W-88-(n-1)*8)/n;c.el.forEach(function(q,i){var a=M.max(0,M.min(1,(t-q.t0)/(q.t1-q.t0)));g.fillStyle='#3a3632';g.fillRect(44+i*(bw+8),H-74,bw,12);g.fillStyle=i===d.i&&a<1?'#EB4332':'#EDE6D8';g.fillRect(44+i*(bw+8),H-74,bw*a,12);});g.globalAlpha=1;
  if(fin){g.globalAlpha=fin*.84;g.fillStyle='#0c0b0a';g.fillRect(0,0,W,H);g.globalAlpha=fin;tx(g,'KINETIC·PRO',W/2,H*.11,'400 46px Anton','#EB4332','center');tx(g,(p.n||'Mi combo').toUpperCase(),W/2,H*.19,'400 88px Anton','#EDE6D8','center',W-88);
    var nl=M.min(9,n),al=M.min(76,H*.5/nl),y0=H*.27;p.o.el.slice(0,nl).forEach(function(q,i){var y=y0+i*al,k=C.dato(p.o,q);tx(g,k.n.toUpperCase(),60,y+al*.6,'400 '+M.round(al*.56)+'px Anton','#EDE6D8','left',W-300);tx(g,C.valor(p.o,q).toUpperCase(),W-60,y+al*.6,'400 '+M.round(al*.56)+'px Anton','#E3B341','right');g.fillStyle='#2b2723';g.fillRect(60,y+al*.84,W-120,2);});if(n>nl)tx(g,'Y '+(n-nl)+' MÁS',60,y0+nl*al+30,'600 30px Oswald','#A8A196');
    tx(g,'DIFICULTAD '+K.fmtN(C.dureza(p.o)),W/2,H*.845,'600 40px Oswald','#A8A196','center');tx(g,'¿Te sale?',W/2,H*.925,'400 70px Anton','#EB4332','center');g.globalAlpha=1;}
}
function plan(){var c=C.monta(w.o),v=c.T>17?M.min(1.7,c.T/17):1;return {o:w.o,n:w.n,c:c,vel:v,T:c.T/v+1.9};}
function video(b){var p=plan();raiz.KPSerie.graba(function(g,W,H,s,T){cartel(g,W,H,p,s,T);},p.T,b,'combo');}
function foto(W,H){var p=plan(),c=document.createElement('canvas');c.width=W;c.height=H;var x=p.c.el.slice().sort(function(a,b){return C.dato(p.o,p.o.el[b.i]).d-C.dato(p.o,p.o.el[a.i]).d;})[0],L=document.fonts&&document.fonts.load?Promise.all(['400 100px Anton','600 40px Oswald'].map(function(f){return document.fonts.load(f,'COMBO 123');})).catch(function(){}):Promise.resolve();return L.then(function(){cartel(c.getContext('2d'),W,H,p,M.max(.6,(x.t0+(x.t1-x.t0)*.6)/p.vel),p.T);return c;});}

/* Un combo en marcha dentro de otra pantalla: portada y novedades. Se gira con el dedo sin estorbar al pasar la página */
function escaparate(h,t){
  if(!V3().hay()||!h)return;var o=C.lee(t),v=h._cv,a;if(!o)return;
  if(!v){h.innerHTML='<div class="cb3-es"><canvas role="img" aria-label="Combo en 3D. Arrastra para girarlo."></canvas><div class="cb3-a" aria-hidden="true"></div></div>';var c=h.querySelector('canvas'),P=null,q=raiz.matchMedia&&raiz.matchMedia('(prefers-reduced-motion: reduce)').matches;v=h._cv=V3().alta({c:c,cb:C.monta(o),i:0,vel:1,az:-52,el:9,zoom:1,vaz:0,mece:q?0:1,pau:q,propia:cuadroA});
    c.addEventListener('pointerdown',function(e){P=[e.clientX,e.clientY];v.rap=1;v.vaz=0;try{c.setPointerCapture(e.pointerId);}catch(z){}});c.addEventListener('pointermove',function(e){if(!P)return;var dx=e.clientX-P[0];v.az-=dx*.45;v.vaz=v.vaz*.5-dx*.225;v.mece=0;P=[e.clientX,e.clientY];});var fin=function(){P=null;v.rap=0;};c.addEventListener('pointerup',fin);c.addEventListener('pointercancel',fin);}
  v.cb=C.monta(o);v.i=v.pau?v.cb.el[0].t0+.3:0;a=h.querySelector('.cb3-a');var ur='';v.luego=function(d){var k=d.i+'|'+d.e+'|'+d.rep+'|'+d.s;if(k===ur)return;ur=k;a.innerHTML=letrero(v.cb.o,d);};
}
/* ---------- Entradas ---------- */
/* Botón de las fichas: un combo que empieza en ese ejercicio */
var INDICE=null;
function deFicha(slug){
  if(!V3().hay())return '';if(!INDICE){INDICE={};['a','p','s','b'].forEach(function(ap){Object.keys(C.EL[ap]).forEach(function(k){INDICE[C.EL[ap][k][1]]=ap+'.'+k;});});}
  var c=raiz.KPVistas.cod(slug);if(/^dmf:?$/.test(c))c='dm:';if(c&&c.indexOf(':')<0)c+=':';var t=INDICE[c];var ra=c&&raiz.KPRA.puede()?'<button class="btn" data-rav="'+esc(raiz.KPVistas.cod(slug))+'" data-n="'+esc(K.spoken(slug))+'">Verlo a tamaño real</button>':'',cb=t?'<button class="btn" data-cbo="'+t+'">Úsalo en un combo</button>':'';return ra&&cb?'<div class="two">'+cb.replace('Úsalo en un combo','En un combo')+ra.replace('Verlo a','A')+'</div>':cb+ra;
}
document.addEventListener('click',function(e){var b=e.target.closest('[data-cbo]');if(!b)return;e.preventDefault();var t=b.getAttribute('data-cbo');if(K.$('modal').innerHTML)K.closeModal();
  if(!t){abre();return;}var ap=t.charAt(0),k=t.slice(2),x=C.EL[ap][k],ya=C.HECHOS.filter(function(q){return q[1].charAt(0)===ap&&('.'+q[1].slice(2)+'.').match(new RegExp('\\.'+k+'\\d*\\.'));})[0];abre(ya?{c:ya[1],n:ya[0]}:{c:t+(x[2]==='u'?'':x[5]),n:x[0]});});
/* Un enlace con un combo: sale encima de la portada o de Hoy */
function inicia(k){
  K=k;esc=k.esc;if(K.NATIVE||!/[?&]combo=/.test(location.search))return;
  setTimeout(function(){var P,o=null;try{P=new URLSearchParams(location.search);o=C.lee(P.get('combo'));}catch(e){}try{history.replaceState(history.state,'',location.pathname+location.hash);}catch(e){}
    if(o)abre({c:C.texto(o),n:nombreLibre(P.get('n')),de:limpia(P.get('de'))||'Alguien',vio:P.get('v')==='1'});},0);
}
raiz.KPCombos={compara:compara,hazlo:hazlo,camara:camara,escaparate:escaparate,inicia:inicia,abre:abre,cierra:cierra,deFicha:deFicha,enlace:enlace,cartel:cartel,plan:plan,foto:foto,mios:mios,_w:function(){return w;}};
})(window);
